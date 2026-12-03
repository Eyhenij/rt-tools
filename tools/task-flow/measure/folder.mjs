// rt-kit v0.43.0 · task-flow/measure/folder.mjs · 9c45168b2b1e · правится надстройкой, не здесь
/**
 * The measurer «measure.folder» — exit 9: the task folder is taken apart, as the source of the folder
 * says: one commit of the branch removed it and added a record to the description of the past.
 */
export function archived({ git, folder }) {
    return () => {
        const branch = git.branch();
        if (!branch) return false;
        return folder.archived(branch) !== null;
    };
}
