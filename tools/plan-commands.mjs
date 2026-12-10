// rt-kit v0.50.0 · checks/plan-commands.mjs · 7ea07068167a · правится надстройкой, не здесь
/**
 * The commands of the plan gate, one entry for the engine and its hook. A command works on the plan text when the
 * file is the plan of the checked-out branch — plan.md of its last commit, without the course of work — else on the
 * file with line ends and trailing spaces normalized.
 *
 *   runPlanCommand(command, args, ctx) → { lines, code }
 *     plan-read <file> [--part N]   `PLAN-SHA256 <H> <path> N/K`, the part, `PLAN-END <H> N/K`; parts ≤ 24 000 bytes
 *     plan-run <file>               the canonical run of `plan-run.mjs` under `runLimitMs`, ending with `PLAN-RUN-END <H> 1/1`;
 *                                   the plan of the branch runs with the replacements of its course of work, `H` is
 *                                   the fingerprint of the plan text all the same
 *     plan-claims <file> [--at <sha>]  the claims of the plan that do not hold on the tree of `sha`, exit 1; the plan
 *                                   of the branch is judged by its plan commit, another file by HEAD; a file gone from
 *                                   the disk is read from the commit `--at` names
 *     plan-window                   the exact-form window of the current plan, as the JSON of the tool input
 *     plan-ask-call                 the hook's verdict on a window or a plan-mode exit, input on stdin: `{ refuse, text }`
 *
 * ctx: { git, steps, expect, root, marksDir, tasksDir, plansDir }; `plan-ask-call` adds { input, records(transcript?),
 * roles(text), holds(branch) }.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { causeProblem, causeSources } from './flow-decision.mjs';
import { readProfile } from './flow-profile.mjs';
import { claimsOf } from './plan-claims.mjs';
import { analysisFault, planProofFault, planWindow, stuckMenu } from './plan-proof.mjs';
// The facade of the gate: the engine of the steps takes the judgement of a plan from here alone.
export { planProofFault, planWindow };
import { epicPlanOf } from './plan-epic.mjs';
import { handedFault } from './plan-handed.mjs';
import { PLAN_RUN_LIMIT_MS, runPlanText } from './plan-run.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const TEXT = [join(HERE, 'task-flow/source/plan-text.mjs'), join(HERE, '../task-flow/source/plan-text.mjs')].find((path) => existsSync(path));
const { effectivePlan, planHash, planOf, planTextAt } = await import(pathToFileURL(TEXT).href);

/** The plan text of a task folder: `{ sha, text, hash, edited }`, `sha` the start of the work; null without a plan. */
const ownPlan = (git, folder) => {
    const at = planTextAt(git, folder);
    return at && { sha: at.base, text: effectivePlan(at.text, '', []), hash: at.hash, edited: at.edited };
};

/** The largest part of a reading, in bytes. */
export const PART_BYTES = 24_000;

/** The folder of the task of a branch, and its task key in the branch form of the tree. */
const folderOf = (branch, tasksDir) => `${tasksDir}/${branch}`;
const keyOf = (git, branch) => git.taskKeyOf?.(branch) ?? branch.match(/^([A-Z]+-\d+)-/)?.[1] ?? branch;

/** The text a command reads: `{ path, text, hash }`, or null when the file is absent. */
export function textOf(file, { git, root, tasksDir = 'docs/tasks' }) {
    const full = resolve(file);
    const path = relative(root, full);
    const branch = git.branch();
    if (branch && path === `${folderOf(branch, tasksDir)}/plan.md`) {
        const plan = ownPlan(git, folderOf(branch, tasksDir));
        if (plan) return { path, text: plan.text, hash: plan.hash };
    }
    const epic = branch && epicPlanOf(root, branch);
    if (epic && path === epic.path) return { path, text: epic.text, hash: epic.hash };
    if (!existsSync(full)) return null;
    const text = effectivePlan(readFileSync(full, 'utf8'), '', []);
    return { path, text, hash: planHash(text) };
}

/** A JSON text, or null where it does not read. */
function json(text) {
    try {
        return JSON.parse(text);
    } catch {
        return null;
    }
}

/** The parts of a text, cut at line ends, each at most `PART_BYTES` unless one line is longer. */
export function partsOf(text) {
    const parts = [];
    let current = '';
    for (const line of text.replace(/\n$/, '').split('\n')) {
        const next = `${line}\n`;
        if (current && Buffer.byteLength(current + next) > PART_BYTES) {
            parts.push(current);
            current = '';
        }
        current += next;
    }
    if (current || parts.length === 0) parts.push(current);
    return parts;
}

/** The exact-form window of a plan, as the input of the question tool. */
export function windowOf(key, text) {
    const [yes, no] = [`Одобряю план ${key}`, `Не одобряю план ${key}`];
    const options = [{ label: yes, description: yes, preview: text }, { label: no, description: no }];
    return { questions: [{ question: `Одобряете план ${key}?`, header: 'План', multiSelect: false, options }] };
}

