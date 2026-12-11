// rt-kit v0.51.0 · task-flow/source/records.mjs · 9fc9760b7c01 · правится надстройкой, не здесь
/**
 * The record directories of this repository: the directories where the harness keeps the session
 * records of every working copy, one per copy. The harness names a directory by the path of its copy
 * with every slash and dot turned into a dash, under `~/.claude/projects`; `RT_FLOW_RECORDS_HOME`
 * names another home, as the suites do. The copies are those `git worktree list` names.
 *
 *   dirs()             the record directories that exist, the main copy first
 *   records()          the session records in them: the files ending in .jsonl, not the memory
 *   holds(path)        the path is a session record in one of the record directories
 *   said(quote)        a message the owner typed in any of the records holds the quote
 *   entry(path, uuid)  the entry with that uuid in a record of the record directories, or null
 *   approvalFault(mark, task)  why the approval mark does not hold the plan text here, or null
 *   legacyPath(root)   the list of the marks without fingerprints that still hold
 *   treeRecords(root)  every session record of the tree, of removed copies too: { files, read(path) }
 *
 * A record outside these directories is no record of this repository: a path a caller names in
 * `RT_FLOW_TRANSCRIPT` counts only when it lies in one of them.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import * as frozen from './frozen.mjs';
import { approvalOf, wordOf } from './owner.mjs';
import { heldText } from './plan-text.mjs';
import { linesOf } from './session.mjs';

/**
 * Why an approval mark does not hold, or null when it does: the mark carries the answer, names the
 * place of the answer and the plan, and the plan text is the one it was given for. The record and the
 * answer in it are confirmed once, when `plan-red` writes the mark: a record removed later, or a
 * compacted one, takes nothing off.
 */
export function approvalFault(mark, task) {
    if (!mark || typeof mark.answer !== 'string') return 'there is no approval mark';
    if (!approvalOf({ type: 'user', message: { role: 'user', content: mark.answer } }, task)) return 'the answer of the mark approves no plan of the task';
    if (!mark.place?.record || !mark.place?.uuid) return 'the approval mark names no place of the answer';
    return (mark.head ? frozenFault(mark) : null) ?? fingerprintFault(mark, task);
}

/** Why the mark of a folder in the working copy does not hold, its plan text aside: its head stays in HEAD and its copy keeps its fingerprints. */
function frozenFault(mark) {
    if (spawnSync('git', ['merge-base', '--is-ancestor', mark.head, 'HEAD']).status !== 0) return 'the approval head is no ancestor of HEAD: a rebase dropped it';
    return frozen.held(mark.branch, mark.files) ? null : 'the frozen copy differs from the fingerprints of the approval mark';
}

/** The list of the marks without fingerprints that still hold: written once, by the first call of the plan hook. */
export const legacyPath = (root = process.cwd()) => {
    const common = spawnSync('git', ['-C', root, 'rev-parse', '--path-format=absolute', '--git-common-dir'], { encoding: 'utf8' }).stdout.trim();
    return join(common, 'rt-kit', 'approval-legacy.json');
};

/**
 * Why the mark does not hold the plan text: only an edit of plan.md takes it off. A mark holds while
 * plan.md is not edited on the disk and its committed text has the fingerprint of the mark. A mark of
 * an older edition holds while the plan text equals the text of its plan commit: with a fingerprint of
 * the effective plan of that time, or without one — from the list, or before the plan hook wrote it.
 */
function fingerprintFault(mark, task) {
    const again = 'the roles read it again, then a window of the exact form';
    let path = mark.planPath;
    if (!mark.planSha256) {
        // A mark without a fingerprint holds while the plan hook has not listed the marks yet, or from that list.
        if (!existsSync(legacyPath())) return null;
        let legacy = [];
        try {
            legacy = JSON.parse(readFileSync(legacyPath(), 'utf8'));
        } catch {
            legacy = [];
        }
        const held = (Array.isArray(legacy) ? legacy : []).find((one) => one?.plan === mark.plan && String(one?.branch ?? '').startsWith(`${task}-`));
        if (!held) return `the approval mark has no fingerprint and is not in the legacy list: ${again}`;
        path = held.planPath ?? `docs/tasks/${held.branch}/plan.md`;
    }
    if (!path) return 'the approval mark names no path of the plan';
    const at = heldText(dirname(path));
    if (!at) return `the branch holds no plan: ${again}`;
    // A mark given in another kind of tree holds nothing: the folder moved between the history and the disk.
    if ((at.written === undefined) === Boolean(mark.head)) return `the mark was given to a plan kept elsewhere: ${again}`;
    if (at.edited) return `plan.md is edited after the approval: commit the edit of the plan, then ${again}`;
    if (mark.planSha256 === at.hash) return null;
    // Only a mark of the former edition is held by the text of its plan commit: a new one names the start of the work.
    if ((!mark.planSha256 || 'grillSha256' in mark) && mark.plan && at.sameAt(mark.plan)) return null;
    return `the plan text changed after the approval: ${again}`;
}

