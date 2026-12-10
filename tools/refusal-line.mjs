// rt-kit v0.51.0 · checks/refusal-line.mjs · 5acf44338c9f · правится надстройкой, не здесь
/**
 * The refusal line: one definition of a refusal for every report that counts refusals by branch.
 *
 *   refusalCounter(version)  takes the entries of session journals one by one: `add(entry)` gives the lines of it
 *   problemsOf(line, schema) what a line breaks of the schema `refusal-line.json`; none — an empty list
 *
 * A line is `{ v, at, session, branch, source, check }`; `version` is the one the schema holds. The sources a
 * journal gives: `hook`, `permission` and `stop` by the classes of `record-count.mjs`, the roles included,
 * and `result` — a step of the plan or a push set that ran and was turned down by its check. The source
 * `orchestrator` writes its own lines.
 *
 * A step is told by the text of its answer: it often stands inside a compound command that ends with the
 * code 0. A push set is told by the code it ended with: it runs in the background and prints into a log.
 * The answer of a hook is no answer of the call: the call did not run.
 *
 * The decisions take the entries as they are and never read the clock or the disk.
 */
import { refusalClass, refusals } from './record-count.mjs';

/** The branch of an entry that names none. */
const NO_BRANCH = 'нет ветки';

/** Where a command of the shell starts: the words of a loop, a time limit and its variables are passed over. */
const START = String.raw`(?:^|[\n;&|({])\s*(?:(?:do|then|else|time|if|!|timeout\s+\S+)\s+)*(?:\w+=\S*\s+)*(?:\S*/)?`;
const COMMANDS = {
    step: new RegExp(`${START}node\\s+\\S*task-flow-script\\.mjs\\s+step\\b`),
    'push-set': new RegExp(`${START}(?:bash\\s+(?:\\S*/)?)?git-guard-push-ahead\\.sh\\b`),
};
const HEREDOC = /<<-?\s*(['"]?)(\w+)\1[^\n]*\n(?:[^]*?\n)?\s*\2(?=\n|$)/g;
const QUOTED = /"(?:[^"\\]|\\.)*"|'[^']*'/g;
const STEP_REFUSED = /^(?:\d+\.\d+ )?(?:ожидалось .* · не совпало$|step: (?!.*nothing to measure before the PR))/m;

/** A code of a verdict: past 100 the set judged nothing or was stopped. */
const refusedCode = (code) => code >= 1 && code <= 100;

const partsOf = (content) => (Array.isArray(content) ? content : []);
const textOf = (content) => (typeof content === 'string' ? content : partsOf(content).map((part) => part?.text ?? '').join('\n'));

/** The checks a command runs, a step of the plan and a push set; a heredoc and a quoted text run none. */
function checksIn(command) {
    const bare = command.replace(HEREDOC, '\n').replaceAll('\\\n', ' ').replace(QUOTED, (text) => (/^.[^\s;&|]*.$/.test(text) ? text.slice(1, -1) : '""'));
    return Object.keys(COMMANDS).filter((check) => COMMANDS[check].test(bare));
}

/** The end of a background command the harness tells of: the call and its code, or null. */
function noticeOf(entry) {
    const text = textOf(entry.type === 'user' ? entry.message?.content : entry.attachment?.prompt);
    if (!text.includes('<task-notification>')) return null;
    const call = /<tool-use-id>([^<]+)<\/tool-use-id>/.exec(text)?.[1];
    const code = [...text.matchAll(/exit code (\d+)/g)].at(-1)?.[1];
    return call && code ? { call, code: Number(code) } : null;
}

/** Counts the refusals of the entries it is given, each refusal once. */
export function refusalCounter(version) {
    const seen = new Set();
    const calls = new Map();
    const refused = new Set();
    const line = ({ at, session, branch }, source, check) => ({ v: version, at, session, branch: branch || NO_BRANCH, source, check });

    const keepCalls = (entry) => {
        for (const part of partsOf(entry.message?.content)) {
            const checks = part?.type === 'tool_use' && part.name === 'Bash' ? checksIn(String(part.input?.command ?? '')) : [];
            if (checks.length > 0) calls.set(part.id, { at: entry.timestamp, session: entry.sessionId, branch: entry.gitBranch, checks });
        }
    };

    /** The line of a call whose check turned it down: one call gives one. */
    const resultOf = (id, isRefused) => {
        const check = refused.has(id) ? undefined : calls.get(id)?.checks.find(isRefused);
        if (!check) return [];
        refused.add(id);
        return [line(calls.get(id), 'result', check)];
    };

    const answersOf = (entry) =>
        partsOf(entry.message?.content).flatMap((part) => {
            const text = part?.type === 'tool_result' ? textOf(part.content) : '';
            if (text === '' || refusalClass(text) !== null) return [];
            const code = part.is_error === true ? Number(/^Exit code (\d+)/.exec(text)?.[1] ?? 0) : 0;
            return resultOf(part.tool_use_id, (check) => (check === 'step' ? STEP_REFUSED.test(text) : refusedCode(code)));
        });

    const noticesOf = (entry) => {
        const notice = noticeOf(entry);
        return notice ? resultOf(notice.call, (check) => check === 'push-set' && refusedCode(notice.code)) : [];
    };

    return {
        add(entry) {
            if (!entry || typeof entry !== 'object' || (entry.uuid && seen.has(entry.uuid))) return [];
            if (entry.uuid) seen.add(entry.uuid);
            if (entry.type === 'assistant') keepCalls(entry);
            if (entry.type !== 'user' && entry.type !== 'attachment') return [];
            const said = refusals([entry], { roles: true }).map((found) => line(found, found.kind, found.check));
            return [...said, ...answersOf(entry), ...noticesOf(entry)];
        },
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
