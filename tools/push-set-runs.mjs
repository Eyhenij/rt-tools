#!/usr/bin/env node
/**
 * The runs of the push set by the journals of the main sessions of this tree's copies: per branch — runs,
 * by exit code, minutes, repeats with no commit between them and runs after a commit; then the line `all`.
 * No text of a message is printed: numbers and names of branches only.
 *
 *   node tools/push-set-runs.mjs [--since <day>] [--until <day>] [--match <project>] [--root <dir>]
 *
 * A run is a call of `git-guard-push-ahead.sh` that `runsSet` takes and no hook refused. A background run
 * ends by the first notice with its call id; a foreground one by its result. Code 0 is green, 143 and 144
 * and a killed run are stopped, 3 within a minute is «not started», 101 — the copy changed under the run —
 * is «changed», every other code is «other», a run with no notice is «no end». The minutes are the wall
 * time of the runs, not the wait of the session. The head number of a run is how many calls of the main session on its
 * branch moved the head before it: a successful `git commit|merge|revert|reset|rebase|cherry-pick` or
 * `task:archive`. A repeat has the head number of the previous run of its branch; a run after a commit
 * has a new one. A day is `YYYY-MM-DD` of UTC, --since included, --until not; a wrong option: code 2.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runsSet } from './session-time-model.mjs';

const MINUTE = 60000;
const MOVES_HEAD = /\bgit\s+(?:-[cC]\s+\S+\s+)*(?:commit|merge|revert|reset|rebase|cherry-pick)(?![\w-])|\btask:archive\b/;
const STOPPED = new Set([143, 144]);

const textOf = (content) =>
    typeof content === 'string' ? content : (content ?? []).map((block) => (typeof block.text === 'string' ? block.text : textOf(block.content))).join('\n');

/** The text of a record that may carry a notice: a queued command, its attachment or the message itself. */
const noticeOf = (record) => record.content ?? record.attachment?.prompt ?? textOf(record.message?.content);

/** The end of a background run by its notice: the code, or «stopped» for a killed one, or none. */
function endOf(text) {
    const code = /exit code (\d+)/i.exec(text);
    if (code) return Number(code[1]);
    if (/<status>(?:killed|stopped)<\/status>/.test(text)) return 143;
    if (/<status>completed<\/status>/.test(text)) return 0;
    return null;
}

/**
 * The runs of the push set and the head moves of one journal. Records come as an argument, in the order
 * of the journal; a record of a subagent and a copy in `api-request-blob` are skipped.
 */
export function runsOf(records) {
    const launches = new Map();
    const pending = new Map();
    const runs = [];
    const moves = [];
    for (const record of records) {
        if (record.isSidechain) continue;
        const at = Date.parse(record.timestamp ?? '');
        if (record.type === 'assistant' && !Number.isNaN(at)) {
            for (const block of record.message?.content ?? []) {
                if (block.type !== 'tool_use' || block.name !== 'Bash') continue;
                const command = String(block.input?.command ?? '');
                const branch = record.gitBranch ?? '—';
                // A commit before the set in one call moves the head before the run: one millisecond earlier.
                if (MOVES_HEAD.test(command)) pending.set(block.id, { branch, at: at - 1 });
                if (runsSet(command)) launches.set(block.id, { branch, at, background: block.input?.run_in_background === true });
            }
            continue;
        }
        const content = record.message?.content;
        if (record.type === 'user' && Array.isArray(content) && content[0]?.type === 'tool_result') {
            for (const block of content.filter((one) => one.type === 'tool_result')) {
                const id = block.tool_use_id;
                if (pending.has(id)) {
                    // With the set in the same call, a code line means the set ran after the commit: the commit held.
                    if (!block.is_error || (launches.has(id) && /^Exit code \d+/m.test(textOf(block.content)))) moves.push(pending.get(id));
                    pending.delete(id);
                }
                const run = launches.get(id);
                if (!run || run.result) continue;
                run.result = true;
                const text = textOf(block.content);
                const code = /^Exit code (\d+)/m.exec(text);
                if (block.is_error && !code) launches.delete(id);
                else if (run.background || /running in background|moved to (?:the )?background/i.test(text)) run.background = true;
                else runs.push({ ...run, end: at, code: code ? Number(code[1]) : 0 });
            }
            continue;
        }
        const notice = record.type === 'queue-operation' || record.type === 'attachment' || record.type === 'user' ? noticeOf(record) : '';
        const id = /<tool-use-id>(\S+?)<\/tool-use-id>/.exec(notice ?? '')?.[1];
        const run = id && launches.get(id);
        if (!run || !run.background || run.done) continue;
        run.done = true;
        runs.push({ ...run, end: Number.isNaN(at) ? null : at, code: endOf(notice) });
    }
    for (const run of launches.values()) {
        if (run.result && run.background && !run.done) runs.push({ ...run, end: null, code: null });
    }
    return { runs: runs.map(({ branch, at, end, code }) => ({ branch, at, end, code })), moves };
}

