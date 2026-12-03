// rt-kit v0.43.0 · task-flow/measure/grill.mjs · 7f442199e11a · правится надстройкой, не здесь
/**
 * The measurer «measure.grill» — exit 1: the grill of the branch, or of a draft in the working copy,
 * holds the owner's request as a quote and an answer. The source of the folder reads the grill of
 * the branch as it stands now, and the grills of the drafts.
 */
import { grillAnswered } from './text.mjs';

export function written({ git, folder }) {
    return () => {
        const branch = git.branch();
        const texts = [...(branch ? [folder.current(branch, 'grill.md')] : []), ...folder.drafts()];
        return texts.some((text) => typeof text === 'string' && grillAnswered(text));
    };
}
