// rt-kit v0.51.0 · checks/refusal-line.mjs · 9f2f660bdedf · правится надстройкой, не здесь
/**
 * The refusal line: one definition of a refusal for every report that counts refusals by branch.
 *
 *   refusalCounter(version)  takes the entries of session journals one by one: `add(entry)`, `lines()`
 *   problemsOf(line, schema) what a line breaks of the schema `refusal-line.json`; none — an empty list
 *
 * A line is `{ v, at, session, branch, source, check }`; `version` is the one the schema holds. The sources a
 * journal gives: `hook`, `permission` and `stop` by the classes of `record-count.mjs`, the roles included,
 * and `result` — a step of the plan or a push set that ran and was turned down by its check. The source
 * `orchestrator` writes its own lines.
 *
 * A step is told by the text of its answer: it often stands inside a compound command that ends with the
 * code 0. A push set is told by the code it ended with: it runs in the background and prints into a log.
 *
 * The decisions take the entries as they are and never read the clock or the disk.
 */
import { refusals } from './record-count.mjs';

/** Where a command of the shell starts: the words of a loop and its variables are passed over. */
const START = String.raw`(?:^|[\n;&|({])\s*(?:(?:do|then|else|time|if|!)\s+)*(?:\w+=\S*\s+)*`;
const STEP = new RegExp(`${START}node \\S*task-flow-script\\.mjs step\\b`);
const PUSH_SET = new RegExp(`${START}bash \\S*git-guard-push-ahead\\.sh\\b`);
const HEREDOC = /<<-?\s*(['"]?)(\w+)\1[^\n]*\n(?:[^]*?\n)?\s*\2(?=\n|$)/g;
const STEP_REFUSED = /^(?:\d+\.\d+ )?(?:ожидалось .* · не совпало$|step: (?!.*nothing to measure before the PR))/m;

/** A code of a verdict: past 100 the set judged nothing or was stopped. */
const refusedCode = (code) => code >= 1 && code <= 100;

const partsOf = (content) => (Array.isArray(content) ? content : []);
const textOf = (content) => (typeof content === 'string' ? content : partsOf(content).map((part) => part?.text ?? '').join('\n'));

/** The check a command runs: a step of the plan, a push set, or none; the body of a heredoc is no command. */
function checkOf(command) {
    const bare = command.replace(HEREDOC, '\n');
    if (STEP.test(bare)) return 'step';
    return PUSH_SET.test(bare) ? 'push-set' : null;
}

/** The end of a background command the harness tells of: the call and its code, or null. */
function noticeOf(entry) {
    const text = textOf(entry.type === 'user' ? entry.message?.content : entry.attachment?.prompt);
    if (!text.includes('<task-notification>')) return null;
    const call = /<tool-use-id>([^<]+)<\/tool-use-id>/.exec(text)?.[1];
    const code = /exit code (\d+)/.exec(text)?.[1];
    return call && code ? { call, code: Number(code) } : null;
}

/** Collects the refusal lines of the entries added, each refusal once. */
export function refusalCounter(version) {
    const seen = new Set();
    const calls = new Map();
    const refused = new Set();
    const out = [];
    const line = ({ at, session, branch }, source, check) => out.push({ v: version, at, session, branch, source, check });

    const addCalls = (entry) => {
        for (const part of partsOf(entry.message?.content)) {
            const check = part?.type === 'tool_use' && part.name === 'Bash' ? checkOf(String(part.input?.command ?? '')) : null;
            if (check) calls.set(part.id, { at: entry.timestamp, session: entry.sessionId, branch: entry.gitBranch, check });
        }
    };

    const addResult = (id, isRefused) => {
        const call = calls.get(id);
        if (!call || refused.has(id) || !isRefused(call.check)) return;
        refused.add(id);
        line(call, 'result', call.check);
    };

    const addResults = (entry) => {
        for (const part of partsOf(entry.message?.content)) {
            if (part?.type !== 'tool_result') continue;
            const text = textOf(part.content);
            const code = part.is_error === true ? Number(/^Exit code (\d+)/.exec(text)?.[1] ?? 0) : 0;
            addResult(part.tool_use_id, (check) => (check === 'step' ? STEP_REFUSED.test(text) : refusedCode(code)));
        }
        const notice = noticeOf(entry);
        if (notice) addResult(notice.call, (check) => check === 'push-set' && refusedCode(notice.code));
    };

    return {
        add(entry) {
            if (!entry || typeof entry !== 'object' || (entry.uuid && seen.has(entry.uuid))) return;
            if (entry.uuid) seen.add(entry.uuid);
            if (entry.type === 'assistant') addCalls(entry);
            for (const found of refusals([entry], { roles: true })) line(found, found.kind, found.check);
            if (entry.type === 'user' || entry.type === 'attachment') addResults(entry);
        },
        lines: () => [...out].sort((a, b) => String(a.at).localeCompare(String(b.at))),
    };
}

/** Whether a value is out of the form a rule of the schema gives it. */
const wrong = (value, rule) =>
    ('const' in rule && value !== rule.const) || (rule.enum && !rule.enum.includes(value)) || (rule.type === 'string' && !(typeof value === 'string' && new RegExp(rule.pattern).test(value)));

/** What a line breaks of the schema: the keys it lacks or does not know, and the values out of form. */
export function problemsOf(line, schema) {
    if (line === null || typeof line !== 'object' || Array.isArray(line)) return ['is not an object'];
    const held = Object.keys(line);
    return [
        ...schema.required.filter((key) => !held.includes(key)).map((key) => `lacks «${key}»`),
        ...held.filter((key) => !Object.hasOwn(schema.properties, key)).map((key) => `holds an unknown «${key}»`),
        ...held.filter((key) => Object.hasOwn(schema.properties, key) && wrong(line[key], schema.properties[key])).map((key) => `holds a wrong «${key}»: ${JSON.stringify(line[key])}`),
    ];
}
