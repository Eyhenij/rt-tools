// rt-kit v0.52.0 · task-flow/measure/plan.mjs · bc007db6e8ab · правится надстройкой, не здесь
/**
 * The measurer «measure.plan» — exit 5: the source of the folder gives the plan text and the commit it
 * is read at; every step of that plan has a check line whose expected result is a form of `expect`; and
 * the approval mark lies in the common directory of git, names the place of the answer and holds the
 * plan text: `plan-red` confirmed the owner's «Одобряю …» in the session record when it wrote it.
 * A plan of a branch of `words.legacyBranches` was approved before the engine and needs no mark.
 */
export function approved({ git, marks, steps, records, folder }) {
    return (data) => {
        const words = data?.words ?? {};
        const forms = Object.values(data?.expect ?? {}).map((form) => new RegExp(form.pattern));
        const branch = git.branch();
        if (!branch) return false;
        const sha = folder.anchor(branch);
        if (!sha) return false;
        if ((words.legacyBranches ?? []).includes(branch)) return true;
        const checks = steps.checks(folder.plan(branch) ?? '');
        const known = (c) => typeof c.expected === 'string' && forms.some((form) => form.test(c.expected.trim()));
        if (checks.length === 0 || !checks.every(known)) return false;
        const task = git.taskKeyOf(branch) ?? branch.match(/^([A-Z]+-\d+)-/)?.[1] ?? branch;
        return records.approvalFault(marks.approval(branch), task) === null;
    };
}
