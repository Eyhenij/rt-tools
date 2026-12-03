/**
 * The reads of a task folder that lives in the working copy only, `flow.taskFolder: "workcopy"`: no
 * commit of the branch adds it, and every file of it is read from disk. The same answers as
 * `folder-history.mjs` gives, by the same names, so a measurer reads either without knowing which.
 *
 *   taken(folder)        the folder lies on disk
 *   anchor(folder)       the commit the approved plan is read at: none while no plan is approved
 *   plan(folder)         the plan on disk, or null
 *   current(folder, f)   a file of the folder from disk, or null
 *   progresses(folder)   the progress on disk, as a list of one, or none
 *   changedAfter(folder) the files every commit of the branch touched: with no anchor, all of them
 *   archived(folder)     the commit that took the folder apart: a folder outside history has none
 */

export function reads(git, tree) {
    return {
        taken: (folder) => tree.exists(folder),
        anchor: () => null,
        plan: (folder) => tree.read(`${folder}/plan.md`),
        current: (folder, file) => tree.read(`${folder}/${file}`),
        progresses(folder) {
            const text = tree.read(`${folder}/progress.md`);
            return text === null ? [] : [text];
        },
        changedAfter: () => git.commits().flatMap((c) => [...c.added, ...c.deleted, ...c.modified]),
        archived: () => null,
    };
}
