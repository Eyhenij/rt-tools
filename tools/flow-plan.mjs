// rt-kit v0.51.0 · checks/flow-plan.mjs · 31e1f2991b98 · правится надстройкой, не здесь
/**
 * The approval of a plan and the forms of its checks — the engine commands `plan-check` and
 * `plan-red`.
 *
 * `plan-check <plan.md>` judges a plan before it is written: every step carries a check line, its
 * expected result is in a form of `expect`, no check is a command of the work, and no check hides its
 * result — a pipe without `pipefail`, an absence counted by `grep -c`. A guard of the plan write,
 * where one is laid out, calls it and refuses the write on any problem.
 *
 * `plan-red` writes the approval mark of the plan of the branch when all of it holds: every check of
 * the plan, run now, does not match — a check green before the work measures nothing; the record of
 * the conversation holds calls of the roles of the path, `pathRoles`; and after the last of them the
 * owner chose «Одобряю план» in the window of the exact form about this text, `exactAnswer`, the answer
 * judged by `approvalOf` of the engine as the mark check judges it. Another answer gives no mark. The record counts only when it
 * is a session record of this repository. The mark carries the answer, the place of the answer — the
 * record and the uuid of its entry — the commit of the plan, its fingerprint and the red output of
 * every step.
 *
 * The checks are measured on the tree of the plan commit: red is a statement about that tree, not
 * about the current one. At the plan commit with no tracked file changed they run in place; past it,
 * or with an uncommitted edit, in a detached worktree of the plan commit under the system temporary
 * directory, with every `node_modules` of the repository linked at its place. The worktree is removed
 * after the run whatever its end; a worktree that cannot be made is a refusal, and nothing runs.
 * The checks run as `plan-run` runs them, under the same limit: a red run past it gives no mark.
 *
 * A tree whose task folder lives in the working copy, `flow.taskFolder: "workcopy"`, has no plan commit:
 * the plan is read from disk and measured at the approval head — the head of the mark it replaces while
 * that head is an ancestor of HEAD, else HEAD — with the files of the folder that are no text put into the
 * temporary tree. The answer must be later than the last write of the plan file. The mark names the head,
 * the branch and the fingerprint of every file of the frozen copy it writes.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { compareExpected, isWriteCommand } from './flow-data.mjs';
import { causeProblem, decisionProblems } from './flow-decision.mjs';
import { callOf } from './flow-guard-run.mjs';
import { textAfter } from './flow-guard.mjs';
import { StepRefused, planOfBranch } from './flow-plan-of.mjs';
import { readProfile, taskKeyOfBranch } from './flow-profile.mjs';
import { approvalFault, openRecords } from './flow-step.mjs';
import { lightOf, planProofFault, planWindow, runLimitMs } from './plan-commands.mjs';
import { claimsOf } from './plan-claims.mjs';
import { footprintProblems } from './plan-drift.mjs';
import { epicPlanOf } from './plan-epic.mjs';
import { carry, planTree } from './plan-tree.mjs';
import { checkRunner, suitesOf } from './plan-run.mjs';
import { stepsOfPlan } from './work-steps-lib.mjs';

// The rule of an approving answer lies with the engine: next to it where it is laid out, one level up in the package.
const HERE = dirname(fileURLToPath(import.meta.url));
const OWNER = [join(HERE, 'task-flow/source/owner.mjs'), join(HERE, '../task-flow/source/owner.mjs')].find((path) => existsSync(path));
if (!OWNER) throw new Error(`flow-plan: the engine source task-flow/source/owner.mjs is not laid out next to ${HERE}`);
const { approvalOf, wordOf } = await import(pathToFileURL(OWNER).href);
// The forms of the agreement line lie with the measurer of exit 3, laid out the same way.
const TEXT = [join(HERE, 'task-flow/measure/text.mjs'), join(HERE, '../task-flow/measure/text.mjs')].find((path) => existsSync(path));
if (!TEXT) throw new Error(`flow-plan: the engine measurer task-flow/measure/text.mjs is not laid out next to ${HERE}`);
const { agreementLines } = await import(pathToFileURL(TEXT).href);
// The effective plan and the role records lie with the sources of the engine, laid out the same way.
const sourceOf = async (name) => import(pathToFileURL([join(HERE, `task-flow/source/${name}`), join(HERE, `../task-flow/source/${name}`)].find((path) => existsSync(path))).href);
const { effectivePlan, planHash, planTextAt } = await sourceOf('plan-text.mjs');
const { roleRecords } = await sourceOf('session.mjs');
// The frozen copy of a folder in the working copy lies with the engine sources, laid out the same way.
const frozen = await import(pathToFileURL(OWNER.replace(/owner\.mjs$/, 'frozen.mjs')).href);

const AGREEMENT_FORMS =
    '«**Spec:** `<path>`», «**Draft:** `<path>`», «**Описание фичи:** `<path>`» and their Russian forms, «**Behaviour:** unchanged — <reason>», «**Поведение:** не меняется — <reason>», «**Описание фичи:** не нужно — <reason>»';

/**
 * Why a plan text names no agreement line the code-edit hook and exit 3 both read, or null. A reason
 * there is none counts first, as with the hook; else the path the hook takes must be `found` on disk or
 * in the history.
 */
