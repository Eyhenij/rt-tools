// rt-kit v0.44.0 · task-flow/measure/pr.mjs · 27f998d2a01f · правится надстройкой, не здесь
/**
 * The measurer «measure.pr» — exit 10: a branch on the server holds the commit that took the task
 * folder apart; the branch has a PR in any state with a reviewer; the task left the work column.
 *
 * On Azure the work is handed when the branch has an active PR that is not a draft and its head lies in
 * a branch on the server: no reviewer is asked, the owner of such a tree reviews and completes PRs
 * himself.
 */
export function handed({ git, host, folder }) {
    return () => {
        const branch = git.branch();
        const task = git.taskOf(branch);
        if (task === null) return false;
        if (host.kind?.() === 'azure') return host.pulls(branch).some((p) => p.state === 'OPEN' && !p.draft && p.headRefOid && host.remoteContains(p.headRefOid));
        const archived = folder.archived(branch);
        if (!archived || !host.remoteContains(archived.sha)) return false;
        if (!host.pulls(branch).some((p) => p.reviewers.length > 0)) return false;
        const card = host.issue(task);
        return card !== null && (!card.open || card.status !== 'in-progress');
    };
}
