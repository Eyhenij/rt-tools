#!/usr/bin/env node
// rt-kit v0.52.0 · checks/task-flow-script.mjs · cf8bcb6e3ff5 · правится надстройкой, не здесь
/**
 * The engine of the task flow: reads the description `flow.js` through the model and answers about
 * the scenario. The description lies next to the engine as `task-flow/flow.js` where the engine is
 * laid out, and as `../task-flow/flow.js` in the package; `--flow <path>` names another one.
 *
 *   node task-flow-script.mjs states   the states of the scenario in their order, a line each:
 *                                      `<n>. <title> — <action> (<pattern>)`
 *   node task-flow-script.mjs measure  the measured state of the checked-out branch, its action and
 *                                      the exits read up to it; `--json` prints one object with
 *                                      `state`, `index`, `reason`, `exits`, `action`, `pattern`
 *   node task-flow-script.mjs rules    the key of the measured state, its pattern and its rules, a line each
 *   node task-flow-script.mjs step N.M  runs the check of that step of the plan, prints
 *                                      `ожидалось … · получено … · совпало|не совпало` and writes the
 *                                      mark of a matched step; exits 0 on a match, 1 otherwise
 *   node task-flow-script.mjs step N    the steps of stage N with no green mark, side by side; marks the
 *                                      matched in the order of the plan, up to the first that did not
 *   node task-flow-script.mjs step --done  the same for every step the progress marks done
 *   node task-flow-script.mjs step --done --pr  the rerun before a PR opens: a taken-apart folder
 *                                      comes back from the history for the run, a check that
 *                                      changes a tracked file does not match
 *   node task-flow-script.mjs plan-check <plan.md>  names every check of the plan in no known
 *                                      form or that is a command of the work; exits 1 on any
 *   node task-flow-script.mjs plan-red  runs every check of the plan of the branch and writes the
 *                                      approval mark when all are red and the owner approved after
 *                                      both roles; the record of the conversation is named by
 *                                      `RT_FLOW_TRANSCRIPT`
 *   node task-flow-script.mjs guard    reads the input of a hook before Edit, Write, MultiEdit or a
 *                                      shell command from stdin and prints the reason of a refusal,
 *                                      or nothing — the hook `flow-step-guard.sh` calls it
 *
 * The tree override `.claude/rt-kit/overrides/task-flow/flow.js` is merged with the description
 * key by key when it lies in the tree and no `--flow` is named; `--override <path>` names another
 * one. `measure` prints every key the override removed, with its reason.
 *
 * A description that does not build is named with its reason, and the engine exits 1: a scenario
 * read from a broken description would measure what nobody wrote.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { evaluateCondition } from './flow-condition.mjs';
import { runForecast } from './flow-forecast.mjs';
import { judgeCall } from './flow-guard.mjs';
import { callOf, guardContext } from './flow-guard-run.mjs';
import { isWriteCommand, saysStop } from './flow-data.mjs';
import { FlowModelError, buildModel } from './flow-model.mjs';
import { readProfile } from './flow-profile.mjs';
import { monitorVerdict } from './flow-monitor.mjs';
import { overridePath, removedLines } from './flow-override.mjs';
import { holdsOf, planAskInput, planProblems, readRecord, runPlanRed } from './flow-plan.mjs';
import { runDriftCommand } from './plan-drift.mjs';
import { runPlanCommand } from './plan-commands.mjs';
import { plansDirOf } from './plan-epic.mjs';
import { runStage } from './flow-stage.mjs';
import { planOfBranch } from './flow-plan-of.mjs';
import { runStepCommand } from './flow-step.mjs';
import { FlowSyntaxError } from './flow-syntax.mjs';
import { currentStep, decide, holdReason, menuCause, menuOptions, nightAction, stageStep, stopHold } from './flow-verdict.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
// The history source puts a taken-apart folder back; it lies next to the laid-out engine, one level up in the package.
const history = await import(pathToFileURL([join(HERE, 'task-flow/source/git.mjs'), join(HERE, '../task-flow/source/git.mjs')].find((path) => existsSync(path))).href);
const frozenCopy = await import(pathToFileURL([join(HERE, 'task-flow/source/frozen.mjs'), join(HERE, '../task-flow/source/frozen.mjs')].find((path) => existsSync(path))).href);

/** Where the description lies: next to the laid-out engine, or in the package. */
export function flowPath(given) {
    if (given) return given;
    const laid = join(HERE, 'task-flow', 'flow.js');
    return existsSync(laid) ? laid : join(HERE, '..', 'task-flow', 'flow.js');
}