export function agreementProblem(text, found) {
    const { reasons, taken } = agreementLines(text);
    if (reasons.length > 0) return null;
    if (taken === null) return `the plan names no agreement line the code-edit hook and exit 3 both read: ${AGREEMENT_FORMS}`;
    return found(taken) ? null : `the agreement path ${taken} stands neither on disk nor in the history`;
}

/** Whether a path of the tree at `root` stands on disk or ever stood in the history. */
const foundIn = (root) => (path) =>
    existsSync(path.startsWith('/') ? path : join(root, path)) || gitOut(['log', '-1', '--format=%H', '--', path], root).stdout.trim() !== '';

/** The roles that prove their reading of a plan, by its path: the only place they are named. */
export const PATH_ROLES = { full: ['product-strategist', 'goal-critic', 'qa-engineer'], light: ['qa-engineer'] };

/** The text of a file on the main branch of the tree at `root`, or null: `origin/HEAD`, then the base of the profile, then `main`. */
const mainText = (root, path) => {
    for (const ref of ['origin/HEAD', `origin/${readProfile(root).base}`, 'origin/main', 'main']) {
        const shown = gitOut(['show', `${ref}:${path}`], root);
        if (shown.status === 0) return shown.stdout;
    }
    return null;
};

/**
 * The roles that prove the reading of a plan before any window about it: the three of the full path, or
 * `qa-engineer` alone where the tree's command names the plan light, minus `rolesOff` and the roles
 * without a file. Both are read from the main branch: a branch does not switch off the roles judging it.
 */
export function pathRoles(root, text) {
    let settings = {};
    try {
        settings = JSON.parse(mainText(root, '.claude/rt-kit.json') ?? '{}');
    } catch {
        settings = {};
    }
    const off = new Set(Array.isArray(settings.rolesOff) ? settings.rolesOff : []);
    const agents = settings.layout?.agents ?? '.claude/agents';
    const roles = PATH_ROLES[lightOf(root, text) ? 'light' : 'full'];
    return roles.filter((role) => !off.has(role) && mainText(root, `${agents}/${role}.md`) !== null);
}

/**
 * What `plan-ask-call` judges by, besides the tree: the hook input from stdin, the role records of its
 * session, the roles of the path and whether the approval mark of the branch holds.
 */
