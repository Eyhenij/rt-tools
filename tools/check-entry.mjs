#!/usr/bin/env node
/**
 * The check of the entry of a session: what a new session gets from the tree before its first edit weighs
 * no more than the limit of `tools/entry-threshold.json`.
 *
 *   node tools/check-entry.mjs
 *
 * The count is that of the built package, `agent-kit cost`. Beside the limit the file holds the accepted
 * weight of every part; over the limit the check names the parts that grew over it, and all of them where
 * none did. The limit is the owner's: the file may lower it and never raise it.
 *
 * Over the limit, an entry that is not counted and a file that cannot be read end with the code 1.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const FILE = join('tools', 'entry-threshold.json');
const BIN = join('dist', 'agent-kit', 'bin', 'agent-kit.js');
/** The owner's limit: a file that asks for more would lift it in silence. */
const OWNER_LIMIT = 8000;

const fail = (message) => {
    console.error(`check-entry: ${message}`);
    process.exit(1);
};

const parsed = (text) => {
    try {
        return JSON.parse(text);
    } catch {
        return null;
    }
};

/** Weights by the name of their part: an object of whole numbers, one at least. */
const areParts = (parts) =>
    parts !== null && typeof parts === 'object' && Object.keys(parts).length > 0 && Object.values(parts).every(Number.isInteger);

function threshold() {
    const { limit, parts } = (existsSync(FILE) && parsed(readFileSync(FILE, 'utf8'))) || {};
    if (!Number.isInteger(limit) || limit < 1 || limit > OWNER_LIMIT || !areParts(parts))
        fail(`${FILE} must hold \`limit\`, a whole number from 1 to ${OWNER_LIMIT}, and \`parts\`, the accepted weight of every part`);
    return { limit, parts };
}

function entry() {
    if (!existsSync(BIN)) fail('the entry is not counted: the package is not built — pnpm run build:agent-kit');
    const { status, stdout, stderr } = spawnSync(process.execPath, [BIN, 'cost', '--json'], { encoding: 'utf8' });
    if (status !== 0) fail(`the entry is not counted: ${(stderr || stdout || `agent-kit cost ended with ${status}`).trim()}`);
    const { chars, parts } = parsed(stdout)?.entry ?? {};
    if (!Number.isInteger(chars) || chars < 1 || !areParts(parts)) fail('the entry is not counted: agent-kit cost answers no number of it');
    return { chars, parts };
}

/** The lines of the parts to look at: those above their accepted weight, or all where none is. */
function judge(weighed, accepted) {
    const all = Object.entries(weighed).map(([name, now]) => ({ name, now, was: accepted[name] ?? 0 }));
    const grown = all.filter(({ now, was }) => now > was);
    return (grown.length > 0 ? grown : all).map(({ name, now, was }) => `  ${name}: ${was} accepted, ${now} now`);
}

function main() {
    const { limit, parts } = threshold();
    const weighed = entry();
    const said = `the entry of a session is ${weighed.chars} characters, the limit ${limit}`;
    if (weighed.chars > limit) fail([`${said} — cut what grew:`, ...judge(weighed.parts, parts)].join('\n'));
    console.log(`check-entry: ${said}`);
}

main();
