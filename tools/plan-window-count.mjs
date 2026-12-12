#!/usr/bin/env node
// rt-kit v0.52.0 · checks/plan-window-count.mjs · bf6b7e2bca1c · правится надстройкой, не здесь
/**
 * The count of the plan windows over the session records of the tree, the measure of the milestone
 * «one approval window per task».
 *
 *   node plan-window-count.mjs [--since <YYYY-MM-DD>] [--until <YYYY-MM-DD>] [--json] [--root <dir>]
 *
 * The unit is an owner answer to the window of the exact form «Одобряете план <key>?», counted by key.
 * A window the owner answered about a text of the plan another than the last window of the key showed
 * is a window about a new text: the lawful one after an answer that did not approve the plan, counted
 * apart. A new text after an approved window, and the same text again, count against the task. A call of the window a check refused has
 * no answer and is no window. A key whose plan of the plans directory names it as an epic goes in a
 * row of its own. A series is the `plan-drift-stop` refusals one after another in one session record:
 * a refusal of another check ends it. Days are the dates of the record entries in UTC, both bounds
 * included. The records are those of every copy of the tree, removed ones too.
 *
 *   countWindows(records, { since, until, epics }) → { tasks, epics, series, over }
 */
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { plansDirOf } from './plan-epic.mjs';
import { planWindow } from './plan-proof.mjs';
import { refusals } from './record-count.mjs';

// The records module lies next to the command where it is laid out, one level up in the package.
const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE = [join(HERE, 'task-flow/source/records.mjs'), join(HERE, '../task-flow/source/records.mjs')].find((path) => existsSync(path));
const { treeRecords } = await import(pathToFileURL(SOURCE).href);
const QUESTION = /^Одобряете план ([A-Z]+-\d+)\?$/u;
const EPIC = /^\*\*(?:Эпик|Epic):\*\*\s*`?([A-Z]+-\d+)/mu;
const SERIES = 'plan-drift-stop';

const dayOf = (entry) => String(entry?.timestamp ?? '').slice(0, 10);
const inside = (day, { since, until }) => Boolean(day) && (!since || day >= since) && (!until || day <= until);
const sha = (text) => createHash('sha256').update(String(text ?? '').replace(/\r/g, '').trim()).digest('hex');

/**
 * The answered windows of one record: { key, at, text }, oldest first. The window is judged by the input
 * of its call, as the approval mark judges it: the result of the call may carry the questions without
 * the preview.
 */
function windowsOf(entries) {
    const calls = new Map();
    for (const entry of entries) {
        if (entry?.type !== 'assistant' || !Array.isArray(entry.message?.content)) continue;
        for (const part of entry.message.content) if (part?.type === 'tool_use' && part.name === 'AskUserQuestion') calls.set(part.id, part.input);
    }
    const out = [];
    for (const entry of entries) {
        const result = entry?.toolUseResult;
        if (entry?.type !== 'user' || entry?.isSidechain || !result?.answers) continue;
        const id = (Array.isArray(entry.message?.content) ? entry.message.content : []).find((part) => part?.type === 'tool_result')?.tool_use_id;
        const input = calls.get(id);
        if (!input) continue;
        for (const [question, answer] of Object.entries(result.answers)) {
            const key = QUESTION.exec(question)?.[1];
            if (!key || !answer) continue;
            const yes = (input.questions ?? []).find((one) => one.question === question)?.options?.find((option) => option.label === `Одобряю план ${key}`);
            if (!yes?.preview || !planWindow(input, { key, text: yes.preview }).exact) continue;
            out.push({ key, at: entry.timestamp ?? '', day: dayOf(entry), text: sha(yes.preview), approved: answer === yes.label });
        }
    }
    return out;
}

/** The longest run of `plan-drift-stop` refusals in one record: { length, at }. */
function seriesOf(entries, period) {
    let best = { length: 0, at: null };
    let run = { length: 0, at: null };
    for (const one of refusals(entries)) {
        if (one.check !== SERIES) {
            run = { length: 0, at: null };
            continue;
        }
        run = { length: run.length + 1, at: run.at ?? one.at };
        if (run.length > best.length && inside(String(run.at ?? '').slice(0, 10), period)) best = { ...run };
    }
    return best;
}

/**
 * The count over the records: `records` is a list of entry lists, one per session record. `epics` is
 * the set of epic keys. Every window of a key is one of: the first, a window about a new text, a repeat.
 */
export function countWindows(records, { since = null, until = null, epics = new Set() } = {}) {
    const period = { since, until };
    const all = records.flatMap((entries) => windowsOf(entries)).filter((one) => inside(one.day, period));
    all.sort((a, b) => String(a.at).localeCompare(String(b.at)));
    const keys = new Map();
    for (const one of all) {
        const row = keys.get(one.key) ?? { key: one.key, windows: 0, newText: 0, last: null, approved: false };
        // A new text is lawful only after a window the owner did not approve; after an approval it is a second window.
        if (row.last !== null && row.last !== one.text && !row.approved) row.newText += 1;
        else row.windows += 1;
        row.last = one.text;
        row.approved = one.approved;
        keys.set(one.key, row);
    }
    const rows = [...keys.values()].map(({ key, windows, newText }) => ({ key, windows, newText }));
    const series = records.map((entries) => seriesOf(entries, period)).reduce((best, one) => (one.length > best.length ? one : best), { length: 0, at: null });
    const tasks = rows.filter((row) => !epics.has(row.key));
    return { tasks, epics: rows.filter((row) => epics.has(row.key)), series, over: tasks.filter((row) => row.windows > 1).map((row) => row.key) };
}

/** The epic keys the plans of the plans directory name. */
function epicKeys(root) {
    const dir = join(root, plansDirOf(root));
    if (!existsSync(dir)) return new Set();
    return new Set(
        readdirSync(dir)
            .filter((name) => name.endsWith('.md'))
            .map((name) => EPIC.exec(readFileSync(join(dir, name), 'utf8'))?.[1])
            .filter(Boolean),
    );
}

function main(argv) {
    const arg = (name) => {
        const at = argv.indexOf(name);
        return at >= 0 ? argv[at + 1] : null;
    };
    const root = arg('--root') ?? (spawnSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).stdout.trim() || process.cwd());
    const tree = treeRecords(root);
    const counted = countWindows(
        tree.files.map((file) => tree.read(file)),
        { since: arg('--since'), until: arg('--until'), epics: epicKeys(root) },
    );
    if (argv.includes('--json')) {
        console.log(JSON.stringify({ records: tree.files.length, ...counted }));
        return;
    }
    const row = (one) => `| ${one.key} | ${one.windows} | ${one.newText} |`;
    console.log(`plan-window-count: ${arg('--since') ?? '…'} .. ${arg('--until') ?? '…'}, session records ${tree.files.length}`);
    console.log(['| Задача | Окна | О новом тексте |', '| --- | --- | --- |', ...counted.tasks.map(row)].join('\n'));
    if (counted.epics.length > 0) console.log(['', '| Эпик | Окна | О новом тексте |', '| --- | --- | --- |', ...counted.epics.map(row)].join('\n'));
    console.log(`\ntasks with more than one window: ${counted.over.length} of ${counted.tasks.length}${counted.over.length ? ` — ${counted.over.join(', ')}` : ''}`);
    console.log(`the longest ${SERIES} series: ${counted.series.length}${counted.series.at ? ` from ${counted.series.at}` : ''}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main(process.argv.slice(2));
