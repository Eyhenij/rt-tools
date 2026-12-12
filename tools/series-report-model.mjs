/**
 * The numbers of the report of the series: entries of session journals and refusal lines in, the branches
 * of the whole course and the milestone out. It reads no file; `series-report.mjs` hands the entries here.
 *
 * A branch of the whole course is one on which all three review roles were called, the push set was run
 * and a PR was opened: the light path calls fewer roles, and a second round by a message leaves no launch.
 */
import { opensPr, runsSet } from './session-time-model.mjs';
import { REVIEW_ROLES } from './session-time-steps.mjs';

const TASK = /^[A-Z][A-Z0-9]*-\d+(?:-|$)/;

/** The thresholds of the milestone, the owner's; the refusals per branch are a share of the base with a floor. */
const LIMITS = { perSession: 5, share: 0.1, floor: 2, dollars: 30, owner: 6.6 };

/** With fewer sessions after the release the number of the rules gate says nothing. */
const ENOUGH = 3;

const sum = (values) => values.reduce((total, value) => total + value, 0);
const round = (value) => Math.round(value * 100) / 100;
const ratio = (total, count) => (count > 0 ? round(total / count) : null);

/** The mean of the values there are; none — null. */
const mean = (values) => {
    const held = values.filter((value) => value !== null);
    return ratio(sum(held), held.length);
};

/** Collects the marks, the sessions and the refusals of every branch between two moments. */
export function branchCollector(from, to) {
    const branches = new Map();
    const seen = new Set();
    const of = (name) => {
        if (!branches.has(name))
            branches.set(name, { roles: new Set(), set: false, pr: false, sessions: new Set(), refusals: {}, gate: 0 });
        return branches.get(name);
    };
    const inside = (moment) => moment >= from && moment <= to;

    const note = (branch, { name, input }) => {
        if (name === 'Agent') branch.roles.add(input?.subagent_type);
        if (name !== 'Bash') return;
        const command = String(input?.command ?? '');
        branch.set ||= runsSet(command);
        branch.pr ||= opensPr(command);
    };
    const isFull = ({ roles, set, pr }) => set && pr && [...REVIEW_ROLES].every((role) => roles.has(role));
    const refusalsOf = (list) => sum(list.flatMap(([, { refusals }]) => Object.values(refusals)));
    const sessionsOf = (list) => new Set(list.flatMap(([, { sessions }]) => [...sessions])).size;

    return {
        /** An entry of the journal of a chat; the branch it names worked in its session. */
        entry(record) {
            if (!record || record.isSidechain || (record.type !== 'user' && record.type !== 'assistant')) return;
            if (!record.gitBranch || !inside(Date.parse(record.timestamp))) return;
            if (record.uuid && seen.has(record.uuid)) return;
            if (record.uuid) seen.add(record.uuid);
            const branch = of(record.gitBranch);
            if (record.sessionId) branch.sessions.add(record.sessionId);
            if (record.type !== 'assistant' || !Array.isArray(record.message?.content)) return;
            for (const part of record.message.content) if (part?.type === 'tool_use') note(branch, part);
        },
        /** A refusal line of any journal, of a role too. */
        refusal(line) {
            if (!inside(Date.parse(line.at))) return;
            const branch = of(line.branch);
            branch.refusals[line.source] = (branch.refusals[line.source] ?? 0) + 1;
            if (line.source === 'hook' && line.check === 'skill-gate') branch.gate += 1;
        },
        result() {
            const all = [...branches];
            const tasks = all.filter(([name]) => TASK.test(name));
            const full = tasks.filter(([, branch]) => isFull(branch));
            const total = refusalsOf(all);
            return {
                rows: full
                    .map(([branch, { refusals, sessions }]) => ({ branch, refusals, sessions: sessions.size }))
                    .sort((a, b) => a.branch.localeCompare(b.branch, 'en', { numeric: true })),
                sessions: sessionsOf(full),
                refusals: {
                    full: refusalsOf(full),
                    tasks: refusalsOf(tasks) - refusalsOf(full),
                    outside: total - refusalsOf(tasks),
                    total,
                },
                gate: { refusals: sum(tasks.map(([, { gate }]) => gate)), sessions: sessionsOf(tasks) },
            };
        },
    };
}

/** The four numbers of the rows: the refusals over the sessions and the branches, the means of the money and the messages. */
export function numbersOf({ rows, sessions, refusals }) {
    return {
        perSession: ratio(refusals.full, sessions),
        perBranch: ratio(refusals.full, rows.length),
        dollars: mean(rows.map(({ dollars }) => dollars)),
        owner: mean(rows.map(({ owner }) => owner)),
    };
}

/** The milestone: each number, its threshold, whether it passed — null where there is nothing to judge — and the base. */
export function milestoneOf(numbers, base) {
    const perBranch = base?.perBranch == null ? null : round(Math.max(LIMITS.floor, base.perBranch * LIMITS.share));
    const limits = { perSession: LIMITS.perSession, perBranch, dollars: LIMITS.dollars, owner: LIMITS.owner };
    return Object.entries(limits).map(([key, limit]) => {
        const value = numbers[key];
        return { key, value, limit, passed: value === null || limit === null ? null : value <= limit, base: base?.[key] ?? null };
    });
}

/** The refusals of the rules gate per session; `few` — too few sessions to say anything. */
export const gateOf = ({ refusals, sessions }) => ({ refusals, sessions, few: sessions < ENOUGH, value: ratio(refusals, sessions) });