/** The lines of `states`. */
export function stateLines(model) {
    return model.states.map((s, i) => `${i + 1}. ${s.title} — ${s.action ?? ''} (${s.pattern ?? ''})`);
}

/** The lines of `rules`: the key of the measured state, its pattern, then its rules; «end» when the scenario is over. */
export function rulesLines(model, result) {
    const state = model.states[result.index - 1];
    if (result.state === null || !state) return ['end'];
    // A reason beside a state is a doubt: the hosting was silent, and the state is only the first unknown one.
    if (result.reason) return [];
    return [...new Set([state.key, ...(state.pattern ? [state.pattern] : []), ...(state.rules ?? [])])];
}

/** A read the hosting did not answer twice: the error a source throws carries this name. */
const SILENT = 'HostSilent';

/** What the measurers of an exit with the capability `gaps` name. */
function gapsOf(model, exit, measured) {
    const named = new Set([...JSON.stringify(exit).matchAll(/measure\.(\w+)\./g)].map(([, entry]) => entry));
    const gaps = (model.measures ?? []).filter(({ entry, caps }) => named.has(entry) && caps?.gaps).flatMap(({ entry }) => measured(`measure.${entry}.gaps`));
    return gaps.length > 0 ? { gaps } : {};
}

/**
 * The measured state: the first state whose exit is known to be unmet. An exit the hosting could not
 * answer is unknown and is passed over, and the exits after it are measured. With no unmet exit and
 * an unknown one, the measured state is the first unknown, and the reason is the silent hosting.
 * With every exit met, the scenario is over.
 *
 * `read(name)` answers a measurer result by its reference and may throw `HostSilent`; a result is
 * read once per measurement. Returns `{ state, index, reason, exits }`, `exits` mapping a state key
 * to `true`, `false` or `'unknown'`, and `gaps` — the lines an unmet exit says why by, when it has any.
 */
export function measureStates(model, read) {
    const cache = new Map();
    const measured = (name) => {
        if (!cache.has(name)) cache.set(name, read(name));
        return cache.get(name);
    };
    const exits = {};
    let firstUnknown = null;
    // What the hosting said when it did not answer: a refusal of its settings reads the same as
    // silence, and the line names it so the cause is not guessed.
    let hosting = null;
    for (const [index, state] of model.states.entries()) {
        let met;
        try {
            met = evaluateCondition(state.exit, measured);
        } catch (error) {
            if (error?.name !== SILENT) throw error;
            exits[state.key] = 'unknown';
            firstUnknown ??= index;
            hosting ??= String(error.message ?? '').split('\n')[0].trim() || null;
            continue;
        }
        exits[state.key] = met;
        if (!met) return { state: state.title, index: index + 1, reason: null, ...(hosting && { hosting }), exits, ...gapsOf(model, state.exit, measured) };
    }
    if (firstUnknown !== null) {
        return { state: model.states[firstUnknown].title, index: firstUnknown + 1, reason: 'the hosting did not answer twice', ...(hosting && { hosting }), exits };
    }
    return { state: null, index: model.states.length + 1, reason: 'the end of the scenario', exits };
}

/**
 * The sources of a description by name. Every module is loaded first; a source is opened when it is
 * first asked for, so a source not written yet throws only where it is needed. `given` maps a source
 * name to an opened source and replaces its module.
 */