/**
 * The marks without fingerprints, listed once: from then on only these hold the old way. A mark whose window
 * passed while its record holds no canonical reading and run by `qa-engineer`, the least any path asks, stays out.
 */
function listLegacy({ marksDir, git, records }) {
    const list = join(marksDir, 'approval-legacy.json');
    const dir = join(marksDir, 'approval');
    if (existsSync(list) && json(readFileSync(list, 'utf8'))?.every?.((one) => 'place' in one)) return; // else it is written anew
    const unread = ({ plan, planPath, place }) => {
        if (!place?.record || !existsSync(place.record)) return false;
        const hash = planHash(effectivePlan(git.versionAt(planPath, plan) ?? '', '', []));
        return planProofFault({ hash, roles: ['qa-engineer'], records: records(place.record), planFile: planPath, cause: false }) !== null;
    };
    const legacy = [];
    for (const name of existsSync(dir) ? readdirSync(dir).filter((file) => file.endsWith('.json')) : []) {
        const mark = json(readFileSync(join(dir, name), 'utf8'));
        if (!mark || mark.planSha256) continue; // A mark that does not read holds nothing.
        const branch = name.slice(0, -'.json'.length);
        const one = { branch, plan: mark.plan, planPath: mark.planPath ?? `docs/tasks/${branch}/plan.md`, place: mark.place ?? null };
        if (!unread(one)) legacy.push(one);
    }
    mkdirSync(marksDir, { recursive: true });
    writeFileSync(list, `${JSON.stringify(legacy, null, 2)}\n`);
}

/** The check settings of the main branch, with the git of the tree: a branch does not change its own. */
function mainSettings(root) {
    const git = (argv) => spawnSync('git', argv, { cwd: root, encoding: 'utf8' });
    const main = ['origin/HEAD', `origin/${readProfile(root).base}`, 'origin/main', 'main'].find((ref) => git(['rev-parse', '--verify', '--quiet', ref]).status === 0);
    return { git, main, settings: main ? (json(git(['show', `${main}:.claude/rt-kit/checks.json`]).stdout || '{}') ?? {}) : {} };
}

/** The run limit of `plan-run` and `plan-red`: `planRunLimitSeconds` of the main branch, a fraction allowed, 0.1 s at least; 150 s otherwise. */
export function runLimitMs(root) {
    const seconds = mainSettings(root).settings.planRunLimitSeconds;
    return typeof seconds === 'number' && Number.isFinite(seconds) && seconds > 0 ? Math.max(100, Math.round(seconds * 1000)) : PLAN_RUN_LIMIT_MS;
}

/** A light plan: `planRolesCommand` of the main branch answers `none`, and no file it names differs on the branch. */
export function lightOf(root, text) {
    const { git, main, settings } = mainSettings(root);
    if (!main) return false;
    const command = settings.planRolesCommand ?? '';
    if (typeof command !== 'string' || !command) return false;
    const named = [...command.matchAll(/[\w./-]+/g)].map(([word]) => word).filter((word) => word.includes('/') && existsSync(join(root, word)));
    if (git(['diff', '--quiet', main, '--', '.claude/rt-kit/checks.json', ...named]).status !== 0) return false;
    const holder = mkdtempSync(join(tmpdir(), 'rt-plan-light-'));
    try {
        writeFileSync(join(holder, 'plan.md'), text);
        const run = spawnSync('sh', ['-c', `${command} "$1"`, 'sh', join(holder, 'plan.md')], { cwd: root, encoding: 'utf8', timeout: 60_000 });
        return run.status === 0 && run.stdout.trim() === 'none';
    } finally {
        rmSync(holder, { recursive: true, force: true });
    }
}

const refuse = (text) => ({ refuse: true, text });
const PASS = { refuse: false, text: '' };
const AGAIN = 'правка — в коммит плана, затем роли';
const AGAIN_ON_DISK = 'правка — в plan.md на диске, затем роли';

/** The verdict on a window or an exit from plan mode. */
export function planAsk(ctx) {
    // The exit check ends a stuck turn only with this menu: whatever the state of the plan, it passes; in a
    // broken form it takes the old path, and a refusal there names the broken clause.
    const menu = ctx.input?.tool_name === 'AskUserQuestion' ? stuckMenu(ctx.input.tool_input, ctx.menu?.(keyOf(ctx.git, ctx.git.branch()))) : null;
    if (menu === '') return PASS;
    const verdict = windowVerdict(ctx);
    return menu && verdict.refuse ? refuse(`${verdict.text}; ${menu}`) : verdict;
}

