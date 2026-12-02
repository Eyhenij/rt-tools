// rt-kit v0.43.0 · checks/flow-profile.mjs · 23a5019e62fd · правится надстройкой, не здесь
/**
 * The tree profile of the task flow: what kind of tree the engine, the guards and the checks measure.
 *
 * The tree names its kind by the block `flow` of `.claude/rt-kit.json` and by `variants.host`.
 * Without the block every field takes its default, and the tree is measured as before.
 *
 *   base        the branch tasks are taken from and handed into; `main` by default
 *   branch      the form of a task branch name: `key-number-slug` (`RT-7-fix-menu`, the default) or
 *               `type/key-number` (`fix/RT-7`)
 *   taskFolder  `history` (the default): the task folder is committed; `workcopy`: it never is
 *   epics       true (the default); false — every task is work outside an epic
 *   host        `github` (the default) or `azure`
 *
 * `RT_MAIN_BRANCH` in the environment wins over `flow.base`: the hooks pass the base that way.
 * An unknown value of a field is refused by the layout, not here: here it falls back to the default.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * The kinds of edit a branch of the form `type/key-number` opens with. The shell defaults of the hooks
 * and `hooks/role-calls.sh` carry the same list.
 */
const BRANCH_TYPES = ['feat', 'feature', 'fix', 'bugfix', 'refactor', 'docs', 'chore', 'style', 'perf', 'test', 'build', 'ci', 'hotfix'];

/** The task branch forms, each by the pattern whose first group is the task key with its number. */
const BRANCH_FORMS = {
    'key-number-slug': /^([A-Z]+-\d+)-[a-z0-9][a-z0-9-]*$/,
    'type/key-number': new RegExp(`^(?:${BRANCH_TYPES.join('|')})/([A-Z]+-\\d+)$`),
};

const TASK_FOLDERS = ['history', 'workcopy'];

const HOSTS = ['github', 'azure'];

/** The profile of a parsed config and of the environment, the defaults filled in. */
export function profileOf(config, env = {}) {
    const flow = config?.flow ?? {};
    return {
        base: env.RT_MAIN_BRANCH || (typeof flow.base === 'string' && flow.base.trim()) || 'main',
        branch: Object.hasOwn(BRANCH_FORMS, flow.branch ?? '') ? flow.branch : 'key-number-slug',
        taskFolder: TASK_FOLDERS.includes(flow.taskFolder) ? flow.taskFolder : 'history',
        epics: flow.epics !== false,
        host: HOSTS.includes(config?.variants?.host) ? config.variants.host : 'github',
    };
}

/** The task key with its number a branch name carries in the form named, `RT-7`, or null. */
export function taskKeyOfBranch(branch, form = 'key-number-slug') {
    return String(branch ?? '').match(BRANCH_FORMS[form] ?? BRANCH_FORMS['key-number-slug'])?.[1] ?? null;
}

/** The task number a branch name carries in the form named, or null. */
export function taskOfBranch(branch, form) {
    const key = taskKeyOfBranch(branch, form);
    return key === null ? null : Number(key.split('-')[1]);
}

/** The task folder of a task branch, `<tasksDir>/<branch>`, or null for a branch that carries no task. */
export function taskFolderOf(tasksDir, branch, form) {
    return taskKeyOfBranch(branch, form) === null ? null : `${tasksDir}/${branch}`;
}

const read = new Map();

/** The profile of the tree at the root, read from disk once per root. */
export function readProfile(root = process.cwd(), env = process.env) {
    if (!read.has(root)) {
        let config = null;
        try {
            config = JSON.parse(readFileSync(join(root, '.claude', 'rt-kit.json'), 'utf8'));
        } catch {
            config = null;
        }
        read.set(root, config);
    }
    return profileOf(read.get(root), env);
}
