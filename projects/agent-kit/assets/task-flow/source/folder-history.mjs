/**
 * The reads of a task folder that goes into the history of the branch: a commit of the branch adds
 * it, the plan is the version its adding commit wrote, and a commit that removes it and adds a
 * record to the description of the past takes it apart. These are the reads the measurers made
 * before the source of the folder existed; a tree with the folder in history keeps them unchanged.
 *
 * `reads(git, tree)` answers by the folder path, `folder` below, which the entry of the source
 * gives:
 *
 *   taken(folder)        a commit of the branch added a file under it
 *   anchor(folder)       the commit the approved plan is read at, or null
 *   plan(folder)         the approved plan as that commit wrote it, or null
 *   current(folder, f)   a file of the folder from disk, or its last version in the history
 *   progresses(folder)   the versions of the progress from the plan commit on, oldest first
 *   changedAfter(folder) the files the commits after the plan commit touched
 *   archived(folder)     the commit that took the folder apart, or null
 */

const ARCHIVE = 'docs/archive';

/** The file is the path or lies under it. */
const under = (file, path) => {
    const bare = path.replace(/\/$/, '');
    return file === bare || file.startsWith(`${bare}/`);
};

export function reads(git, tree) {
    const anchor = (folder) => git.addedBy(`${folder}/plan.md`);
    const after = (sha) => {
        const commits = git.commits();
        return commits.slice(commits.findIndex((c) => c.sha === sha) + 1);
    };
    return {
        taken: (folder) => git.commits().some((c) => c.added.some((p) => under(p, folder))),
        anchor,
        plan(folder) {
            const sha = anchor(folder);
            return sha ? git.versionAt(`${folder}/plan.md`, sha) : null;
        },
        current: (folder, file) => tree.read(`${folder}/${file}`) ?? git.lastVersion(`${folder}/${file}`),
        progresses(folder) {
            const sha = anchor(folder);
            if (!sha) return [];
            const commits = git.commits();
            return commits
                .slice(commits.findIndex((c) => c.sha === sha))
                .map((c) => git.versionAt(`${folder}/progress.md`, c.sha))
                .filter((text) => text !== null);
        },
        changedAfter(folder) {
            const sha = anchor(folder);
            return sha ? after(sha).flatMap((c) => [...c.added, ...c.deleted, ...c.modified]) : [];
        },
        archived: (folder) =>
            git.commits().find((c) => c.deleted.some((p) => under(p, folder)) && c.added.some((p) => under(p, ARCHIVE))) ?? null,
    };
}
