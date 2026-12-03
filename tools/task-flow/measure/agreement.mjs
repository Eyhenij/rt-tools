// rt-kit v0.43.0 · task-flow/measure/agreement.mjs · b14febf2b87e · правится надстройкой, не здесь
/**
 * The measurer «measure.agreement» — exit 3: the grill or the plan of the branch names the directory
 * of the product agreement, found on disk or in the history, or the reason there is none. The forms
 * of the line are those the task folder sample writes: `**Описание фичи:**`, `**Draft:**` and
 * `**Spec:**` with a path, `**Описание фичи:** не нужно — <reason>` and
 * `**Behaviour:** unchanged — <reason>`.
 */
import { agreementLines } from './text.mjs';

export function named({ git, tree, folder }) {
    return () => {
        const branch = git.branch();
        if (!branch) return false;
        for (const file of ['grill.md', 'plan.md']) {
            const text = folder.current(branch, file);
            if (typeof text !== 'string') continue;
            const { paths, reasons } = agreementLines(text);
            if (reasons.length > 0) return true;
            if (paths.some((p) => tree.exists(p) || git.everExisted(p))) return true;
        }
        return false;
    };
}