export function planAskInput(root, source) {
    const input = ((text) => (text.trim() ? JSON.parse(text) : null))(readFileSync(0, 'utf8'));
    if (input?.transcript_path) process.env.RT_FLOW_TRANSCRIPT = input.transcript_path;
    return {
        input,
        records: (transcript) => source('session').roleRecords(transcript),
        roles: (plan) => pathRoles(root, plan),
        holds: holdsOf(root, source),
        ready: (branch) => source('marks').ready(branch),
        approved: (hash, text, epic = false) => {
            const branch = gitOut(['branch', '--show-current'], root).stdout.trim();
            const folder = `${process.env.RT_FLOW_TASKS_DIR || 'docs/tasks'}/${branch}`;
            const since = epic ? null : (planTextAt(source('git'), folder)?.written ?? Number(gitOut(['log', '-1', '--format=%ct', '--', `${folder}/plan.md`], root).stdout.trim()) * 1000);
            const own = { file: input?.transcript_path, entries: readRecord(input?.transcript_path) };
            return Boolean(answerAcross(own, { root, task: taskOf(branch), roles: epic ? null : pathRoles(root, text), since, current: { hash, text } }));
        },
        handed: { tool: process.env.RT_PLAN_FILE_TOOL ?? 'SendUserFile', dir: process.env.RT_HANDOFF_DIR, calls: () => source('session').events().filter((event) => event.kind === 'call') },
    };
}

/** The task key of a branch, or the branch itself. */
const taskOf = (branch) => taskKeyOfBranch(branch, readProfile().branch) ?? branch.match(/^([A-Z]+-\d+)-/)?.[1] ?? branch;
/** A JSON text as a value, or null where it does not parse. */
const json = (text) => {
    try {
        return JSON.parse(text);
    } catch {
        return null;
    }
};

/** Whether the approval mark of a branch holds the plan text: the window and the check of the files ask it. */
export const holdsOf = (root, source) => (branch) => approvalFault(source('marks').approval(branch), taskOf(branch)) === null;

/** The refusal of a plan whose decision is not complete: all it lacks in one line. An empty list — it is complete. */
const decisionRefusal = (text) =>
    [decisionProblems(text).join('; ')].filter(Boolean).map((lacks) =>
        `the decision of the plan is not complete: ${lacks}. A change without new symbols writes one line under the heading instead of the table: «Решения нет: <reason>» («No decision: <reason>»)`);

/** Whether the plan of a commit answers for its decision: one written before the engine read it does not. */
const answersForDecision = (sha) => {
    const own = relative(gitOut(['rev-parse', '--show-toplevel']).stdout.trim(), join(HERE, 'flow-decision.mjs'));
    const holds = (rev) => gitOut(['cat-file', '-e', `${rev}:${own}`]).status === 0;
    return own.startsWith('..') || !holds('HEAD') || holds(sha);
};

/**
 * What is wrong with a plan text; an empty list means it may be written. `forms: false` leaves out the
 * forms that hide a result and `decision: false` the decision: an approved plan keeps what it has.
 */
export function planProblems(text, steps, model, { forms = true, decision = true } = {}) {
    const problems = [...(forms ? [...formProblems(steps.ofPlan(text)), ...footprintProblems(text, dirIn('.'))] : []), ...(decision ? decisionRefusal(text) : [])];
    for (const step of steps.ofPlan(text)) {
        if (step.command === null) problems.push(`step ${step.number} has no check line`);
        else if (isWriteCommand(step.command, model.words)) problems.push(`the check of step ${step.number} is a command of the work: ${step.command}`);
        else if (compareExpected(model.expect, step.expected, 0, '') === null) problems.push(`the expected result of step ${step.number} is in no form: ${step.expected}`);
    }
    return problems;
}

/**
 * The command without its quoted strings, escaped characters and substitutions: what is left is the
 * shell's own. The verdict of a substitution is not the verdict of the command. The code of `bash -c`
 * stands in quotes and is not judged.
 */
const bare = (command) => {
    let text = command
        .replace(/\\./g, ' ')
        .replace(/'[^']*'/g, "''")
        .replace(/"[^"$`]*"/g, "''")
        .replace(/`[^`]*`/g, ' ')
        .replace(/\$\{[^}]*\}/g, ' ');
    for (let before = ''; before !== text; ) {
        before = text;
        text = text.replace(/[$<]\([^()]*\)/g, ' ');
    }
    return text
        .replace(/"[^"]*"/g, "''")
        .replace(/\[\[.*?\]\]/g, ' ')
        .replace(/\bcase\b.*?\besac\b/g, ' ')
        .replace(/>\|/g, '>');
};

