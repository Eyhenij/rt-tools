// rt-kit v0.51.0 · task-flow/measure/epic-of.mjs · 8277531d35db · правится надстройкой, не здесь
/**
 * The epic of the work, for the measurers that read it. The task the branch carries names its epic
 * on the card. A branch without a task number takes the epic of the working copy from the assignment
 * table; such an epic merged into the main branch or with its card closed counts as absent — the copy
 * then leads nothing. The plan of the epic lies in the plans directory of the working copy.
 */
import { findEpicPlan } from './epic-text.mjs';

/** The plans directory the settings of the tree name, `docs/plans` without them. */
const plansOf = (tree) => {
    try {
        return JSON.parse(tree.read('.claude/rt-kit/checks.json') ?? '{}').plansDir || 'docs/plans';
    } catch {
        return 'docs/plans';
    }
};

/** The tree profile the source reads; a source without one leads epics into `main`, as before the profile. */
export const profileOf = (git) => git.profile?.() ?? { base: 'main', epics: true };

const planOf = (tree, number) => {
    const plans = plansOf(tree);
    return findEpicPlan(
        tree
            .list(plans)
            .filter((name) => name.endsWith('.md'))
            .map((name) => tree.read(`${plans}/${name}`) ?? ''),
        number,
    );
};

/** The epic of the copy is alive: its card is not closed and its PR into the main branch is not merged. */
const alive = (git, host, plan) => {
    const card = host.issue(plan.epic);
    if (card && !card.open) return false;
    return !(plan.branch && host.pulls(plan.branch).some((p) => p.base === profileOf(git).base && p.state === 'MERGED'));
};

/**
 * The task the branch carries, or null. The epic branch has the same form as a task branch — the key
 * and a number — and reads as a branch without a task number: a plan of the epic with that number
 * names it as its branch.
 */
export function workTask({ git, tree }) {
    const branch = git.branch();
    const number = git.taskOf(branch);
    if (number === null) return null;
    return planOf(tree, number)?.branch === branch ? null : number;
}

/** The plan of the epic of the work: { epic, branch, rows }, or null where there is none. */
export function epicOfWork({ git, host, tree }) {
    // A tree that leads no epics: no task has one, and no epic plan of the copy is read.
    if (!profileOf(git).epics) return null;
    const task = workTask({ git, tree });
    if (task === null) {
        const number = tree.copyEpic();
        const plan = number === null ? null : planOf(tree, number);
        return plan && alive(git, host, plan) ? plan : null;
    }
    const epic = host.issue(task)?.epic;
    return epic === null || epic === undefined ? null : planOf(tree, Number(epic));
}
