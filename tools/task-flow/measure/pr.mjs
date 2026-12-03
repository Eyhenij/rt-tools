// rt-kit v0.43.0 · task-flow/measure/pr.mjs · d37b035bf08d · правится надстройкой, не здесь
/**
 * The measurer «measure.pr» — exit 10: a branch on the server holds the commit that took the task
 * folder apart; the branch has a PR in any state with a reviewer; the task left the work column.
 */
export function handed({ git, host, folder }) {
    return () => {
        const branch = git.branch();
        const task = git.taskOf(branch);
        if (task === null) return false;
        const archived = folder.archived(branch);
        if (!archived || !host.remoteContains(archived.sha)) return false;
        if (!host.pulls(branch).some((p) => p.reviewers.length > 0)) return false;
        const card = host.issue(task);
        return card !== null && (!card.open || card.status !== 'in-progress');
    };
}
