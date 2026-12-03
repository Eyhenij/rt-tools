/**
 * The source «source.folder» of the task flow description: the task folder of a branch, read from
 * the history of the branch or from the working copy, as the field `flow.taskFolder` of the tree
 * profile says. The one place that decides where the folder is read from: a measurer asks it by the
 * branch and never builds the path of the folder itself.
 *
 *   path(branch)               `docs/tasks/<branch>`, the folder from the root of the tree
 *   taken(branch)              the folder belongs to the branch: committed, or on disk
 *   anchor(branch)             the commit the approved plan is read at, or null
 *   plan(branch)               the approved plan, or null
 *   current(branch, file)      a file of the folder as it stands now, or null
 *   progresses(branch)         the versions of the progress since the plan, oldest first
 *   changedAfter(branch)       the files the branch touched after its plan
 *   archived(branch)           the commit that took the folder apart, or null
 *   drafts()                   the grills of the draft folders in the working copy
 */
import * as gitSource from './git.mjs';
import * as treeSource from './tree.mjs';
import { reads as historyReads } from './folder-history.mjs';
import { reads as workcopyReads } from './folder-workcopy.mjs';

const TASKS = 'docs/tasks';

export function open() {
    return of(gitSource.open(), treeSource.open());
}

/** The source over the given ports of git and of the tree: the entry `open` and the tests use it. */
export function of(git, tree) {
    const kind = git.profile?.().taskFolder ?? 'history';
    const reads = (kind === 'workcopy' ? workcopyReads : historyReads)(git, tree);
    const path = (branch) => `${TASKS}/${branch}`;
    const by = (name) => (branch, ...rest) => reads[name](path(branch), ...rest);
    return {
        kind: () => kind,
        path,
        taken: by('taken'),
        anchor: by('anchor'),
        plan: by('plan'),
        current: by('current'),
        progresses: by('progresses'),
        changedAfter: by('changedAfter'),
        archived: by('archived'),
        drafts: () =>
            tree
                .list(TASKS)
                .filter((name) => name.startsWith('_draft-'))
                .map((name) => tree.read(`${TASKS}/${name}/grill.md`)),
    };
}