export async function openSources(model, base, given = {}) {
    const modules = {};
    for (const s of model.sources) {
        if (!(s.entry in given)) modules[s.entry] = await import(pathToFileURL(join(base, s.file)).href);
    }
    const opened = { ...given };
    // A source over other sources, `openOver`, is opened over the ones given: the doubles of a suite reach it.
    const get = (name) => {
        if (!(name in opened)) opened[name] = modules[name].openOver ? modules[name].openOver(get) : modules[name].open();
        return opened[name];
    };
    return get;
}

/**
 * The reader of measurer results over the sources of a description. Every module is loaded first,
 * so the measurement itself stays synchronous.
 */
export async function openReaders(model, base, given = {}) {
    const source = await openSources(model, base, given);
    const modules = {};
    for (const m of model.measures) modules[m.entry] = await import(pathToFileURL(join(base, m.file)).href);
    const data = { words: model.words, expect: model.expect, rules: { saysStop, isWriteCommand } };
    const caps = new Map(model.measures.map((m) => [m.entry, m.caps]));
    return (name) => {
        const [, entry, cap] = name.split('.');
        const ports = Object.fromEntries(Object.entries(caps.get(entry)[cap]).map(([port, ref]) => [port, source(ref.path[1])]));
        return modules[entry][cap](ports)(data);
    };
}

const MARK = { true: 'met', false: 'unmet', unknown: 'unknown' };

/** The lines of `measure`: the measured state, what it waits for and the exits read. At night the action is the night one. */
export function measureLines(model, result, night = null) {
    const total = model.states.length;
    const lines = [];
    if (result.state === null) lines.push(`state: the end of the scenario (${total} of ${total} met)`);
    else {
        const state = model.states[result.index - 1];
        lines.push(`state: ${result.state} (${result.index} of ${total})`);
        lines.push(`next: ${nightAction(state, night)} (${state.pattern ?? ''})`);
        if (result.reason) lines.push(`reason: ${result.reason}`);
        if (result.hosting) lines.push(`hosting: ${result.hosting}`);
        lines.push(...(result.gaps ?? []).map((gap) => `not held: ${gap}`));
    }
    for (const [i, s] of model.states.entries()) {
        if (!(s.key in result.exits)) break;
        lines.push(`  ${i + 1}. ${s.title}: ${MARK[String(result.exits[s.key])]}`);
    }
    return lines;
}

/** The JSON of `measure --json`: the measured state with its action and pattern. */
export function measureJson(model, result, night = null) {
    const state = result.state === null ? null : model.states[result.index - 1];
    return { ...result, action: nightAction(state, night) || null, pattern: state?.pattern ?? null };
}

const USAGE = 'usage: node task-flow-script.mjs states | measure [--json] | rules | step <N.M>|<N>|--done [--pr] | plan-check <plan.md> | plan-claims <plan.md> [--at <sha>] | plan-red | restore | guard | verdict | stop | stop-call | monitor-call | night-call | ask-call | plan-drift-call [--branch <name>] [--push] | plan-diff-read [--part N] | forecast --days N [--until <date>] [--per-mille] [--guard]  [--flow <flow.js>]';

/**
 * What the guard guards: where the task folders and the epic plans lie, the tree override, and the
 * description with its engine — in the package and laid out.
 */
export const GUARD_SETTINGS = {
    tasksDir: process.env.RT_FLOW_TASKS_DIR || 'docs/tasks',
    plansDir: process.env.RT_FLOW_PLANS_DIR || plansDirOf(process.cwd()),
    overridePath: '.claude/rt-kit/overrides/task-flow/flow.js',
    protectedPaths: [
        '^projects/agent-kit/assets/task-flow/',
        '^tools/task-flow/',
        '(?:^|/)task-flow-script\\.mjs$',
        '^projects/agent-kit/assets/checks/flow-[\\w-]+\\.mjs$',
        '^tools/flow-[\\w-]+\\.mjs$',
        // The plan gate: its engine files, the legacy marks it lists once, and the role records it reads.
        '(?:^projects/agent-kit/assets/checks/|^tools/)plan-[\\w-]+\\.mjs$',
        '(?:^|/)rt-kit/approval-legacy\\.json$',
        '/subagents/agent-[\\w-]+\\.(?:jsonl|meta\\.json)$',
    ],
};

