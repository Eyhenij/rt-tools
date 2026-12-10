/**
 * The share of starts in which the rules of the beginning were loaded before the first call that went
 * through: `node tools/session-time.mjs --rules`.
 *
 * A start of the metric is the launch of a session — the first record of a journal — or a compaction —
 * a record `compact_boundary`. A start lasts until the next one. The rules count as loaded by a call of
 * the tool Skill with their name, by a Read of their `SKILL.md`, or by a hook that laid their text beside
 * a call — into the context of one that went through or into the refusal. A call that went through is a call
 * whose result is no error; a call that loads a rule of the beginning is not judged. A start is counted
 * apart for a task branch (a key `ABC-123` at its head), the main branch and any other, and apart for a
 * launch and a compaction. A start with no call that went through is not judged.
 *
 * The count reads no disk: the records come as an argument, each already parsed, in the order of the
 * journal. It prints nothing and keeps no text of a message.
 */

const START_RULES = ['task-flow', 'task-delivery-loop'];

const EDITS = ['Edit', 'Write', 'MultiEdit', 'NotebookEdit'];
const FRAME = /^=== \.claude\/skills\/([^/\s]+)\/SKILL\.md ===$/gm;
// The dispatcher joins the answers of one event, so the header opens a line and not always the text.
const STEP_HEADER = /^Rules of the step «/m;

const KINDS = ['launch', 'compaction'];
const BRANCHES = ['task', 'main', 'other'];

/**
 * The kind of a branch: a task branch carries a key, the main one is `main` or `master`. The start gate
 * judges every branch but the main one, so an epic branch without a key counts as «other» here; and the
 * branch of a start is the one its first record names, so a session that took a task branch after it
 * began on the main one counts as «main».
 */
const branchKind = (branch) => {
    if (typeof branch !== 'string' || branch === '') return 'other';
    if (/^[A-Z][A-Z0-9]*-\d+(-|$)/.test(branch)) return 'task';
    return branch === 'main' || branch === 'master' ? 'main' : 'other';
};

// Only the records of the conversation carry calls: a copy of a request (`api-request-blob`) repeats the
// calls before a compaction and would be read as the first call after it.
const contentOf = (record) =>
    (record?.type === 'assistant' || record?.type === 'user') && Array.isArray(record.message?.content) ? record.message.content : [];

/** The rule of the beginning a call loads, or null. */
function ruleOf(use, rules) {
    const input = use.input ?? {};
    if (use.name === 'Skill' && rules.includes(input.skill)) return input.skill;
    // A read of a part of the file, with a limit or past its start, is no load: the gate judges so too.
    const whole = input.limit == null && (input.offset == null || input.offset <= 1);
    if (use.name === 'Read' && whole && typeof input.file_path === 'string') {
        const match = input.file_path.match(/\.claude\/skills\/([^/]+)\/SKILL\.md$/);
        if (match && rules.includes(match[1])) return match[1];
    }
    return null;
}

const emptyTable = () => Object.fromEntries(BRANCHES.map((b) => [b, Object.fromEntries(KINDS.map((k) => [k, { starts: 0, loaded: 0 }]))]));

/** The text a hook laid beside a call as context, with the id of the call; null for any other record. */
function contextOf(record) {
    const laid = record?.type === 'attachment' ? record.attachment : null;
    if (laid?.type !== 'hook_additional_context' || typeof laid.toolUseID !== 'string') return null;
    return {
        id: laid.toolUseID,
        text: [laid.content]
            .flat()
            .filter((part) => typeof part === 'string')
            .join('\n'),
    };
}

/** The text a hook refused a call with: the output of a command that failed holds the same frames and is no load. */
const refusalOf = (part) => {
    const text =
        typeof part.content === 'string'
            ? part.content
            : [part.content]
                  .flat()
                  .map((piece) => piece?.text ?? '')
                  .join('\n');
    return /^PreToolUse:\S+ hook error: /.test(text) ? text : '';
};

const framesOf = (text) => [...text.matchAll(FRAME)].map((match) => match[1]);

