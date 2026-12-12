// rt-kit v0.52.0 · checks/plan-proof.mjs · d9b3806354a7 · правится надстройкой, не здесь
/**
 * The gate of a plan: do the roles of the path prove they read the current fingerprint, and does a
 * window stand in the exact form. Pure functions: the records, the texts and the fingerprints come as
 * arguments, so the gate is tested without a file, a record or git.
 *
 *   readProof(record, hash)          the parts of the canonical reading of `hash` in one role record:
 *                                    { parts: K, seen: Set<N> } or null
 *   runProof(record, hash)           the canonical run of `hash`: 'ok', 'dirty', 'timeout' (with the step or the
 *                                    suite it ran out on), 'broken' or null
 *   verdictOf(record)                { hash, ok, blockers } from the last line of the role's answer, or null
 *   planProofFault({ hash, grillHash, roles, records })
 *                                    null when every role proves its reading, else { missing, text }
 *   analysisFault({ analyses, roles, records })
 *                                    null when the roles of the path read the analysis of an epic cause, else { missing, text }
 *   planWindow(input, { key, hash, text })
 *                                    { about, exact } — whether a window is about the plan, and its form
 *
 * A role record is { agentType, finished, calls: [{ command, output }], answer }: the calls of `Bash`
 * the role made with their output, and the text of its answer the host wrote.
 */
import { createHash } from 'node:crypto';

const sha = (text) => createHash('sha256').update(text).digest('hex');

