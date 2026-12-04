// rt-kit v0.44.0 · task-flow/measure/footprint.mjs · 23ae93ebb4d4 · правится надстройкой, не здесь
/**
 * The measurer «measure.footprint» — exit 8: after the approved plan the branch changed at least one
 * file under every path of every footprint row marked «(правится)», and the directory of the product
 * agreement the grill or the plan names under `proposed/` is gone from the head. A plan without
 * marked rows is judged by `proposed/` alone.
 *
 * A path the code turned out not to need is lifted the way the decision lifts a mismatch: a line of the
 * decisions of the progress, or of an own commit once the folder is taken apart, names the path with the
 * word of a lift and a reason. An edit made only for this check is not the way.
 */
import { agreementLines, footprintRows, LINKS, liftLines, liftsPath, touches } from './text.mjs';

export function touched({ git, design, folder }) {
    return () => {
        const branch = git.branch();
        if (!branch) return false;
        const plan = folder.plan(branch);
        if (plan === null) return false;
        const changed = folder.changedAfter(branch);
        const decided = folder.decisions(branch);
        const decisions = design?.decisions(decided.progress ?? '') ?? '';
        const anchor = folder.anchor(branch);
        const commits = git.commits();
        const after = anchor ? commits.slice(commits.findIndex((c) => c.sha === anchor) + 1) : [];
        const own = decided.commits ? after.map((c) => c.text ?? '') : [];
        const lifted = liftLines([decisions, ...own]).filter((item) => !LINKS.test(item));
        const rowsMet = footprintRows(plan)
            .filter((row) => row.edited)
            .every((row) => row.paths.every((path) => changed.some((file) => touches(file, path)) || lifted.some((item) => liftsPath(item, path))));
        const texts = [folder.current(branch, 'grill.md'), plan].filter((t) => typeof t === 'string');
        const proposed = texts.flatMap((t) => agreementLines(t).paths).filter((p) => p.includes('/proposed/'));
        return rowsMet && !proposed.some((p) => git.existsAtHead(p));
    };
}
