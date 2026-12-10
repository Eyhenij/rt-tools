// rt-kit v0.51.0 · checks/plan-drift.mjs · fe46eadec926 · правится надстройкой, не здесь
/**
 * Whether the files of a branch stand inside its approved plan.
 *
 *   node task-flow-script.mjs plan-drift-call [--branch <name>] [--push]
 *
 * A branch other than the main one names every file it changed outside the service directories in its plan:
 * by an exact path in the footprint or in the Modules row of the effective plan, or by the line
 * «Файл добавлен» of the progress. A copy laid out from the package is named by its resource. A branch with
 * code and no plan, a plan whose mark does not hold, a light plan with a full diff, a file past its budget, an
 * edit inside a merge in a file only one side changed and a server copy ahead of the check are refused. The
 * epic branch judges the tasks merged after the first commit that carried the end-of-turn hook by their own
 * plans and refuses its own commits with code; what was merged before is history.
 *
 * The verdict is one JSON line `{"refuse","text","outside"}`; `--push` prints the text and exits with 1 on a
 * refusal, for the set before a push, or with 8 when the answer of the role on this diff is all it lacks. A broken check refuses: the turn and the push wait for its repair.
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { bareCall } from './plan-proof.mjs';
import { handoverMiss } from './work-steps-lib.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const near = (path) => [join(HERE, path), join(HERE, '..', path)].find((one) => existsSync(one));
const { planOf, planTextAt, LIFT, effectivePlan } = await import(pathToFileURL(near('task-flow/source/plan-text.mjs')).href);
const { open: openGit } = await import(pathToFileURL(near('task-flow/source/git.mjs')).href);
const frozen = await import(pathToFileURL(near('task-flow/source/frozen.mjs')).href);
const { marksDir, open: openMarks } = await import(pathToFileURL(near('task-flow/source/marks.mjs')).href);

/** The directories the course of the work writes: they are never judged against the plan. */
// One list for the verdict and for the reading of the role: a role that reads what the verdict does not judge reports it.
const SERVICE = ['docs/tasks/', 'docs/archive/', 'docs/plans/', '.claude/rt-kit/proposals', '.claude/rt-kit/postmortems/', '.claude/rt-kit/assignments.md'];
const service = (file) => SERVICE.some((prefix) => file.startsWith(prefix));
/** A document: a branch without a plan may change it. */
// A text of a role, a rule or a spec is behaviour in this package: only the service directories are no code.
const documentOf = service;
const HOOK = '.claude/hooks/plan-drift-stop.sh';
/** The move where the mark does not hold the plan text: the window, and the guard that judges it with its own move. */
const WINDOW =
    'роли пути читают текущий план (plan-read, qa-engineer гоняет plan-run), plan-red пишет готовность, затем окно node tools/task-flow-script.mjs plan-window — plan-ask-guard пропускает окно только после этих чтений';
/** The main branch of the tree on the server, as its profile names it. */
const mainRef = () => `origin/${openGit().profile().base}`;
const KEY = /\b([A-Z]+-\d+)-[\w.-]+/;

const gitIn = (root) => (args) => {
    const out = spawnSync('git', ['-c', 'core.quotePath=false', ...args], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    // Only the end is cut: a line of `status --porcelain` begins with a space that carries its meaning.
    return out.status === 0 ? out.stdout.trimEnd() : null;
};
const lines = (text) => (text ? text.split('\n').filter(Boolean) : []);

/** The cell of a decision row by its name, English or Russian. */
const rowOf = (text, names) => text.split('\n').find((line) => new RegExp(`^\\|\\s*(?:${names})\\s*\\|`, 'iu').test(line)) ?? '';
const ticked = (text) => [...text.matchAll(/`([^`]+)`/g)].map(([, one]) => one);
/** An exact path from the root: a file of the root by its name with an extension or a leading dot; a directory, a mask and a bare word name nothing. */
export const exact = (path) => (path.includes('/') ? !path.endsWith('/') : /^(?:[\w.-]+\.\w+|\.[\w.-]+)$/.test(path)) && !path.includes('*') && !path.includes('<');

/** The rows of the footprint table: the name cell and the paths in backticks after it. */
function footprintOf(text) {
    const footprint = text.split(/^## /m).find((part) => /^(?:Task footprint|След задачи)/u.test(part)) ?? '';
    return footprint.split('\n').filter((line) => /^\|/.test(line)).map((line) => ({ name: line.split('|')[1], paths: ticked(line.split('|').slice(2).join('|')) }));
}

/** The cells of the edited footprint rows that name no file, as refusals; `isDirectory` answers for a path of the tree. */
export function footprintProblems(text, isDirectory) {
    return footprintOf(text)
        .filter(({ name }) => /\((?:правится|edited)\)/u.test(name))
        .flatMap(({ paths }) => paths)
        .filter((path) => !exact(path) || /^\.\/|[{}[\]?:\s]/.test(path) || isDirectory(path))
        .map((path) => `the footprint names no file by \`${path}\`: an edited row lists files, each by its path from the root, or plan-drift counts none of them`);
}