/** The call without one leading `cd <absolute path> &&` a host forces on a role; null for any other form of `cd`. */
export const bareCall = (command) => {
    const text = String(command ?? '');
    if (!/^\s*cd(?:\s|$)/.test(text)) return text;
    return text.match(/^\s*cd\s+\/[^\s'"$`~;&|<>()]*\s*&&\s*(?!\s*cd\b)(.*)$/s)?.[1] ?? null;
};

/** A canonical call: `node <…>task-flow-script.mjs <command> <file> [--part N]`, no pipe, redirection or chain. */
const canonical = (command, name) => {
    const bare = bareCall(command);
    return bare !== null && !/[|><;&`$]/.test(bare) && new RegExp(`^\\s*node\\s+\\S*task-flow-script\\.mjs\\s+${name}\\s+\\S+(?:\\s+--part\\s+\\d+)?\\s*$`).test(bare);
};

/** The part of a reading between its markers, the hash of the part checked against the markers. */
function partOf(output, hash) {
    const lines = String(output ?? '').replace(/\r/g, '').split('\n');
    const start = lines.findIndex((line) => line.startsWith(`PLAN-SHA256 ${hash} `));
    if (start < 0) return null;
    const head = lines[start].match(/ (\d+)\/(\d+)$/);
    const end = lines.findIndex((line, index) => index > start && line === `PLAN-END ${hash} ${head?.[1]}/${head?.[2]}`);
    if (!head || end < 0) return null;
    return { n: Number(head[1]), k: Number(head[2]), body: lines.slice(start + 1, end).join('\n') };
}

export function readProof(record, hash) {
    if (!record?.finished) return null;
    const parts = new Map();
    for (const call of record.calls ?? []) {
        if (!canonical(call.command, 'plan-read')) continue;
        const part = partOf(call.output, hash);
        if (part) parts.set(part.n, part);
    }
    if (parts.size === 0) return null;
    const k = [...parts.values()][0].k;
    const whole = Array.from({ length: k }, (_, index) => parts.get(index + 1));
    if (whole.some((part) => !part || part.k !== k)) return { parts: k, seen: new Set(parts.keys()) };
    // The parts are cut at line ends from one text ending in a newline: joined by lines, they are that text.
    const text = `${whole.map((part) => part.body).join('\n')}\n`;
    return sha(text) === hash ? { parts: k, seen: new Set(parts.keys()), whole: true } : null;
}

export function runProof(record, hash) {
    if (!record?.finished) return null;
    let found = null;
    for (const call of record.calls ?? []) {
        if (!canonical(call.command, 'plan-run')) continue;
        const output = String(call.output ?? '');
        const end = output.split('\n').find((line) => line.startsWith(`PLAN-RUN-END ${hash}`));
        // A run the host moved to the background has no end line: its result never reached the role.
        if (!end) {
            found ??= !/PLAN-RUN-END/.test(output) && /\bbackground\b/i.test(output) ? 'background' : null;
            continue;
        }
        if (/\btimeout\b/.test(end)) {
            const place = output.match(/^(?:STEP (\S+)|SUITE (\S+)) timeout$/m);
            if (place?.[1]) found = `timeout on step ${place[1]}`;
            else found = place?.[2] ? `timeout on suite ${place[2]}` : 'timeout';
        }
        else if (/^DIRTY /m.test(output)) found = 'dirty';
        else if (/^MODULE \S+ broken$/m.test(output)) found = 'broken';
        else return 'ok';
    }
    return found;
}

export function verdictOf(record) {
    const last = String(record?.answer ?? '').trim().split('\n').pop() ?? '';
    const m = last.trim().match(/^PLAN-REVIEW ([0-9a-f]{64}) (ok|blockers (\d+))$/);
    return m ? { hash: m[1], ok: m[2] === 'ok', blockers: m[3] ? Number(m[3]) : 0 } : null;
}

/** The prompt a refusal hands over: the role runs the canonical command and ends with the verdict line. */
const promptFor = (role, hash, file) =>
    `${role}: run \`node tools/task-flow-script.mjs plan-read ${file}\`, then \`--part N\` for every part, each as a call of its own — no pipe, redirection or other command, at most one leading \`cd <absolute path> &&\`${role === 'qa-engineer' ? ` and \`plan-run ${file}\`` : ''}, give the cause as a line \`Cause: <what is broken at the root>\`, then end the answer with \`PLAN-REVIEW ${hash} ok\` or \`PLAN-REVIEW ${hash} blockers <N>\``;

export function planProofFault({ hash, grillHash = null, roles, records, planFile = 'plan.md', grillFile = 'grill.md', cause = true }) {
    const missing = [];
    for (const role of roles) {
        const own = role === 'goal-critic' && grillHash ? grillHash : hash;
        const file = own === hash ? planFile : grillFile;
        const mine = records.filter((record) => record.agentType === role);
        const read = mine.findLast((record) => readProof(record, own)?.whole);
        if (!read) {
            const partial = mine.map((record) => readProof(record, own)).findLast(Boolean);
            const stray = mine.flatMap((record) => record.calls ?? []).map((call) => call.command).findLast((command) => /task-flow-script\.mjs\s+plan-read\b/.test(command ?? '') && !canonical(command, 'plan-read'));
            const why = stray ? `${partial ? `read ${partial.seen.size} of ${partial.parts} parts; ` : ''}the call \`${stray}\` is not counted: the bare form is \`node tools/task-flow-script.mjs plan-read ${file}\`` : partial ? `read ${partial.seen.size} of ${partial.parts} parts` : 'no canonical reading of this fingerprint';
            missing.push({ role, why, prompt: promptFor(role, own, file) });
            continue;
        }
        if (role === 'qa-engineer') {
            const run = mine.map((record) => runProof(record, hash)).findLast(Boolean);
            if (run !== 'ok') {
                const short =
                    (run?.startsWith('timeout on ') && `${role}: the check of the ${run.slice(11)} outlives the limit of the run — shorten it in the plan, then run again`) ||
                    (run === 'background' && `${role}: the run gave no PLAN-RUN-END line — run \`plan-run ${planFile}\` in the foreground with an explicit time limit of the call, or shorten the checks of the plan`);
                missing.push({ role, why: run ? `the run is ${run}` : 'no canonical run of this fingerprint', prompt: short || promptFor(role, hash, planFile) });
                continue;
            }
        }
        const verdict = verdictOf(read);
        if (!verdict || verdict.hash !== own) missing.push({ role, why: 'the answer ends with no verdict line of this fingerprint', prompt: promptFor(role, own, file) });
        else if (!verdict.ok) missing.push({ role, why: `the verdict names ${verdict.blockers} blockers`, prompt: `${role}: the blockers are fixed in the plan, then the role reads the new fingerprint` });
        else if (cause && !CAUSE_LINE.test(String(read.answer ?? ''))) missing.push({ role, why: 'the answer names no cause as a line «Cause: …»', prompt: promptFor(role, own, file) });
    }
    if (missing.length === 0) return null;
    const text = [`not proven for ${hash.slice(0, 12)}: ${missing.map((one) => `${one.role} — ${one.why}`).join('; ')}`, ...missing.map((one) => one.prompt)].join('\n');
    return { missing, text };
}

/** The roles that read the analysis an epic plan names as the source of its cause. */
const ANALYSTS = ['product-strategist', 'goal-critic'];
const CAUSE_LINE = /^[\s>*`-]*(?:Cause|Причина)[*`]*:[*`]*[^\S\n]*[*`]*[^\s*`<]/m;

/**
 * The roles of the path among `ANALYSTS` that did not read every analysis `{ path, hash }` the canonical
 * way, all parts, or whose reading record does not give the cause as a line «Cause: …»: null or { missing, text }.
 */
export function analysisFault({ analyses, roles, records }) {
    const missing = [];
    for (const role of roles.filter((one) => ANALYSTS.includes(one))) {
        for (const { path, hash } of analyses) {
            const read = records.filter((record) => record.agentType === role).findLast((record) => readProof(record, hash)?.whole);
            const why = !read ? `no canonical reading of the analysis ${path}` : !CAUSE_LINE.test(String(read.answer ?? '')) ? `the answer after reading ${path} gives no line «Cause: …»` : null;
            if (why) missing.push({ role, why, prompt: `${role}: run \`node tools/task-flow-script.mjs plan-read ${path}\` over every part and give the cause in the answer as a line \`Cause: <what is broken at the root>\`` });
        }
    }
    if (missing.length === 0) return null;
    return { missing, text: [`the analysis of the epic cause is not read: ${missing.map((one) => `${one.role} — ${one.why}`).join('; ')}`, ...missing.map((one) => one.prompt)].join('\n') };
}

