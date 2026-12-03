// rt-kit v0.43.0 · task-flow/measure/task.mjs · 6798a0e2373e · правится надстройкой, не здесь
/**
 * The measurer «measure.task» — exit 4: the task the branch carries is open, or closed by its merge,
 * and left the first column of the work queue; the task folder belongs to the branch, as the source
 * of the folder says. Kept for the life of the branch once met.
 */
export function taken({ git, host, folder }) {
    return () => {
        const branch = git.branch();
        const task = git.taskOf(branch);
        if (task === null) return false;
        const key = `exit4:${branch}`;
        if (host.recalled(key)) return true;
        if (!folder.taken(branch)) return false;
        const card = host.issue(task);
        const met = card !== null && card.exists !== false && (!card.open || (card.status !== null && card.status !== 'backlog'));
        if (met) host.remember(key);
        return met;
    };
}