/** The verdict of the guard on the hook input from stdin: the reason of a refusal, or null. */
async function runGuard(model, base) {
    const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
    const root = spawnSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).stdout?.trim();
    if (!root) return null;
    const call = callOf(input, root);
    if (!call) return null;
    if (input.transcript_path) process.env.RT_FLOW_TRANSCRIPT = input.transcript_path;
    const source = await openSources(model, base);
    const readers = await openReaders(model, base);
    const measure = () => measureStates(model, readers).index;
    const ctx = guardContext({ root, model, marks: source('marks'), owner: source('owner'), measure, settings: GUARD_SETTINGS });
    return judgeCall(call, ctx);
}

/**
 * The verdict at the end of a turn on the Stop input from stdin: `{ release: <log> }` or
 * `{ block: <reason> }` as one JSON line; a refusal of a night carries `night` with its list and end.
 */
async function runVerdict(model, base) {
    const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
    if (input.transcript_path) process.env.RT_FLOW_TRANSCRIPT = input.transcript_path;
    if (input.agent_type) process.env.RT_FLOW_AGENT = input.agent_type;
    const read = await openReaders(model, base);
    const cache = new Map();
    const measured = (name) => {
        if (!cache.has(name)) cache.set(name, read(name));
        return cache.get(name);
    };
    const result = measureStates(model, measured);
    const night = () => (model.measures?.some(({ entry }) => entry === 'night') ? measured('measure.night.current') : null);
    // A refusal of a night goes out with the night: the guard gives it to the decider for the closing words.
    const withNight = (verdict, held = verdict.block ? night() : null) => (held ? { ...verdict, night: { list: held.list, end: held.end } } : verdict);
    const decided = decide(model, measured, result);
    // The hold of a stop of the owner takes no night words: they send the executor to the next work.
    if (decided) return stopHold(model, measured).length > 0 ? decided : withNight(decided);
    const root = spawnSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).stdout?.trim();
    const branch = spawnSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8' }).stdout?.trim();
    const progress = join(root ?? '.', GUARD_SETTINGS.tasksDir, branch ?? '', 'progress.md');
    const folder = `${GUARD_SETTINGS.tasksDir}/${branch}`;
    // A folder a live step run put back is not the folder of the branch: its progress is an older one.
    const text = existsSync(progress) && !history.liveRun(folder) ? readFileSync(progress, 'utf8') : null;
    let step = currentStep(text);
    // No current step: the first one of the plan not done or without a matched mark, from the history
    // when the folder is taken apart.
    if (!step && branch && model.states[result.index - 1]?.key === 'stage') {
        const source = await openSources(model, base);
        step = stageStep(source('git'), source('marks'), folder, branch, text);
    }
    // The key and number of the task as the branch carries them in the form of the tree profile:
    // `VM-4171-x` or `fix/VM-4171` gives `VM-4171`.
    const task = branch ? history.open().taskKeyOf(branch) : null;
    const cause = menuCause(measured);
    // After the approved plan the decider takes the place of the menu; the red commits of the step say whether it may put the step off.
    const afterPlan = measured('measure.plan.approved') === true;
    const marks = afterPlan && cause?.by && step && branch ? (await openSources(model, base))('marks') : null;
    const runs = marks?.red?.(branch, step.number);
    const red = runs && runs.plan === marks.approval(branch)?.fingerprint ? runs.heads.length : 0;
    return withNight({ block: holdReason(model, result, step, { cause, task, night: night(), afterPlan, red }) });
}

/**
 * The owner's stop on the Stop input from stdin: `{ stands, by }` as one JSON line, exit 0 while it
 * stands. The guards that refuse an end of a turn ask it after their own refusal conditions.
 */
async function runStop(model, base) {
    const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
    if (input.transcript_path) process.env.RT_FLOW_TRANSCRIPT = input.transcript_path;
    const read = await openReaders(model, base);
    const by = read('measure.owner.saidStop') ? 'word' : read('measure.owner.interrupted') ? 'esc' : null;
    return { stands: by !== null, by };
}