/** The starts of one journal, each with its kind, branch and calls in order. */
function startsOf(records) {
    const starts = [];
    const errors = new Set();
    const laid = new Map();
    const lay = (id, text) => laid.set(id, [...(laid.get(id) ?? []), text]);
    for (const record of records) {
        const context = contextOf(record);
        if (context) lay(context.id, context.text);
        for (const part of contentOf(record)) {
            if (part?.type !== 'tool_result' || part.is_error !== true) continue;
            errors.add(part.tool_use_id);
            lay(part.tool_use_id, refusalOf(part));
        }
    }
    records.forEach((record, index) => {
        const compaction = record?.type === 'system' && record.subtype === 'compact_boundary';
        if (index === 0 || compaction) starts.push({ kind: compaction ? 'compaction' : 'launch', branch: null, calls: [] });
        const start = starts[starts.length - 1];
        if (!start.branch && record?.gitBranch) start.branch = record.gitBranch;
        for (const part of contentOf(record)) {
            if (part?.type === 'tool_use') start.calls.push({ use: part, refused: errors.has(part.id), laid: laid.get(part.id) ?? [] });
        }
    });
    return starts;
}

/** Whether the rules were loaded before the first call that went through; null when no call went through. */
function judged(calls, rules) {
    const loaded = new Set();
    for (const { use, refused, laid } of calls) {
        for (const name of laid.flatMap(framesOf)) loaded.add(name);
        const rule = ruleOf(use, rules);
        if (rule) {
            if (!refused) loaded.add(rule);
            continue;
        }
        if (!refused) return rules.every((name) => loaded.has(name));
    }
    return null;
}

/** The table of starts and of starts with the rules loaded, by branch kind and start kind, over the journals given. */
export function rulesOf(journals, rules = START_RULES) {
    const table = emptyTable();
    for (const records of journals) {
        for (const start of startsOf(records)) {
            const verdict = judged(start.calls, rules);
            if (verdict === null) continue;
            const cell = table[branchKind(start.branch)][start.kind];
            cell.starts += 1;
            if (verdict) cell.loaded += 1;
        }
    }
    return table;
}

/**
 * What the hook of the step rules laid into the sessions of the task branches: how many times and how many
 * characters, and of the starts with an edit that went through — in how many the rules of the beginning
 * were loaded before the first one, and in how many a rule of the step was laid before it.
 */
export function deliveriesOf(journals, rules = START_RULES) {
    const sum = { count: 0, chars: 0, edited: 0, beginning: 0, step: 0 };
    for (const start of journals.flatMap(startsOf).filter(({ branch }) => branchKind(branch) === 'task')) {
        const texts = start.calls.flatMap(({ laid }) => laid).filter((text) => STEP_HEADER.test(text));
        sum.count += texts.length;
        sum.chars += texts.reduce((total, text) => total + text.length, 0);
        const first = start.calls.findIndex(({ use, refused }) => EDITS.includes(use.name) && !refused);
        if (first === -1) continue;
        const before = start.calls.slice(0, first);
        const loaded = new Set(
            before.flatMap(({ use, refused, laid }) => [refused ? null : ruleOf(use, rules), ...laid.flatMap(framesOf)])
        );
        const own = before.flatMap(({ laid }) => laid).filter((text) => STEP_HEADER.test(text));
        sum.edited += 1;
        if (rules.every((name) => loaded.has(name))) sum.beginning += 1;
        if (own.flatMap(framesOf).some((name) => !rules.includes(name))) sum.step += 1;
    }
    return sum;
}

/** The lines of the deliveries. */
export const deliveryLines = ({ count, chars, edited, beginning, step }) => [
    `Вложения правил шага: ${count}, знаков ${chars}`,
    `Старты с правкой на ветке задачи: ${edited}; правила начала до первой правки — ${beginning}, вложение правил шага до неё — ${step}`,
];

const LABELS = { task: 'ветка задачи', main: 'главная', other: 'другая', launch: 'запуск', compaction: 'сжатие' };

/** The lines the command prints: «<branch>, <start>: M из N». */
export const rulesLines = (table) =>
    BRANCHES.flatMap((b) =>
        KINDS.map((k) => `Правила начала до первого вызова — ${LABELS[b]}, ${LABELS[k]}: ${table[b][k].loaded} из ${table[b][k].starts}`)
    );
