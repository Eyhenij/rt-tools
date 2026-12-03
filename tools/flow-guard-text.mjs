// rt-kit v0.43.0 · checks/flow-guard-text.mjs · 697899b812db · правится надстройкой, не здесь
/**
 * The text helpers of the guard of the calls: what an edit leaves of a file, the marks of a progress,
 * the lines of an epic plan and of an override the edit changes, and the paths of a footprint. They read
 * texts only; the verdict on a call stays in `flow-guard.mjs`.
 */
import { stepsOfProgress } from './work-steps-lib.mjs';

export const [DEFERRED, OWNER_STEP] = ['отложено', 'шаг владельца'];
// A replacement line of a step check: the guard asks the owner's word in the window on its edit.
const REPLACEMENT_START = /^-\s+\*\*(?:Проверка шага|Check of step)\s+(\d+\.\d+)\s+(?:заменена|replaced):\*\*/u;
export const EDITED_ROW = '(правится)';
const STATE_LINE = /^-\s+\*\*(?:State|Состояние):\*\*\s+`([^`]+)`/mu;
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The text an edit leaves: Write gives it whole, Edit and MultiEdit replace in the text before. */
export function textAfter(call, before) {
    if (call.tool === 'Write') return call.content ?? '';
    const apply = (text, edit) => (edit.replaceAll ? text.split(edit.oldString).join(edit.newString) : text.replace(edit.oldString, () => edit.newString));
    return (call.edits ?? []).reduce(apply, before ?? '');
}

/** The done and current marks of the progress are in order: done steps first, the current right after. */
export function marksOutOfOrder(progress) {
    const { steps } = stepsOfProgress(progress);
    let open = false;
    for (const step of steps) {
        if (open && (step.mark === 'x' || step.mark === '>')) return `step ${step.number} is marked ${step.mark === 'x' ? 'done' : 'current'} after a step that is not done`;
        if (step.mark !== 'x') open = true;
    }
    return null;
}

/** The steps the edit marks done that were not done before. */
export function newlyDone(before, after) {
    const was = new Set(stepsOfProgress(before ?? '').steps.filter((s) => s.mark === 'x').map((s) => s.number));
    return stepsOfProgress(after).steps.filter((s) => s.mark === 'x' && !was.has(s.number)).map((s) => s.number);
}

/** The state the progress declares, or null. */
export const declaredState = (text) => text?.match(STATE_LINE)?.[1] ?? null;

/** The task numbers of the epic plan lines whose «отложено» the edit sets or lifts. */
export function deferChanges(before, after, key) {
    const numbers = (line) => [...line.matchAll(new RegExp(`${escape(key)}-(\\d+)`, 'g'))].map((match) => match[1]);
    const deferredTasks = (text) => new Set((text ?? '').split('\n').filter((line) => line.includes(DEFERRED)).flatMap(numbers));
    const [was, now] = [deferredTasks(before), deferredTasks(after)];
    return [...new Set([...was, ...now])].filter((task) => was.has(task) !== now.has(task));
}

/** The lines of the text after the edit that match the sign and did not stand in the text before. */
const newLines = (before, after, sign) => ((was) => (after ?? '').split('\n').filter((line) => sign(line) && !was.has(line.trim())))(new Set((before ?? '').split('\n').map((line) => line.trim())));

/** The step numbers whose replacement line the edit adds or changes; dropping one needs no owner's word. */
export const replacementChanges = (before, after) => [...new Set(newLines(before, after, (line) => REPLACEMENT_START.test(line)).map((line) => line.match(REPLACEMENT_START)[1]))];

/** The tasks of the epic plan rows the edit marks «шаг владельца» (refused: the step is the executor's). */
export function ownerRowChanges(before, after, key) {
    const marked = (text) => new RegExp(`\\|\\s*${OWNER_STEP}[^|]*\\|?\\s*$`, 'u').test(text);
    const numbers = (line) => [...line.matchAll(new RegExp(`${escape(key)}-(\\d+)`, 'g'))].map((match) => match[1]);
    // A row that carried the mark before the edit is a legacy row: its other cells may be edited.
    const legacy = new Set((before ?? '').split('\n').filter(marked).flatMap(numbers));
    return [...new Set(newLines(before, after, marked).flatMap(numbers))].filter((task) => !legacy.has(task));
}

/** The keys an edit of the override changes: `key:` of every line that differs. */
export function changedKeys(before, after) {
    const lines = (text) => new Set((text ?? '').split('\n').map((line) => line.trim()).filter(Boolean));
    const [was, now] = [lines(before), lines(after)];
    const changed = [...[...now].filter((line) => !was.has(line)), ...[...was].filter((line) => !now.has(line))];
    const keys = new Set(changed.map((line) => line.match(/^['"]?([A-Za-z_][\w-]*)['"]?\s*:/)?.[1]).filter((key) => key && key !== 'reason'));
    return { keys: [...keys], reasons: changed.filter((line) => now.has(line)).map((line) => line.match(/^reason\s*:\s*['"](.+)['"],?$/)?.[1]).filter(Boolean) };
}

/** The paths of the footprint rows marked «(правится)»: every path in backticks of such a row. */
export function editedPaths(plan) {
    const rows = (plan ?? '').split('\n').filter((line) => line.startsWith('|') && line.split('|')[1]?.includes(EDITED_ROW));
    return rows.flatMap((line) => [...line.matchAll(/`([^`\s]+)`/g)].map((match) => match[1]));
}

/** The path is named by a footprint path: the same file, a directory that holds it, or its bare file name. */
export const namedBy = (path, paths) =>
    paths.some((named) => path === named || (named.endsWith('/') && path.startsWith(named)) || (!named.includes('/') && path.split('/').pop() === named));
