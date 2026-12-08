#!/usr/bin/env node
/**
 * The output of the roles per call — tokens of output and characters of the reply — read from the
 * journals of the subagents: it measures the findings frame of the roles before and after. A call is the
 * stretch of a role's journal from a prompt to its report: a call of `SubagentHandback` or
 * `StructuredOutput`, or the end of a turn with text. The output tokens of one answer count once by
 * `message.id`; the reply is the input of the report call as JSON, or the text that ended the turn —
 * the form point A of the frame was measured in. No text of a message is printed.
 *
 *   node tools/role-output.mjs [--roles a,b] [--since <moment>] [--until <moment>] [--match text] [--root dir]
 *
 * A moment is a UTC day `YYYY-MM-DD` or `YYYY-MM-DDTHH:MMZ`, --since included, --until not. Read are the
 * directories of --root (`~/.claude/projects`) whose name holds --match, by default the copies of this
 * tree, a worktree too. The model is the journal's own. A line per role and model, then
 * `all\t<calls>\t<median tokens>\t<median characters>` over every call. A wrong option, an impossible
 * day or no project to read: code 2. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPORT = /^(?:SubagentHandback|StructuredOutput)$/;

function fail(text) {
    process.stderr.write(`role-output: ${text}\n`);
    process.exit(2);
}

function parse(text) {
    try {
        return JSON.parse(text);
    } catch {
        return null;
    }
}

function optionsOf(argv) {
    const tree = resolve(dirname(fileURLToPath(import.meta.url)), '..').split('/.claude/worktrees/')[0];
    const match = resolve(tree, '..', 'rt-tools').replace(/[^A-Za-z0-9]/g, '-');
    const options = { roles: null, since: -Infinity, until: Infinity, match, root: join(homedir(), '.claude', 'projects') };
    for (let i = 0; i < argv.length; i += 2) {
        const [flag, value] = [argv[i], argv[i + 1]];
        if (value === undefined) fail(`${flag} takes a value`);
        if (flag === '--roles') options.roles = new Set(value.split(','));
        else if (flag === '--since' || flag === '--until') {
            const at = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}Z)?$/.test(value)
                ? Date.parse(value.length === 10 ? `${value}T00:00Z` : value)
                : NaN;
            if (Number.isNaN(at) || new Date(at).toISOString().slice(0, 10) !== value.slice(0, 10))
                fail(`${flag} takes a moment YYYY-MM-DD[THH:MMZ], not «${value}»`);
            options[flag.slice(2)] = at;
        } else if (flag === '--match') options.match = value;
        else if (flag === '--root') options.root = value;
        else fail(`unknown option «${flag}»`);
    }
    return options;
}

/** The calls of one journal: the moment of the report, the output tokens, the characters of the reply. */
function callsOf(text) {
    const seen = new Set();
    const calls = [];
    let out = 0;
    let model = null;
    for (const line of text.split('\n')) {
        const record = parse(line);
        if (record?.type !== 'assistant') continue;
        const message = record.message ?? {};
        model = message.model ?? model;
        if (message.id && !seen.has(message.id)) {
            seen.add(message.id);
            out += message.usage?.output_tokens ?? 0;
        }
        const parts = Array.isArray(message.content) ? message.content : [];
        const handback = parts.find((part) => part.type === 'tool_use' && REPORT.test(part.name))?.input;
        const said = parts.map((part) => (part.type === 'text' ? part.text : '')).join('');
        const reply = handback ? JSON.stringify(handback) : message.stop_reason === 'end_turn' && said ? said : null;
        if (reply === null) continue;
        calls.push({ at: Date.parse(record.timestamp), out, chars: reply.length, model });
        out = 0;
    }
    return calls;
}

/** The subagent journals of the projects --match takes, each with its role and model. */
function* journalsOf({ root, match }) {
    const projects = readdirSync(root).filter((name) => name.includes(match));
    if (projects.length === 0) fail(`no project under «${root}» holds «${match}»`);
    for (const project of projects) {
        for (const session of readdirSync(join(root, project))) {
            const dir = join(root, project, session, 'subagents');
            if (!existsSync(dir)) continue;
            for (const name of readdirSync(dir).filter((one) => one.endsWith('.meta.json'))) {
                const meta = parse(readFileSync(join(dir, name), 'utf8'));
                const file = join(dir, name.replace(/\.meta\.json$/, '.jsonl'));
                if (meta?.agentType && existsSync(file)) yield { role: meta.agentType, model: meta.model ?? '?', file };
            }
        }
    }
}

const median = (values) => {
    const sorted = [...values].sort((a, b) => a - b);
    const middle = sorted.length >> 1;
    return Math.round(sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2) || 0;
};
const mean = (values) => (values.length === 0 ? 0 : Math.round(values.reduce((a, b) => a + b, 0) / values.length));

/** A line per role and model, then the line `all` over every call. */
function report(groups) {
    const lines = [...groups]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, calls]) => {
            const [out, chars] = [calls.map((call) => call.out), calls.map((call) => call.chars)];
            return `${key}\tcalls ${calls.length}\tout median ${median(out)} mean ${mean(out)}\treply median ${median(chars)} mean ${mean(chars)}`;
        });
    const all = [...groups.values()].flat();
    return [...lines, `all\t${all.length}\t${median(all.map((call) => call.out))}\t${median(all.map((call) => call.chars))}`];
}

const options = optionsOf(process.argv.slice(2));
if (!existsSync(options.root)) fail(`no journals under «${options.root}»`);
const groups = new Map();
for (const { role, model, file } of journalsOf(options)) {
    if (options.roles && !options.roles.has(role)) continue;
    for (const call of callsOf(readFileSync(file, 'utf8')).filter(({ at }) => at >= options.since && at < options.until)) {
        const key = `${role}\t${call.model ?? model}`;
        groups.set(key, [...(groups.get(key) ?? []), call]);
    }
}
process.stdout.write(`${report(groups).join('\n')}\n`);
