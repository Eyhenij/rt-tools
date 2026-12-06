#!/usr/bin/env node
/**
 * The release section of a package journal: one line per merged task, not one per commit.
 *
 * A task reaches the main branch as a merge of its PR, and one task makes many commits: the plan,
 * each stage, the fixes of each review round. A journal built from commits gave the reader the
 * kitchen of the work instead of the list of changes. Here the merges of the range are taken, and
 * a task gives a line when its own commits — the ones that carry its key in the subject — change
 * the shipped files of the package. Commits a task branch received with a merged main carry other
 * keys and are not counted. An epic, a key named by a «Эпик:» line of a plan in `docs/plans/`,
 * gives no line: its tasks already stand as lines. A commit outside a task PR gives no line.
 *
 * The title of the PR comes from the merge: the subject `[RT-N] <title> (#M)`, or the first line
 * of the body under `Merge pull request #M from …`. An empty body asks the host. No answer stops
 * the release: a line without a title is worse than a release that waits.
 *
 * Usage: node tools/changelog-release.mjs [--print] [--from <ref>] [--to <ref>] <package dir>
 * Without --print the section is written on top of `<package dir>/CHANGELOG.md`. The heading keeps
 * the form `tools/release-metric.mjs` and `tools/changelog-split.mjs` read.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const RS = '\x1e';
const FS = '\x1f';
/** Files of the package that do not ship: the code graph, tests, specs and the journal itself. */
const NOT_SHIPPED = [/(^|\/)graph\.json$/, /(^|\/)(tests?|__tests__)\//, /\.(spec|test)\.[cm]?[jt]sx?$/, /(^|\/)CHANGELOG[^/]*\.md$/];
const TITLED = /^\[(RT-\d+)\]\s+(.*?)\s+\(#(\d+)\)$/;
const MERGED_PR = /^Merge pull request #(\d+) from [^\s/]+\/(RT-\d+)(?![\d])/;
const BREAKING = /^[a-z]+(\([^)]*\))?!:/;

function git(args) {
    const run = spawnSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28 });

    if (run.status !== 0) throw new Error(`git ${args.join(' ')}: ${run.stderr.trim()}`);

    return run.stdout;
}

/** The title of a PR from the host; a refusal throws, and the release stops. */
function hostTitle(number) {
    const run = spawnSync(process.env.RT_CHANGELOG_GH || 'gh', ['pr', 'view', String(number), '--json', 'title', '--jq', '.title'], { encoding: 'utf8' });
    const title = (run.stdout ?? '').trim();

    if (run.status !== 0 || title === '') {
        throw new Error(`the host did not give the title of PR #${number}: ${(run.stderr ?? '').trim() || 'empty answer'}`);
    }

    return title;
}

/** The keys of epics: every «Эпик:» line of a plan in the plans directory. */
function epicKeys(plansDir) {
    const keys = new Set();

    if (!existsSync(plansDir)) return keys;

    for (const name of readdirSync(plansDir).filter((one) => one.endsWith('.md'))) {
        for (const match of readFileSync(join(plansDir, name), 'utf8').matchAll(/Эпик:\**\s*(RT-\d+)/gu)) keys.add(match[1]);
    }

    return keys;
}

