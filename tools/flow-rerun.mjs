// rt-kit v0.42.4 · checks/flow-rerun.mjs · e4ad5c75fe27 · правится надстройкой, не здесь
/**
 * The commands of the engine that measure the done steps again: `step <N.M>`, `step --done` and the
 * rerun before a PR. Each step is shown the progress its mark kept, the one its check saw; a mark without
 * it gets the progress as before. The progress of a folder standing on disk is kept in the record of the
 * run before it is swapped and comes back before the tracked files are compared.
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

import {
    LEFT_RECORD,
    PROGRESS,
    RERUN_BUDGET_MS,
    STEP_LIMIT_MS,
    StepRefused,
    doneSteps,
    keepStanding,
    liveRun,
    measureStep,
    measureSteps,
    planOfBranch,
    progressOfStep,
    readFile,
    replacedCheck,
    refuseLeft,
    release,
    restoreFolder,
    returnSaved,
    revertMove,
    rewritePutBack,
    seenOf,
    stepLine,
    tail,
    versionsOf,
} from './flow-step.mjs';

/**
 * The command `step <N.M>` or `step --done`: prints a line per step and returns the exit code — 0
 * when every measured step matched, 1 when one did not or was refused. `--done` is the rerun before a PR
 * on any folder, standing on disk or taken apart: one way to show a check its progress.
 */
export async function runStepCommand(sources, model, target, mode = '') {
    if (mode === '--pr' || target === '--done') return runBeforePull(sources, model);
    try {
        const result = measureStep(sources, model, target);
        console.log(stepLine(result));
        if (!result.matched && result.removedBy) console.log([...detailLines(result), `step: ${revertMove(result.removedBy)}`].join('\n'));
        if (result.copy) console.log(`step: ${EDITED} ${result.copy}`);
        return result.matched && !result.copy ? 0 : 1;
    } catch (error) {
        if (!(error instanceof StepRefused)) throw error;
        console.log(`step: ${error.message}`);
        return 1;
    }
}

/** The line of a progress edited while a run held it: the edit stays, the text before the run is a copy. */
const EDITED = 'the progress was edited while the run held it — the progress is back, and the edit, made on the text the check saw, is in the copy: carry it over by hand, then take the copy away —';

/** The tracked files the working copy changed, as `git status` names them. */
const trackedChanges = () =>
    (spawnSync('git', ['status', '--porcelain', '--untracked-files=no'], { encoding: 'utf8' }).stdout ?? '').split('\n').filter(Boolean).sort();

/** A line of a suite that names a failure. */
const FAILURE = /\bFAIL\b|\bnot ok\b|\b[Ee]rror\b|провал/;

/**
 * The lines under an unmatched step: its command, the last lines of its output and of its errors, and
 * of what a pipe fed its last command — the lines naming a failure, or the last ones; each cut at 300.
 */
export const detailLines = (result) => {
    const fed = (result.tap ?? '').split('\n').filter((line) => FAILURE.test(line) && !/\b0 провалов/.test(line));
    const lines = (name, list) => list.map((line) => `    ${name}: ${line.slice(0, 300)}`);
    return [
        ...lines('command', [result.command]),
        ...lines('output', tail(result.output, 3)),
        ...lines('errors', tail(result.errors, 3)),
        ...lines('before the last pipe', fed.length > 0 ? tail(fed.join('\n'), 3) : tail(result.tap, 3)),
    ];
};

/**
 * The rerun before a PR: every step the progress marks done is measured once more on the folder put
 * back, whatever mark lies on disk; a check that changes a tracked file does not match. A mismatch
 * runs again in its group within the budget and loses its mark only then. 0 when every step matched.
 */
