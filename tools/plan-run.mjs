// rt-kit v0.50.0 · checks/plan-run.mjs · da5a2d55e15f · правится надстройкой, не здесь
/**
 * The canonical run of a plan by `qa-engineer`: what the plan says about the code, measured before the
 * owner sees it. Runs in place and writes nothing; a file of the tree or of the marks that changed during
 * the run is named `DIRTY`, and the run is no proof.
 *
 *   runPlanText({ text, hash, steps, expect, root, marksDir, limitMs })
 *        → a promise of the lines of the run: `MODULE <ref> ok|new|broken`, `STEP <n> red|green · <last line>`,
 *          `SUITE <path> green|red|new|timeout` — the suites side by side, `STEP <n> timeout` where the limit
 *          ran out on a step, `DIRTY <path>`, then `PLAN-RUN-END <H> 1/1`, with ` timeout` when it did. The
 *          Input suites run first, side by side and once, through `checkRunner`; the steps read their output.
 *   checkRunner({ root, limitMs | deadline }) → { suites(paths), step(command, name), overrun(), dispose() }
 *   suitesOf(text) → the test suites of the Input row
 *
 * Red step checks count as measured: before the code they are red by design.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { compareExpected } from './flow-data.mjs';
import { replacedCheck, runCheckAsync } from './flow-step.mjs';

/** The run of a plan holds no longer than this: under the 180 s after which the host sends a call to the background. */
export const PLAN_RUN_LIMIT_MS = 150_000;

