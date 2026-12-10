#!/usr/bin/env node
// rt-kit v0.50.0 · checks/flow-ready.mjs · 4ce79cf8dcf6 · правится надстройкой, не здесь
/**
 * Whether the task folder of the checked-out branch can be taken apart: every step done, the
 * footprint of the plan touched, and plan.md as its last commit holds it.
 *
 *   node flow-ready.mjs   a line per reason the folder cannot be taken apart yet
 *
 * Exits with 1 when a reason was printed, with 0 when there is none, and with 2 when there is
 * nothing to judge by: the description of the flow does not build, a source did not answer, or the
 * tree has another main branch or another directory of tasks than the engine reads. The caller — the
 * helper of the push set — says so and goes on.
 *
 * The steps are judged by the measurer of their exit, `measure.progress.done`, the footprint by the
 * rows of the plan. The agreement under `proposed/` is not asked about: the draft of an epic lives until
 * its last task. No other exit is read: a lost approval mark or a silent board holds neither the folder
 * nor the PR.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { buildModel } from './flow-model.mjs';
import { overridePath } from './flow-override.mjs';
import { readProfile } from './flow-profile.mjs';
import { StepRefused, changedSincePlan, planOfBranch } from './flow-plan-of.mjs';
import { flowPath, openReaders, openSources } from './task-flow-script.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const { footprintRows, LINKS, liftLines, liftsPath, touches } = await import(
    pathToFileURL([join(HERE, 'task-flow/measure/text.mjs'), join(HERE, '../task-flow/measure/text.mjs')].find((path) => existsSync(path))).href
);

/** The directory of tasks the sources of the flow read; a tree names its own. The base is the profile's. */
const READS = { RT_TASKS_DIR: 'docs/tasks' };
const gitOk = (...args) => spawnSync('git', args, { stdio: 'ignore' }).status === 0;

/** Why the engine has nothing to judge the folder of the branch by, or an empty string. */
function unjudged(branch) {
    const other = Object.entries(READS).find(([name, value]) => (process.env[name] || value) !== value);
    if (other) return `the engine reads ${other[1]}, and the tree has ${process.env[other[0]]}`;
    const folder = `docs/tasks/${branch}`;
    const base = `origin/${readProfile().base}`;
    if (!gitOk('rev-parse', '--verify', '--quiet', base)) return `the copy has no ${base}`;
    return gitOk('cat-file', '-e', `${base}:${folder}/plan.md`) ? `the plan of ${folder} already lies in ${base}` : '';
}

/** The numbers of the steps the progress does not mark done, for the words of the reason. */
function openSteps({ steps, tree }, plan) {
    const got = steps.ofProgress(tree.read(`${plan.folder}/progress.md`) ?? '').steps;
    return steps.ofPlan(plan.text).map((s) => s.number).filter((number) => got.find((s) => s.number === number)?.mark !== 'x');
}

/** The paths of the footprint that no commit after the plan touched and no committed decision lifts. */
function untouchedPaths({ git, design, tree }, plan) {
    const commits = git.commits();
    const changed = commits
        .slice(commits.findIndex((c) => c.sha === plan.sha) + 1)
        .flatMap((c) => [...c.added, ...c.deleted, ...c.modified]);
    const progress = `${plan.folder}/progress.md`;
    // A folder of the working copy has no version in the history: its progress lies on disk, and once it is gone the commits lift.
    const decided = plan.frozen ? tree.read(progress) : (git.lastVersion(progress) ?? '');
    const own = decided === null ? commits.slice(commits.findIndex((c) => c.sha === plan.sha) + 1).map((c) => c.text ?? '') : [];
    const lifted = liftLines([design.decisions(decided ?? ''), ...own]).filter((item) => !LINKS.test(item));
    return footprintRows(plan.text)
        .filter((row) => row.edited)
        .flatMap((row) => row.paths)
        .filter((path) => !changed.some((file) => touches(file, path)) && !lifted.some((item) => liftsPath(item, path)));
}

/** The reasons the folder cannot be taken apart yet; `read(name)` answers a measurer by its reference. */
function folderReasons(sources, model, read) {
    let plan;
    try {
        plan = planOfBranch(sources.git, model.words);
    } catch (error) {
        if (!(error instanceof StepRefused)) throw error;
        return [`the task folder holds no plan of a commit: ${error.message}`];
    }
    const reasons = [];
    // A folder of the working copy off the disk: taken apart once every step is green, lost before that.
    const gone = plan.frozen !== null && !sources.tree.exists(plan.folder);
    if (gone && read('measure.progress.done') !== true) {
        return [`the task folder is off the disk before every step of the plan is green: put it back by \`node tools/task-flow-script.mjs restore\` and finish the steps`];
    }
    if (read('measure.progress.done') !== true) {
        const open = openSteps(sources, plan);
        reasons.push(
            open.length > 0
                ? `the plan has open steps: ${open.join(', ')} — finish each and run \`node tools/task-flow-script.mjs step N.M\``
                : 'the progress marks done a step with no green mark of the engine, or its steps are not those of the plan: run `node tools/task-flow-script.mjs step --done`',
        );
    }
    const paths = untouchedPaths(sources, plan);
    if (paths.length > 0) {
        const lift = `edit each, or lift it by a ${plan.frozen ? '' : 'committed '}decision of the progress: the path, «отказ от» and a reason of two words or more`;
        reasons.push(`the footprint of the plan is untouched: ${paths.join(', ')} — ${lift}`);
    }
    const changed = gone ? [] : changedSincePlan(sources.git, plan);
    if (changed.length > 0) reasons.push(`the task folder differs from the ${plan.frozen ? 'frozen copy' : 'commit'} of the plan: ${changed.join(', ')} — put each back as that ${plan.frozen ? 'copy' : 'commit'} holds it`);
    return reasons;
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
    try {
        const path = flowPath();
        const model = buildModel(path, { override: overridePath() });
        const source = await openSources(model, dirname(path));
        const git = source('git');
        const why = unjudged(git.branch());
        if (why) throw new Error(why);
        const read = await openReaders(model, dirname(path));
        const reasons = folderReasons({ git, steps: source('steps'), tree: source('tree'), design: source('design') }, model, read);
        for (const reason of reasons) console.log(reason);
        process.exit(reasons.length > 0 ? 1 : 0);
    } catch (error) {
        console.log(`the task folder is not judged: ${error.message}`);
        process.exit(2);
    }
}
