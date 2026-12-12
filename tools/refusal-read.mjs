#!/usr/bin/env node
// rt-kit v0.52.0 · checks/refusal-read.mjs · 5253c826b6af · правится надстройкой, не здесь
/**
 * The refusals of every branch by source, read from the journals of sessions.
 *
 *   node refusal-read.mjs <journal.jsonl or directory>...      one line per branch
 *   node refusal-read.mjs --lines <journal>...                 the refusal lines, one JSON object each
 *   node refusal-read.mjs --written <lines.jsonl> <journal>... with the lines another place wrote
 *   node refusal-read.mjs --sources <journal>...               the three sources of the series and the rest
 *
 * `--branches a,b` keeps the lines of the named branches, `--since` and `--until` the local days of the
 * machine between them, both included, as the report of the series cuts them; each mode reads the same
 * lines. With `--sources` a branch is counted per branch as named, one without refusals too; without
 * `--branches`, every branch with a line of the window.
 *
 * A directory gives every journal in it; the journals of the roles of a session are read with it. What
 * counts is said in `refusal-line.mjs`, the form of a line in `refusal-line.json`. Only numbers and the names
 * of checks and branches are printed. A journal line that is not JSON is counted apart; no journal, an
 * unreadable one or a refusal line not by the schema end with the code 1.
 */