/** Whether the command is a pipe whose verdict the last part alone decides. */
const isBarePipe = (command) => {
    const pipe = bare(command).replace(/\|\|/g, '  ').indexOf('|');
    return pipe >= 0 && !/\bset\b[^;&|]*\bpipefail\b/.test(bare(command).slice(0, pipe));
};

/** Whether the command counts by `grep -c`, or by `grep | wc -l`, and the expected result is nothing found. */
const isCountedAbsence = (command, expected) => {
    const text = bare(command);
    const counts = /\b([ef]?grep|rg)\b[^|;&]*\s(-[A-Za-z]*c[A-Za-z]*|--count)(?=\s|$)/.test(text) || /\b([ef]?grep|rg)\b[^;&]*\|\s*wc\s+-l/.test(text);
    return counts && !/\|\|\s*(true|:)/.test(text) && /^(==?\s*0|<=?\s*0|`0`|<\s*1|\/\^0\$\/)$/.test(expected.trim());
};

/**
 * The checks of a list of plan steps whose form hides the result. They are asked when the plan is
 * written, not by `plan-red`: a plan approved before this was asked keeps its checks.
 */
export function formProblems(planSteps) {
    const problems = [];
    for (const step of planSteps) {
        if (step.command === null) continue;
        if (isBarePipe(step.command))
            problems.push(`the check of step ${step.number} is a pipe without «set -o pipefail;»: the last part alone decides: ${step.command}`);
        if (isCountedAbsence(step.command, step.expected))
            problems.push(
                `the check of step ${step.number} counts an absence by «grep -c»: without a match grep exits 1 and the check never matches. Write «grep -q … → exit 1»: ${step.command}`
            );
        if (/^`\s*(?:(?:==?|>=|<=)\s*-?\d+|exit\s+\d+)\s*`$/.test(step.expected.trim()))
            problems.push(`the expected result of step ${step.number} is a number or a code in backticks: it is read as a line of text and never matches. Write it bare: ${step.expected}`);
    }
    return problems;
}

const dirIn = (root) => (path) => statSync(join(root, path), { throwIfNoEntry: false })?.isDirectory() ?? false;

/**
 * The first problem of the plan of the branch the hook input writes, or null: another file, a shell command
 * and a text a holding approval mark already holds are not judged, and a template filled in by edits has no
 * decision yet. The claims are judged on the start of the work, `git.addedBy` of plan.md, or on HEAD at the
 * first write. The step guard asks it.
 */
export function writtenPlanProblem(input, git = null) {
    const root = gitOut(['rev-parse', '--show-toplevel']).stdout.trim();
    const branch = gitOut(['rev-parse', '--abbrev-ref', 'HEAD']).stdout.trim();
    const call = callOf(input, root);
    if (!call?.path || call.path !== `${process.env.RT_FLOW_TASKS_DIR || 'docs/tasks'}/${branch}/plan.md`) return null;
    const common = gitOut(['rev-parse', '--path-format=absolute', '--git-common-dir']).stdout.trim();
    const file = join(root, call.path);
    const before = existsSync(file) ? readFileSync(file, 'utf8') : null;
    const after = textAfter(call, before);
    // A return of an edited plan.md to the last plan commit is never refused: that text is the one the roles and the owner read.
    const last = git && (git.lastChangedBy(call.path) ?? git.addedBy(call.path));
    const held = last && planHash(effectivePlan(git.versionAt(call.path, last) ?? '\0', '', []));
    if (held && held === planHash(effectivePlan(after, '', [])) && held !== planHash(effectivePlan(before ?? '', '', []))) return null;
    const mark = ((path) => (existsSync(path) ? json(readFileSync(path, 'utf8')) : null))(join(common, 'rt-kit/approval', `${branch}.json`));
    if (mark?.planSha256 === planHash(effectivePlan(after, '', [])) && approvalFault(mark, taskOf(branch)) === null) return null;
    if (call.edits && stepsOfPlan(after).some(({ name }) => /^<.+>$/.test(name))) return formProblems(stepsOfPlan(after))[0] ?? null;
    // The claims are judged on the start of the work, as the window judges them: a false one never reaches the roles.
    const sha = git?.addedBy(call.path) ?? 'HEAD';
    return formProblems(stepsOfPlan(after))[0] ?? footprintProblems(after, dirIn(root))[0] ?? decisionRefusal(after)[0] ?? causeProblem(after, (path) => existsSync(join(root, path))) ?? agreementProblem(after, foundIn(root)) ?? (claimsOf({ root, text: after, sha, steps: stepsOfPlan(after) }).join('; ') || null);
}

