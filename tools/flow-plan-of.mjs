// rt-kit v0.43.0 · checks/flow-plan-of.mjs · 4fe23512e0c3 · правится надстройкой, не здесь
/**
 * The approved plan of the checked-out branch, the one place that decides where it is read from.
 *
 * A folder in the history: the commit that added the plan. A folder in the working copy,
 * `flow.taskFolder: "workcopy"`: the frozen copy `plan-red` wrote, at the approval head of its mark.
 * The plan, the grill and every file of the folder that is no text stay as approved; the rest grows.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// The frozen copy lies with the engine sources: next to the checks where they are laid out, one level up in the package.
const HERE = dirname(fileURLToPath(import.meta.url));
const FROZEN_FILE = [join(HERE, 'task-flow/source/frozen.mjs'), join(HERE, '../task-flow/source/frozen.mjs')].find((path) => existsSync(path));
if (!FROZEN_FILE) throw new Error(`flow-plan-of: the engine source task-flow/source/frozen.mjs is not laid out next to ${HERE}`);
const frozen = await import(pathToFileURL(FROZEN_FILE).href);

/** A step the engine does not measure, with the reason. */
export class StepRefused extends Error {
    constructor(message) {
        super(message);
        this.name = 'StepRefused';
    }
}

/** What the owner approved: these files stay as approved, and every file of the folder that is no text. */
const FROZEN = ['plan.md', 'grill.md'];
const isFrozen = (name) => FROZEN.includes(name) || !name.endsWith('.md');
const readFile = (path) => (existsSync(path) ? readFileSync(path, 'utf8') : null);
// A mark that does not parse is no approval.
const parsed = (text) => {
    try {
        return JSON.parse(text);
    } catch {
        return null;
    }
};
const fingerprintOf = (text) => createHash('sha256').update(text).digest('hex').slice(0, 16);

/** The approved plan of a branch whose folder lives in the working copy: the frozen copy at the approval head. */
function frozenPlan(branch, folder) {
    const out = spawnSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { encoding: 'utf8' });
    const dir = out.status === 0 ? join(out.stdout.trim(), 'rt-kit') : null;
    const mark = dir ? parsed(readFile(join(dir, 'approval', `${branch}.json`))) : null;
    const text = frozen.read(dir, branch, 'plan.md');
    if (!mark?.head || text === null) throw new StepRefused(`the plan of ${branch} has no frozen copy: the owner approves it, then \`plan-red\` freezes it`);
    return { branch, folder, sha: mark.head, text, fingerprint: fingerprintOf(text), frozen: { dir } };
}

/**
 * The plan of the checked-out branch as approved. A folder in the history: the commit that added the
 * plan; a branch of `words.legacyBranches` takes the newest commit that changed it — its plan was
 * approved, and edited by the owner's word, before the engine existed.
 */
export function planOfBranch(git, words = {}) {
    const branch = git.branch();
    const folder = `docs/tasks/${branch}`;
    if (git.profile?.().taskFolder === 'workcopy') return frozenPlan(branch, folder);
    const path = `${folder}/plan.md`;
    const legacy = (words.legacyBranches ?? []).includes(branch);
    const sha = legacy
        ? ([...git.commits()].reverse().find((c) => c.added.includes(path) || c.modified.includes(path))?.sha ?? null)
        : git.addedBy(path);
    if (!sha) throw new StepRefused(`no commit of the branch added ${path}`);
    const text = git.versionAt(path, sha);
    return { branch, folder, sha, text, fingerprint: fingerprintOf(text), frozen: null };
}

/** The frozen files of the folder that differ from the approval: the plan, the grill and every file that is no text. */
export function changedSincePlan(git, plan, read = readFile) {
    const own = (path) => path.slice(plan.folder.length + 1);
    const paths = plan.frozen ? frozen.files(plan.frozen.dir, plan.branch).map((name) => `${plan.folder}/${name}`) : git.filesAt(plan.folder, plan.sha);
    const approved = (path) => (plan.frozen ? frozen.read(plan.frozen.dir, plan.branch, own(path)) : git.versionAt(path, plan.sha));
    return paths.filter((path) => isFrozen(path.slice(path.lastIndexOf('/') + 1)) && read(path) !== approved(path));
}
