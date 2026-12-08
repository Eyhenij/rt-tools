#!/usr/bin/env node
/**
 * The yield of the review roles: role × model × path × round → calls, money, findings, confirmed, found
 * only by this role, without a place, the price of a confirmed finding. It reads the journals of the
 * subagents of this tree's copies, the way `role-output.mjs` finds them, and `git log --all --no-merges
 * -U0` of the tree; `role-yield-model.mjs` decides. No text of a message is printed: numbers, names of
 * roles and models only.
 *
 *   node tools/role-yield.mjs [--roles a,b] [--since <moment>] [--until <moment>] [--match text] [--root dir] [--repo dir]
 *
 * A moment is a UTC day `YYYY-MM-DD` or `YYYY-MM-DDTHH:MMZ`, --since included, --until not; a call
 * counts by the moment of its reply. A line per row, the round «план» for plan readings, «без кругов» for
 * a branch with no round commit, «без ключа» for a branch with no task key; then a line `<role> all` with
 * two prices — the money of the rounds and the money of the rounds with «без кругов», each over the
 * confirmed findings. A wrong option, an impossible day, no project or no repository: code 2.
 */
import { spawn, spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { callsOf, commitsOf, yieldOf } from './role-yield-model.mjs';

const ROLES = 'qa-engineer,goal-critic,product-strategist';
const DAY = 86400000;

function fail(text) {
    process.stderr.write(`role-yield: ${text}\n`);
    process.exit(2);
}

function parse(text) {
    try {
        return JSON.parse(text);
    } catch {
        return null;
    }
}

function optionsOf(argv) {
    const tree = resolve(dirname(fileURLToPath(import.meta.url)), '..').split('/.claude/worktrees/')[0];
    const name = basename(tree).replace(/-\d+$/, '');
    const match = resolve(tree, '..', name).replace(/[^A-Za-z0-9]/g, '-');
    const copy = new RegExp(`^/.*?/${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:-\\d+)?/`);
    const options = {
        roles: new Set(ROLES.split(',')),
        since: -Infinity,
        until: Infinity,
        match,
        copy,
        repo: tree,
        root: join(homedir(), '.claude', 'projects'),
    };
    for (let i = 0; i < argv.length; i += 2) {
        const [flag, value] = [argv[i], argv[i + 1]];
        if (value === undefined) fail(`${flag} takes a value`);
        if (flag === '--roles') options.roles = new Set(value.split(','));
        else if (flag === '--since' || flag === '--until') {
            const at = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}Z)?$/.test(value)
                ? Date.parse(value.length === 10 ? `${value}T00:00Z` : value)
                : NaN;
            if (Number.isNaN(at) || new Date(at).toISOString().slice(0, 10) !== value.slice(0, 10))
                fail(`${flag} takes a moment YYYY-MM-DD[THH:MMZ], not «${value}»`);
            options[flag.slice(2)] = at;
        } else if (flag === '--match') options.match = value;
        else if (flag === '--root') options.root = value;
        else if (flag === '--repo') options.repo = value;
        else fail(`unknown option «${flag}»`);
    }
    return options;
}

/** The subagent journals of the projects --match takes, each with its role. */
function* journalsOf({ root, match }) {
    // The copies of the tree and their worktrees; a probe started from a scratchpad holds the name too and is no copy.
    const copy = new RegExp(`^${match.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(-\\d+)?(--claude-worktrees-.+)?$`);
    const projects = readdirSync(root).filter((one) => copy.test(one));
    if (projects.length === 0) fail(`no project under «${root}» holds «${match}»`);
    for (const project of projects) {
        for (const session of readdirSync(join(root, project))) {
            const dir = join(root, project, session, 'subagents');
            if (!existsSync(dir)) continue;
            for (const meta of readdirSync(dir).filter((one) => one.endsWith('.meta.json'))) {
                const role = parse(readFileSync(join(dir, meta), 'utf8'))?.agentType;
                const file = join(dir, meta.replace(/\.meta\.json$/, '.jsonl'));
                if (role && existsSync(file)) yield { role, file };
            }
        }
    }
}

/** The log of the tree with only what `commitsOf` reads: the diff of a month is larger than a string holds. */
async function gitLog(repo, since) {
    if (!existsSync(repo) || spawnSync('git', ['-C', repo, 'rev-parse', '--git-dir'], { stdio: 'ignore' }).status !== 0)
        fail(`no git history under «${repo}»`);
    const after = Number.isFinite(since) ? [`--since=${new Date(since - 30 * DAY).toISOString()}`] : [];
    const git = spawn(
        'git',
        ['-C', repo, 'log', '--all', '--no-merges', '-U0', '--no-color', '--no-ext-diff', '--format=%x00%H%x09%ct%x09%s', ...after],
        {
            stdio: ['ignore', 'pipe', 'ignore'],
        }
    );
    const kept = [];
    for await (const line of createInterface({ input: git.stdout, crlfDelay: Infinity })) {
        if (/^(?:\0|diff --git |deleted file mode|@@ )/.test(line)) kept.push(line);
    }
    return kept.join('\n');
}

const money = (value) => value.toFixed(2);
const price = (spent, confirmed) => (confirmed > 0 ? money(spent / confirmed) : '—');
const ORDER = { план: -1, 'без кругов': 1000, 'без ключа': 1001 };
const rank = (round) => ORDER[round] ?? round;

/** The table: a line per row, then the line `all` of each role with its two prices. */
function report(rows) {
    const lines = [];
    const sorted = [...rows].sort(
        (a, b) =>
            a.role.localeCompare(b.role) || a.model.localeCompare(b.model) || a.path.localeCompare(b.path) || rank(a.round) - rank(b.round)
    );
    for (const row of sorted) {
        const counted = typeof row.round === 'number' ? price(row.money, row.confirmed) : '—';
        lines.push(
            [
                row.role,
                row.model,
                row.path,
                row.round,
                row.calls,
                money(row.money),
                row.unpriced,
                row.findings,
                row.confirmed,
                row.only,
                row.noPlace,
                counted,
            ].join('  ')
        );
    }
    for (const role of [...new Set(sorted.map((row) => row.role))]) {
        const own = sorted.filter((row) => row.role === role);
        const total = (pick, of = own) => of.reduce((sum, row) => sum + pick(row), 0);
        const rounds = own.filter((row) => typeof row.round === 'number');
        const bare = own.filter((row) => row.round === 'без кругов');
        const confirmed = total((row) => row.confirmed);
        const spent = total((row) => row.money, rounds);
        lines.push(
            [
                role,
                'all',
                total((row) => row.calls),
                money(total((row) => row.money)),
                total((row) => row.unpriced),
                total((row) => row.findings),
                confirmed,
                total((row) => row.only),
                total((row) => row.noPlace),
                price(spent, confirmed),
                price(spent + total((row) => row.money, bare), confirmed),
            ].join('  ')
        );
    }
    return lines;
}

const options = optionsOf(process.argv.slice(2));
if (!existsSync(options.root)) fail(`no journals under «${options.root}»`);
const calls = [];
for (const { role, file } of journalsOf(options)) {
    if (!options.roles.has(role)) continue;
    const records = readFileSync(file, 'utf8').split('\n').map(parse).filter(Boolean);
    calls.push(...callsOf(records, role).filter(({ at }) => at >= options.since && at < options.until));
}
const commits = commitsOf(await gitLog(options.repo, options.since));
const header = 'role  model  path  round  calls  money  unpriced  findings  confirmed  only  noplace  price';
process.stdout.write(`${[header, ...report(yieldOf({ calls, commits, copy: options.copy }))].join('\n')}\n`);
