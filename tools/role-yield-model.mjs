/**
 * The yield of the review roles: their calls, findings and rounds, and whether a commit of the round edited
 * the place a finding names after its call started. It reads no files: `role-yield.mjs` hands it the subagent
 * journals and `git log`, so `tools/tests/role-yield.test.sh` drives it on short data.
 */
import { costOf } from './session-cost.mjs';

const REPORT = /^(?:SubagentHandback|StructuredOutput)$/;
const NOISE = /^(?:\[SYSTEM NOTIFICATION|<task-notification>|<system-reminder>|\[handback-send-enforce\])/;
const COORDINATOR = /^The coordinator sent a message while you were working: /;
const ASKS_PLAN = /plan-read|PLAN-REVIEW|\bplan v\d|план v\d|\bplan\b.{0,60}\bis revised/i;
const ASKS_PLAN_EARLY =
    /Review the plan|plan draft|prove that the plan|Прочти план|ревизия плана|Compare\b.{0,80}\bplan|Judge the plan|draft plan|version of the plan/i;
const EARLY_UNTIL = Date.parse('2026-12-03T00:00Z');
const OPENS_ROUND = /\b(?:Review )?round (?:one|two|three|four|\d)\b|(?:перв|втор|трет|четвёрт)\S* круг ревью/i;
const ORDINALS = { первого: 1, второго: 2, третьего: 3, четвёртого: 4, пятого: 5, шестого: 6 };
const ROUND = /после (?:(\S+) )?круга ревью/;
const SKIPPED =
    /sources|источники|checked|проверено|гипотез|hypothes|допущени|assumptions|выдержал|не смог сломать|could not break|held up/i;
const LIST = /^(?:[-*+]|\d+[.)])\s+/;
const POSITIVE = new Set(['да', 'ok', 'fine', 'достигнута', 'выполнено', 'met', 'reached']);
const PLACE = /((?:\/|\.{0,2}[A-Za-z0-9_@-])[A-Za-z0-9_.@/-]*\.[A-Za-z0-9]+):(\d+)(?:[-–](\d+))?/g;
const CODE = /^(?:apps|libs|projects|tools|\.claude)\//;
const PATHS_FROM = Date.parse('2026-11-25T00:00Z');
const NEAR = 3;

function textOf(content) {
    if (typeof content === 'string') return content;
    return Array.isArray(content) ? content.map((part) => (part.type === 'text' ? part.text : '')).join('') : '';
}
const keyOf = (branch) => /^([A-Z][A-Z0-9]*-\d+)(?:-|$)/.exec(branch ?? '')?.[1] ?? null;

/** The calls of one role journal: the prompt that launched each, its answers, its reply and its branch. */
export function callsOf(records, role) {
    const calls = [];
    const reported = new Set();
    let call = { prompt: '', launchedAt: null, answers: new Map() };
    for (const record of records) {
        const at = Date.parse(record.timestamp ?? '');
        const content = record.message?.content;
        if (record.type === 'user') {
            if (call.launchedAt !== null || (Array.isArray(content) && content.some((part) => part.type === 'tool_result'))) continue;
            const text = textOf(content).trim();
            if (text && !NOISE.test(text)) call = { ...call, prompt: text.replace(COORDINATOR, ''), launchedAt: at };
            continue;
        }
        const message = record.message;
        if (record.type !== 'assistant' || !message) continue;
        if (message.id && message.usage) call.answers.set(message.id, call.answers.get(message.id) ?? message);
        const parts = Array.isArray(content) ? content : [];
        const handback = parts.find((part) => part.type === 'tool_use' && REPORT.test(part.name));
        const reply = handback ? replyOf(handback.input) : message.stop_reason === 'end_turn' ? textOf(parts) || null : null;
        const mark = handback ? `t${handback.id ?? message.id}` : `m${message.id}`;
        if (reply === null || reported.has(mark)) continue;
        reported.add(mark);
        // A reply after a report with no prompt between — the role woke on a notice — adds to the same call.
        const last = call.launchedAt === null ? calls.at(-1) : null;
        // The same report sent again after a reminder is not a second answer.
        if (last && !last.reply.includes(reply.slice(0, 200))) last.reply += `\n${reply}`;
        if (last) last.answers.push(...call.answers.values());
        const done = { ...call, launchedAt: call.launchedAt ?? at, answers: [...call.answers.values()] };
        if (!last) calls.push({ ...done, role, model: message.model ?? '?', branch: record.gitBranch || '—', at, reply });
        call = { prompt: '', launchedAt: null, answers: new Map() };
    }
    return calls;
}

function replyOf(input) {
    if (typeof input?.message === 'string') return input.message;
    return Object.values(input ?? {})
        .filter((one) => typeof one === 'string')
        .join('\n');
}