/** The run of a suite inside a step check: `VERBOSE=1 bash <suite> 2>&1`. */
const SUITE_CALL = /VERBOSE=1 bash (['"]?)([^\s'"]+)\1 2>&1/g;

/**
 * One entry of the checks of a plan for `plan-run` and `plan-red`. `suites(paths)` runs the Input suites side by
 * side, each once, as `VERBOSE=1 bash <suite> 2>&1`, and keeps output and code. `step(command)` runs a step check
 * in which every call of a kept suite is replaced by `bash <replay script>`: bash itself joins the rest, so
 * `pipefail`, `||` and `;` give what the whole check gives. A run carries `ms` and ends by `deadline`; the limit
 * kills its whole group. `overrun()` names a run past the deadline and its longest suite or step, else null;
 * `dispose()` removes the kept outputs.
 */
export function checkRunner({ root = process.cwd(), limitMs = null, deadline = Date.now() + limitMs }) {
    const [kept, times, begun] = [new Map(), [], Date.now()];
    const holder = mkdtempSync(join(tmpdir(), 'rt-plan-run-'));
    const left = () => Math.max(deadline - Date.now(), 1);
    const timed = async (command, name) => {
        const start = Date.now();
        const run = { ...(await runCheckAsync(command, left(), root)), ms: Date.now() - start };
        return times.push([name, run.ms]), run;
    };
    const suite = async (path, at) => {
        const run = await timed(`VERBOSE=1 bash ${JSON.stringify(path)} 2>&1`, `suite ${path}`);
        // The replay is a script with a plain path: no quote and no dollar sign to break a quoted `bash -c` around the call.
        if (!run.timedOut && !/[\s'"$\\]/.test(holder)) {
            const file = join(holder, `${at}.out`);
            const script = join(holder, `replay-${at}.sh`);
            writeFileSync(file, run.output);
            writeFileSync(script, `cat ${file}\nexit ${run.code ?? 1}\n`);
            kept.set(path, script);
        }
        return { path, ...run };
    };
    return {
        suites: (paths) => Promise.all(paths.map(suite)),
        step: (command, name = 'a step') => timed(command.replace(SUITE_CALL, (call, quote, path) => (kept.has(path) ? `bash ${kept.get(path)}` : call)), name),
        overrun() {
            const [name, ms] = times.reduce((most, one) => (one[1] > most[1] ? one : most), ['nothing', 0]);
            const [took, limit] = [Date.now() - begun, limitMs ?? deadline - begun];
            return took <= limit ? null : `run took ${Math.round(took / 1000)} s, longer than the run limit ${limit / 1000} s — the longest is ${name}, ${Math.round(ms / 1000)} s`;
        },
        dispose: () => rmSync(holder, { recursive: true, force: true }),
    };
}

/** The cells of a table row whose first cell is one of the names, or null. */
const rowOf = (text, names) => {
    const line = String(text).split('\n').find((row) => names.some((name) => new RegExp(`^\\|\\s*${name}\\s*\\|`).test(row)));
    return line ?? null;
};

/** The `path:symbol` and `path` references of a row: a backticked token with a slash. */
const refsOf = (row) =>
    [...String(row ?? '').matchAll(/`([^`\s]+\/[^`\s]+)`/g)].map(([, ref]) => {
        const at = ref.lastIndexOf(':');
        return at > 0 && /^[A-Za-z_$][\w$]*$/.test(ref.slice(at + 1)) ? { path: ref.slice(0, at), symbol: ref.slice(at + 1), ref } : { path: ref, symbol: null, ref };
    });

/** Whether a file of code parses: `node --check` for a module, `bash -n` for a shell file. */
const parses = (file) => {
    const tool = /\.(?:mjs|cjs|js)$/.test(file) ? ['node', ['--check', file]] : /\.sh$/.test(file) ? ['bash', ['-n', file]] : null;
    return !tool || spawnSync(tool[0], tool[1], { encoding: 'utf8' }).status === 0;
};

function moduleLine({ path, symbol, ref }, root) {
    const file = join(root, path);
    if (!existsSync(file) || statSync(file).isDirectory()) return `MODULE ${ref} new`;
    if (!parses(file)) return `MODULE ${ref} broken`;
    if (!symbol) return `MODULE ${ref} ok`;
    return new RegExp(`(?<![\\w$])${symbol.replace(/\$/g, '\\$')}(?![\\w$])`).test(readFileSync(file, 'utf8')) ? `MODULE ${ref} ok` : `MODULE ${ref} new`;
}

/** What the run must leave unchanged: the status of the tree and the files of the marks, size and time. */
function snapshot(root, marksDir) {
    const status = spawnSync('git', ['status', '--porcelain=v1', '--untracked-files=all'], { cwd: root, encoding: 'utf8' }).stdout ?? '';
    const files = new Map(
        status
            .split('\n')
            .filter(Boolean)
            .map((line) => [line.slice(3), line.slice(0, 2)])
    );
    for (const [path, mode] of files) {
        const full = join(root, path);
        if (existsSync(full) && statSync(full).isFile()) files.set(path, `${mode} ${statSync(full).size} ${statSync(full).mtimeMs}`);
    }
    const walk = (dir, prefix) => {
        if (!dir || !existsSync(dir)) return;
        for (const name of readdirSync(dir)) {
            const full = join(dir, name);
            const stat = statSync(full);
            if (stat.isDirectory()) walk(full, `${prefix}${name}/`);
            else files.set(`${prefix}${name}`, `mark ${stat.size} ${stat.mtimeMs}`);
        }
    };
    // Only the marks a run could forge: the hooks of a live session write the rest of the directory.
    if (marksDir) for (const name of ['steps', 'approval', 'ready']) walk(join(marksDir, name), `.git/rt-kit/${name}/`);
    const legacy = marksDir && join(marksDir, 'approval-legacy.json');
    if (legacy && existsSync(legacy)) files.set('.git/rt-kit/approval-legacy.json', `mark ${statSync(legacy).size} ${statSync(legacy).mtimeMs}`);
    return files;
}

const changed = (before, after) => [...new Set([...before.keys(), ...after.keys()])].filter((path) => before.get(path) !== after.get(path)).sort();

/** The test suites the Input row names. */
export const suitesOf = (text) => refsOf(rowOf(text, ['Input', 'Вход'])).filter(({ path }) => /\.test\.sh$/.test(path));

export async function runPlanText({ text, hash, steps, expect, root = process.cwd(), marksDir = null, limitMs = PLAN_RUN_LIMIT_MS }) {
    const lines = [];
    const deadline = Date.now() + limitMs;
    const runner = checkRunner({ root, deadline });
    const before = snapshot(root, marksDir);
    for (const ref of refsOf(rowOf(text, ['Modules', 'Модули']))) lines.push(moduleLine(ref, root));
    // A step replaced in the progress runs its replacement: the effective text carries the line under its last «Revisions».
    const parts = String(text).split(/^## Revisions$/m);
    const revisions = parts.length > 1 ? parts.at(-1) : '';
    const suiteLines = [];
    let ranOut = null;
    try {
        // The suites first, side by side and once: the step checks over them read the kept output.
        const standing = suitesOf(text).filter(({ path }) => existsSync(join(root, path)) || !suiteLines.push(`SUITE ${path} new`));
        for (const run of await runner.suites(standing.map(({ path }) => path))) suiteLines.push(`SUITE ${run.path} ${run.timedOut ? 'timeout' : run.code === 0 ? 'green' : 'red'}`);
        const suitesOut = suiteLines.some((line) => line.endsWith(' timeout'));
        for (const step of suitesOut ? [] : steps.ofPlan(text).map((planned) => ({ ...planned, ...replacedCheck(revisions, planned.number, planned) }))) {
            if (!step.command) continue;
            const run = Date.now() < deadline ? await runner.step(step.command, `step ${step.number}`) : { timedOut: true };
            if (run.timedOut) {
                ranOut = `STEP ${step.number} timeout`;
                break;
            }
            const green = compareExpected(expect, step.expected, run.code, run.output)?.matched === true;
            lines.push(`STEP ${step.number} ${green ? 'green' : 'red'} · exit ${run.code}, ${run.output.trim().split('\n').pop() ?? ''}`);
        }
    } finally {
        runner.dispose();
    }
    if (ranOut) lines.push(ranOut);
    lines.push(...suiteLines);
    const timedOut = lines.some((line) => /^(?:STEP|SUITE) \S+ timeout$/.test(line));
    for (const path of changed(before, snapshot(root, marksDir))) lines.push(`DIRTY ${path}`);
    lines.push(`PLAN-RUN-END ${hash} 1/1${timedOut ? ' timeout' : ''}`);
    return lines;
}