/**
 * What the owner's stop refuses in the current turn, on the hook input from stdin: `{ refuseCalls,
 * background }` as one JSON line — `background` the own tasks and monitors started before the stop,
 * `[{ task, command }]` — exit 0 while calls are refused. The guard of calls after a stop asks it.
 */
async function runStopCall(model, base) {
    const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
    if (input.transcript_path) process.env.RT_FLOW_TRANSCRIPT = input.transcript_path;
    // The prompt opens the turn the hook judges: its entry is written into the record after the hook.
    if (input.hook_event_name === 'UserPromptSubmit' && input.prompt) process.env.RT_FLOW_PROMPT = input.prompt;
    const read = await openReaders(model, base);
    return read('measure.owner.stopCall');
}

/**
 * Whether a `Monitor` call on the hook input from stdin prints a line on every step of a live own
 * background task: `{ refuse, task, file }` as one JSON line, exit 0 when it is refused. The guard of
 * monitors asks it.
 */
async function runMonitorCall(model, base) {
    const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
    if (input.transcript_path) process.env.RT_FLOW_TRANSCRIPT = input.transcript_path;
    const source = await openSources(model, base);
    return monitorVerdict(input.tool_input?.command ?? '', source('session').events(), process.env, input.cwd ?? process.cwd());
}

/**
 * Whether a window asking the owner is refused now, on the hook input from stdin: `{ refuse, list, end }`
 * with `until` or `order` as one JSON line, exit 0 when it is refused — the night runs, and where it is
 * declared by words the record holds a word to compare its order with. The guard of night questions asks it.
 */
async function runNightCall(model, base) {
    const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
    if (input.transcript_path) process.env.RT_FLOW_TRANSCRIPT = input.transcript_path;
    const night = (await openReaders(model, base))('measure.night.current');
    return { refuse: night !== null && night.heard !== false, ...night };
}

/** Whether the plan of the branch is approved and no night runs, on the hook input from stdin: `{ refuse }`, exit 0 when it is. */
async function runAskCall(model, base) {
    const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
    if (input.transcript_path) process.env.RT_FLOW_TRANSCRIPT = input.transcript_path;
    const readers = await openReaders(model, base);
    return { refuse: readers('measure.night.current') === null && readers('measure.plan.approved') === true };
}

/**
 * Cleans the folder a broken step run put back, at a start of the engine, by `cleanBroken` of the
 * history source: `{ verdict, folder }` or null. A folder kept because it was edited after the run is
 * named on stderr, so nobody reads its older progress for the branch's own.
 */
export function cleanBrokenRun() {
    const broken = history.cleanBroken();
    if (broken?.verdict === 'kept' && broken.folder) {
        console.error(`task-flow-script: ${broken.folder} is left by a broken step run and was edited after it — not removed; take it away by hand once read`);
    }
    return broken;
}

/**
 * `restore`: a folder of the working copy lost from disk comes back from its frozen copy, and its
 * progress is written anew from the steps of the frozen plan — a green mark done, the next one going on.
 */
export function runRestore({ git, steps, marks }, model) {
    const plan = planOfBranch(git, model.words);
    if (!plan.frozen) return `restore: the task folder lives in the history: a taken-apart folder comes back by a revert of its commit`;
    if (existsSync(plan.folder)) return `restore: ${plan.folder} stands on disk; nothing to restore`;
    frozenCopy.restore(plan.frozen.dir, plan.branch, plan.folder, ['progress.md']);
    const done = (s) => marks.step(plan.branch, s.number)?.matched === true && marks.step(plan.branch, s.number).plan === plan.fingerprint;
    const planned = steps.ofPlan(plan.text);
    const next = planned.find((s) => !done(s))?.number;
    const lines = planned.map((s) => `- [${done(s) ? 'x' : s.number === next ? '>' : ' '}] ${s.number} ${s.name}`);
    writeFileSync(`${plan.folder}/progress.md`, ['# Progress', '', '## Steps', '', ...lines, ''].join('\n'));
    return null;
}

