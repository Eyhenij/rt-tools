// rt-kit v0.43.0 · task-flow/measure/progress.mjs · 060036a06e5d · правится надстройкой, не здесь
/**
 * The measurer «measure.progress».
 *
 * mirrors — exit 6: a version of the progress since the approved plan repeats the steps of the plan,
 * numbers and names, and marks exactly one of them as going on now.
 *
 * done — exit 7: the progress as it stands now marks every step of the plan done, and every done
 * step has a green mark of its own. A plan without a single check line is judged by the marks of the
 * progress alone. The source of the folder says where both are read. A folder that left the disk with
 * its frozen copy staying keeps the mirrored progress met, and its done progress is judged by the
 * green marks of every step of the frozen plan.
 */
import { sameSteps } from './text.mjs';

export function mirrors({ git, steps, folder }) {
    return () => {
        const branch = git.branch();
        if (!branch) return false;
        const planned = steps.ofPlan(folder.plan(branch) ?? '');
        if (planned.length === 0) return false;
        if (folder.gone(branch)) return true;
        // A folder in the working copy keeps no earlier version of the progress: once the last step
        // is done, the progress with every step done is the one that stood with a step going on.
        const allDone = (got) => folder.kind?.() === 'workcopy' && got.length > 0 && got.every((s) => s.mark === 'x');
        return folder.progresses(branch).some((text) => {
            const got = steps.ofProgress(text).steps;
            return sameSteps(planned, got) && (got.filter((s) => s.mark === '>').length === 1 || allDone(got));
        });
    };
}

export function done({ git, marks, steps, folder }) {
    return () => {
        const branch = git.branch();
        if (!branch) return false;
        if (folder.gone(branch)) return folder.doneByMarks(branch);
        const plan = folder.current(branch, 'plan.md');
        const progress = folder.current(branch, 'progress.md');
        if (plan === null || progress === null) return false;
        const planned = steps.ofPlan(plan);
        if (planned.length === 0) return false;
        const got = steps.ofProgress(progress).steps;
        const unchecked = steps.checks(plan).every((c) => c.command === null);
        return planned.every((p) => {
            const step = got.find((s) => s.number === p.number);
            if (step?.mark !== 'x') return false;
            return unchecked || marks.step(branch, p.number)?.matched === true;
        });
    };
}