/** The name of the record directory of a working copy. */
export const encodeCopy = (path) => resolve(path).replace(/[/.]/g, '-');

/** The path with the links of its existing part resolved: a home under a link names one directory. */
const real = (path) => {
    const full = resolve(path);
    if (existsSync(full)) return realpathSync(full);
    const parent = dirname(full);
    return parent === full ? full : join(real(parent), basename(full));
};

const home = () => process.env.RT_FLOW_RECORDS_HOME || join(homedir(), '.claude', 'projects');

const copies = (root) => {
    const out = spawnSync('git', ['-C', root, 'worktree', 'list', '--porcelain'], { encoding: 'utf8' });
    if (out.status !== 0) return [resolve(root)];
    return out.stdout
        .split('\n')
        .filter((line) => line.startsWith('worktree '))
        .map((line) => line.slice('worktree '.length));
};

const parse = (file) => {
    const entries = [];
    // By pieces: a record longer than one string of the runtime is never held whole.
    for (const line of linesOf(file)) {
        if (!line.trim()) continue;
        try {
            entries.push(JSON.parse(line));
        } catch {
            // A line that does not parse is no entry.
        }
    }
    return entries;
};

/**
 * Every session record of the tree for a count over days. A copy the tree removed leaves its record
 * directory, and `git worktree list` no longer names it. Its directory is the main copy's own name,
 * or that name followed by `--claude-worktrees-` for a copy under `.claude/worktrees`; a clone named
 * `<main>-2` is another tree. A live copy outside the main copy is taken by its own name.
 */
export function treeRecords(root) {
    const [main, ...rest] = copies(root);
    const own = encodeCopy(main);
    const live = new Set(rest.map(encodeCopy));
    const names = existsSync(home()) ? readdirSync(home()) : [];
    const dirs = names.filter((name) => name === own || name.startsWith(`${own}--claude-worktrees-`) || live.has(name)).map((name) => join(home(), name));
    const files = dirs.flatMap((dir) => readdirSync(dir).filter((name) => name.endsWith('.jsonl')).map((name) => join(dir, name)));
    return { files, read: (path) => (files.includes(path) ? parse(path) : []) };
}

export function open() {
    return openAt(process.cwd());
}

/** The same for the working copy at `root`: the guard reads the tree of the call, not its own. */
export function openAt(root) {
    // The record directories are asked of git once per opening: a search over many records reads them for each.
    let known = null;
    const dirs = () => (known ??= copies(root).map((copy) => join(home(), encodeCopy(copy))).filter((dir) => existsSync(dir)).map((dir) => realpathSync(dir)));
    const records = () =>
        dirs().flatMap((dir) =>
            readdirSync(dir)
                .filter((name) => name.endsWith('.jsonl'))
                .map((name) => join(dir, name)),
        );
    const holds = (path) => {
        if (!path || !path.endsWith('.jsonl')) return false;
        const full = real(path);
        // Directly in a record directory: a subagent record one level down is no session record.
        return dirs().some((dir) => full.startsWith(`${dir}/`) && !full.slice(dir.length + 1).includes('/'));
    };
    // The session records that hold a text, but `skip`: it is searched first, the entries are read only where it stands.
    const holding = (quote, skip = null) => {
        const files = records().filter((file) => !skip || real(file) !== real(skip));
        if (!quote || files.length === 0) return [];
        const out = spawnSync('grep', ['-lF', '--', quote, ...files], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
        return (out.stdout ?? '').split('\n').filter(Boolean);
    };
    const said = (quote) => holding(quote).some((file) => parse(file).some((entry) => (wordOf(entry) ?? '').includes(quote)));
    // The entries of a session record, read by pieces: a record longer than one string of the runtime is read too.
    const read = (path) => (holds(path) && existsSync(path) ? parse(path) : []);
    const entry = (path, uuid) => {
        if (!holds(path) || !existsSync(path)) return null;
        return parse(path).find((e) => e.uuid === uuid) ?? null;
    };
    const api = { dirs, records, holds, holding, said, read, entry };
    api.approvalFault = (mark, task) => approvalFault(mark, task);
    return api;
}
