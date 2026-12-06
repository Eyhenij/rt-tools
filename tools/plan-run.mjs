// rt-kit v0.45.1 · checks/plan-run.mjs · f418768bcc8d · правится надстройкой, не здесь
/**
 * The canonical run of a plan by `qa-engineer`: what the plan says about the code, measured before the
 * owner sees it. Runs in place and writes nothing; a file of the tree or of the marks that changed during
 * the run is named `DIRTY`, and the run is no proof.
 *
 *   runPlanText({ text, hash, steps, expect, root, marksDir, limitMs })
 *        → the lines of the run: `MODULE <ref> ok|new|broken`, `STEP <n> red|green · <last line>`,
 *          `SUITE <path> green|red|new`, `DIRTY <path>`, then `PLAN-RUN-END <H> 1/1`, with ` timeout`
 *          when the limit ran out. The Input suites run first and once, through `checkRunner`.
 *
 * Red step checks count as measured: before the code they are red by design.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { compareExpected } from './flow-data.mjs';
import { runCheck } from './flow-step.mjs';

/** The run of a plan holds no longer than this: the host moves a role's call to the background after 180 s. */
export const PLAN_RUN_LIMIT_MS = 170_000;

/** The run of a suite inside a step check: `VERBOSE=1 bash <suite> 2>&1`. */
const SUITE_CALL = /VERBOSE=1 bash (['"]?)([^\s'"]+)\1 2>&1/g;

/**
 * One entry of the checks of a plan for `plan-run` and `plan-red`: `suite(path)` runs an Input suite once as
 * `VERBOSE=1 bash <suite> 2>&1` and keeps its output in a file; `step(command)` runs a step check in which
 * every call of a kept suite is replaced by `bash <replay script>`, a plain command an assignment may stand
 * before and a quoted `bash -c` may hold: bash itself joins the rest, so
 * `pipefail`, `||` and `;` give what the whole check gives. Every run carries `ms`; `deadline` is the
 * moment the whole run ends; `dispose()` removes the kept outputs.
 */
export function checkRunner({ root = process.cwd(), deadline }) {
    const kept = new Map();
    const holder = mkdtempSync(join(tmpdir(), 'rt-plan-run-'));
    const left = () => Math.max(deadline - Date.now(), 1);
    const timed = (run) => {
        const start = Date.now();
        return { ...run(), ms: Date.now() - start };
    };
    return {
        suite(path) {
            const run = timed(() => runCheck(`VERBOSE=1 bash ${JSON.stringify(path)} 2>&1`, left(), root));
            // The replay is a script with a plain path: no quote and no dollar sign to break a quoted `bash -c` around the call.
            if (!run.timedOut && !/[\s'"$\\]/.test(holder)) {
                const file = join(holder, `${kept.size}.out`);
                const script = join(holder, `replay-${kept.size}.sh`);
                writeFileSync(file, run.output);
                writeFileSync(script, `cat ${file}\nexit ${run.code ?? 1}\n`);
                kept.set(path, script);
            }
            return run;
        },
        step(command) {
            const replayed = command.replace(SUITE_CALL, (call, quote, path) => (kept.has(path) ? `bash ${kept.get(path)}` : call));
            return timed(() => runCheck(replayed, left(), root));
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
    if (marksDir) for (const name of ['steps', 'approval']) walk(join(marksDir, name), `.git/rt-kit/${name}/`);
    const legacy = marksDir && join(marksDir, 'approval-legacy.json');
    if (legacy && existsSync(legacy)) files.set('.git/rt-kit/approval-legacy.json', `mark ${statSync(legacy).size} ${statSync(legacy).mtimeMs}`);
    return files;
}

const changed = (before, after) => [...new Set([...before.keys(), ...after.keys()])].filter((path) => before.get(path) !== after.get(path)).sort();

/** The test suites the Input row names. */
export const suitesOf = (text) => refsOf(rowOf(text, ['Input', 'Вход'])).filter(({ path }) => /\.test\.sh$/.test(path));

export function runPlanText({ text, hash, steps, expect, root = process.cwd(), marksDir = null, limitMs = PLAN_RUN_LIMIT_MS }) {
    const lines = [];
    const suiteLines = [];
    const deadline = Date.now() + limitMs;
    const runner = checkRunner({ root, deadline });
    let timeout = false;
    const before = snapshot(root, marksDir);
    for (const ref of refsOf(rowOf(text, ['Modules', 'Модули']))) lines.push(moduleLine(ref, root));
    // The suites first: the step checks over them read the kept output instead of a run of their own.
    try {
    for (const { path } of suitesOf(text)) {
        if (!existsSync(join(root, path))) {
            suiteLines.push(`SUITE ${path} new`);
            continue;
        }
        const run = runner.suite(path);
        if (run.timedOut || Date.now() >= deadline) {
            timeout = true;
            break;
        }
        suiteLines.push(`SUITE ${path} ${run.code === 0 ? 'green' : 'red'}`);
    }
    for (const step of timeout ? [] : steps.ofPlan(text)) {
        if (!step.command) continue;
        const run = Date.now() < deadline ? runner.step(step.command) : { timedOut: true };
        if (run.timedOut) {
            timeout = true;
            break;
        }
        const green = compareExpected(expect, step.expected, run.code, run.output)?.matched === true;
        lines.push(`STEP ${step.number} ${green ? 'green' : 'red'} · exit ${run.code}, ${run.output.trim().split('\n').pop() ?? ''}`);
    }
    } finally {
        runner.dispose();
    }
    lines.push(...suiteLines);
    for (const path of changed(before, snapshot(root, marksDir))) lines.push(`DIRTY ${path}`);
    lines.push(`PLAN-RUN-END ${hash} 1/1${timeout ? ' timeout' : ''}`);
    return lines;
}
