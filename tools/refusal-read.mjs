#!/usr/bin/env node
// rt-kit v0.51.0 · checks/refusal-read.mjs · 886defa7e691 · правится надстройкой, не здесь
/**
 * The refusals of every branch by source, read from the journals of sessions.
 *
 *   node refusal-read.mjs <journal.jsonl or directory>...      one line per branch
 *   node refusal-read.mjs --lines <journal>...                 the refusal lines, one JSON object each
 *   node refusal-read.mjs --written <lines.jsonl> <journal>... with the lines another place wrote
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

async function main(argv) {
    const args = { lines: false, written: [], paths: [] };
    for (let i = 0; i < argv.length; i += 1) {
        if (argv[i] === '--lines') args.lines = true;
        else if (argv[i] === '--written') args.written.push(argv[(i += 1)] ?? '');
        else args.paths.push(argv[i]);
    }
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
    lines.sort((a, b) => a.at.localeCompare(b.at));
    for (const text of args.lines ? lines.map((line) => JSON.stringify(line)) : tableOf(lines)) console.log(text);
    if (broken > 0) console.error(`refusal-read: journal lines that are not JSON: ${broken}`);
}

await main(process.argv.slice(2)).catch((error) => {
    console.error(`refusal-read: ${error.message}`);
    process.exit(1);
});