import { createReadStream, existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline';

import { problemsOf, refusalCounter } from './refusal-line.mjs';
import { sourcesOf } from './refusal-sources.mjs';

/** The schema next to the command; the layout heads the file with a line of its own. */
const SCHEMA = JSON.parse(readFileSync(new URL('./refusal-line.json', import.meta.url), 'utf8').replace(/^#.*\n/, ''));
const SOURCES = SCHEMA.properties.source.enum;

const journalsIn = (dir) => readdirSync(dir).filter((name) => name.endsWith('.jsonl')).map((name) => join(dir, name));

/** The journals a path names, each with those of its roles. */
function journalsOf(path) {
    if (!existsSync(path)) throw new Error(`no such journal: ${path}`);
    const own = statSync(path).isDirectory() ? journalsIn(path) : [path];
    return own.flatMap((file) => {
        const roles = join(file.replace(/\.jsonl$/, ''), 'subagents');
        return [file, ...(existsSync(roles) ? journalsIn(roles) : [])];
    });
}

/** The rows of a file, parsed: a row that is not JSON comes as undefined. */
async function* rowsOf(file) {
    let number = 0;
    for await (const row of createInterface({ input: createReadStream(file, 'utf8'), crlfDelay: Infinity })) {
        number += 1;
        if (row.trim() === '') continue;
        let value;
        try {
            value = JSON.parse(row);
        } catch {
            value = undefined;
        }
        yield { number, value };
    }
}

function judged(line, where) {
    const problems = line === undefined ? ['is not JSON'] : problemsOf(line, SCHEMA);
    if (problems.length > 0) throw new Error(`${where} ${problems.join(', ')}`);
    return line;
}

/** The text of the count: a line per branch, the branches with more refusals first. */
function tableOf(lines) {
    const branches = new Map();
    for (const { branch, source } of lines) {
        const counts = branches.get(branch) ?? Object.fromEntries(SOURCES.map((name) => [name, 0]));
        counts[source] += 1;
        branches.set(branch, counts);
    }
    const totals = [...branches].map(([branch, counts]) => ({ branch, counts, total: Object.values(counts).reduce((sum, n) => sum + n, 0) }));
    totals.sort((a, b) => b.total - a.total || a.branch.localeCompare(b.branch));
    return totals.map(({ branch, counts, total }) => `${branch}: ${total} — ${SOURCES.map((name) => `${name} ${counts[name]}`).join(', ')}`);
}

/** The start or end of the local day named; another form, or a day past its month's end, ends the command. */
function dayOf(text, flag, end) {
    const at = /^\d{4}-\d{2}-\d{2}$/.test(text ?? '') ? Date.parse(`${text}T${end ? '23:59:59.999' : '00:00:00'}`) : NaN;
    if (Number.isNaN(at) || new Date(at).toLocaleDateString('sv') !== text) throw new Error(`${flag} takes a day as YYYY-MM-DD, not «${text ?? ''}»`);
    return at;
}

function branchesOf(text) {
    const names = (text ?? '').split(',').map((name) => name.trim()).filter(Boolean);
    if (names.length === 0) throw new Error('--branches names no branch');
    const twice = names.find((name, at) => names.indexOf(name) !== at);
    if (twice) throw new Error(`--branches names ${twice} twice`);
    return names;
}

/** The lines of the named branches and of the days of the window. */
const windowOf = (lines, { branches, from, to }) =>
    lines.filter((line) => (!branches || branches.includes(line.branch)) && Date.parse(line.at) >= from && Date.parse(line.at) <= to);

const per = (n, of) => (of === 0 ? 0 : n / of).toFixed(2);

/** The text of the three sources: a line each, the branches without refusals, the rest, the sum. */
function sourcesTableOf(lines, named) {
    const branches = named ?? [...new Set(lines.map((line) => line.branch))];
    const { sources, other } = sourcesOf(lines);
    const text = sources.map(({ name, total, checks }) => `${name}: ${total}${checks.length ? ` — ${checks.map(([check, n]) => `${check} ${n}`).join(', ')}` : ''}`);
    const without = (named ?? []).filter((branch) => !lines.some((line) => line.branch === branch));
    if (without.length > 0) text.push(`without refusals: ${without.join(', ')}`);
    const three = sources.reduce((sum, { total }) => sum + total, 0);
    const on = `on ${branches.length} branches`;
    text.push(`other: ${other} ${on}, ${per(other, branches.length)} per branch`, `three sources: ${three} ${on}, ${per(three, branches.length)} per branch`);
    return text;
}

async function main(argv) {
    const args = { lines: false, sources: false, written: [], paths: [], branches: null, from: -Infinity, to: Infinity };
    const once = new Set();
    for (let i = 0; i < argv.length; i += 1) {
        // A key in the place of a value is left a key, and a key of the window named twice is refused.
        const value = () => (argv[i + 1]?.startsWith('--') ? undefined : argv[(i += 1)]);
        if (/^--(branches|since|until)$/.test(argv[i]) && once.size === once.add(argv[i]).size) throw new Error(`${argv[i]} is named twice`);
        if (argv[i] === '--lines') args.lines = true;
        else if (argv[i] === '--sources') args.sources = true;
        else if (argv[i] === '--written') args.written.push(value() ?? '');
        else if (argv[i] === '--branches') args.branches = branchesOf(value());
        else if (argv[i] === '--since') args.from = dayOf(value(), '--since', false);
        else if (argv[i] === '--until') args.to = dayOf(value(), '--until', true);
        else args.paths.push(argv[i]);
    }
    if (args.lines && args.sources) throw new Error('--lines and --sources print different things: name one');
    if (args.from > args.to) throw new Error('--since names a day after --until');
    const files = [...new Set(args.paths.flatMap(journalsOf))];
    if (files.length === 0) throw new Error('name a journal of a session or a directory of them');
    const counter = refusalCounter(SCHEMA.properties.v.const);
    const lines = [];
    let broken = 0;
    for (const file of files) {
        for await (const { number, value } of rowsOf(file)) {
            if (value === undefined) broken += 1;
            else lines.push(...counter.add(value).map((line) => judged(line, `${file}:${number}`)));
        }
    }
    for (const file of args.written) for await (const { number, value } of rowsOf(file)) lines.push(judged(value, `${file}:${number}`));
    const kept = windowOf(lines, args).sort((a, b) => a.at.localeCompare(b.at));
    const text = args.lines ? kept.map((line) => JSON.stringify(line)) : args.sources ? sourcesTableOf(kept, args.branches) : tableOf(kept);
    for (const row of text) console.log(row);
    if (broken > 0) console.error(`refusal-read: journal lines that are not JSON: ${broken}`);
}

await main(process.argv.slice(2)).catch((error) => {
    console.error(`refusal-read: ${error.message}`);
    process.exit(1);
});