const APPROVAL = /одобр|утвер|соглас|принима|approve|accept/i;
const PLAN = /план|plan/i;

/**
 * The menu of a stuck step: null when the window does not carry the two options named, read without case,
 * quotes, end marks and extra spaces, a « (Recommended)» tail allowed; '' when it stands in the form — one question, not multi-select, no preview, the question up to 400 characters and a
 * description up to 160 — else the refusal that names the broken clauses. Its words are not judged: the
 * options are fixed and its answer writes no approval mark.
 */
export function stuckMenu(input, options) {
    const questions = input?.questions ?? [];
    const given = questions[0]?.options ?? [];
    const loose = (label) => String(label ?? '').replace(/[«»"“”„']/g, '').replace(/[.!?]+\s*$/, '').replace(/\s+/g, ' ').trim().toLowerCase();
    // The recommended mark the host asks of a first option is part of the exact form.
    const labels = given.map((option) => String(option.label ?? '').replace(/ \(Recommended\)$/, ''));
    if ((options ?? []).length !== 2 || labels.length !== 2 || !options.every((label) => labels.map(loose).includes(loose(label)))) return null;
    const broken = [
        !options.every((label) => labels.includes(label)) && `the options exactly ${options.map((label) => `«${label}»`).join(', ')}`,
        questions.length !== 1 && 'one question',
        questions[0].multiSelect === true && 'no multi-select',
        given.some((option) => option.preview !== undefined) && 'no preview',
        [...(questions[0].question ?? '')].length > 400 && 'a question up to 400 characters',
        given.some((option) => [...(option.description ?? '')].length > 160) && 'descriptions up to 160 characters',
    ].filter(Boolean);
    return broken.length === 0 ? '' : `the menu of a stuck step needs ${broken.join(', ')}`;
}

/**
 * A window is about the plan when an option label carries an approval word and the question, a label or
 * a preview names the plan; the description is not read. The exact form: one question «Одобряете план
 * <key>?», header «План», two options «Одобряю план <key>» and «Не одобряю план <key>», descriptions empty
 * or equal to the label, the approving preview the effective plan of this fingerprint.
 */
export function planWindow(input, { key, hash, text = null }) {
    const questions = input?.questions ?? [];
    const options = questions.flatMap((question) => question.options ?? []);
    const about = options.some((option) => APPROVAL.test(option.label ?? '')) && questions.some((question) => PLAN.test(question.question ?? '') || (question.options ?? []).some((option) => PLAN.test(option.label ?? '') || PLAN.test(option.preview ?? '')));
    const plan = questions.find((question) => question.question === `Одобряете план ${key}?`);
    const labels = (plan?.options ?? []).map((option) => option.label);
    const yes = plan?.options?.find((option) => option.label === `Одобряю план ${key}`);
    const exact =
        Boolean(plan) &&
        questions.length === 1 &&
        plan.header === 'План' &&
        plan.multiSelect !== true &&
        labels.length === 2 &&
        labels.includes(`Не одобряю план ${key}`) &&
        plan.options.every((option) => !option.description || option.description === option.label) &&
        Boolean(yes?.preview) &&
        (text !== null ? yes.preview.replace(/\r/g, '').trim() === text.trim() : sha(yes.preview) === hash);
    return { about, exact };
}
