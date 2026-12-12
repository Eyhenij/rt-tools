// rt-kit v0.52.0 · task-flow/source/marks.mjs · c4d2e2afd2c4 · правится надстройкой, не здесь
/**
 * The source «source.marks» of the task flow description: the marks the engine writes into the
 * common directory of git, `rt-kit/` under `git rev-parse --git-common-dir`. Every working copy of
 * the tree sees the same marks: an approval given in one copy holds in another.
 *
 *   approval(branch)              the approval mark of the plan of the branch: { answer, plan }, or null
 *   step(branch, number)          the mark of a step of the plan: { matched, … }, or null
 *   writeApproval(branch, mark)   writes the approval mark
 *   ready(branch)                 the ready record of `plan-red`: { plan, red, planSha256, planPath }, or null
 *   writeReady(branch, record)    writes the ready record, next to the approval mark
 *   gone(branch), writeGone(branch, mark)  the moment a folder of the working copy was taken apart
 *   writeStep(branch, number, mark)  writes the mark of a step
 *   dropStep(branch, number)      removes the mark of a step, if one lies
 *   red(branch, number), writeRed, dropRed  the red runs of a step: { plan, heads }, one head per commit
 *   deferral(branch, number), writeDeferral  the deferral of a step the fork decider wrote: { plan, line }
 *
 * A mark that does not parse as JSON reads as absent: a broken mark never reads as a met exit. Only
 * the engine writes the marks.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';

/** The directory of the marks, or null outside a repository. */
export function marksDir() {
    const out = spawnSync('git', ['rev-parse', '--git-common-dir'], { encoding: 'utf8' });
    if (out.status !== 0) return null;
    const common = out.stdout.trim();
    return join(isAbsolute(common) ? common : join(process.cwd(), common), 'rt-kit');
}

const readMark = (file) => {
    if (!file || !existsSync(file)) return null;
    try {
        return JSON.parse(readFileSync(file, 'utf8'));
    } catch {
        return null;
    }
};

const writeMark = (file, mark) => {
    if (!file) throw new Error('source.marks: no repository, no place for a mark');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${JSON.stringify(mark, null, 2)}\n`);
};

export function open() {
    const dir = marksDir();
    const approvalFile = (branch) => dir && join(dir, 'approval', `${branch}.json`);
    const stepFile = (branch, number) => dir && join(dir, 'steps', branch, `${number}.json`);
    const readyFile = (branch) => dir && join(dir, 'ready', `${branch}.json`);
    return {
        approval: (branch) => readMark(approvalFile(branch)),
        step: (branch, number) => readMark(stepFile(branch, number)),
        writeApproval: (branch, mark) => writeMark(approvalFile(branch), mark),
        ready: (branch) => readMark(readyFile(branch)),
        writeReady: (branch, record) => writeMark(readyFile(branch), record),
        // A folder of the working copy taken apart: `{ at, head }`, written once when the folder measure is first met.
        gone: (branch) => readMark(dir && join(dir, 'gone', `${branch}.json`)),
        writeGone: (branch, mark) => writeMark(dir && join(dir, 'gone', `${branch}.json`), mark),
        writeStep: (branch, number, mark) => writeMark(stepFile(branch, number), mark),
        dropStep: (branch, number) => {
            const file = stepFile(branch, number);
            if (file) rmSync(file, { force: true });
        },
        // The red runs of a step under one plan, one per commit of the work: `{ plan, heads }`; and the deferral the fork decider wrote: `{ plan, line }`.
        // Both lie under `steps/`, which the guard of shell commands keeps.
        red: (branch, number) => readMark(dir && join(dir, 'steps', branch, 'red', `${number}.json`)),
        writeRed: (branch, number, record) => writeMark(dir && join(dir, 'steps', branch, 'red', `${number}.json`), record),
        dropRed: (branch, number) => dir && rmSync(join(dir, 'steps', branch, 'red', `${number}.json`), { force: true }),
        deferral: (branch, number) => readMark(dir && join(dir, 'steps', branch, 'deferred', `${number}.json`)),
        writeDeferral: (branch, number, record) => writeMark(dir && join(dir, 'steps', branch, 'deferred', `${number}.json`), record),
    };
}
