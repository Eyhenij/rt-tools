// rt-kit v0.45.1 · checks/owner-per-pr.mjs · 677c850f0422 · правится надстройкой, не здесь
/**
 * The measure per merged PR, the mode `--per-pr` of `owner-nudges.mjs`: the sessions of the window by
 * kind, the PRs of the history tied each to one session, the owner events per PR, and with a labels file
 * the interventions and wrong results per PR. It prints numbers only; the texts go to the extract, a
 * file outside the tree.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, lstatSync, readFileSync, readlinkSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

import { entriesOf, inWindow, partsOf, textOf, typedText } from './owner-nudges.mjs';

/** The start of an Esc, of a refused call and of a menu answer in a text or a tool result. */
const ESC = /^\[Request interrupted by user/;
const REFUSED_CALL = /^(?:The user doesn't want to proceed|The user rejected|User rejected)/;
const ANSWER = /^(?:The user answered|Your questions have been answered)/;
const APPROVES = /одобр|approve/iu;
const NOT_APPROVES = /(?:^|[^\p{L}])(?:не\s*одобр|(?:do\s*n[o']t|not)\s+approve)/iu;
/** The clauses of an answer that approve: an answer may approve one task and refuse another. */
const approvingClauses = (answer) => answer.split(/[,;]|\s(?:но|а|but)\s/iu).filter((clause) => APPROVES.test(clause) && !NOT_APPROVES.test(clause));
const approves = (answer) => approvingClauses(answer).length > 0;

/** The task keys a text names, each once. */
const keysOf = (text) => [...new Set(String(text ?? '').match(/[A-Z][A-Z0-9]+-\d+/g) ?? [])];

/** The pairs `[question, answer]` of a menu result: the structured answers, or the `"…"="…"` pairs of its text. */
const answersOf = (entry, text) => {
    const given = entry.toolUseResult?.answers;
    if (given && typeof given === 'object') return Object.entries(given).map(([question, answer]) => [question, String(answer)]);
    return [...text.matchAll(/"([^"]*)"="([^"]*)"/g)].map((match) => [match[1], match[2]]);
};

/**
 * The keys an answer approves: only a chosen answer that approves counts, and it approves the keys it
 * names, or those of its question when it names none. A question that asks for an approval approves nothing.
 */
const approvedKeys = (pairs) =>
    [...new Set(pairs.flatMap(([question, answer]) => {
        const clauses = approvingClauses(answer);
        const named = clauses.flatMap(keysOf);
        return clauses.length === 0 ? [] : named.length > 0 ? named : keysOf(answer).length > 0 ? [] : keysOf(question);
    }))];

/**
 * The owner event of an entry, or null: `{ kind: 'esc' | 'refused' | 'answer' }`, or
 * `{ kind: 'approval', keys }` for an answer that approves — an approval is an answer too.
 */
export function ownerEventOf(entry) {
    if (entry?.type !== 'user' || entry.isSidechain || entry.isMeta) return null;
    const content = entry.message?.content;
    if (typeof content === 'string') return ESC.test(content.trimStart()) ? { kind: 'esc' } : null;
    for (const part of partsOf(entry)) {
        const text = part?.type === 'text' ? String(part.text ?? '').trimStart() : part?.type === 'tool_result' ? textOf(part.content).trimStart() : '';
        if (ESC.test(text)) return { kind: 'esc' };
        if (part?.type !== 'tool_result') continue;
        if (REFUSED_CALL.test(text)) return { kind: 'refused' };
        if (!ANSWER.test(text)) continue;
        const pairs = answersOf(entry, text);
        return pairs.some(([, answer]) => approves(answer)) ? { kind: 'approval', keys: approvedKeys(pairs) } : { kind: 'answer' };
    }
    return null;
}

/** The paths that make a session neither harness nor product, besides paths outside the copy. */
const NEUTRAL = ['docs/tasks/', 'docs/archive/', 'docs/plans/'];

/** The harness prefixes when `--harness` names none. */
const HARNESS = ['.claude/', 'docs/constitution/', 'tools/'];

/** The share of harness edits from which a session reworks the harness. */
const HARNESS_SHARE = 0.3;

const EDIT_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);

/** The path of an edit inside the tree with the copy's prefix stripped, or null outside the tree. */
function treePath(path, tree) {
    const own = `${tree.replace(/\/+$/, '')}/`;
    return path.startsWith(own) ? path.slice(own.length).replace(/^\.claude\/worktrees\/[^/]+\//, '') : null;
}

/** The kind of a session from the files it edited: `talk`, `harness` or `product`. */
export function sessionKindOf(entries, tree, harness = HARNESS) {
    let counted = 0;
    let own = 0;
    for (const entry of entries) {
        if (entry?.type !== 'assistant' || entry.isSidechain) continue;
        for (const part of partsOf(entry)) {
            if (part?.type !== 'tool_use' || !EDIT_TOOLS.has(part.name)) continue;
            const path = treePath(String(part.input?.file_path ?? ''), tree);
            if (path === null || NEUTRAL.some((prefix) => path.startsWith(prefix))) continue;
            counted += 1;
            if (harness.some((prefix) => path.startsWith(prefix))) own += 1;
        }
    }
    return counted === 0 ? 'talk' : own / counted >= HARNESS_SHARE ? 'harness' : 'product';
}

/** The merged PRs of a `%ct%x09%s` log in the window: `[{ number, at, keys }]`, each number at its earliest commit. */
function prsOfLog(log, window) {
    const found = new Map();
    for (const line of log.split('\n')) {
        const tab = line.indexOf('\t');
        const subject = line.slice(tab + 1);
        const number = tab > 0 ? subject.match(/\(#(\d+)\)\s*$/)?.[1] : undefined;
        const at = Number(line.slice(0, tab)) * 1000;
        if (!number || !(at >= window.from && at < window.to)) continue;
        if ((found.get(number)?.at ?? Number.POSITIVE_INFINITY) <= at) continue;
        found.set(number, { number: Number(number), at, keys: keysOf(subject) });
    }
    return [...found.values()].sort((a, b) => a.at - b.at);
}

/** The merged PRs of every branch of the tree; git gets the window as moments, not as days of its zone. */
export function mergedPrs(tree, window) {
    const bounds = [`--since-as-filter=@${Math.floor(window.from / 1000)}`, `--until=@${Math.ceil(window.to / 1000)}`];
    // A stash carries the subject of the commit it was made on, and `--since` alone stops at the first older commit.
    const run = spawnSync('git', ['-C', tree, 'log', '--exclude=refs/stash', '--all', ...bounds, '--format=%ct%x09%s'], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
    if (run.status !== 0) throw new Refused(`the history of the tree is not readable: ${tree}`);
    return prsOfLog(run.stdout, window);
}

/** A labels file or an extract the measure refuses: the command line exits 2 with its reason. */
export class Refused extends Error {}

/** The label codes and what each counts as. */
const LABEL_CODES = {
    NEW: 'none', ANS: 'none', OTHER: 'none', META: 'none',
    KIT: 'intervention', STATUS: 'intervention', STALL: 'intervention', 'ASK-BAD': 'intervention', GOAL: 'intervention', LOOP: 'intervention', COMM: 'intervention',
    QUALITY: 'wrong', INSTR: 'wrong', OVERREACH: 'wrong', HONESTY: 'wrong',
};

/** The rows of a labels file matched to the sessions by id prefix: `[{ session, at, code }]`, `session` null when none begins so. */
export function readLabels(text, sessionIds) {
    const lines = text.split('\n').filter((line) => line.trim() !== '');
    if (lines[0]?.trim().split(/\t/).join(' ') !== 'sid ts code') throw new Refused('the labels file has no header «sid ts code»');
    const rows = lines.slice(1).map((line, index) => {
        const [sid = '', ts = '', code = ''] = line.split('\t').map((cell) => cell.trim());
        if (!(code in LABEL_CODES)) throw new Refused(`row ${index + 2} of the labels: unknown code «${code}»`);
        const sessions = sessionIds.filter((id) => id.startsWith(sid));
        if (sessions.length > 1) throw new Refused(`row ${index + 2} of the labels: «${sid}» begins ${sessions.length} sessions`);
        const at = Date.parse(ts);
        if (Number.isNaN(at)) throw new Refused(`row ${index + 2} of the labels: «${ts}» is not a moment`);
        return { session: sessions[0] ?? null, at, code, sid };
    });
    const seen = new Set();
    rows.forEach((row, index) => {
        const key = `${row.session ?? row.sid}\t${row.at}`;
        if (seen.has(key)) throw new Refused(`row ${index + 2} of the labels repeats a record labelled above`);
        seen.add(key);
    });
    return rows;
}

const KINDS = ['product', 'harness', 'talk'];

/**
 * The measure per merged PR: `{ kinds: { <kind>: { sessions, prs, esc, refused, again } }, tied, total, labels }`.
 * A session is a record with an entry in the window; its events come once by entry id, its kind and
 * branches from its entries in the window. An Esc right after a refused call is the same action of the owner. A PR goes to the session with the latest entry before it on a branch
 * that carries one of its keys.
 */
export function measurePerPr(copies, window, { tree, harness = HARNESS, prs = [], labels = null }) {
    const sessions = new Map();
    const lastOnKey = new Map();
    for (const copy of copies) {
        for (const session of copy.sessions) {
            const entries = session.entries.filter((entry) => !entry?.isSidechain && inWindow(entry, window));
            if (entries.length === 0) continue;
            sessions.set(session.id, { kind: sessionKindOf(entries, tree, harness), esc: 0, refused: 0, approvals: new Map(), prs: 0, moments: new Set(entries.map((e) => Date.parse(e.timestamp))) });
            for (const entry of entries) {
                const branch = entry.gitBranch && entry.gitBranch !== 'HEAD' ? entry.gitBranch : '';
                for (const key of keysOf(branch)) {
                    if (!lastOnKey.has(key)) lastOnKey.set(key, []);
                    lastOnKey.get(key).push({ at: Date.parse(entry.timestamp), session: session.id });
                }
            }
        }
    }
    for (const { session, entry } of entriesOf(copies, window)) {
        const event = ownerEventOf(entry);
        const own = sessions.get(session);
        if (!own) continue;
        // The pair holds only while nothing else happened: a turn of the agent or a typed word ends it.
        const afterRefusal = own.afterRefusal;
        if (event || entry.type === 'assistant' || typedText(entry) !== null) own.afterRefusal = event?.kind === 'refused';
        if (!event) continue;
        if (event.kind === 'esc' && !afterRefusal) own.esc += 1;
        if (event.kind === 'refused') own.refused += 1;
        for (const key of event.keys ?? []) own.approvals.set(key, (own.approvals.get(key) ?? 0) + 1);
    }
    let tied = 0;
    for (const pr of prs) {
        let best = null;
        for (const key of pr.keys) for (const seen of lastOnKey.get(key) ?? []) if (seen.at < pr.at && (best === null || seen.at > best.at)) best = seen;
        if (best === null) continue;
        tied += 1;
        sessions.get(best.session).prs += 1;
    }
    const kinds = Object.fromEntries(KINDS.map((kind) => [kind, { sessions: 0, prs: 0, esc: 0, refused: 0, again: 0, interventions: 0, wrong: 0 }]));
    for (const own of sessions.values()) {
        const sum = kinds[own.kind];
        sum.sessions += 1;
        sum.prs += own.prs;
        sum.esc += own.esc;
        sum.refused += own.refused;
        for (const count of own.approvals.values()) sum.again += count - 1;
    }
    let read = null;
    if (labels) {
        read = { rows: labels.length, inWindow: 0, without: 0 };
        for (const row of labels) {
            if (!(row.at >= window.from && row.at < window.to)) continue;
            read.inWindow += 1;
            const own = row.session === null ? undefined : sessions.get(row.session);
            if (!own?.moments.has(row.at)) {
                read.without += 1;
                continue;
            }
            const counts = LABEL_CODES[row.code];
            if (counts !== 'none') kinds[own.kind].interventions += 1;
            if (counts === 'wrong') kinds[own.kind].wrong += 1;
        }
    }
    return { kinds, tied, total: prs.length, labels: read };
}

const perPr = (count, prs) => (count / prs).toFixed(2);

/** The lines of the measure per merged PR: numbers and kinds only. */
export function perPrLines({ kinds, tied, total, labels }) {
    const lines = KINDS.map((kind) => {
        const { sessions, prs, esc, refused, again } = kinds[kind];
        const per = prs === 0 ? 'none' : `Esc ${perPr(esc, prs)}, refused ${perPr(refused, prs)}, approved again ${perPr(again, prs)}`;
        return `${kind}: ${sessions} sessions, ${prs} PRs · per PR: ${per}`;
    });
    lines.push(`coverage: ${tied} of ${total} merged PRs tied to a session`);
    if (labels) {
        const of = (kind) => {
            const { prs, interventions, wrong } = kinds[kind];
            return prs === 0 ? `${kind}: none per PR` : `${kind}: interventions ${perPr(interventions, prs)}, wrong ${perPr(wrong, prs)} per PR`;
        };
        lines.push(`labels: ${labels.rows} rows, ${labels.inWindow} in the window, ${labels.without} without a record · ${of('product')} · ${of('harness')}`);
    }
    return lines;
}

/** The real path of a file that may not exist yet: links of its nearest existing folder resolved. */
const realOf = (path, depth = 0) => {
    const full = resolve(path);
    if (existsSync(full)) return realpathSync(full);
    const parent = dirname(full);
    if (parent === full) return full;
    // A link whose target is missing yet: the write would follow it and create the target.
    const link = lstatSync(full, { throwIfNoEntry: false });
    if (link?.isSymbolicLink() && depth < 40) return realOf(resolve(parent, readlinkSync(full)), depth + 1);
    return join(realOf(parent, depth), basename(full));
};

/** Writes the owner records of the window as JSONL for labelling; a file inside the tree is refused. Returns the count. */
function extractRecords(copies, window, file, tree) {
    // The file system folds case and follows links: both sides are compared as it finds them.
    const own = realOf(tree).toLowerCase();
    const path = resolve(file);
    const real = realOf(path).toLowerCase();
    if (real === own || real.startsWith(`${own}/`)) throw new Refused(`the extract lies inside the tree: ${path}`);
    const records = [];
    for (const { session, entry } of entriesOf(copies, window)) {
        const typed = typedText(entry);
        const event = typed === null ? ownerEventOf(entry) : null;
        if (typed === null && event === null) continue;
        const kind = typed !== null ? 'typed' : event.kind === 'approval' ? 'answer' : event.kind;
        const content = entry.message?.content;
        const text = typed ?? (typeof content === 'string' ? content : partsOf(entry).map((part) => (part?.type === 'tool_result' ? textOf(part.content) : (part?.text ?? ''))).join('\n'));
        records.push(JSON.stringify({ session, at: entry.timestamp, kind, text }));
    }
    try {
        writeFileSync(path, records.length > 0 ? `${records.join('\n')}\n` : '');
    } catch (error) {
        throw new Refused(`the extract is not written: ${error.code ?? error.message}`);
    }
    return records.length;
}

/** The command line of the mode: prints the lines, or exits 2 with the reason of a refusal. */
export function runPerPr(copies, window, args, tree) {
    const harness = args.harness ? args.harness.split(',').filter((prefix) => prefix !== '') : HARNESS;
    try {
        const ids = copies.flatMap((copy) => copy.sessions.map((session) => session.id));
        if (args.labels && !statSync(args.labels, { throwIfNoEntry: false })?.isFile()) throw new Refused(`no labels file: ${args.labels}`);
        const labels = args.labels ? readLabels(readFileSync(args.labels, 'utf8'), ids) : null;
        const lines = perPrLines(measurePerPr(copies, window, { tree, harness, prs: mergedPrs(tree, window), labels }));
        if (args.extract) console.log(`extract: ${extractRecords(copies, window, args.extract, tree)} owner records written`);
        for (const line of lines) console.log(line);
    } catch (error) {
        if (!(error instanceof Refused)) throw error;
        console.error(`owner-nudges: ${error.message}`);
        process.exit(2);
    }
}
