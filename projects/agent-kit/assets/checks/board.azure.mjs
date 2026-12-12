#!/usr/bin/env node
/**
 * The work queue helper of a tree on Azure DevOps: the same commands and the same answers as the helper
 * of a GitHub tree, read and written through the `az` client. The hooks and the engine call it by one
 * name, `tools/board.mjs`, and the layout puts this variant there where `variants.host` is `azure`.
 *
 *   task <number>        the task as one line of JSON: open, column, assignee, numbered, on the board
 *   pr [<number|branch>] the PR: number, draft, author, reviewers, reviewed, conflicting, branch, base,
 *                        work items, run on the tip
 *   merged <branch>      `{merged: <number> | null}`: the branch has a completed PR and no active one
 *   conflicts            `{conflicting: [{number, branch}]}`: the active conflicting PRs of task branches
 *   move <number> <word> the card to the state of the move word; prints `#7: <from> → <to>`
 *   column <number> <state>  `{column}`: the column a state of the card's type stands for, for the guards
 *
 * A work item goes to a column by the category of its state, so a process names its states as it likes.
 * A move writes the state the tree names for the word in `flow.states`, or else the first state of the
 * category in the process order. Without a connection every read prints `{"offline":true}`.
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { readProfile, taskKeyOfBranch } from './flow-profile.mjs';

// The reads of the hosting lie with the engine: next to it where it is laid out, one level up in the package.
const HERE = dirname(fileURLToPath(import.meta.url));
const HOST = [join(HERE, 'task-flow/source/host-azure.mjs'), join(HERE, '../task-flow/source/host-azure.mjs')].find((path) => existsSync(path));

/** The four move words, the category of the state each writes and the column it stands for. */
export const MOVES = {
    backlog: { category: 'Proposed', column: 'backlog' },
    'in-progress': { category: 'InProgress', column: 'in-progress' },
    'in-review': { category: 'Resolved', column: 'review' },
    done: { category: 'Completed', column: 'closed' },
};

const OFFLINE = /connection|network|resolve host|timed out|getaddrinfo|nodename nor servname|offline/i;

export class OfflineError extends Error {}

const git = (args) => (spawnSync('git', args, { encoding: 'utf8' }).stdout ?? '').trim();

/** The hosting of the tree: the reads of the engine and the repository of `origin`. */
export async function hostingOf() {
    if (!HOST) throw new Error(`the engine source task-flow/source/host-azure.mjs is not laid out next to ${HERE}`);
    const host = await import(pathToFileURL(HOST).href);
    const where = host.remoteOf(git(['remote', 'get-url', 'origin']));
    if (!where) throw new Error('origin is not an Azure DevOps repository');
    const az = (args) => {
        try {
            return host.azCall(args);
        } catch (error) {
            if (OFFLINE.test(String(error.message ?? error))) throw new OfflineError(error.message);
            throw error;
        }
    };
    return { host, where, az, profile: readProfile(git(['rev-parse', '--show-toplevel']) || process.cwd()) };
}

/** A work item, or null where the hosting does not know the number. */
function itemOf(ctx, number) {
    const { az, where } = ctx;
    try {
        return az(['boards', 'work-item', 'show', '--id', String(number), '--org', where.org]);
    } catch (error) {
        if (ctx.host.notFound(error)) return null;
        throw error;
    }
}

/** The states of the type of an item, in the process order: `[{name, category}]`. */
const statesOf = ({ host, where, az }, item) => host.statesOf(az, where, String(item?.fields?.['System.WorkItemType'] ?? ''));

const columnOf = (states, name) => {
    const category = states.find((state) => state.name === name)?.category ?? null;
    return Object.values(MOVES).find((move) => move.category === category)?.column ?? (category === 'Removed' ? 'closed' : null);
};

const login = (identity) => identity?.uniqueName ?? identity?.displayName ?? null;

export async function taskState(number) {
    const ctx = await hostingOf();
    const item = itemOf(ctx, number);
    if (!item) return { exists: false, viewer: null };
    const fields = item.fields ?? {};
    const column = columnOf(statesOf(ctx, item), String(fields['System.State'] ?? ''));
    const assignee = login(fields['System.AssignedTo']);
    return {
        exists: true,
        viewer: null,
        title: String(fields['System.Title'] ?? ''),
        open: column !== 'closed',
        // A work item of the project is on its board; its number is its id, the title carries none.
        onBoard: true,
        status: column,
        assigned: assignee !== null,
        assignees: assignee === null ? [] : [assignee],
        numbered: true,
        labels: String(fields['System.Tags'] ?? '').split(';').map((tag) => tag.trim()).filter(Boolean),
        epic: null,
        outside: null,
        single: false,
    };
}

/** The active PRs of the repository, or those of one branch in any status. */
const pullsOf = ({ host, az, where }, extra) => host.pullsCall(az, where, extra);