/** The key, the PR number and the title of a merge, or `null` for a merge that is no task PR. */
function titleOf(merge, host) {
    const titled = TITLED.exec(merge.subject);

    if (titled) return { key: titled[1], number: Number(titled[3]), title: titled[2] };

    const pr = MERGED_PR.exec(merge.subject);

    if (!pr) return null;

    const first = merge.body.split('\n').find((line) => line.trim() !== '')?.trim() ?? '';
    const title = first === '' ? host(Number(pr[1])) : first;

    return { key: pr[2], number: Number(pr[1]), title: title.replace(/^\[RT-\d+\]\s*/, '').replace(/\s*\(#\d+\)$/, '') };
}

/** The commits a merge brought, with their files under the package path. */
function broughtBy(merge, from, dir) {
    const out = git(['log', '--no-merges', `--format=${RS}%s${FS}%b${FS}`, '--name-only', `${merge.parents[0]}..${merge.parents[1]}`, `^${from}`, '--', dir]);

    return out
        .split(RS)
        .filter((one) => one.trim() !== '')
        .map((one) => {
            const [subject, body, names] = one.split(FS);

            return { subject, body, files: names.split('\n').filter((name) => name.trim() !== '') };
        });
}

/** The lines of the release: one per task whose own commits change the shipped files of the package. */
function sectionOf({ from, to, dir, epics, host, repo }) {
    const merges = git(['log', '--merges', '--reverse', `--format=${RS}%P${FS}%s${FS}%b`, `${from}..${to}`])
        .split(RS)
        .filter((one) => one.trim() !== '')
        .map((one) => {
            const [parents, subject, body] = one.split(FS);

            return { parents: parents.trim().split(' '), subject: subject.trim(), body: body ?? '' };
        });
    const tasks = new Map();

    for (const merge of merges) {
        const head = TITLED.exec(merge.subject)?.[1] ?? MERGED_PR.exec(merge.subject)?.[2];

        if (head === undefined || epics.has(head) || merge.parents.length < 2) continue;

        const own = broughtBy(merge, from, dir).filter(
            (commit) => new RegExp(`\\b${head}(?!\\d)`).test(commit.subject) && commit.files.some((file) => !NOT_SHIPPED.some((rule) => rule.test(file)))
        );

        if (own.length === 0) continue;

        const pr = titleOf(merge, host);
        const breaking = own.some((commit) => BREAKING.test(commit.subject) || /BREAKING CHANGE/.test(commit.body));
        const task = tasks.get(pr.key) ?? { title: pr.title, numbers: [], breaking: false };

        task.numbers.push(pr.number);
        task.breaking ||= breaking;
        tasks.set(pr.key, task);
    }

    return [...tasks.entries()]
        .sort(([a], [b]) => Number(a.slice(3)) - Number(b.slice(3)))
        .map(([key, task]) => {
            const links = task.numbers.map((number) => `[#${number}](${repo}/pull/${number})`).join(', ');

            return `- **${key}**${task.breaking ? ' ⚠' : ''} ${task.title} (${links})`;
        });
}

function main(argv) {
    const option = (name) => {
        const at = argv.indexOf(name);

        return at === -1 ? undefined : argv[at + 1];
    };
    const dir = argv.filter((arg, at) => !arg.startsWith('--') && !['--from', '--to'].includes(argv[at - 1])).at(-1);

    if (dir === undefined) {
        console.error('changelog-release: usage — node tools/changelog-release.mjs [--print] [--from <ref>] [--to <ref>] <package dir>');

        return 2;
    }

    const name = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).name;
    const prefix = `rt-${name.replace(/^@rt-tools\//, '')}@`;
    const to = option('--to') ?? 'HEAD';
    const from = option('--from') ?? git(['tag', '--list', `${prefix}*`, '--sort=-v:refname', '--merged', to]).split('\n')[0].trim();

    if (from === '') {
        console.error(`changelog-release: no tag ${prefix}* before ${to}`);

        return 1;
    }

    const version = to.startsWith(prefix) ? to.slice(prefix.length) : JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).version;
    const repo = git(['remote', 'get-url', 'origin']).trim().replace(/\.git$/, '').replace(/^git@github\.com:/, 'https://github.com/');
    const date = to.startsWith(prefix) ? git(['log', '-1', '--format=%cs', to]).trim() : new Date().toISOString().slice(0, 10);
    const level = version.endsWith('.0') ? '#' : '##';
    const compare = `${repo}/compare/${encodeURIComponent(from)}...${encodeURIComponent(`${prefix}${version}`)}`;

    let lines;

    try {
        lines = sectionOf({ from, to, dir, epics: epicKeys('docs/plans'), host: hostTitle, repo });
    } catch (error) {
        console.error(`changelog-release: ${error.message} — the release stops, the journal is not written`);

        return 1;
    }

    const section = [`${level} [${version}](${compare}) (${date})`, '', ...lines, ''].join('\n');

    if (argv.includes('--print')) {
        process.stdout.write(section);

        return 0;
    }

    const file = join(dir, 'CHANGELOG.md');

    writeFileSync(file, `${section}\n${existsSync(file) ? readFileSync(file, 'utf8') : ''}`);

    return 0;
}

process.exitCode = main(process.argv.slice(2));