function windowVerdict(ctx) {
    const { input, git, root } = ctx;
    if (!input?.tool_name) return refuse('plan-ask-call: empty hook input — the window and the exit are refused');
    listLegacy(ctx);
    const branch = git.branch();
    const folder = folderOf(branch, ctx.tasksDir ?? 'docs/tasks');
    const key = keyOf(git, branch);
    const again = git.profile?.().taskFolder === 'workcopy' ? AGAIN_ON_DISK : AGAIN;
    const main = git.profile?.().base ?? 'main';
    const grillFile = `${folder}/grill.md`;
    const grill = existsSync(join(root, grillFile)) ? effectivePlan(readFileSync(join(root, grillFile), 'utf8'), '', []) : null;
    const prove = (hash, text, planFile) => planProofFault({ hash, grillHash: grill && planHash(grill), roles: ctx.roles(text), records: ctx.records(), planFile, grillFile });
    // The cause of a task plan stands in the plan and in its grill, where a grill is there to judge.
    const exists = (path) => existsSync(join(root, path));
    const taskCause = (text) => causeProblem(text, exists) ?? (grill === null ? null : causeProblem(grill, exists, { whole: true }));
    // The owner approves what reached them whole: the effective text, handed as a file named by its fingerprint.
    const handed = (hash, text) => (ctx.handed ? handedFault({ ...ctx.handed, calls: ctx.handed.calls(), root, hash, text }) : null);
    if (input.tool_name === 'ExitPlanMode') {
        const own = effectivePlan(String(input.tool_input?.plan ?? ''), '', []);
        const cause = taskCause(own);
        if (cause) return refuse(`the exit from plan mode: ${cause}`);
        const fault = prove(planHash(own), own, input.tool_input?.planFilePath ?? '<the plan-mode file>');
        return fault ? refuse(`the exit from plan mode: ${fault.text}`) : PASS;
    }
    const about = planWindow(input.tool_input, { key, hash: '' }).about;
    if (branch === (ctx.mainBranch ?? main)) return about ? refuse(`a plan is not approved on ${branch}: an epic plan on its epic branch, a task plan on its task branch`) : PASS;
    const epic = epicPlanOf(root, branch, ctx.plansDir);
    if (epic) {
        if (!about) return PASS;
        // The epic removes the cause its incident names: the line is required before any reading, and an analysis named as its source is read by the roles.
        const cause = causeProblem(epic.text, (path) => existsSync(join(root, path)));
        if (cause) return refuse(`the epic plan: ${cause}`);
        if (ctx.approved?.(epic.hash, epic.text, true)) return refuse('the owner already approved this epic plan text in a window: node tools/task-flow-script.mjs plan-red writes the mark by that answer');
        const fault = prove(epic.hash, epic.text, epic.path);
        if (fault) return refuse(fault.text);
        const analyses = causeSources(epic.text).map((path) => ({ path, hash: textOf(join(root, path), ctx).hash }));
        const unread = analysisFault({ analyses, roles: ctx.roles(epic.text), records: ctx.records() });
        if (unread) return refuse(unread.text);
        const unhanded = handed(epic.hash, epic.text);
        if (unhanded) return refuse(unhanded);
        return planWindow(input.tool_input, { key, hash: epic.hash, text: epic.text }).exact ? PASS : refuse('a window about the epic plan stands only in the exact form: node tools/task-flow-script.mjs plan-window');
    }
    const plan = ownPlan(git, folder);
    const workingFile = join(root, folder, 'plan.md');
    if (!plan) {
        if (existsSync(workingFile)) return refuse(`plan.md of ${branch} is written and not committed: ${again}`);
        return key !== branch && about ? refuse(`${branch} added no plan: nothing to approve — a task plan is approved on its own branch, an epic plan on the epic branch`) : PASS;
    }
    const window = planWindow(input.tool_input, { key, hash: plan.hash, text: plan.text });
    const held = ctx.holds(branch);
    if (plan.edited) return refuse(`the working plan.md differs from its last commit: ${again}`);
    // The window is the last step of the plan, asked once for a text: after the red run, before the mark.
    if (window.about && held) return refuse('the approval mark already holds this plan text: no window is asked again');
    // An answer about this text in any session record of the tree: plan-red writes the mark, the roles are not asked again.
    if (window.about && ctx.ready?.(branch)?.planSha256 === plan.hash && ctx.approved?.(plan.hash, plan.text)) return refuse('the owner already approved this plan text in a window: node tools/task-flow-script.mjs plan-red writes the mark by that answer');
    const claims = held ? [] : claimsOf({ root, text: plan.text, sha: plan.sha, steps: ctx.steps?.ofPlan(plan.text) ?? [], expect: ctx.expect });
    if (claims.length > 0) return refuse(`план не держит своих заявлений: ${claims.join('; ')} — ${again}`);
    const cause = !held && taskCause(plan.text);
    if (cause) return refuse(`${cause} — ${again}`);
    const fault = !held && prove(plan.hash, plan.text, `${folder}/plan.md`);
    if (fault) return refuse(fault.text);
    const unhanded = window.about && !held && handed(plan.hash, plan.text);
    if (unhanded) return refuse(unhanded);
    if (window.about && ctx.ready?.(branch)?.planSha256 !== plan.hash) return refuse('no ready record of this plan text: node tools/task-flow-script.mjs plan-red reads the roles and runs the checks red first');
    return window.about && !window.exact ? refuse('a window about the plan stands only in the exact form: node tools/task-flow-script.mjs plan-window') : PASS;
}

