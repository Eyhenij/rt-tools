/**
 * The money of agent sessions: the answers of the model in, dollars by kind of token, by step of the
 * task flow, by role and by branch out. It reads no files; `session-time.mjs` reads the journals and
 * hands the answers here, so the scenarios of `tools/tests/session-time.test.sh` drive it on short
 * journals.
 *
 * An answer is known by `message.id`: the client writes one line per block of an answer, each with the
 * same usage, and a resumed session repeats the lines in a second file — the answer is counted once.
 * Its tokens are four kinds, each at its own price: input, the write into the cache, the read of the
 * cache, output. A write without its split by lifetime is priced as the five-minute one, the cheaper:
 * an older journal holds only the sum.
 *
 * The whole is laid out with nothing left over: the branches of tasks that went the whole course by
 * step of `session-time-steps.mjs`; the branches of tasks with one round or without the bounds of the
 * steps are off the course, with their price and what they lacked first; a branch of a task whose answers
 * stand only in the journals of subagents has no time to be judged by and is summed apart; a branch with
 * no task key — the main branch, a detached head, the working tree of a subagent — stands apart too.
 */
import { PRICES_CHECKED, priceOf } from './session-cost-prices.mjs';
import { REVIEW_ROLES, STEPS, median, stepAt, sum } from './session-time-steps.mjs';

const MILLION = 1e6;
const KINDS = ['input', 'write', 'read', 'output'];
const TASK = /^[A-Z][A-Z0-9]*-\d+(?:-|$)/;
const cents = (value) => Math.round(value * 100) / 100;

/**
 * Whether a record answers a menu with a refusal by the hook before the call: the owner never saw that
 * menu and said nothing. A hook after the call ran when the owner had already answered, and the owner's
 * own rejection is his word.
 */
export function refusedMenu(record) {
    const result = record.type === 'user' && Array.isArray(record.message?.content) ? record.message.content[0] : null;
    return result?.type === 'tool_result' && result.is_error && /PreToolUse:\S* hook error/.test(JSON.stringify(result.content ?? ''))
        ? result.tool_use_id
        : null;
}

/** The tokens of one answer by kind; a write without its split goes whole to the five-minute lifetime. */
function tokensOf(usage) {
    const split = usage.cache_creation;
    const write5m = split ? (split.ephemeral_5m_input_tokens ?? 0) : (usage.cache_creation_input_tokens ?? 0);
    const write1h = split ? (split.ephemeral_1h_input_tokens ?? 0) : 0;
    return { input: usage.input_tokens ?? 0, write5m, write1h, read: usage.cache_read_input_tokens ?? 0, output: usage.output_tokens ?? 0 };
}

/** The dollars of one answer by its usage, each kind apart, or null where the model has no price. */
export function costOf(usage, model) {
    const price = priceOf(model);
    if (!price) return null;
    const t = tokensOf(usage);
    const cost = {
        input: (t.input * price.input) / MILLION,
        write: (t.write5m * price.write5m + t.write1h * price.write1h) / MILLION,
        read: (t.read * price.read) / MILLION,
        output: (t.output * price.output) / MILLION,
    };
    return { ...cost, total: sum(KINDS.map((kind) => cost[kind])) };
}

/** An answer of the model read from a journal record, or null: `{ id, at, branch, model, usage }`. */
export function callOfRecord(record) {
    const message = record.message;
    if (record.type !== 'assistant' || !message?.usage || !message.id || !record.timestamp) return null;
    return {
        id: message.id,
        at: Date.parse(record.timestamp),
        branch: record.gitBranch || '—',
        model: message.model,
        usage: message.usage,
    };
}

/** Money by kind, the count of answers and their tokens by kind: what a later task measures per answer. */
const bucket = () => ({ input: 0, write: 0, read: 0, output: 0, total: 0, calls: 0, tokens: { input: 0, write: 0, read: 0, output: 0 } });
function add(into, cost, usage) {
    for (const kind of [...KINDS, 'total']) into[kind] += cost[kind];
    into.calls += 1;
    const t = tokensOf(usage);
    into.tokens.input += t.input;
    into.tokens.write += t.write5m + t.write1h;
    into.tokens.read += t.read;
    into.tokens.output += t.output;
    return into;
}
const merge = (into, from) => {
    for (const kind of [...KINDS, 'total', 'calls']) into[kind] += from[kind];
    for (const kind of KINDS) into.tokens[kind] += from.tokens[kind];
    return into;
};
const shown = (money, total) => ({
    ...Object.fromEntries([...KINDS, 'total'].map((kind) => [kind, cents(money[kind])])),
    calls: money.calls,
    tokens: money.tokens,
    share: total > 0 ? Math.round((money.total / total) * 1000) / 1000 : 0,
});

