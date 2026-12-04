#!/usr/bin/env node
/**
 * Creates a task of a tree on Azure DevOps as a work item of Azure Boards and prints its branch line.
 *
 *   node tools/task-new.mjs --kind <type> --title '<text>' [--slug <words>]
 *
 * The type of the item is `flow.workItemType`, `Task` without it; the state is the one a move to
 * `backlog` writes; the area, the iteration and the assignee are `flow.area`, `flow.iteration` and
 * `flow.assignee` where the tree names them. The body carries no line of an epic and no line of work
 * outside one: an Azure tree works without epics. The command prints only `<kind>/<KEY>-<id>` — the kind
 * from `--kind`, the key from `flow.key` or `board.taskKey`, the id the hosting issued — once the work
 * queue helper finds the item; an item it does not find is named, and the task is not created again.
 */
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { BRANCH_TYPES } from './flow-profile.mjs';

// The work queue helper is the laid-out one, `board.mjs`; in the package it is its Azure variant.
const HERE = dirname(fileURLToPath(import.meta.url));
const BOARD = [join(HERE, 'board.mjs'), join(HERE, 'board.azure.mjs')].find((path) => existsSync(path));

/** `--name value` and `--name=value` of the command line. */
export function argsOf(argv) {
    const out = {};
    for (let i = 0; i < argv.length; i += 1) {
        const found = /^--([a-z-]+)(?:=(.*))?$/.exec(argv[i]);
        if (!found) continue;
        out[found[1]] = found[2] ?? (argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[++i] : '');
    }
    return out;
}

/** Why the arguments create nothing, or null. Asked before any call of `az`. */
export function argsFault(args) {
    if (!BRANCH_TYPES.includes(args.kind ?? '')) {
        return `--kind ${args.kind ? `«${args.kind}» ` : ''}names the branch type: ${BRANCH_TYPES.join(', ')}`;
    }
    if (!String(args.title ?? '').trim()) return '--title names the task';
    return null;
}

export async function createTask(args) {
    const fault = argsFault(args);
    if (fault) throw Object.assign(new Error(fault), { before: true });
    if (!BOARD) throw new Error(`the work queue helper board.mjs is not laid out next to ${HERE}`);
    const board = await import(pathToFileURL(BOARD).href);
    const ctx = await board.hostingOf();
    const key = ctx.profile.key;
    if (!key) throw Object.assign(new Error('the task key is named neither by flow.key nor by board.taskKey of .claude/rt-kit/checks.json'), { before: true });
    const type = ctx.profile.workItemType || 'Task';
    const states = ctx.host.statesOf(ctx.az, ctx.where, type);
    const state = ctx.profile.states?.backlog ?? states.find((one) => one.category === board.MOVES.backlog.category)?.name;
    if (!state) throw Object.assign(new Error(`the process of ${type} has no state of the category Proposed`), { before: true });
    const fields = [`System.State=${state}`];
    const named = [
        ['--area', ctx.profile.area],
        ['--iteration', ctx.profile.iteration],
        ['--assigned-to', ctx.profile.assignee],
    ].flatMap(([flag, value]) => (value ? [flag, value] : []));
    const item = ctx.az(['boards', 'work-item', 'create', '--type', type, '--title', String(args.title).trim(), '--description', '',
        '--org', ctx.where.org, '--project', ctx.where.project, ...named, '--fields', ...fields]);
    const id = Number(item?.id);
    if (!Number.isInteger(id)) throw new Error('az created no work item: its answer carries no id');
    const found = await board.taskState(id).catch(() => null);
    if (!found?.exists) {
        throw new Error(`the work item ${id} was created, and the work queue does not find it. Do not create the task again: check item ${id} on the board and take the branch ${args.kind}/${key}-${id}`);
    }
    return `${args.kind}/${key}-${id}`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    try {
        console.log(await createTask(argsOf(process.argv.slice(2))));
    } catch (error) {
        console.error(`task:new: ${String(error.message ?? error)}`);
        process.exit(1);
    }
}