export async function runBeforePull(sources, model) {
    let plan;
    try {
        plan = planOfBranch(sources.git, model.words);
    } catch (error) {
        if (!(error instanceof StepRefused)) throw error;
        console.log(`step: ${error.message} — nothing to measure before the PR`);
        return 0;
    }
    if (sources.steps.ofPlan(plan.text).every((s) => s.command === null)) {
        console.log('step: the plan names no checks — nothing to measure before the PR');
        return 0;
    }
    const started = Date.now();
    const before = trackedChanges();
    let restored = null;
    try {
        // A taken-apart folder: its last version comes back for the run and leaves after it.
        refuseLeft(plan.folder);
        restored = restoreFolder(sources.git, plan.folder);
        const holder = restored === null ? liveRun(plan.folder) : null;
        if (holder) throw new StepRefused(`the progress is held by the live run ${holder}: measure the steps after it ends`);
        const numbers = doneSteps(sources, model);
        // The suites shorten the limit and the budget; the work always runs with its own.
        const limit = Number(process.env.RT_FLOW_STEP_LIMIT_MS) || STEP_LIMIT_MS;
        const budget = Number(process.env.RT_FLOW_RERUN_BUDGET_MS) || RERUN_BUDGET_MS;
        // Each step is shown the progress its mark kept; a mark without it, on a restored folder, the version
        // before the commit that marks the step done, and on a standing folder the working copy (null).
        const progressPath = `${plan.folder}/${PROGRESS}`;
        const standing = restored === null && existsSync(progressPath);
        const latest = readFile(progressPath);
        let versions = null;
        // Only a check that names the progress is shown its own text: the others run side by side on one.
        const planned = sources.steps.ofPlan(plan.text);
        const reads = (number) => (replacedCheck(latest ?? '', number, planned.find((s) => s.number === number)).command ?? '').includes(PROGRESS);
        const groups = new Map();
        for (const number of numbers) {
            const kept = (restored || standing) && reads(number) ? seenOf(sources, plan.branch, number, latest) : null;
            const text = kept ?? (restored ? progressOfStep((versions ??= versionsOf(sources.git, progressPath)), latest, number) : null);
            groups.set(text, [...(groups.get(text) ?? []), number]);
        }
        // The progress is never marked by the rerun, and the mark keeps the progress it holds.
        const settle = { keepMark: true, restored: true, keepSeen: true, removedBy: restored?.removedBy, tap: true };
        let copy = null;
        // The working copy of a standing folder comes back from the record of the run.
        const back = () => {
            if (standing) copy = returnSaved() ?? copy;
            return copy;
        };
        // The first run measures every group; a second run starts only when its longest first run still
        // fits the budget, and runs no longer than the budget left.
        const spent = new Map();
        const runGroups = async (wanted, settled, again) => {
            const out = [];
            for (const [text, group] of groups) {
                const todo = group.filter((number) => wanted.includes(number));
                const left = budget - (Date.now() - started);
                if (todo.length === 0 || (again && (spent.get(text) ?? 0) > left)) continue;
                // An edit made while an earlier group held the progress stays, and the run stops on it.
                if (standing && back()) throw new StepRefused(`${EDITED} ${copy}`);
                if (text !== null && standing && !keepStanding(plan.folder, progressPath)) throw new StepRefused(LEFT_RECORD());
                if (text !== null) rewritePutBack(progressPath, text);
                const done = await measureSteps(sources, model, todo, again ? Math.min(limit, left) : limit, undefined, readFile, settled);
                spent.set(text, Math.max(0, ...done.map((r) => r.ms ?? 0)));
                out.push(...done);
            }
            return out;
        };
        const first = await runGroups(numbers, settle, false);
        const again = first.filter((r) => !r.refused && !r.matched && !r.timedOut).map((r) => r.number);
        const second = await runGroups(again, { ...settle, keepMark: false }, true);
        // A second run refused keeps the first mismatch: the step did not match, and its lines stay.
        const results = first.map((r) => {
            const s = second.find((x) => x.number === r.number);
            return s && !s.refused ? s : { ...r, refusedAgain: s?.refused };
        });
        results.sort((a, b) => numbers.indexOf(a.number) - numbers.indexOf(b.number));
        // A step that did not match loses its mark here; a mark that keeps a progress keeps it, unmatched.
        for (const r of results.filter((x) => !x.refused && !x.matched)) {
            const mark = sources.marks.step(plan.branch, r.number);
            if (typeof mark?.seen === 'string') sources.marks.writeStep(plan.branch, r.number, { ...mark, matched: false });
            else sources.marks.dropStep(plan.branch, r.number);
        }
        back();
        if (copy) console.log(`step: ${EDITED} ${copy}`);
        // The edit of the progress is named by the line above, not taken for a check that edits.
        const changed = trackedChanges().filter((line) => !before.includes(line) && !(copy && line.endsWith(progressPath)));
        for (const result of results) {
            console.log(`${result.number} ${result.refused ? `step: ${result.refused}` : stepLine(result)}`);
            const runs = second.some((s) => s.number === result.number && !s.refused) ? 'twice' : 'once';
            const again = result.refusedAgain ? [`    second run: step: ${result.refusedAgain}`] : [];
            if (!result.refused && !result.matched) console.log([`    runs: ${runs}`, ...again, ...detailLines(result)].join('\n'));
            else if (result.matched && runs === 'twice') console.log('    matched on the second run');
        }
        if (changed.length > 0) console.log(`step: the checks changed tracked files — ${changed.join(', ')}: a check measures, it does not edit`);
        const failed = results.filter((r) => !r.refused && !r.matched).map((r) => r.number);
        if (restored && failed.length > 0) {
            console.log(`step: ${failed.join(', ')} did not match, and the task folder is taken apart by ${restored.removedBy.slice(0, 9)}: ${revertMove(restored.removedBy)}`);
        }
        const matched = changed.length > 0 ? 0 : results.filter((result) => result.matched).length;
        console.log(`steps re-measured ${results.length}, matched ${matched}`);
        return matched === results.length && changed.length === 0 && copy === null ? 0 : 1;
    } catch (error) {
        if (!(error instanceof StepRefused)) throw error;
        console.log(`step: ${error.message}`);
        return 1;
    } finally {
        release(restored);
        if (restored === null) returnSaved();
    }
}