export function runPlanCommand(command, args, ctx) {
    if (command === 'plan-ask-call') {
        let verdict;
        try {
            verdict = planAsk(ctx);
        } catch (error) {
            verdict = refuse(`plan-ask-call: the check broke — ${error.message}; the window and the exit are refused`);
        }
        return { lines: [JSON.stringify(verdict)], code: verdict.refuse ? 0 : 1 };
    }
    const [file] = args.filter((arg, index) => !arg.startsWith('--') && !['--part', '--at'].includes(args[index - 1]));
    const at = args.indexOf('--at');
    if (command === 'plan-claims' && at >= 0 && !/^[\w./~^-]+$/.test(args[at + 1] ?? '')) return { lines: ['plan-claims: --at takes a commit — plan-claims <file> --at <sha>'], code: 2 };
    if (command === 'plan-window') {
        const branch = ctx.git.branch();
        const plan = ownPlan(ctx.git, folderOf(branch, ctx.tasksDir ?? 'docs/tasks')) ?? epicPlanOf(ctx.root, branch, ctx.plansDir);
        return plan ? { lines: [JSON.stringify(windowOf(keyOf(ctx.git, branch), plan.text))], code: 0 } : { lines: [`plan-window: the branch ${branch} added no plan`], code: 1 };
    }
    if (!file) return { lines: [`${command}: name the file — ${command} <file>`], code: 2 };
    // A plan whose folder is taken apart is read from the commit `--at` names: the measure of the metric reads old plans.
    const kept = at >= 0 && command === 'plan-claims' && spawnSync('git', ['show', `${args[at + 1]}:${file}`], { cwd: ctx.root, encoding: 'utf8' });
    const read = textOf(file, ctx) ?? (kept?.status === 0 ? { path: file, text: effectivePlan(kept.stdout, '', []) } : null);
    if (!read) return { lines: [`${command}: no file ${file}`], code: 1 };
    if (command === 'plan-read') {
        const parts = partsOf(read.text);
        const at = args.indexOf('--part');
        const n = at >= 0 ? Number(args[at + 1]) : 1;
        if (!Number.isInteger(n) || n < 1 || n > parts.length) return { lines: [`plan-read: no part ${args[at + 1]} — the text has ${parts.length}`], code: 2 };
        return { lines: [`PLAN-SHA256 ${read.hash} ${read.path} ${n}/${parts.length}`, `${parts[n - 1]}PLAN-END ${read.hash} ${n}/${parts.length}`], code: 0 };
    }
    if (command === 'plan-run') {
        // The suites of the run go side by side: the answer is a promise, and the script awaits it.
        // The plan of the branch runs with the replacements of its course of work; the fingerprint stays the plan text's.
        const branch = ctx.git.branch();
        const own = branch && read.path === `${folderOf(branch, ctx.tasksDir ?? 'docs/tasks')}/plan.md` ? planOf(ctx.git, folderOf(branch, ctx.tasksDir ?? 'docs/tasks')) : null;
        const run = runPlanText({ text: own?.text ?? read.text, hash: read.hash, steps: ctx.steps, expect: ctx.expect, root: ctx.root, marksDir: ctx.marksDir, limitMs: runLimitMs(ctx.root) });
        return run.then((lines) => ({ lines, code: 0 }));
    }
    if (command === 'plan-claims') {
        const branch = ctx.git.branch();
        const own = branch && read.path === `${folderOf(branch, ctx.tasksDir ?? 'docs/tasks')}/plan.md` && ownPlan(ctx.git, folderOf(branch, ctx.tasksDir ?? 'docs/tasks'));
        const sha = at >= 0 ? args[at + 1] : own ? own.sha : 'HEAD';
        const claims = claimsOf({ root: ctx.root, text: read.text, sha, steps: ctx.steps.ofPlan(read.text), expect: ctx.expect });
        return claims.length > 0 ? { lines: claims.map((one) => `plan-claims: ${one}`), code: 1 } : { lines: [`plan-claims: the claims hold on ${sha.slice(0, 9)}`], code: 0 };
    }
    return { lines: [`plan commands: unknown ${command}`], code: 2 };
}
