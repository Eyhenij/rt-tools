#!/usr/bin/env node
/**
 * One command for the push set and the pipeline: runs the checks of the projects a change reaches.
 *
 *   node tools/test-affected.mjs [--base=<ref>] [--head=<ref>] [--files=a,b] [--print-tasks | --print-commands]
 *
 * The projects are the intersection of two answers of nx. The answer by base and head compares the
 * root JSON files by keys, but cannot drop texts; the answer by a list of files drops texts, but reads
 * an edit of a root JSON or lock file as an edit of the whole file and raises almost every project.
 * `--files` alone takes the second answer only.
 *
 * Light targets run in one parallel call; heavy ones one call each, one task at a time, in a fixed
 * order: the end-to-end suites before the snapshots. A base the copy cannot read is a refusal, never
 * an empty green result.
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const LIGHT = ['lint', 'typecheck', 'test', 'build', 'verify', 'lint-styles', 'test-hooks'];
const HEAVY = ['schema-drift', 'e2e', 'image', 'visual'];
// What a heavy target needs before it starts, by target: the end-to-end suite of the entry takes the
// browser of the installed playwright. The run settings of the suite stay as they are.
const BEFORE = { e2e: 'node node_modules/.pnpm/playwright@*/node_modules/playwright/cli.js install chromium && ' };

/** Drops the texts: `docs/` except the specs, `*.md` and `*.mdx` outside what the hooks and the rules package read. */
export function codePaths(files) {
    const kept = (path) => path.startsWith('.claude/') || path.startsWith('docs/specs/') || path.startsWith('projects/agent-kit/');
    const text = (path) => (path.startsWith('docs/') && !path.startsWith('docs/specs/')) || (/\.mdx?$/.test(path) && !kept(path));

    return files.filter((path) => path && !text(path));
}

/** The projects both answers name; with no base, the answer by files alone. */
export function affectedProjects(byFiles, byBase) {
    if (!byBase) return [...byFiles].sort();
    const base = new Set(byBase);

    return byFiles.filter((name) => base.has(name)).sort();
}

/**
 * The calls for the affected projects: the targets are a table of rows, a new target is a row.
 * `targetsOf(project)` names the targets a project has.
 */
export function affectedCommands(projects, targetsOf) {
    const tasks = (targets) =>
        targets.flatMap((target) => projects.filter((name) => targetsOf(name).includes(target)).map((name) => `${name}:${target}`));
    const light = tasks(LIGHT);
    const heavy = HEAVY.map((target) => ({ target, tasks: tasks([target]) })).filter((row) => row.tasks.length > 0);
    const list = (rows) => [...new Set(rows.map((task) => task.slice(0, task.lastIndexOf(':'))))].join(',');
    const commands = [];

    if (light.length > 0) {
        const targets = LIGHT.filter((target) => light.some((task) => task.endsWith(`:${target}`)));
        commands.push(`pnpm exec nx run-many -t ${targets.join(' ')} --projects=${list(light)} --parallel`);
    }
    for (const row of heavy)
        commands.push(`${BEFORE[row.target] ?? ''}pnpm exec nx run-many -t ${row.target} --projects=${list(row.tasks)} --parallel=1`);

    return { tasks: [...light, ...heavy.flatMap((row) => row.tasks)], commands };
}

function run(command, args) {
    const result = spawnSync(command, args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
    if (result.status !== 0) throw new Error(`${command} ${args.join(' ')}: ${(result.stderr || result.stdout || '').trim()}`);

    return result.stdout;
}

const nxProjects = (args) => JSON.parse(run('pnpm', ['exec', 'nx', 'show', 'projects', '--affected', ...args, '--json']) || '[]');

function readable(ref) {
    return spawnSync('git', ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`], { encoding: 'utf8' }).status === 0;
}

function graphTargets() {
    const dir = mkdtempSync(join(tmpdir(), 'test-affected-'));
    try {
        run('pnpm', ['exec', 'nx', 'graph', `--file=${join(dir, 'graph.json')}`]);
        const nodes = JSON.parse(readFileSync(join(dir, 'graph.json'), 'utf8')).graph.nodes;

        return (name) => Object.keys(nodes[name]?.data?.targets ?? {});
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
}

export function main(argv) {
    const option = (name) => argv.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3);
    // `--all` is the check of the whole tree: every project, no diff and no base, so the suites that read
    // the base take everything rather than the empty diff of a branch with itself.
    const all = argv.includes('--all');
    const files = option('files');
    const base = all ? undefined : (option('base') ?? (files ? undefined : 'origin/main'));
    const head = option('head') ?? 'HEAD';

    if (argv.includes('--print-base')) {
        console.log(base ?? 'none');

        return 0;
    }
    for (const ref of [base, base && head].filter(Boolean)) {
        if (!readable(ref)) {
            console.error(`test-affected: ${ref} is not readable here: fetch it or name another base`);

            return 1;
        }
    }
    let projects;
    if (all) {
        projects = JSON.parse(run('pnpm', ['exec', 'nx', 'show', 'projects', '--json']) || '[]').sort();
    } else {
        const changed = files ? files.split(',') : run('git', ['diff', '--no-renames', '--name-only', `${base}...${head}`]).split('\n');
        const code = codePaths(changed.map((path) => path.trim()));
        if (code.length === 0) {
            console.log('только тексты: целей нет');

            return 0;
        }
        const byFiles = nxProjects([`--files=${code.join(',')}`]);
        const byBase = base && !files ? nxProjects([`--base=${base}`, `--head=${head}`]) : undefined;
        projects = affectedProjects(byFiles, byBase);
    }
    const found = affectedCommands(projects, graphTargets());
    const tasks = found.tasks;
    // `--skip-nx-cache`: every target is computed anew, never taken from the cache shared with the copies.
    const commands = argv.includes('--skip-nx-cache') ? found.commands.map((command) => `${command} --skip-nx-cache`) : found.commands;

    if (argv.includes('--print-tasks')) {
        console.log(tasks.length > 0 ? tasks.join('\n') : 'целей нет');

        return 0;
    }
    if (argv.includes('--print-commands')) {
        if (commands.length > 0) console.log(commands.join('\n'));

        return 0;
    }
    const env = { ...process.env, ...(base ? { RT_AFFECTED_BASE: base, RT_AFFECTED_HEAD: head, RT_SUITES_BASE: base } : {}) };
    for (const command of commands) {
        console.log(`test-affected: ${command}`);
        const started = Date.now();
        const status = spawnSync('sh', ['-c', command], { stdio: 'inherit', env }).status;
        console.log(`test-affected: code ${status}, ${Math.round((Date.now() - started) / 1000)} s`);
        if (status !== 0) return status ?? 1;
    }
    if (commands.length === 0) console.log('целей нет');

    return 0;
}

// Compared as URLs of the real path: a path with a space, a non-Latin letter or a link must still run.
if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href)
    process.exitCode = main(process.argv.slice(2));
