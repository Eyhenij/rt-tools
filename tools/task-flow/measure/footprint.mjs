// rt-kit v0.51.0 · task-flow/measure/footprint.mjs · 03f16e956e97 · правится надстройкой, не здесь
/**
 * The measurer «measure.footprint» — exit 8: after the commit of the plan the branch changed at least
 * one file under every path of every footprint row marked «(правится)», and the directory of the
 * product agreement the grill or the plan names under `proposed/` is gone from the head. A plan
 * without marked rows is judged by `proposed/` alone.
 *
 * A path the code turned out not to need is lifted the way the decision lifts a mismatch: a line of the
 * decisions of the progress, or of an own commit once the folder is taken apart, names the path with the
 * word of a lift and a reason. An edit made only for this check is not the way.
 */
import { agreementLines, footprintRows, LINKS, liftLines, liftsPath, taskFolder, touches } from './text.mjs';

export function touched({ git, design }) {
    return () => {
        const branch = git.branch();
        if (!branch) return false;
        const folder = taskFolder(branch);
        const sha = git.addedBy(`${folder}/plan.md`);
        if (!sha) return false;
        const plan = git.versionAt(`${folder}/plan.md`, git.lastChangedBy(`${folder}/plan.md`) ?? sha) ?? '';
        const commits = git.commits();
        const after = commits.slice(commits.findIndex((c) => c.sha === sha) + 1);
        const changed = after.flatMap((c) => [...c.added, ...c.deleted, ...c.modified]);
        const progress = git.lastVersion(`${folder}/progress.md`);
        const decisions = design?.decisions(progress ?? '') ?? '';
        const own = git.existsAtHead(`${folder}/progress.md`) ? [] : after.map((c) => c.text ?? '');
        const lifted = liftLines([decisions, ...own]).filter((item) => !LINKS.test(item));
        const rowsMet = footprintRows(plan)
            .filter((row) => row.edited)
            .every((row) => row.paths.every((path) => changed.some((file) => touches(file, path)) || lifted.some((item) => liftsPath(item, path))));
        const texts = [git.lastVersion(`${folder}/grill.md`), plan].filter((t) => typeof t === 'string');
        const proposed = texts.flatMap((t) => agreementLines(t).paths).filter((p) => p.includes('/proposed/'));
        return rowsMet && !proposed.some((p) => git.existsAtHead(p));
    };
}
