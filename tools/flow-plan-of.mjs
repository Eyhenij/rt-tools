// rt-kit v0.50.0 · checks/flow-plan-of.mjs · 1ec87dc827fb · правится надстройкой, не здесь
/**
 * The approved plan of the checked-out branch, the one place that decides where it is read from.
 *
 * A folder in the history: plan.md of the newest commit that changed it. A folder in the working copy,
 * `flow.taskFolder: "workcopy"`: the frozen copy `plan-red` wrote, at the approval head of its mark.
 * The plan and every file of the folder that is no text stay as approved; the rest grows.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// The frozen copy lies with the engine sources: next to the checks where they are laid out, one level up in the package.
const HERE = dirname(fileURLToPath(import.meta.url));
const source = async (name) => {
    const file = [join(HERE, `task-flow/source/${name}`), join(HERE, `../task-flow/source/${name}`)].find((path) => existsSync(path));
    if (!file) throw new Error(`flow-plan-of: the engine source task-flow/source/${name} is not laid out next to ${HERE}`);
    return import(pathToFileURL(file).href);
};
const frozen = await source('frozen.mjs');
const { freshOf } = await source('plan-text.mjs');

/** A step the engine does not measure, with the reason. */
export class StepRefused extends Error {
    constructor(message) {
        super(message);
        this.name = 'StepRefused';
    }
}

/** What the owner approved: these files stay as approved, and every file of the folder that is no text. */
const FROZEN = ['plan.md'];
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
    return { branch, folder, sha: mark.head, text, fresh: (progress) => progress, fingerprint: fingerprintOf(text), frozen: { dir } };
}

/**
 * The plan of the checked-out branch: `sha` the start of the work, the commit that added the plan, `text`
 * the plan text, plan.md of the newest commit that changed it, and `fresh(progress)` — the progress without
 * the replacement lines written for an old check: `plan-text.mjs:freshOf`. A branch of `words.legacyBranches`
 * starts its work at the newest commit that changed the plan: it was approved before the engine existed.
 */
export function planOfBranch(git, words = {}) {
    const branch = git.branch();
    const folder = `docs/tasks/${branch}`;
    if (git.profile?.().taskFolder === 'workcopy') return frozenPlan(branch, folder);
    const path = `${folder}/plan.md`;
    const sha = (words.legacyBranches ?? []).includes(branch) ? git.lastChangedBy(path) : git.addedBy(path);
    if (!sha) throw new StepRefused(`no commit of the branch added ${path}`);
    const textSha = git.lastChangedBy(path) ?? sha;
    const text = git.versionAt(path, textSha);
    const fresh = freshOf(git, { base: sha, sha: textSha }, `${folder}/progress.md`);
    return { branch, folder, sha, text, fresh, fingerprint: fingerprintOf(text), frozen: null };
}

/** The changed files: plan.md against the plan text, `\r` and trailing spaces aside; a folder file that is no text against the start of the work or the frozen copy. */
export function changedSincePlan(git, plan, read = readFile) {
    const own = (path) => path.slice(plan.folder.length + 1);
    const bare = (text) => (text === null ? null : text.replace(/[ \t\r]+$/gm, ''));
    const paths = plan.frozen ? frozen.files(plan.frozen.dir, plan.branch).map((name) => `${plan.folder}/${name}`) : git.filesAt(plan.folder, plan.sha);
    const approved = (path) => (plan.frozen ? frozen.read(plan.frozen.dir, plan.branch, own(path)) : git.versionAt(path, plan.sha));
    const differs = (path) => (path.endsWith('/plan.md') ? bare(read(path)) !== bare(plan.text) : read(path) !== approved(path));
    return paths.filter((path) => isFrozen(path.slice(path.lastIndexOf('/') + 1)) && differs(path));
}