/** The record of the conversation as entries, oldest first; a line that does not parse is skipped. */
export function readRecord(file) {
    if (!file || !existsSync(file)) return [];
    const entries = [];
    for (const line of readFileSync(file, 'utf8').split('\n')) {
        if (!line.trim()) continue;
        try {
            entries.push(JSON.parse(line));
        } catch {
            // A broken line is no entry.
        }
    }
    return entries;
}

const roleCalls = (entry) =>
    entry.type === 'assistant' && Array.isArray(entry.message?.content)
        ? entry.message.content.filter((part) => part?.type === 'tool_use' && part.name === 'Agent').map((part) => part.input?.subagent_type)
        : [];

/**
 * The latest approving answer of the owner with `roles` called before it: an answer that approves the
 * plan of the task by `approvalOf`; the mark takes it only beside the window, `exactAnswer`. The roles called again in a review
 * round later do not hide it. With no roles to wait for, the answer counts only when it is not
 * earlier than `since`, the moment of the plan commit in milliseconds. Null when there is none.
 */
export function approvingEntry(entries, task, roles = PATH_ROLES.full, since = null) {
    const called = new Set();
    let found = null;
    for (const entry of entries) {
        for (const role of roleCalls(entry)) if (roles.includes(role)) called.add(role);
        if (roles.some((role) => !called.has(role))) continue;
        if (roles.length === 0 && !(Date.parse(entry.timestamp ?? '') >= (since ?? Infinity))) continue;
        const answer = approvalOf(entry, task);
        if (answer) found = { answer, uuid: entry.uuid ?? null };
    }
    return found;
}

/** The last word of the owner holding «одобр» that the rule did not count, for the refusal to quote. */
const uncounted = (entries) => {
    for (let index = entries.length - 1; index >= 0; index -= 1) {
        const word = wordOf(entries[index]);
        if (word && /одобр/iu.test(word)) return word.replace(/\s+/g, ' ').trim().slice(0, 160);
    }
    return null;
};

/** The text of the approving answer, or null — the same test as `approvingEntry`. */
export const approvingAnswer = (entries, task) => approvingEntry(entries, task)?.answer ?? null;

const gitOut = (args, cwd) => spawnSync('git', args, { cwd, encoding: 'utf8' });

/** The answer «Одобряю план <task>» chosen in a window of the exact form for this plan text: the window is the input of its call. */
function exactAnswer(record, task, { hash, text }) {
    const calls = new Map(record.flatMap((entry) => (Array.isArray(entry?.message?.content) ? entry.message.content : [])).filter((part) => part?.type === 'tool_use').map((part) => [part.id, part.input]));
    return [...record].reverse().find((entry) => entry.uuid && entry.toolUseResult?.answers?.[`Одобряете план ${task}?`] === `Одобряю план ${task}` && planWindow(calls.get((entry.message?.content ?? []).find?.((part) => part?.type === 'tool_result')?.tool_use_id), { key: task, hash, text }).exact);
}

