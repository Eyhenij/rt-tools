// rt-kit v0.43.0 · task-flow/source/folder.mjs · 59e38c0b6a35 · правится надстройкой, не здесь
/**
 * The source «source.folder» of the task flow description: the task folder of a branch, read from
 * the history of the branch or from the working copy, as the field `flow.taskFolder` of the tree
 * profile says. The one place that decides where the folder is read from: a measurer asks it by the
 * branch and never builds the path of the folder itself.
 *
 *   kind()                     `history` or `workcopy`
 *   path(branch)               `docs/tasks/<branch>`, the folder from the root of the tree
 *   taken(branch)              the folder belongs to the branch: committed, or on disk
 *   anchor(branch)             the commit the approved plan is read at, or null
 *   plan(branch)               the approved plan, or null
 *   current(branch, file)      a file of the folder as it stands now, or null
 *   progresses(branch)         the versions of the progress since the plan, oldest first
 *   changedAfter(branch)       the files the branch touched after its plan
 *   gone(branch)               the folder left the disk and its frozen copy stays
 *   doneByMarks(branch)        every step of the frozen plan is green by its own mark
 *   archived(branch)           the folder taken apart: `{ sha }` of the commit to look for, or null
 *   decisions(branch)          `{ progress, commits }`: the text whose decisions lift a design
 *                              finding, and whether the texts of the own commits lift too
 *   drafts()                   the grills of the draft folders in the working copy
 */
import * as gitSource from './git.mjs';
import * as treeSource from './tree.mjs';
import * as marksSource from './marks.mjs';
import * as stepsSource from './steps.mjs';
import * as frozen from './frozen.mjs';
import { reads as historyReads } from './folder-history.mjs';
import { reads as workcopyReads } from './folder-workcopy.mjs';

const TASKS = 'docs/tasks';

export function open() {
    return of(gitSource.open(), treeSource.open(), { marks: marksSource.open(), steps: stepsSource.open(), dir: marksSource.marksDir() });
}

/** The source over the ports the engine opened, the doubles of a suite included: `get(name)` opens one. */
export const openOver = (get) => of(get('git'), get('tree'), { marks: get('marks'), steps: get('steps'), dir: marksSource.marksDir() });

/** The source over the given ports: the entry `open` and the tests use it. */
export function of(git, tree, { marks = null, steps = null, dir = null } = {}) {
    const kind = git.profile?.().taskFolder === 'workcopy' ? 'workcopy' : 'history';
    const reads = kind === 'workcopy' ? workcopyReads(git, tree, { marks, frozen, dir, steps }) : historyReads(git, tree);
    const path = (branch) => `${TASKS}/${branch}`;
    const by = (name) => (branch, ...rest) => reads[name]({ folder: path(branch), branch }, ...rest);
    const names = ['taken', 'anchor', 'plan', 'current', 'progresses', 'changedAfter', 'gone', 'doneByMarks', 'archived', 'decisions'];
    return {
        kind: () => kind,
        path,
        ...Object.fromEntries(names.map((name) => [name, by(name)])),
        drafts: () =>
            tree
                .list(TASKS)
                .filter((name) => name.startsWith('_draft-'))
                .map((name) => tree.read(`${TASKS}/${name}/grill.md`)),
    };
}
