// rt-kit v0.43.0 · task-flow/source/folder-workcopy.mjs · eee858de487c · правится надстройкой, не здесь
/**
 * The reads of a task folder that lives in the working copy only, `flow.taskFolder: "workcopy"`: no
 * commit of the branch adds it. The folder is read from disk; the approved plan from the frozen copy
 * `plan-red` wrote next to the approval mark; the commit the plan is read at is the approval head the
 * mark names. The same answers as `folder-history.mjs` gives, by the same names, so a measurer reads
 * either without knowing which. Every read takes `{ folder, branch }`.
 *
 *   taken            the folder lies on disk
 *   anchor           the approval head of the mark, or null
 *   plan             the frozen plan, or null
 *   current(f)       a file of the folder from disk, the frozen one once the folder is gone
 *   progresses       the progress on disk, as a list of one, or none
 *   changedAfter     the files the commits after the approval head touched
 *   gone             the folder is not on disk and a frozen copy lies
 *   doneByMarks      every step of the frozen plan has a green mark of its own
 *   archived         the taken-apart folder: gone, every step green; the head of the branch, or null
 *   decisions        the progress whose decisions lift a design finding, and whether commits lift too
 */

export function reads(git, tree, { marks, frozen, dir, steps }) {
    const gone = ({ folder, branch }) => !tree.exists(folder) && frozen.files(dir, branch).length > 0;
    const doneByMarks = ({ branch }) => {
        const planned = steps.ofPlan(frozen.read(dir, branch, 'plan.md') ?? '');
        return planned.length > 0 && planned.every((p) => marks.step(branch, p.number)?.matched === true);
    };
    const anchor = ({ branch }) => marks.approval(branch)?.head ?? null;
    return {
        taken: ({ folder }) => tree.exists(folder),
        anchor,
        plan: ({ branch }) => frozen.read(dir, branch, 'plan.md'),
        current: ({ folder, branch }, file) => tree.read(`${folder}/${file}`) ?? frozen.read(dir, branch, file),
        progresses({ folder }) {
            const text = tree.read(`${folder}/progress.md`);
            return text === null ? [] : [text];
        },
        changedAfter(at) {
            const head = anchor(at);
            const commits = git.commits();
            const from = commits.findIndex((c) => c.sha === head);
            return commits.slice(from + 1).flatMap((c) => [...c.added, ...c.deleted, ...c.modified]);
        },
        gone,
        doneByMarks,
        archived(at) {
            if (!gone(at) || !doneByMarks(at)) return null;
            // The first time the folder is found taken apart, its moment is kept: the forecast reads it.
            if (marks.writeGone && !marks.gone(at.branch)) marks.writeGone(at.branch, { at: Date.now(), head: git.head() });
            return { sha: git.head() };
        },
        decisions({ folder }) {
            const text = tree.read(`${folder}/progress.md`);
            return { progress: text ?? '', commits: text === null };
        },
    };
}