/** The paths an effective plan names: the footprint, the Modules row and the lines «Файл добавлен». */
export function namedOf(text) {
    const rows = footprintOf(text).flatMap(({ paths }) => paths);
    const modules = ticked(rowOf(text, 'Modules|Модули')).map((one) => one.split(':')[0]);
    const added = text.split('\n').map((line) => line.match(LIFT.added)?.[1]).filter(Boolean);
    return new Set([...rows, ...modules, ...added].filter(exact));
}

/** The budgets of the Budget row: `path` up to N lines, or `path` plus N over the base; an overrun item of the revisions sets N lines. */
export function budgetsOf(text) {
    const row = rowOf(text, 'Budget|Бюджет');
    const budgets = [...row.matchAll(/`([^`]+)`\s+(up to|до|plus|плюс)\s+(\d+)/giu)].map(([, path, word, n]) => ({ path, grows: /plus|плюс/iu.test(word), lines: Number(n) }));
    for (const line of text.split('\n').filter((one) => LIFT.overrun.test(one))) {
        for (const [, path, rest] of line.matchAll(/`([^`]+)`([^`]*)/g)) {
            if (/outgoing|incoming|исходящ|входящ/iu.test(rest)) continue;
            const n = rest.match(/\d+\s*(?:→|->)\s*(\d+)/)?.[1] ?? rest.match(/(\d+)\s*(?:строк|lines?)/u)?.[1];
            const budget = budgets.find((one) => one.path === path);
            if (n && budget) Object.assign(budget, { grows: false, lines: Number(n) });
        }
    }
    return budgets;
}

/** A laid-out copy names its resource in its header: `rt-kit v… · <resource> · <digest>`. */
const resourceOf = (root, file) => {
    const path = join(root, file);
    if (!existsSync(path)) return null;
    return readFileSync(path, 'utf8').split('\n').slice(0, 12).join('\n').match(/rt-kit v\S+ · (\S+) ·/)?.[1] ?? null;
};
const namedBy = (named, root) => (file) => named.has(file) || ((resource) => resource !== null && [...named].some((one) => one === resource || one.endsWith(`/${resource}`)))(resourceOf(root, file));

/** The files a range changed: renames by their new name, with the head the working copy and the index; a file outside the history is none. */
function changesOf(git, from, to) {
    const files = lines(git(['diff', '--name-status', '-M', from, to])).map((line) => line.split('\t').pop());
    if (to !== 'HEAD') return files;
    const working = lines(git(['status', '--porcelain', '--untracked-files=no'])).map((line) => line.slice(3).split(' -> ').pop());
    return [...new Set([...files, ...working])];
}

/** The files a merge edited itself: changed against every parent, while only one side, or none, changed them. */
function mergeEdits(git, merge) {
    const parents = (git(['rev-list', '--parents', '-n', '1', merge]) ?? '').split(' ').slice(1);
    if (parents.length < 2) return [];
    const base = git(['merge-base', ...parents]);
    const sides = parents.map((parent) => new Set(lines(git(['diff', '--name-only', base, parent]))));
    return lines(git(['diff-tree', '--cc', '--name-only', '--no-commit-id', merge])).filter((file) => !sides.every((side) => side.has(file)));
}

/** The merge of the main branch: the oldest first-parent commit of `tip` above `floor`, a merge with its second parent in the main branch
 * on the server and its first under `floor`, the epic tip before the task — no task commit beneath; `main` merged over task commits is none. */
function mainMergeOf(git, tip, floor) {
    // Only the oldest commit of the chain can have its first parent under `floor`: every other first parent is in the range.
    const sha = lines(git(['rev-list', '--first-parent', `${floor}..${tip}`])).pop();
    const [first, second] = sha ? (git(['rev-list', '--parents', '-n', '1', sha]) ?? '').split(' ').slice(1) : [];
    return second && git(['merge-base', '--is-ancestor', second, mainRef()]) !== null && git(['merge-base', '--is-ancestor', first, floor]) !== null ? sha : null;
}

/** The base the branch is judged against: the main branch, the epic branch it was taken from or a merge of the main branch over it not yet sent, the closest one. */
function baseOf(git, root, branch, tasksDir = 'docs/tasks') {
    const plans = join(root, 'docs/plans');
    const texts = existsSync(plans) ? lines(git(['ls-files', 'docs/plans'])).map((file) => readFileSync(join(root, file), 'utf8')) : [];
    const epics = texts.flatMap((text) => [...text.matchAll(/\*\*(?:Ветка эпика|Epic branch|Branch):\*\*\s*`?([\w./-]+)`?/gu)].map(([, one]) => one));
    // A branch of a stack is judged against its parent: the server branches of the other tasks of the epic plan that names this task, never a child of its own; a tie keeps main, then the epic.
    const own = branch.match(/^([A-Z]+-\d+)-/)?.[1];
    const keys = own ? [...new Set(texts.filter((text) => new RegExp(`\\b${own}\\b`).test(text)).flatMap((text) => text.match(/\b[A-Z]+-\d+\b/g) ?? []))].filter((key) => key !== own) : [];
    // A child of the stack carries the commit that added this branch's plan, or HEAD itself: it is never the base.
    const planned = lines(git(['log', '--format=%H', '--diff-filter=A', '--', `${tasksDir}/${branch}/plan.md`])).at(-1);
    // Before its own plan the branch has no commit of its own: a parent standing on HEAD carries HEAD too, and only a ref ahead of HEAD is a child.
    const head = git(['rev-parse', 'HEAD']);
    const mine = (ref) => git(['merge-base', '--is-ancestor', planned ?? 'HEAD', ref]) !== null && (planned !== undefined || git(['rev-parse', ref]) !== head);
    const tasks = keys.flatMap((key) => lines(git(['for-each-ref', '--format=%(refname:short)', `refs/remotes/origin/${key}-*`])));
    const candidates = [mainRef(), ...epics.filter((one) => one !== branch).map((one) => `origin/${one}`), ...tasks.filter((ref) => ref !== `origin/${branch}` && !mine(ref))].filter((ref) => git(['rev-parse', '--verify', '--quiet', ref]) !== null);
    const ahead = (ref) => Number(git(['rev-list', '--count', `${ref}..HEAD`]) ?? Infinity);
    const sorted = candidates.sort((a, b) => ahead(a) - ahead(b));
    const floor = sorted.find((ref) => ref !== mainRef());
    const merge = floor ? mainMergeOf(git, 'HEAD', floor) : null;
    const base = merge && ahead(merge) < ahead(sorted[0]) ? merge : (sorted[0] ?? null);
    return { base, epic: epics.includes(branch), merge: base === merge ? merge : null };
}

/** The verdict on a task branch or a branch without a key. */
/** Where the branch left its base; a branch its base already took counts from the base as it stood before that merge. */
function fromOf(git, base) {
    const merged = git(['merge-base', '--is-ancestor', 'HEAD', base]) !== null && lines(git(['rev-list', '--merges', '--ancestry-path', '--reverse', `HEAD..${base}`]))[0];
    return git(['merge-base', merged ? `${merged}^1` : base, 'HEAD']);
}

function taskFault(git, root, branch, base, ctx, merge = null) {
    const from = fromOf(git, base);
    const files = changesOf(git, from, 'HEAD').filter((file) => !service(file));
    const plan = planOf(openGit(), `${ctx.tasksDir ?? 'docs/tasks'}/${branch}`);
    if (!plan) {
        const code = files.filter((file) => !documentOf(file));
        return code.length > 0 ? [`план не одобрен: ${code.join(', ')} — план задачи, роли и окно до кода`] : [];
    }
    const faults = [];
    let pending = false;
    const named = namedBy(namedOf(plan.text), root);
    const code = files.filter((file) => !documentOf(file));
    if (code.length > 0 && !ctx.holds(branch)) faults.push(`план изменён после одобрения: ${WINDOW}`);
    if (/\*\*(?:Path|Путь):\*\*\s*(?:лёгкий|light)/iu.test(plan.text) && code.length > 0 && ctx.pathFull(base)) faults.push(`лёгкий план, дифф полного пути: сначала правка plan.md на полный путь и её коммит, затем ${WINDOW}`);
    const outside = files.filter((file) => !named(file));
    // The merge into the epic branch reads the commits alone: a line of the progress on disk is lost with its folder.
    const kept = ctx.push && inWorkcopy() ? namedBy(namedOf(effectivePlan(planTextAt(openGit(), `${ctx.tasksDir ?? 'docs/tasks'}/${branch}`).text, bodiesOf(git, `${from}..HEAD`), [])), root) : named;
    const unsaid = files.filter((file) => named(file) && !kept(file));
    if (unsaid.length > 0) faults.push(`файл добавлен только ходом работы на диске: ${unsaid.join(', ')} — строка «- **Файл добавлен:** \`<путь>\` — <причина>» в текст коммита ветки`);
    // The merge of the main branch the branch is judged from is its base, out of the range: its own edits are judged too.
    const merges = [...(merge ? [merge] : []), ...lines(git(['rev-list', '--merges', `${from}..HEAD`]))].flatMap((one) => mergeEdits(git, one)).filter((file) => !service(file));
    const inside = [...new Set(merges)].filter((file) => !outside.includes(file));
    if (ctx.push && code.length > 0) {
        const fault = diffProofFault(ctx.records(), { ...diffReadOf(git, plan, from), cause: /^\*\*(?:Причина|Cause):\*\*/imu.test(plan.text.split(/^##\s/mu)[0]) });
        if (fault) faults.push(fault.text);
        pending = fault?.pending ?? false;
    }
    if (outside.length > 0) faults.push(`файлы вне плана: ${outside.join(', ')} — на каждый строка хода работы «- **Файл добавлен:** \`<путь>\` — <причина>» или откат коммитом ветки`);
    if (inside.length > 0) faults.push(`правка внутри слияния в файле одной стороны: ${inside.join(', ')} — ремонт идёт коммитом ветки`);
    for (const { path, grows, lines: limit } of budgetsOf(plan.text)) {
        if (!files.includes(path) || !existsSync(join(root, path))) continue;
        const now = readFileSync(join(root, path), 'utf8').split('\n').length - 1;
        // `gitIn` cut the last line end already: the lines of the base are its parts.
        const before = git(['show', `${from}:${path}`]);
        const allowed = grows ? (before ? before.split('\n').length : 0) + limit : limit;
        if (now > allowed) faults.push(`${path}: ${now} строк, бюджет ${allowed}`);
    }
    const server = git(['rev-parse', '--verify', '--quiet', `origin/${branch}`]);
    if (server && git(['merge-base', '--is-ancestor', server, 'HEAD']) === null) {
        const gone = changesOf(git, git(['merge-base', base, server]), server).filter((file) => !service(file) && !named(file));
        if (gone.length > 0) faults.push(`ветка ушла мимо проверки: ${gone.join(', ')} — откат на сервере или пересмотр`);
    }
    return { faults, outside: [...outside, ...inside], pending: pending && faults.length === 1 };
}

const inWorkcopy = () => openGit().profile().taskFolder === 'workcopy';

/** The plan of the task a merge brought, `{ key, text }`, or `{ fault }`: the kind of the tree says where it lies. */
function mergedPlan(git, from, sha, side) {
    const found = inWorkcopy() ? frozenPlan(git, sha, side) : historyPlan(git, from, sha, side);
    return found.key ? found : { fault: `слияние ${sha.slice(0, 9)} не называет задачу с планом${found.why ? `: ${found.why}` : ''}` };
}

/** The plan of a folder in the history: the last versions of the plan and the progress on the task side. */
function historyPlan(git, from, sha, side) {
    const message = git(['log', '-1', '--format=%B', sha]) ?? '';
    // A merge by the button names the task, `[RT-1] … (#N)`, and no branch: the folder is found by the key.
    const keys = [...message.matchAll(/\b([A-Z]+-\d+)\b/g)].map(([, one]) => one);
    const folders = lines(git(['log', '--diff-filter=A', '--name-only', '--format=', `${from}..${side}`, '--', 'docs/tasks/*/plan.md']));
    const branch = message.match(KEY)?.[0] ?? folders.map((file) => file.split('/')[2]).find((one) => keys.some((key) => one.startsWith(`${key}-`)));
    const path = branch && `docs/tasks/${branch}/plan.md`;
    if (!path || lines(git(['log', '--diff-filter=A', '--format=%H', side, '--', path])).length === 0) return {};
    // The folder of the task leaves before the merge: its plan and its progress are their last versions on the task side.
    const last = (file) => {
        const touched = git(['log', '-1', '--format=%H', side, '--', file]);
        return touched ? (git(['show', `${touched}:${file}`]) ?? git(['show', `${touched}^:${file}`]) ?? '') : '';
    };
    return { key: branch.match(KEY)[1], text: effectivePlan(last(path), last(`docs/tasks/${branch}/progress.md`), []) };
}

/** The approval marks of every branch, `[branch, mark]`. */
function approvals() {
    const home = join(marksDir() ?? '', 'approval');
    const names = existsSync(home) ? readdirSync(home, { recursive: true }).filter((one) => one.endsWith('.json')) : [];
    return names.map((one) => one.slice(0, -'.json'.length)).map((branch) => [branch, openMarks().approval(branch)]);
}

/**
 * The plan of a folder that lives in the working copy, or `{ why }`: the frozen copy of the branch of the
 * task. The first key of the merge subject names the task: a later key or the body may name another one.
 */
function frozenPlan(git, sha, side) {
    const port = openGit();
    const subject = git(['log', '-1', '--format=%s', sha]) ?? '';
    const key = (subject.match(/\b[A-Z]+-\d+\b/g) ?? []).find((one) => !port.profile().key || one.startsWith(`${port.profile().key}-`));
    if (!key) return { why: 'ключа задачи нет в заголовке слияния' };
    // The mark of an epic holds no files: it approves no plan of a task.
    const marks = approvals().filter(([name, mark]) => port.taskKeyOf(name) === key && mark?.head && mark.files);
    const called = marks.filter(([name]) => subject.split(/[\s'"`]+/).some((word) => word === name || word.endsWith(`/${name}`)));
    const fit = called.length > 0 ? called : marks;
    if (fit.length === 0) return { why: `одобренного плана ${key} на этой машине нет, ветка эпика проверяется там, где его одобрили` };
    if (fit.length > 1) return { why: `под ключ ${key} одобрены две ветки: ${fit.map(([name]) => name).join(', ')}` };
    const [[branch, mark]] = fit;
    if (!frozen.held(branch, mark.files)) return { why: `замороженная копия плана ветки ${branch} правлена мимо одобрения` };
    if (git(['merge-base', '--is-ancestor', mark.head, side]) === null) return { why: `голова одобрения ветки ${branch} не на стороне задачи` };
    return { key, text: effectivePlan(frozen.read(marksDir(), branch, 'plan.md') ?? '', bodiesOf(git, `${sha}^1..${side}`), []) };
}

/** The texts of the own commits of a range: the lines «Файл добавлен» of a tree that commits no progress stand there. */
const bodiesOf = (git, range) => git(['log', '--first-parent', '--no-merges', '--format=%B', range]) ?? '';

/** The verdict on an epic branch: the tasks merged after the hook came, by their plans; its own code commits. */
function epicFault(git, root) {
    const from = git(['merge-base', mainRef(), 'HEAD']);
    const chain = lines(git(['rev-list', '--first-parent', '--reverse', `${from}..HEAD`]));
    const start = chain.findIndex((sha) => git(['cat-file', '-e', `${sha}:${HOOK}`]) !== null);
    const faults = [];
    const outside = [];
    for (const sha of start < 0 ? [] : chain.slice(start)) {
        const parents = (git(['rev-list', '--parents', '-n', '1', sha]) ?? '').split(' ').slice(1);
        const files = lines(git(['diff', '--name-only', `${sha}^1`, sha])).filter((file) => !service(file));
        if (parents.length < 2) {
            const code = files.filter((file) => !documentOf(file));
            if (code.length > 0) faults.push(`код эпика приходит слиянием задачи: ${sha.slice(0, 9)} правит ${code.join(', ')}`);
            continue;
        }
        const edits = mergeEdits(git, sha).filter((file) => !service(file));
        if (edits.length > 0) faults.push(`правка внутри слияния ${sha.slice(0, 9)}: ${edits.join(', ')}`);
        if (git(['merge-base', '--is-ancestor', parents[1], mainRef()]) !== null) continue;
        const plan = mergedPlan(git, from, sha, parents[1]);
        if (plan.fault) {
            faults.push(plan.fault);
            continue;
        }
        const named = namedBy(namedOf(plan.text), root);
        // A merge of the main branch on the task side brought the main branch: only what the task changed after it is the task's.
        const below = mainMergeOf(git, parents[1], `${sha}^1`);
        const own = below ? new Set(lines(git(['diff', '--name-only', below, parents[1]]))) : null;
        const inner = below ? mergeEdits(git, below).filter((file) => !service(file)) : [];
        if (inner.length > 0) faults.push(`правка внутри слияния ${below.slice(0, 9)}: ${inner.join(', ')}`);
        const out = files.filter((file) => (!own || own.has(file)) && !named(file));
        if (out.length > 0) faults.push(`${plan.key}: ${out.join(', ')} — вне плана задачи`);
        outside.push(...out, ...edits, ...inner);
    }
    return { faults, outside };
}

const PART = 24_000;
const sha = (text) => createHash('sha256').update(text).digest('hex');

/** The text `qa-engineer` reads: the effective plan, then the diff of the code of the branch, without the folders of the work. */
export function diffReadOf(git, plan, from) {
    const diff = git(['diff', from, 'HEAD', '--', '.', ...SERVICE.map((prefix) => `:!${prefix}*`)]) ?? '';
    const text = `${plan.text}\n=== DIFF ===\n${diff}\n`;
    const parts = [];
    let part = '';
    for (const line of text.split('\n').slice(0, -1)) {
        if (part && Buffer.byteLength(part + line) + 1 > PART) parts.push(part), (part = '');
        part += `${line}\n`;
    }
    parts.push(part);
    return { hash: plan.hash, diff: sha(diff), parts };
}

/** The verdict the last line of a role answer carries: diff, plan and `match` or `drift`. */
const verdictOf = (record) => String(record.answer ?? '').trim().split('\n').pop().trim().match(/^PLAN-DIFF ([0-9a-f]{64}) ([0-9a-f]{64}) (match|drift)$/);
const REMOVED = /^[\s>*`-]*(?:Cause removed|Причина снята)[*`]*:[*`]*[^\S\n]*[*`]*[^\s*`<]/mu;
/** Whether `qa-engineer` read every part of this diff and plan by the canonical command and ended with `PLAN-DIFF … match`; a plan with a cause line also takes the line «Cause removed: …». */
export function diffProofFault(records, { diff, hash, cause = false }) {
    const canonical = (command) => /^\s*node\s+\S*task-flow-script\.mjs\s+plan-diff-read(?:\s+--part\s+\d+)?\s*$/.test(bareCall(command) ?? '');
    const prompt = `qa-engineer: \`node tools/task-flow-script.mjs plan-diff-read\` по всем частям, ${cause ? 'в ответе строка `Cause removed: <как снята причина> — <чем подтверждено>`, ' : ''}ответ кончается строкой \`PLAN-DIFF ${diff} ${hash} match\` или \`… drift\``;
    for (const record of records.filter((one) => one.agentType === 'qa-engineer' && one.finished).reverse()) {
        const seen = new Map();
        for (const call of (record.calls ?? []).filter((one) => canonical(one.command))) {
            const head = String(call.output ?? '').match(new RegExp(`^DIFF-SHA256 ${diff} ${hash} (\\d+)/(\\d+)$`, 'm'));
            if (head && String(call.output).includes(`DIFF-END ${diff} ${hash} ${head[1]}/${head[2]}`)) seen.set(Number(head[1]), Number(head[2]));
        }
        const k = [...seen.values()][0];
        if (!k || seen.size !== k) continue;
        const verdict = verdictOf(record);
        if (!verdict || verdict[1] !== diff || verdict[2] !== hash) continue;
        if (verdict[3] !== 'match') return { text: 'роль нашла правку мимо плана: пересмотр или откат', pending: false };
        return cause && !REMOVED.test(String(record.answer)) ? { text: `роль не сказала, как снята причина плана — ${prompt}`, pending: false } : null;
    }
    // Every case below waits for the role alone: no answer that counts judged this diff.
    // A reading of the current diff still going is no missed one: the set waits for its answer, not a rerun.
    const current = (call) => canonical(call.command) && (!call.output || String(call.output).includes(`DIFF-SHA256 ${diff} ${hash} `));
    const going = records.some((one) => one.agentType === 'qa-engineer' && !one.finished && (one.calls ?? []).some(current));
    if (going) return { text: `чтение qa-engineer ещё идёт: набор запускается на его ответе со строкой \`PLAN-DIFF ${diff} ${hash} match\``, pending: true };
    // The last finished answer that ends with a verdict names why it was not counted: each case has its own move.
    const last = records
        .filter((one) => one.agentType === 'qa-engineer' && one.finished)
        .map((one) => ({ one, verdict: verdictOf(one) }))
        .filter((it) => it.verdict)
        .pop();
    const bare = '`node tools/task-flow-script.mjs plan-diff-read`';
    const ends = `, в ответе ${cause ? 'строка `Cause removed: <как снята причина> — <чем подтверждено>`, ' : ''}последняя строка \`PLAN-DIFF ${diff} ${hash} match\``;
    const missed = 'роль не сверила итог с планом';
    if (last && (last.verdict[1] !== diff || last.verdict[2] !== hash))
        return { text: `${missed} — ответ сверил прежний ${last.verdict[1] !== diff ? 'дифф' : 'план'}: коммит после чтения его сдвинул, qa-engineer читает заново ${bare}${ends}`, pending: true };
    if (last && (last.one.calls ?? []).some((call) => canonical(call.command) && String(call.output ?? '').includes(`DIFF-SHA256 ${diff} ${hash} `)))
        return { text: `${missed} — прочитаны не все части текущего диффа: qa-engineer читает недостающие ${bare.slice(0, -1)} --part N\`${ends}`, pending: true };
    if (last) return { text: `${missed} — текущий дифф прочитан не голой командой: приставка, конвейер, перенаправление и аргументы кроме \`--part N\` не засчитываются, qa-engineer читает его ${bare}${ends}`, pending: true };
    return { text: `${missed} — ${prompt}`, pending: true };
}

/** The verdict on the branch checked out in `root`, named `branch`. */
export function driftFault(ctx, branch) {
    const git = gitIn(ctx.root);
    const main = (git(['rev-parse', '--abbrev-ref', 'origin/HEAD']) ?? 'origin/main').replace(/^origin\//, '');
    if (!branch || branch === main || `origin/${branch}` === mainRef()) return { refuse: false, text: '', outside: [] };
    const { base, epic, merge } = baseOf(git, ctx.root, branch, ctx.tasksDir);
    if (!base) return { refuse: true, text: 'plan-drift-call: no base branch on the server — git fetch', outside: [] };
    const found = epic ? epicFault(git, ctx.root) : taskFault(git, ctx.root, branch, base, ctx, merge);
    const { faults, outside, pending = false } = Array.isArray(found) ? { faults: found, outside: [] } : found;
    return { refuse: faults.length > 0, text: faults.join('; '), outside, ...(pending ? { pending } : {}) };
}

/** The path of the review by the tree's command: its `--check` answers 1 when a light plan has a full diff. */
const pathFullOf = (root) => (base) => {
    const command = JSON.parse(gitIn(root)(['show', 'HEAD:.claude/rt-kit/checks.json']) ?? '{}').planRolesCommand ?? '';
    if (!command.includes('--roles')) return false;
    return spawnSync('sh', ['-c', `${command.replace('--roles', '--check')} --base "$1"`, 'sh', base], { cwd: root, encoding: 'utf8' }).status === 1;
};

/** The parts of the plan and the diff for `qa-engineer`, between `DIFF-SHA256 <D> <H> N/K` and `DIFF-END <D> <H> N/K`. */
function diffRead(ctx, args) {
    const git = gitIn(ctx.root);
    const branch = git(['branch', '--show-current']);
    const home = process.cwd();
    try {
        process.chdir(ctx.root);
        const plan = planOf(openGit(), `${ctx.tasksDir ?? 'docs/tasks'}/${branch}`);
        const base = branch && baseOf(git, ctx.root, branch, ctx.tasksDir).base;
        if (!plan || !base) return { lines: [`plan-diff-read: the branch ${branch} has no plan or no base on the server`], code: 1 };
        // The handover section of a past session is no part of the work: a round that reads it reviews a retelling.
        const handover = handoverMiss(git(['show', `HEAD:${ctx.tasksDir ?? 'docs/tasks'}/${branch}/progress.md`]));
        if (handover) return { lines: [`plan-diff-read: ${handover}`], code: 1 };
        const read = diffReadOf(git, plan, fromOf(git, base));
        const at = args.indexOf('--part');
        const n = at >= 0 ? Number(args[at + 1]) : 1;
        const k = read.parts.length;
        if (!Number.isInteger(n) || n < 1 || n > k) return { lines: [`plan-diff-read: no part ${args[at + 1]} — the text has ${k}`], code: 2 };
        return { lines: [`DIFF-SHA256 ${read.diff} ${read.hash} ${n}/${k}`, `${read.parts[n - 1]}DIFF-END ${read.diff} ${read.hash} ${n}/${k}`], code: 0 };
    } finally {
        process.chdir(home);
    }
}

export function runDriftCommand(command, args, ctx) {
    if (command === 'plan-diff-read') return diffRead(ctx, args);
    const at = args.indexOf('--branch');
    const named = at >= 0 ? args[at + 1] : null;
    const full = { pathFull: pathFullOf(ctx.root), records: () => [], ...ctx, push: args.includes('--push') };
    let verdict;
    const home = process.cwd();
    let holder = null;
    try {
        if (named) {
            holder = mkdtempSync(join(tmpdir(), 'rt-plan-drift-'));
            if (gitIn(ctx.root)(['worktree', 'add', '-q', '--detach', join(holder, 'tree'), named]) === null) throw new Error(`no branch ${named}`);
            process.chdir(join(holder, 'tree'));
            verdict = driftFault({ ...full, root: process.cwd() }, named);
        } else {
            process.chdir(ctx.root);
            verdict = driftFault(full, gitIn(ctx.root)(['branch', '--show-current']));
        }
    } catch (error) {
        verdict = { refuse: true, text: `plan-drift-call: the check broke — ${error.message}; the turn and the push wait for its repair`, outside: [] };
    } finally {
        process.chdir(home);
        if (holder) {
            gitIn(ctx.root)(['worktree', 'remove', '--force', join(holder, 'tree')]);
            rmSync(holder, { recursive: true, force: true });
        }
    }
    // 8 is «waits for the answer of a role»: the run ahead goes on past it, the push is refused by it as by 1.
    if (args.includes('--push')) return { lines: verdict.refuse ? [verdict.text] : [], code: verdict.pending ? 8 : verdict.refuse ? 1 : 0 };
    return { lines: [JSON.stringify(verdict)], code: 0 };
}