/**
 * The session record where the owner chose the exact window about this text after the calls of the roles of the
 * path: the own record first, then the others of the tree that hold the answer. Both conditions judge one record.
 * Roles `null` judge the exact window alone, as the mark of an epic plan is judged.
 */
export function answerAcross(own, { root, task, roles, since, current }) {
    const judged = (entries) => (roles === null || approvingEntry(entries, task, roles, since) ? exactAnswer(entries, task, current) : null);
    const mine = judged(own.entries);
    if (mine) return { record: own.file, uuid: mine.uuid };
    const records = openRecords(root);
    for (const file of records.holding(`Одобряю план ${task}`, own.file)) {
        const found = judged(records.read(file));
        if (found) return { record: file, uuid: found.uuid };
    }
    return null;
}

/**
 * The mark of an epic plan: the owner chose the exact window on the epic branch, in this session record or another
 * of the tree, and the roles read its fingerprint — the readings of both records count.
 */
function epicRed(epic, marks, record) {
    const file = process.env.RT_FLOW_TRANSCRIPT ?? '';
    const root = gitOut(['rev-parse', '--show-toplevel']).stdout.trim();
    const held = openRecords().holds(file);
    const found = answerAcross({ file: held ? file : null, entries: held ? record : [] }, { root, task: epic.key, roles: null, current: epic });
    const elsewhere = found && found.record !== file ? roleRecords(found.record) : [];
    const fault = held || found ? planProofFault({ hash: epic.hash, roles: pathRoles(root, epic.text), records: [...(held ? roleRecords(file) : []), ...elsewhere], planFile: epic.path })?.text : `the record «${file}» is not a session record of this repository`;
    if (fault || !found) return console.log(`plan-red: ${fault || `no chosen «Одобряю план ${epic.key}» in a window of the exact form: node tools/task-flow-script.mjs plan-window`}; no mark`), 1;
    marks.writeApproval(epic.branch, { answer: `Одобряю план ${epic.key}`, plan: epic.sha, place: { record: found.record, uuid: found.uuid }, planSha256: epic.hash, planPath: epic.path, epic: true });
    return console.log(`plan-red: the approval mark of the epic plan is written — fingerprint ${epic.hash.slice(0, 12)}`), 0;
}

/** The plan of a branch whose folder lives in the working copy: the text on disk, at the approval head of `planTextAt`. */
function diskPlan(git) {
    const branch = git.branch();
    const root = gitOut(['rev-parse', '--show-toplevel']).stdout.trim();
    const folder = `${process.env.RT_FLOW_TASKS_DIR || 'docs/tasks'}/${branch}`;
    if (!existsSync(join(root, folder, 'plan.md'))) throw new StepRefused(`${folder}/plan.md is not on disk`);
    const { sha, text, written } = planTextAt(git, folder);
    const fingerprint = createHash('sha256').update(text).digest('hex').slice(0, 16);
    return { branch, folder, sha, text, fingerprint, root, dir: join(root, folder), written };
}

/**
 * Runs every check of the plan after the roles of the path read it and writes the ready record; with the owner's
 * answer of an exact-form window about the same text it writes the approval mark too. Returns the code.
 */