const COMMANDS = ['states', 'measure', 'rules', 'step', 'plan-check', 'plan-red', 'guard', 'verdict', 'forecast', 'stop', 'stop-call', 'monitor-call', 'night-call', 'ask-call', 'plan-read', 'plan-run', 'plan-window', 'plan-ask-call', 'plan-claims', 'plan-drift-call', 'plan-diff-read', 'restore'];
/** The commands the hooks call: they judge by the package description when the override breaks. */
const HOOK_COMMANDS = ['guard', 'rules', 'verdict', 'stop', 'stop-call', 'monitor-call', 'night-call', 'ask-call', 'plan-ask-call', 'plan-drift-call'];

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const args = process.argv.slice(2);
    const at = args.indexOf('--flow');
    const given = at >= 0 ? args.splice(at, 2)[1] : undefined;
    const atOverride = args.indexOf('--override');
    const overrideGiven = atOverride >= 0 ? args.splice(atOverride, 2)[1] : undefined;
    const json = args.includes('--json');
    const [command, target] = args.filter((a) => a !== '--json');
    if (!COMMANDS.includes(command) || ((command === 'step' || command === 'plan-check') && !target)) {
        console.error(USAGE);
        process.exit(2);
    }
    // A folder a broken step run put back is cleaned before any command; a live run keeps it.
    cleanBrokenRun();
    try {
        const path = flowPath(given);
        const override = overridePath(overrideGiven, given);
        let model;
        try {
            model = buildModel(path, { override });
        } catch (error) {
            // A broken override does not lift the hooks: the guard protects the override itself, and
            // the exit check must not release a turn because a tree file does not build.
            if (!override || !HOOK_COMMANDS.includes(command)) throw error;
            console.error(`task-flow-script: the override does not build, the hook judges by the package description — ${error.message}`);
            model = buildModel(path);
        }
        // A tree whose folder lives in the working copy is given the action of its own form, `workcopy`.
        if (readProfile(process.cwd()).taskFolder === 'workcopy') {
            model = { ...model, states: model.states.map((s) => (s.workcopy ? { ...s, action: s.workcopy } : s)) };
        }
        if (['plan-read', 'plan-run', 'plan-window', 'plan-ask-call', 'plan-claims'].includes(command)) {
            const source = await openSources(model, dirname(path));
            const git = (argv) => spawnSync('git', argv, { encoding: 'utf8' }).stdout.trim();
            const ctx = { git: source('git'), steps: source('steps'), expect: model.expect, root: git(['rev-parse', '--show-toplevel']), marksDir: join(resolve(git(['rev-parse', '--git-common-dir'])), 'rt-kit'), tasksDir: process.env.RT_FLOW_TASKS_DIR || 'docs/tasks', plansDir: process.env.RT_FLOW_PLANS_DIR || undefined };
            // The hook of the window and of the exit: its input, the role records of its session, the roles and the mark.
            if (command === 'plan-ask-call') Object.assign(ctx, planAskInput(ctx.root, source), { menu: (key) => menuOptions(model.words, key) });
            const result = await runPlanCommand(command, process.argv.slice(3), ctx);
            console.log(result.lines.join('\n'));
            process.exit(result.code);
        } else if (command === 'plan-drift-call' || command === 'plan-diff-read') {
            const source = await openSources(model, dirname(path));
            const root = spawnSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).stdout.trim();
            // The roles of every session of this copy: the push runs outside a session and asks them all.
            const sessions = join(process.env.RT_FLOW_RECORDS || join(homedir(), '.claude', 'projects'), root.replace(/[^A-Za-z0-9]/g, '-'));
            const records = () => (existsSync(sessions) ? readdirSync(sessions).filter((name) => name.endsWith('.jsonl')).flatMap((name) => source('session').roleRecords(join(sessions, name))) : []);
            const result = runDriftCommand(command, process.argv.slice(3), { root, records, holds: holdsOf(root, source), tasksDir: process.env.RT_FLOW_TASKS_DIR || 'docs/tasks' });
            if (result.lines.length > 0) console.log(result.lines.join('\n'));
            process.exit(result.code);
        } else if (command === 'states') console.log(stateLines(model).join('\n'));
        else if (command === 'step') {
            const source = await openSources(model, dirname(path));
            const sources = { git: source('git'), steps: source('steps'), marks: source('marks'), owner: source('owner') };
            if (/^\d+$/.test(target)) process.exit(await runStage(sources, model, target, args.slice(2)));
            process.exit(await runStepCommand(sources, model, target, process.argv.includes('--pr') ? '--pr' : ''));
        } else if (command === 'plan-check') {
            const source = await openSources(model, dirname(path));
            const problems = planProblems(readFileSync(target, 'utf8'), source('steps'), model);
            for (const problem of problems) console.log(`plan-check: ${problem}`);
            process.exit(problems.length > 0 ? 1 : 0);
        } else if (command === 'verdict') {
            console.log(JSON.stringify(await runVerdict(model, dirname(path))));
        } else if (command === 'stop') {
            const stop = await runStop(model, dirname(path));
            console.log(JSON.stringify(stop));
            process.exit(stop.stands ? 0 : 1);
        } else if (command === 'stop-call') {
            const call = await runStopCall(model, dirname(path));
            console.log(JSON.stringify(call));
            process.exit(call.refuseCalls ? 0 : 1);
        } else if (command === 'monitor-call') {
            const verdict = await runMonitorCall(model, dirname(path));
            console.log(JSON.stringify(verdict));
            process.exit(verdict.refuse ? 0 : 1);
        } else if (command === 'night-call') {
            const call = await runNightCall(model, dirname(path));
            console.log(JSON.stringify(call));
            process.exit(call.refuse ? 0 : 1);
        } else if (command === 'ask-call') {
            const call = await runAskCall(model, dirname(path));
            console.log(JSON.stringify(call));
            process.exit(call.refuse ? 0 : 1);
        } else if (command === 'guard') {
            console.log((await runGuard(model, dirname(path))) ?? '');
        } else if (command === 'forecast') {
            const tree = dirname(spawnSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { encoding: 'utf8' }).stdout.trim());
            const root = process.env.RT_FLOW_RECORDS || join(homedir(), '.claude', 'projects');
            const argv = process.argv.slice(3).filter((arg, index, all) => arg !== '--flow' && all[index - 1] !== '--flow');
            console.log(await runForecast({ argv, model, base: dirname(path), openReaders, tree, root, settings: GUARD_SETTINGS }));
        } else if (command === 'restore') {
            const source = await openSources(model, dirname(path));
            const refused = runRestore({ git: source('git'), steps: source('steps'), marks: source('marks') }, model);
            console.log(refused ?? 'restore: the task folder is put back from the frozen copy, the progress marks the green steps');
            process.exit(refused ? 1 : 0);
        } else if (command === 'plan-red') {
            const source = await openSources(model, dirname(path));
            const sources = { git: source('git'), steps: source('steps'), marks: source('marks') };
            process.exit(await runPlanRed(sources, model, readRecord(process.env.RT_FLOW_TRANSCRIPT)));
        } else {
            const readers = await openReaders(model, dirname(path));
            const result = measureStates(model, readers);
            if (command === 'rules') {
                console.log(rulesLines(model, result).join('\n'));
                process.exit(0);
            }
            const night = model.measures?.some(({ entry }) => entry === 'night') ? readers('measure.night.current') : null;
            console.log(json ? JSON.stringify(measureJson(model, result, night)) : [...measureLines(model, result, night), ...removedLines(model)].join('\n'));
        }
    } catch (error) {
        if (error instanceof FlowSyntaxError) {
            console.log(`flow syntax: ${error.message}`);
            process.exit(1);
        }
        if (!(error instanceof FlowModelError)) throw error;
        console.log(`flow model: ${error.message}`);
        process.exit(1);
    }
}