/** The kind of a run by its code and minutes. */
function kindOf({ at, end, code }) {
    if (code === null || end === null) return 'noend';
    if (code === 0) return 'green';
    if (STOPPED.has(code)) return 'stopped';
    if (code === 3 && end - at < MINUTE) return 'unstarted';
    return code === 101 ? 'changed' : 'other';
}

const COLUMNS = ['runs', 'green', 'stopped', 'unstarted', 'changed', 'other', 'noend', 'minutes', 'repeats', 'after'];

/** The rows by branch and the line `all` over the runs and moves of every journal. */
export function tableOf(journals, { since = -Infinity, until = Infinity } = {}) {
    const runs = journals.flatMap((one) => one.runs).sort((a, b) => a.at - b.at);
    const moves = journals.flatMap((one) => one.moves);
    const rows = new Map();
    const last = new Map();
    const blank = () => Object.fromEntries(COLUMNS.map((key) => [key, 0]));
    const all = blank();
    for (const run of runs) {
        const head = moves.filter((move) => move.branch === run.branch && move.at < run.at).length;
        const previous = last.get(run.branch);
        last.set(run.branch, head);
        if (run.at < since || run.at >= until) continue;
        if (!rows.has(run.branch)) rows.set(run.branch, blank());
        for (const row of [rows.get(run.branch), all]) {
            row.runs += 1;
            row[kindOf(run)] += 1;
            if (run.end !== null) row.minutes += (run.end - run.at) / MINUTE;
            if (previous === head) row.repeats += 1;
            if (previous !== undefined && previous !== head) row.after += 1;
        }
    }
    return { rows: [...rows].sort(([a], [b]) => a.localeCompare(b)), all };
}

function fail(text) {
    process.stderr.write(`push-set-runs: ${text}\n`);
    process.exit(2);
}

function optionsOf(argv) {
    const tree = resolve(dirname(fileURLToPath(import.meta.url)), '..').split('/.claude/worktrees/')[0];
    const name = basename(tree).replace(/-\d+$/, '');
    const options = { since: -Infinity, until: Infinity, match: resolve(tree, '..', name).replace(/[^A-Za-z0-9]/g, '-') };
    options.root = join(homedir(), '.claude', 'projects');
    for (let i = 0; i < argv.length; i += 2) {
        const [flag, value] = [argv[i], argv[i + 1]];
        if (value === undefined) fail(`${flag} takes a value`);
        if (flag === '--since' || flag === '--until') {
            const at = /^\d{4}-\d{2}-\d{2}$/.test(value) ? Date.parse(`${value}T00:00Z`) : NaN;
            if (Number.isNaN(at) || new Date(at).toISOString().slice(0, 10) !== value) fail(`${flag} takes a day YYYY-MM-DD, not «${value}»`);
            options[flag.slice(2)] = at;
        } else if (flag === '--match') options.match = value;
        else if (flag === '--root') options.root = value;
        else fail(`unknown option «${flag}»`);
    }
    return options;
}

/** The records of one journal a run, a result, a notice or a head move may be in; the rest is not parsed. */
function* recordsOf(file) {
    for (const line of readFileSync(file, 'utf8').split('\n')) {
        if (!/"Bash"|tool_result|<tool-use-id>/.test(line)) continue;
        try {
            yield JSON.parse(line);
        } catch {
            // a torn last line of a live journal
        }
    }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const options = optionsOf(process.argv.slice(2));
    const copy = new RegExp(`^${options.match.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(-\\d+)?(--claude-worktrees-.+)?$`);
    const projects = existsSync(options.root) ? readdirSync(options.root).filter((one) => copy.test(one)) : [];
    if (projects.length === 0) fail(`no project under «${options.root}» holds «${options.match}»`);
    const files = projects.flatMap((one) => readdirSync(join(options.root, one)).filter((file) => file.endsWith('.jsonl')).map((file) => join(options.root, one, file)));
    const { rows, all } = tableOf(files.map((file) => runsOf(recordsOf(file))), options);
    const line = (name, row) => [name, ...COLUMNS.map((key) => (key === 'minutes' ? Math.round(row[key]) : row[key]))].join('  ');
    process.stdout.write(`${['branch', ...COLUMNS].join('  ')}\n${rows.map(([name, row]) => line(name, row)).join('\n')}\n${line('all', all)}\n`);
}
