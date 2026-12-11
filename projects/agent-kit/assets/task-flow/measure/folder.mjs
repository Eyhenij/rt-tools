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