/** A path as the tree names it: the copy of the tree and a working copy under .claude/worktrees cut off. */
function treePath(path, copy) {
    const cut = path.replace(/^.*\/\.claude\/worktrees\/[^/]+\//, '').replace(/^\.\//, '');
    return copy && cut.startsWith('/') ? cut.replace(copy, '') : cut;
}
const placesOf = (line, copy) =>
    [...line.matchAll(PLACE)].map(([, path, from, to]) => ({ path: treePath(path, copy), from: +from, to: +(to ?? from) }));

/** The findings of a reply: top-level list items and table body rows outside the skipped sections. */
export function findingsOf(reply, copy) {
    const lines = reply.split('\n');
    const findings = [];
    let skipped = false;
    let held = false;
    let item = null;
    for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        // «**2. Средняя. …**» is a finding whose own list follows it; a short line before a list names a section.
        const numbered = /^\*\*\d+[.)]\s/.test(line);
        const section = /^[^\s|#*+\d-].{0,118}[:.]\s*$/.test(line) && LIST.test(lines.slice(i + 1).find((one) => one.trim()) ?? '');
        const heading = numbered
            ? undefined
            : (/^#{1,6}\s+(.*)$/.exec(line)?.[1] ?? /^\*\*([^*]+)\*\*:?\s*$/.exec(line)?.[1] ?? (section ? line : undefined));
        if (heading !== undefined) {
            // A short line inside a section a heading skipped names its part and keeps it skipped.
            if (heading !== line) held = SKIPPED.test(heading);
            [skipped, item] = [SKIPPED.test(heading) || (heading === line && held), null];
            continue;
        }
        if (/^\|/.test(line)) {
            item = null;
            if (skipped || /^\|[\s:|-]+\|?\s*$/.test(line) || /^\|[\s:|-]+\|?\s*$/.test(lines[i + 1] ?? '')) continue;
            const cells = line.split('|').slice(1, -1);
            const last = (cells.at(-1) ?? '').replace(/[*_`.,!:;«»"\s]/g, '').toLowerCase();
            if (!POSITIVE.has(last)) findings.push({ places: placesOf(line, copy) });
            continue;
        }
        if (item?.bold && line.trim() && !numbered) item.places.push(...placesOf(line, copy));
        else if (numbered || LIST.test(line)) {
            item = skipped ? null : { places: placesOf(line, copy), bold: numbered };
            if (item) findings.push(item);
        } else if (/^\s+\S/.test(line) && item) item.places.push(...placesOf(line, copy));
        else if (line.trim()) item = null;
    }
    return findings.map(({ places }) => ({ places }));
}

/** The commits of `git log --no-merges -U0 --format=%x00%H%x09%ct%x09%s`: keys, round, files and hunks. */
export function commitsOf(text) {
    const seen = new Set();
    const commits = [];
    for (const chunk of text.split('\0').slice(1)) {
        const [head, ...body] = chunk.split('\n');
        const [sha, at, subject = ''] = head.split('\t');
        const files = [];
        for (const line of body) {
            const diff = /^diff --git a\/(.*) b\/(.*)$/.exec(line);
            if (diff) files.push({ path: diff[1], deleted: false, hunks: [] });
            else if (line.startsWith('deleted file mode') && files.length) files.at(-1).deleted = true;
            else if (files.length) {
                const hunk = /^@@ -(\d+)(?:,(\d+))? \+/.exec(line);
                if (hunk) files.at(-1).hunks.push([Number(hunk[1]), Number(hunk[1]) + Math.max(Number(hunk[2] ?? 1), 1) - 1]);
            }
        }
        const keys = new Set(
            [/\(([A-Z][A-Z0-9]*-\d+)\)[^()]*$/.exec(subject)?.[1], /^\[([A-Z][A-Z0-9]*-\d+)\]/.exec(subject)?.[1]].filter(Boolean)
        );
        for (const file of files) {
            const folder = /^docs\/tasks\/([A-Z][A-Z0-9]*-\d+)-[^/]*\//.exec(file.path)?.[1];
            if (folder && !file.deleted) keys.add(folder);
        }
        const ordinal = ROUND.exec(subject);
        const twin = `${subject}\t${[...keys].sort().join(',')}`;
        if (seen.has(twin)) continue;
        seen.add(twin);
        const round = ordinal ? (ORDINALS[ordinal[1]] ?? 0) : null;
        commits.push({ sha, at: Number(at) * 1000, keys, round, squash: /\(#\d+\)\s*$/.test(subject), files });
    }
    return commits.sort((a, b) => a.at - b.at);
}

/** The commits of one branch with their rounds numbered, the bound of the plan reading and the path. */
function branchOf(key, commits, calls) {
    const own = commits.filter((commit) => commit.keys.has(key) && !commit.squash);
    const folder = (path) => path.startsWith(`docs/tasks/${key}-`);
    const planned = own.find((commit) => commit.files.some((file) => folder(file.path) && file.path.endsWith('/plan.md')));
    const code = own.find((commit) => commit.files.some((file) => CODE.test(file.path)));
    const texts = planned && own.find((commit) => commit.at > planned.at && commit.files.some((file) => !folder(file.path)));
    let current = 0;
    const numbered = (one) => ({ ...one, round: (current = one.round || Math.max(current, 1)) });
    const rounds = own.filter((one) => one.round !== null).map(numbered);
    const last = new Map();
    for (const commit of rounds) last.set(commit.round, Math.max(last.get(commit.round) ?? 0, commit.at));
    const order = [...last.keys()].sort((a, b) => a - b);
    // A branch deleted after its merge left no commit: its bound is unknown, and the plan is known by the prompt alone.
    const bound = own.length === 0 ? -Infinity : ((code ?? texts)?.at ?? Infinity);
    const roundOf = (at) => order.find((k) => at < last.get(k)) ?? (order.at(-1) ?? 0) + 1;
    const first = calls.filter((call) => call.launchedAt >= bound && (order.length === 0 || roundOf(call.launchedAt) === order[0]));
    const start = own[0]?.at ?? Math.min(...calls.map((call) => call.launchedAt));
    const path = start < PATHS_FROM ? 'до путей' : first.some((call) => call.role === 'product-strategist') ? 'полный' : 'лёгкий';
    return { rounds, order, bound, roundOf, path, folder };
}

const near = (place, [from, to]) => place.from <= to + NEAR && place.to >= from - NEAR;
const edits = (commit, place) =>
    commit.files.some((file) => !file.deleted && file.path === place.path && file.hunks.some((hunk) => near(place, hunk)));
const same = (mine, place) => mine.path === place.path && near(mine, [place.from, place.to]);
const named = (places, findings) => findings.some((theirs) => theirs.places.some((place) => places.some((mine) => same(mine, place))));
const isPlan = (call, bound) =>
    call.launchedAt < bound ||
    /PLAN-REVIEW/.test(call.reply) ||
    ((ASKS_PLAN.test(call.prompt) || (call.launchedAt < EARLY_UNTIL && ASKS_PLAN_EARLY.test(call.prompt))) &&
        !/plan-diff-read/.test(call.prompt) &&
        !OPENS_ROUND.test(call.prompt.split(/(?<=[.!?])\s|\n/)[0]));

/** A bare file name a finding names, as the one file of that name the commits of its round edit. */
function resolved(findings, commits) {
    const files = [...new Set(commits.flatMap((commit) => commit.files.map((file) => file.path)))];
    const whole = (path) => {
        const found = path.includes('/') ? [] : files.filter((file) => file === path || file.endsWith(`/${path}`));
        return found.length === 1 ? found[0] : path;
    };
    return findings.map((finding) => ({ places: finding.places.map((place) => ({ ...place, path: whole(place.path) })) }));
}

function stageOf(call, branch) {
    if (!branch) return 'без ключа';
    if (isPlan(call, branch.bound)) return 'план';
    return branch.order.length === 0 ? 'без кругов' : branch.roundOf(call.launchedAt);
}

/** The rows of the table: role × model × path × round → calls, money, findings, confirmed, only, without place. */
export function yieldOf({ calls, commits, copy }) {
    const paid = new Set();
    const rows = new Map();
    const byKey = new Map();
    for (const call of calls) byKey.set(keyOf(call.branch), [...(byKey.get(keyOf(call.branch)) ?? []), call]);
    for (const [key, own] of byKey) {
        const branch = key ? branchOf(key, commits, own) : null;
        const judged = own.map((call) => {
            const round = stageOf(call, branch);
            const own = typeof round === 'number' ? branch.rounds.filter((commit) => commit.round === round) : null;
            const findings = own ? resolved(findingsOf(call.reply, copy), own) : [];
            return { call, round, findings };
        });
        for (const { call, round, findings } of judged) {
            const id = [call.role, call.model, branch?.path ?? '—', round].join('\t');
            const fresh = { role: call.role, model: call.model, path: branch?.path ?? '—', round, calls: 0, money: 0, unpriced: 0 };
            const row = rows.get(id) ?? rows.set(id, { ...fresh, findings: 0, confirmed: 0, only: 0, noPlace: 0 }).get(id);
            row.calls += 1;
            for (const answer of call.answers) {
                if (paid.has(answer.id)) continue;
                paid.add(answer.id);
                const cost = costOf(answer.usage, answer.model ?? call.model);
                if (cost) row.money += cost.total;
                else row.unpriced += 1;
            }
            for (const finding of findings) {
                row.findings += 1;
                if (finding.places.length === 0) row.noPlace += 1;
                const places = finding.places.filter((place) => !branch.folder(place.path));
                const confirmed = branch.rounds.some(
                    (commit) => commit.round === round && commit.at > call.launchedAt && places.some((place) => edits(commit, place))
                );
                if (!confirmed) continue;
                row.confirmed += 1;
                if (!judged.some((other) => other.round === round && other.call.role !== call.role && named(places, other.findings)))
                    row.only += 1;
            }
        }
    }
    return [...rows.values()];
}