export async function pullState(ref) {
    const ctx = await hostingOf();
    const target = String(ref ?? '').trim() || git(['branch', '--show-current']);
    let pull = null;
    if (/^\d+$/.test(target)) {
        try {
            pull = ctx.az(['repos', 'pr', 'show', '--id', target, '--org', ctx.where.org]);
        } catch (error) {
            if (error instanceof OfflineError) throw error;
            pull = null;
        }
    } else if (target) {
        pull = pullsOf(ctx, ['--source-branch', target, '--status', 'active'])[0] ?? null;
    }
    if (!pull) return { exists: false, viewer: null };
    const author = login(pull.createdBy);
    const tip = pull.lastMergeSourceCommit?.commitId ?? null;
    // A group a branch policy adds is no person who reviewed: only the people named count.
    const reviewers = (pull.reviewers ?? []).filter((r) => r?.isContainer !== true).map(login).filter(Boolean);
    let workItems = [];
    try {
        workItems = (ctx.az(['repos', 'pr', 'work-item', 'list', '--id', String(pull.pullRequestId), '--org', ctx.where.org]) ?? []).map((item) => Number(item.id)).filter(Number.isInteger);
    } catch (error) {
        if (error instanceof OfflineError) throw error;
    }
    // The runs are read apart: a token without access to the pipelines must not hide the rest of the PR
    // from the guards. No answer on the runs — no demand on them, as on GitHub.
    let run = 'none';
    try {
        if (tip) run = ctx.host.runVerdict(ctx.host.runsOfHead(ctx.az, ctx.where, tip, ctx.profile.pipeline ?? 0));
    } catch (error) {
        if (error instanceof OfflineError) throw error;
    }
    return {
        exists: true,
        viewer: null,
        number: pull.pullRequestId ?? null,
        draft: pull.isDraft === true,
        author,
        reviewers,
        // On Azure the owner reviews and completes PRs himself: a named reviewer is the review, his own too.
        reviewed: reviewers.length > 0,
        conflicting: pull.mergeStatus === 'conflicts',
        branch: ctx.host.shortRef(pull.sourceRefName) || null,
        base: ctx.host.shortRef(pull.targetRefName) || null,
        workItems,
        // The run on the tip, as the merge guard reads it; a PR the hosting gives without a tip has none.
        run,
    };
}

export async function pullMerged(branch) {
    const pulls = pullsOf(await hostingOf(), ['--source-branch', branch, '--status', 'all']);
    if (pulls.some((pull) => pull.status === 'active')) return { merged: null };
    return { merged: pulls.find((pull) => pull.status === 'completed')?.pullRequestId ?? null };
}

/** The active conflicting PRs of task branches: a branch outside the task form is nobody's work here. */
export async function conflictingPulls() {
    const ctx = await hostingOf();
    return pullsOf(ctx, ['--status', 'active', '--top', '200'])
        .filter((pull) => pull.mergeStatus === 'conflicts' && taskKeyOfBranch(ctx.host.shortRef(pull.sourceRefName), ctx.profile.branch) !== null)
        .map((pull) => ({ number: pull.pullRequestId ?? null, branch: ctx.host.shortRef(pull.sourceRefName) }));
}

/** The column a state stands for in the process of the card's type: a move by `az` or MCP names a state, not a word. */
export async function stateColumn(number, state) {
    const ctx = await hostingOf();
    const item = itemOf(ctx, number);
    return { column: item ? columnOf(statesOf(ctx, item), state) : null };
}

/** The card to the state of the move word. Refuses before any update when the word, the state or the item is wrong. */
export async function moveTask(number, word) {
    if (!Object.hasOwn(MOVES, word)) throw new Error(`«${word}» is no move word: ${Object.keys(MOVES).join(', ')}`);
    const ctx = await hostingOf();
    const item = itemOf(ctx, number);
    if (!item) throw new Error(`the work item ${number} does not exist`);
    const states = statesOf(ctx, item);
    const { category } = MOVES[word];
    const named = ctx.profile.states?.[word];
    const target = named ?? states.find((state) => state.category === category)?.name;
    if (!target) throw new Error(`the process has no state of the category ${category} for the move word ${word}`);
    const its = states.find((state) => state.name === target)?.category ?? 'none';
    if (its !== category) throw new Error(`flow.states names «${target}» for ${word}, and its category is ${its}, not ${category}`);
    const from = columnOf(states, String(item.fields?.['System.State'] ?? ''));
    ctx.az(['boards', 'work-item', 'update', '--id', String(number), '--state', target, '--org', ctx.where.org]);
    return { from, to: MOVES[word].column, state: target };
}

const isEntryPoint = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];

/** One line of JSON of a read, `{"offline":true}` without a connection, `{"error":…}` and code 1 otherwise. */
async function answer(read) {
    try {
        process.stdout.write(`${JSON.stringify(await read())}\n`);
    } catch (error) {
        if (error instanceof OfflineError) {
            process.stdout.write('{"offline":true}\n');
            return;
        }
        process.stdout.write(`${JSON.stringify({ error: String(error.message ?? error) })}\n`);
        process.exitCode = 1;
    }
}

if (isEntryPoint) {
    const [command, first, second] = process.argv.slice(2);
    if (command === 'task') await answer(() => taskState(Number(first)));
    else if (command === 'pr') await answer(() => pullState(first));
    else if (command === 'merged' && first) await answer(() => pullMerged(first));
    else if (command === 'conflicts') await answer(async () => ({ conflicting: await conflictingPulls() }));
    else if (command === 'column' && first) await answer(() => stateColumn(Number(first), second ?? ''));
    else if (command === 'move') {
        const number = Number(first);
        if (!Number.isInteger(number) || !second) {
            console.error(`board: a task number and a move word are needed — node tools/board.mjs move 7 ${Object.keys(MOVES)[2]}`);
            process.exit(1);
        }
        try {
            const moved = await moveTask(number, second);
            console.log(`#${number}: ${moved.from ?? 'outside the columns'} → ${moved.to} (${moved.state})`);
        } catch (error) {
            const reason = error instanceof OfflineError ? `no connection to Azure DevOps: ${error.message}` : String(error.message ?? error);
            console.error(`board: the task #${number} stayed in its former place — ${reason}`);
            process.exit(1);
        }
    }
}