/** Whose the answer is: the main session, a review role, or another subagent. */
const sideOf = (role) => (role === 'main' ? 'main' : REVIEW_ROLES.has(role) ? 'review' : 'other');

/**
 * The report of the money. `calls` — every answer with its `role`, repeats included; `rows` — the
 * branches of the whole course with their `bounds`; `off` — what the other branches of the time lacked
 * first; `owner` — the messages of the owner, `{ branch, to }`.
 */
export function costReport({ calls, from, to, rows, off, owner, journals, copies }) {
    const seen = new Set();
    const unpriced = {};
    const all = bucket();
    const sides = { main: bucket(), review: bucket(), other: bucket() };
    const byRole = {};
    const byBranch = new Map();
    for (const call of calls) {
        if (call.at < from || call.at > to || seen.has(call.id)) continue;
        seen.add(call.id);
        const cost = costOf(call.usage, call.model);
        if (!cost) {
            unpriced[call.model] = (unpriced[call.model] ?? 0) + 1;
            continue;
        }
        add(all, cost, call.usage);
        add(sides[sideOf(call.role)], cost, call.usage);
        add((byRole[call.role] ??= bucket()), cost, call.usage);
        if (!byBranch.has(call.branch)) byBranch.set(call.branch, []);
        byBranch.get(call.branch).push({ at: call.at, cost, usage: call.usage });
    }
    const asksOf = (branch) => owner.filter((ask) => ask.branch === branch);
    const moneyOf = (branch) => (byBranch.get(branch) ?? []).reduce((into, { cost, usage }) => add(into, cost, usage), bucket());

    // Every branch of the whole course by step: its money and the messages of the owner in each step.
    const perRow = rows.map(({ branch, bounds }) => {
        const steps = STEPS.map(() => bucket());
        for (const { at, cost, usage } of byBranch.get(branch) ?? []) add(steps[stepAt(bounds, at)], cost, usage);
        const asks = STEPS.map(() => 0);
        for (const ask of asksOf(branch)) asks[stepAt(bounds, ask.to)] += 1;
        return { steps, asks };
    });
    const steps = Object.fromEntries(
        STEPS.map(([key], i) => {
            const money = perRow.reduce((into, row) => merge(into, row.steps[i]), bucket());
            const middle = cents(median(perRow.map((row) => row.steps[i].total)));
            return [key, { ...shown(money, all.total), owner: sum(perRow.map((row) => row.asks[i])), median: middle }];
        })
    );

    // The rest: a branch of a task off the course with what it lacked, a branch with no task apart.
    const full = new Set(rows.map(({ branch }) => branch));
    const lacked = new Map(off.map(({ branch, lacks }) => [branch, lacks]));
    const offCourse = [];
    const withoutTime = { branches: 0, total: 0, list: [] };
    let outsideTasks = 0;
    for (const branch of byBranch.keys()) {
        if (full.has(branch)) continue;
        const money = moneyOf(branch).total;
        if (!TASK.test(branch)) outsideTasks += money;
        else if (lacked.has(branch))
            offCourse.push({ branch, lacks: lacked.get(branch), total: cents(money), owner: asksOf(branch).length });
        // A branch whose answers stand only in the journals of subagents: the journal of its session is gone.
        else withoutTime.list.push({ branch, total: cents(money), owner: asksOf(branch).length });
    }
    withoutTime.branches = withoutTime.list.length;
    withoutTime.total = cents(sum(withoutTime.list.map(({ total }) => total)));
    for (const list of [offCourse, withoutTime.list]) list.sort((a, b) => b.total - a.total);
    // The mean of a branch of the whole course: the «before» a milestone of the epic is judged against.
    const stepped = sum(rows.map(({ branch }) => moneyOf(branch).total));
    const branchMean = {
        total: rows.length ? cents(stepped / rows.length) : 0,
        owner: rows.length ? Math.round((sum(perRow.map((row) => sum(row.asks))) / rows.length) * 10) / 10 : 0,
    };
    const perBranch = Object.fromEntries(
        [...byBranch.keys()].map((branch) => [branch, { total: cents(moneyOf(branch).total), owner: asksOf(branch).length }])
    );
    return {
        pricesChecked: PRICES_CHECKED,
        copies,
        journals,
        ...shown(all, all.total),
        unpriced,
        roles: {
            main: shown(sides.main, all.total),
            review: shown(sides.review, all.total),
            other: shown(sides.other, all.total),
            byRole: Object.fromEntries(Object.entries(byRole).map(([role, money]) => [role, shown(money, all.total)])),
        },
        branches: rows.length,
        stepped: cents(stepped),
        branchMean,
        steps,
        offCourse,
        withoutTime,
        outsideTasks: cents(outsideTasks),
        perBranch,
    };
}
