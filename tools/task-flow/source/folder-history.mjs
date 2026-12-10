// rt-kit v0.50.0 · task-flow/source/folder-history.mjs · 9260bd49171b · правится надстройкой, не здесь
/**
 * The reads of a task folder that goes into the history of the branch: a commit of the branch adds
 * it, the plan is the version of its last edit, and a commit that removes it and adds a
 * record to the description of the past takes it apart. These are the reads the measurers made
 * before the source of the folder existed; a tree with the folder in history keeps them unchanged.
 * Every read takes `{ folder, branch }`, `folder` the path the entry of the source gives:
 *
 *   taken            a commit of the branch added a file under the folder
 *   anchor           the commit that added the plan, or null
 *   plan             the plan text, plan.md of the newest commit that changed it, or null
 *   current(f)       a file of the folder from disk, or its last version in the history
 *   progresses       the versions of the progress from the plan commit on, oldest first
 *   changedAfter     the files the commits after the plan commit touched
 *   gone             never: a folder in history is read from it
 *   doneByMarks      never: the progress is read from the history
 *   archived         the commit that took the folder apart, or null
 *   decisions        the last progress, and whether the commits lift too: the progress is not in HEAD
 */

const ARCHIVE = 'docs/archive';

/** The file is the path or lies under it. */
const under = (file, path) => {
    const bare = path.replace(/\/$/, '');
    return file === bare || file.startsWith(`${bare}/`);
};

export function reads(git, tree) {
    const anchor = ({ folder }) => git.addedBy(`${folder}/plan.md`);
    return {
        taken: ({ folder }) => git.commits().some((c) => c.added.some((p) => under(p, folder))),
        anchor,
        plan(at) {
            const sha = anchor(at);
            const path = `${at.folder}/plan.md`;
            return sha ? git.versionAt(path, git.lastChangedBy?.(path) ?? sha) : null;
        },
        current: ({ folder }, file) => tree.read(`${folder}/${file}`) ?? git.lastVersion(`${folder}/${file}`),
        progresses(at) {
            const sha = anchor(at);
            if (!sha) return [];
            const commits = git.commits();
            return commits
                .slice(commits.findIndex((c) => c.sha === sha))
                .map((c) => git.versionAt(`${at.folder}/progress.md`, c.sha))
                .filter((text) => text !== null);
        },
        changedAfter(at) {
            const sha = anchor(at);
            if (!sha) return [];
            const commits = git.commits();
            return commits.slice(commits.findIndex((c) => c.sha === sha) + 1).flatMap((c) => [...c.added, ...c.deleted, ...c.modified]);
        },
        gone: () => false,
        doneByMarks: () => false,
        archived: ({ folder }) =>
            git.commits().find((c) => c.deleted.some((p) => under(p, folder)) && c.added.some((p) => under(p, ARCHIVE))) ?? null,
        decisions: ({ folder }) => ({
            progress: git.lastVersion(`${folder}/progress.md`) ?? '',
            commits: !git.filesAt('.', git.head()).includes(`${folder}/progress.md`),
        }),
    };
}