export async function runPlanRed({ git, steps, marks }, model, record, limitMs = null) {
    const epic = epicPlanOf(gitOut(['rev-parse', '--show-toplevel']).stdout.trim(), gitOut(['branch', '--show-current']).stdout.trim());
    if (epic) return epicRed(epic, marks, record);
    let plan;
    try {
        plan = git.profile?.().taskFolder === 'workcopy' ? diskPlan(git) : planOfBranch(git, model.words);
    } catch (error) {
        if (!(error instanceof StepRefused)) throw error;
        return console.log(`plan-red: ${error.message}`), 1;
    }
    const folder = `${process.env.RT_FLOW_TASKS_DIR || 'docs/tasks'}/${plan.branch}`;
    const at = planTextAt(git, folder);
    if (at?.edited) {
        console.log(`plan-red: ${folder}/plan.md is edited on the disk: commit the edit of the plan, then plan-red; no check runs, no mark`);
        return 1;
    }
    // A mark that holds the plan text lifts the judgment of its decision and claims; a mark file alone does not.
    // The claims are judged on the start of the work, as the window and the write judge them.
    const top = gitOut(['rev-parse', '--show-toplevel']).stdout.trim();
    const judged = approvalFault(marks.approval(plan.branch), taskOf(plan.branch)) !== null && answersForDecision(plan.sha);
    const problems = [
        ...planProblems(plan.text, steps, model, { forms: false, decision: judged }),
        ...(judged ? claimsOf({ root: top, text: plan.text, sha: plan.sha, steps: steps.ofPlan(plan.text), expect: model.expect }) : []),
    ];
    if (problems.length > 0) {
        console.log(problems.map((p) => `plan-red: ${p}`).join('\n'));
        console.log(plan.dir ? `plan-red: the plan is read from ${plan.folder}/plan.md on disk: the fix goes there` : `plan-red: the plan is read from the commit of its last edit, ${(at?.sha ?? plan.sha).slice(0, 9)}: the fix is a commit of plan.md`);
        return 1;
    }
    // A mark the hook would not honour freezes the plan with no lawful move: the line is asked first.
    const agreement = agreementProblem(plan.text, foundIn(top));
    if (agreement) {
        console.log(
            `plan-red: no agreement line — ${agreement}. The fix is ${plan.dir ? `an edit of ${plan.folder}/plan.md on disk` : 'a commit of plan.md'}, then the roles read the plan again and the owner approves it again; no mark`
        );
        return 1;
    }
    const task = taskOf(plan.branch);
    const root = top;
    // The roles of the path read the plan text before any check runs: a record of another repository proves nothing.
    const file = process.env.RT_FLOW_TRANSCRIPT ?? '';
    const held = openRecords().holds(file);
    const current = { hash: at.hash, text: effectivePlan(at.text, '', []) };
    const roles = pathRoles(root, plan.text);
    const grill = existsSync(join(root, folder, 'grill.md')) ? planHash(effectivePlan(readFileSync(join(root, folder, 'grill.md'), 'utf8'), '', [])) : null;
    // An answer given in another session about this text, once the ready record holds it: the role readings of that record count too.
    const since = plan.written ?? Number(gitOut(['show', '-s', '--format=%ct', at?.sha ?? plan.sha]).stdout.trim()) * 1000;
    const found = marks.ready(plan.branch)?.planSha256 === at.hash ? answerAcross({ file: held ? file : null, entries: held ? record : [] }, { root, task, roles, since, current }) : null;
    const elsewhere = found && found.record !== file ? roleRecords(found.record) : [];
    const fault = planProofFault({ hash: current.hash, grillHash: grill, roles, records: [...(held ? roleRecords(file) : []), ...elsewhere], planFile: `${folder}/plan.md`, grillFile: `${folder}/grill.md` });
    // The role readings are read from the session record: without one the move is to name it.
    if (fault && !held && !found) return console.log(`plan-red: no session record of this repository in RT_FLOW_TRANSCRIPT («${file}»), and the role readings are read from it — RT_FLOW_TRANSCRIPT=<the .jsonl of this session under ~/.claude/projects/> node tools/task-flow-script.mjs plan-red; no ready record, no mark`), 1;
    if (fault) return console.log(`plan-red: ${fault.text}\nplan-red: no ready record, no mark`), 1;
    const red = {};
    let green = false;
    const planSteps = steps.ofPlan(plan.text);
    // The red output of the same plan text is taken again, from the ready record or the mark: the engine alone
    // wrote them, and the checks of a plan in progress are green by now. A rebase keeps the text; a new text runs whole.
    const ready = marks.ready(plan.branch);
    const prior = [ready, marks.approval(plan.branch)].find((one) => one?.red && one.planSha256 === at?.hash && planSteps.every((step) => typeof one.red[step.number] === 'string'));
    if (prior) {
        for (const step of planSteps) red[step.number] = prior.red[step.number];
        console.log(`plan-red: the checks were red by the ${prior === ready ? 'ready record' : 'mark'} of this plan text; no check runs`);
    } else {
        let tree;
        try {
            tree = planTree(plan.sha);
        } catch (error) {
            if (!(error instanceof StepRefused)) throw error;
            return console.log(`plan-red: ${error.message}; no check runs, no ready record`), 1;
        }
        console.log(`plan-red: the checks run ${tree.place}`);
        // The same run as `plan-run` of the role: the Input suites once, side by side, then the steps, under one limit.
        const runner = checkRunner({ root: tree.cwd, limitMs: limitMs ?? runLimitMs(root) });
        try {
            if (plan.dir && tree.cwd !== plan.root) carry(plan, tree.cwd);
            await runner.suites(suitesOf(plan.text).flatMap(({ path }) => (existsSync(join(tree.cwd, path)) ? [path] : [])));
            for (const step of planSteps) {
                const run = await runner.step(step.command, `step ${step.number}`);
                const verdict = run.timedOut ? { matched: false } : compareExpected(model.expect, step.expected, run.code, run.output);
                red[step.number] = run.timedOut ? 'the limit ran out' : `exit ${run.code}, ${run.output.trim().split('\n').pop() ?? ''}`;
                console.log(`${step.number} ${verdict.matched ? 'green before the work' : 'red'} · ${red[step.number]}`);
                if (verdict.matched) green = true;
            }
        } finally {
            runner.dispose();
            tree.remove();
        }
        const overrun = runner.overrun();
        if (overrun) return console.log(`plan-red: the red ${overrun}; no ready record`), 1;
    }
    if (green) return console.log('plan-red: a check is green before the work and measures nothing; no ready record'), 1;
    // Only a session record of this repository opens the window: the ready record and the mark name it.
    if (!held && !found) return console.log(`plan-red: the record «${file}» is not a session record of this repository; no ready record, no mark`), 1;
    marks.writeReady(plan.branch, { plan: plan.sha, red, planSha256: at.hash, planPath: `${folder}/plan.md` });
    console.log(`plan-red: the ready record is written — fingerprint ${current.hash.slice(0, 12)}`);
    // The owner's answer of an exact-form window about this text, after the calls of the roles of the path, gives the mark.
    // A ready record written by this run held no text before it: no other session could answer, the own record is enough.
    const exact = found ?? ((one) => one && { record: file, uuid: one.uuid })(approvingEntry(record, task, roles, since) && exactAnswer(record, task, current));
    if (!exact) {
        const word = uncounted(record);
        console.log(`plan-red: no approval mark yet — ask the owner once by node tools/task-flow-script.mjs plan-window, then plan-red writes the mark${word ? `; the last word with «одобр», not counted: «${word}»` : ''}`);
        return 0;
    }
    const answer = `Одобряю план ${task}`;
    const mark = { answer, fingerprint: plan.fingerprint, red, place: { record: exact.record, uuid: exact.uuid }, planSha256: at.hash, planPath: `${folder}/plan.md` };
    if (plan.dir) {
        // The approval of a folder in the working copy: the frozen copy and its fingerprints, at the approval head.
        const dir = join(gitOut(['rev-parse', '--path-format=absolute', '--git-common-dir']).stdout.trim(), 'rt-kit');
        marks.writeApproval(plan.branch, { ...mark, branch: plan.branch, head: plan.sha, files: frozen.freeze(dir, plan.branch, plan.dir) });
    } else marks.writeApproval(plan.branch, { ...mark, plan: plan.sha });
    console.log(`plan-red: the approval mark is written — «${answer}», fingerprint ${current.hash.slice(0, 12)}`);
    return 0;
}

// `node flow-plan.mjs written` with the hook input on stdin prints the problem of the plan being written.
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1] && process.argv[2] === 'written') {
    console.log(writtenPlanProblem(JSON.parse(readFileSync(0, 'utf8') || '{}'), (await sourceOf('git.mjs')).open()) ?? '');
}
