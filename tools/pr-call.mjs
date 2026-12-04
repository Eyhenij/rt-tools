#!/usr/bin/env node
// rt-kit v0.44.0 · checks/pr-call.mjs · 44fc5f19cbee · правится надстройкой, не здесь
/**
 * The PR call of a hook input for the shell: the guards read the record of the reader, never the flags.
 *
 *   node pr-call.mjs < hook-input.json          — one line of JSON, or nothing when it is no PR call
 *   node pr-call.mjs --shell < hook-input.json  — `pr_<part>=<quoted value>` lines for `eval`
 *   node pr-call.mjs --command '<shell line>'   — the same for a command given as text
 *   --action <name>                             — the first call of the line with that action
 *
 * The body named by a file — `--body-file`, `-F`, `--description @<file>` — is read here, relative to
 * the `cwd` of the input; `-` is the here-document of the call.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// The reader lies with the engine: next to it where it is laid out, one level up in the package.
const HERE = dirname(fileURLToPath(import.meta.url));
const READER = [join(HERE, 'task-flow/measure/pr-call.mjs'), join(HERE, '../task-flow/measure/pr-call.mjs')].find((path) => existsSync(path));

const quote = (value) => `'${String(value).replace(/'/g, `'\\''`)}'`;

export async function main(argv, stdin) {
    if (!READER) return '';
    const { prCallsOf, readPrCall } = await import(pathToFileURL(READER).href);
    const at = argv.indexOf('--command');
    let input = {};
    try {
        input = at >= 0 ? { tool_name: 'Bash', tool_input: { command: argv[at + 1] ?? '' } } : JSON.parse(stdin || '{}');
    } catch {
        return '';
    }
    // `--action <name>`: the first call of the line that carries it, else the first call.
    const wanted = argv.includes('--action') ? argv[argv.indexOf('--action') + 1] : null;
    const all = at >= 0 && wanted ? prCallsOf(input.tool_input.command) : [];
    const call = all.find((c) => c.actions.includes(wanted)) ?? readPrCall(input.tool_name, input.tool_input);
    if (call === null) return '';
    if (call.body === null && call.bodyFile !== null) {
        if (call.bodyFile === '-') call.body = call.stdin;
        else {
            const file = isAbsolute(call.bodyFile) || !input.cwd ? call.bodyFile : join(input.cwd, call.bodyFile);
            try { call.body = readFileSync(file, 'utf8'); } catch { call.body = null; }
        }
    }
    if (!argv.includes('--shell')) return JSON.stringify(call);
    const parts = { ...call, actions: call.actions.join(' '), reviewers: call.reviewers.join(' '), workItems: call.workItems === null ? '' : call.workItems.join(' '), workItemsNamed: call.workItems === null ? 0 : 1, draft: call.draft === true ? 1 : 0, bypass: call.bypass ? 1 : 0 };
    delete parts.stdin;
    return Object.entries(parts).map(([key, value]) => `pr_${key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)}=${quote(value ?? '')}`).join('\n');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const argv = process.argv.slice(2);
    const stdin = argv.includes('--command') ? '' : readFileSync(0, 'utf8');
    const out = await main(argv, stdin);
    if (out !== '') process.stdout.write(`${out}\n`);
}
