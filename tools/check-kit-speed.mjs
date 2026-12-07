#!/usr/bin/env node
/**
 * Скорость движка кита: время событий через разложенный вход `.claude/hooks/dispatch.sh` и бинарник,
 * накладные расходы диспетчера и счёт процессов node, `jq` и `sed`, против порогов таблицы эпика
 * `tools/kit-speed-threshold.json`. Пороги команда только читает: режима записи у неё нет.
 *
 *   pnpm run check:kit-speed                    все строки таблицы
 *   pnpm run check:kit-speed -- --row overhead  только названные строки, флаг повторяется
 *   pnpm run check:kit-speed -- --count         процессы одного диспетчера, нагрузку не смотрит
 *
 * Событие запускается раз без замера, затем пять раз; его время — медиана пяти. Бинарник пишет
 * старт и выход каждой ветки в файл `RT_KIT_SPEED_LOG`, и накладные расходы — время события минус
 * ветки. На машине, где средняя нагрузка минуты не ниже числа ядер, строки времени красные и
 * называют нагрузку. Строки наборов хуков читают последний записанный прогон и наборы не запускают.
 * Код 0 — каждая судимая строка измерена и не выше порога.
 */
import { spawnSync } from 'node:child_process';
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { cpus, loadavg, tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROWS = JSON.parse(readFileSync(join(HERE, 'kit-speed-threshold.json'), 'utf8')).rows;
const ROOT = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const TEST = Boolean(process.env.RT_KIT_TEST);
const HELPERS = ['dispatch.sh', 'utf8.sh', 'time-limit.sh', 'facts.sh', 'deny-tail.sh', 'binary.sh'];

/** The input of an event as the agent gives it. */
function inputOf(event, cwd) {
    const base = { session_id: 'kit-speed', hook_event_name: event, cwd };
    if (event === 'PreToolUse') return { ...base, tool_name: 'Bash', tool_input: { command: 'ls' } };
    if (event === 'Edit') return { ...base, hook_event_name: 'PreToolUse', tool_name: 'Edit', tool_input: { file_path: join(cwd, 'README.md') } };
    if (event === 'SessionStart') return { ...base, source: 'startup' };
    return { ...base, stop_hook_active: false };
}

/** One run of the entry: seconds by the clock and the seconds its branches took. */
function runOnce(entry, event, cwd, env = {}) {
    const log = join(mkdtempSync(join(tmpdir(), 'kit-speed-')), 'branches.log');
    const name = event === 'Edit' ? 'PreToolUse' : event;
    const started = process.hrtime.bigint();
    spawnSync('bash', [entry, name], { cwd, input: JSON.stringify(inputOf(event, cwd)), env: { ...process.env, ...env, RT_KIT_SPEED_LOG: log } });
    const total = Number(process.hrtime.bigint() - started) / 1e9;
    const open = new Map();
    let branches = 0;
    for (const line of existsSync(log) ? readFileSync(log, 'utf8').split('\n') : []) {
        const [branch, what, at] = line.split('\t');
        if (what === 'start') open.set(branch, Number(at));
        if (what === 'exit' && open.has(branch)) branches += Number(at) - open.get(branch);
    }
    rmSync(dirname(log), { recursive: true, force: true });
    return { total, overhead: Math.max(0, total - branches) };
}

const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

/** The median of five runs after one unmeasured. */
function measure(entry, event, cwd) {
    runOnce(entry, event, cwd);
    const runs = Array.from({ length: 5 }, () => runOnce(entry, event, cwd));
    return { total: median(runs.map((r) => r.total)), overhead: median(runs.map((r) => r.overhead)) };
}

/** Stand-in programs `node`, `jq`, `sed` first in `PATH`: each records its start and runs the real one. */
function standIns(dir, log) {
    mkdirSync(dir, { recursive: true });
    for (const name of ['node', 'jq', 'sed']) {
        const real = (process.env.PATH ?? '').split(delimiter).map((d) => join(d, name)).find((p) => existsSync(p));
        if (!real) continue;
        writeFileSync(join(dir, name), `#!/bin/sh\nprintf '%s\\t%s\\t%s\\n' "${name}" "\${RT_KIT_PROBE:-}" "$*" >>'${log}'\nexec '${real}' "$@"\n`);
        chmodSync(join(dir, name), 0o755);
    }
    return `${dir}${delimiter}${process.env.PATH}`;
}

/**
 * The starts the stand-ins recorded over the events. Only a session start probes the commands anew, so
 * only its probes are printed apart; a probe on any other event is a start the stored probes failed to spare.
 */
function countOver(entry, cwd, events, warm) {
    const dir = mkdtempSync(join(tmpdir(), 'kit-count-'));
    const log = join(dir, 'starts.log');
    const path = standIns(join(dir, 'bin'), log);
    const env = { PATH: path, CLAUDE_PROJECT_DIR: cwd, RT_KIT_BIN: process.env.RT_KIT_BIN || join(ROOT, '.claude/rt-kit/bin/rt-kit') };
    runOnce(entry, warm, cwd, env);
    // The binary marks its probes by `RT_KIT_PROBE`; the stand-in writes the mark in the second field.
    const probe = (line) => line.split('\t')[1] === '1';
    let counted = 0;
    let probes = 0;
    for (const event of events) {
        rmSync(log, { force: true });
        runOnce(entry, event, cwd, env);
        const starts = existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter(Boolean) : [];
        const apart = event === 'SessionStart' ? starts.filter(probe).length : 0;
        probes += apart;
        counted += starts.length - apart;
    }
    rmSync(dir, { recursive: true, force: true });
    return { counted, probes };
}

/** A copy of the entry of this tree with branches that start nothing: the dispatcher alone. */
function dispatcherAlone() {
    const root = mkdtempSync(join(tmpdir(), 'kit-alone-'));
    const hooks = join(root, '.claude/hooks');
    mkdirSync(join(root, '.claude/rt-kit'), { recursive: true });
    mkdirSync(hooks, { recursive: true });
    for (const file of HELPERS) cpSync(join(ROOT, '.claude/hooks', file), join(hooks, file));
    for (const event of ['PreToolUse', 'Stop', 'SessionStart']) {
        writeFileSync(join(hooks, `zz-${event.toLowerCase()}.sh`), `#!/usr/bin/env bash\n# rt-hook: ${event}\n:\n`);
    }
    return { root, entry: join(hooks, 'dispatch.sh') };
}

/** The last recorded run of a hook suite: `{ seconds, at }`, else `null`. */
function suiteRun(id) {
    const file = process.env.RT_KIT_SUITE_RUNS || join(ROOT, '.claude/rt-kit/cache/suite-runs.json');
    try {
        const run = JSON.parse(readFileSync(file, 'utf8'))[id];
        return typeof run?.seconds === 'number' ? run : null;
    } catch {
        return null;
    }
}

function load() {
    const number = (name, fallback) => (TEST && process.env[name] !== undefined ? Number(process.env[name]) : fallback);
    return { load: number('RT_KIT_LOAD', loadavg()[0]), cores: number('RT_KIT_CORES', cpus().length) };
}

/** Every row judged: its value, whether it is measured, and the word on it. */
function judge(ids, onlyCount) {
    const lines = [];
    let red = false;
    const say = (row, value, note = '') => {
        const fits = value !== null && value <= row.threshold;
        red ||= !fits;
        const shown = value === null ? 'not measured' : row.unit === 's' ? `${value.toFixed(3)} s` : String(value);
        lines.push(`${row.id}: ${shown}${note} against ${row.threshold} ${row.unit} — ${fits ? 'ok' : 'red'} · ${row.title}`);
    };
    if (onlyCount) {
        const alone = dispatcherAlone();
        const { counted, probes } = countOver(alone.entry, alone.root, ['PreToolUse', 'Stop', 'SessionStart'], 'PreToolUse');
        rmSync(alone.root, { recursive: true, force: true });
        red = counted > 0;
        lines.push(`count: ${counted} node, jq, sed started by the dispatcher alone on a tool call, an end of a turn and a session start (probes of the commands at the start: ${probes}) against 0 — ${red ? 'red' : 'ok'}`);
        return { lines, red };
    }
    const machine = load();
    const loaded = machine.load >= machine.cores;
    const entry = join(ROOT, '.claude/hooks/dispatch.sh');
    for (const row of ROWS.filter((r) => ids.length === 0 || ids.includes(r.id))) {
        if (row.id.startsWith('suites-')) {
            const run = suiteRun(row.id);
            say(row, run?.seconds ?? null, run ? ` (run of ${run.at})` : ' — no recorded run of the suite');
        } else if (row.id === 'count') {
            say(row, countOver(entry, ROOT, ['PreToolUse', 'Edit', 'Stop'], 'PreToolUse').counted, ' over the branches of the tree');
        } else if (row.id === 'push') {
            say(row, null, ' — the push branches run the push set itself, measured by a later task of the epic');
        } else if (loaded) {
            red = true;
            lines.push(`${row.id}: red — the machine is loaded: load ${machine.load} on ${machine.cores} cores, no time is judged · ${row.title}`);
        } else if (row.id === 'overhead') {
            const busy = measure(entry, 'PreToolUse', ROOT);
            say(row, busy.overhead, ' on PreToolUse on Bash');
            say(row, measure(entry, 'KitSpeed', ROOT).total, ' — an event no branch stands on, whole');
        } else {
            say(row, measure(entry, { bash: 'PreToolUse', edit: 'Edit', stop: 'Stop' }[row.id], ROOT).total);
        }
    }
    return { lines, red };
}

const args = process.argv.slice(2);
const ids = args.flatMap((a, i) => (a === '--row' && args[i + 1] ? [args[i + 1]] : []));
const unknown = ids.filter((id) => !ROWS.some((r) => r.id === id));
if (unknown.length > 0) {
    console.error(`check:kit-speed: no row ${unknown.join(', ')}; rows: ${ROWS.map((r) => r.id).join(', ')}`);
    process.exit(2);
}
const { lines, red } = judge(ids, args.includes('--count'));
for (const line of lines) console.log(line);
process.exit(red ? 1 : 0);
