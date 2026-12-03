/**
 * The commands of the plan gate, one entry for the engine and its hook. The text a command works on is
 * the effective plan when the file is the plan of the checked-out branch, else the file itself with its
 * line ends and trailing spaces normalized.
 *
 *   runPlanCommand(command, args, ctx) → { lines, code }
 *     plan-read <file> [--part N]   `PLAN-SHA256 <H> <path> N/K`, the part, `PLAN-END <H> N/K`; parts of at
 *                                   most 24 000 bytes cut at line ends
 *     plan-run <file>               the canonical run of `plan-run.mjs`, ending with `PLAN-RUN-END <H> 1/1`
 *     plan-window                   the exact-form window of the current plan, as the JSON of the tool input
 *
 * ctx: { git, steps, expect, root, marksDir, tasksDir }.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { runPlanText } from './plan-run.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const TEXT = [join(HERE, 'task-flow/source/plan-text.mjs'), join(HERE, '../task-flow/source/plan-text.mjs')].find((path) => existsSync(path));
const { effectivePlan, planHash, planOf } = await import(pathToFileURL(TEXT).href);

/** The largest part of a reading, in bytes. */
export const PART_BYTES = 24_000;

/** The folder of the task of a branch. */
const folderOf = (branch, tasksDir) => `${tasksDir}/${branch}`;

/** The text a command reads: `{ path, text, hash }`, or null when the file is absent. */
export function textOf(file, { git, root, tasksDir = 'docs/tasks' }) {
    const full = resolve(file);
    const path = relative(root, full);
    const branch = git.branch();
    if (branch && path === `${folderOf(branch, tasksDir)}/plan.md`) {
        const plan = planOf(git, folderOf(branch, tasksDir));
        if (plan) return { path, text: plan.text, hash: plan.hash };
    }
    if (!existsSync(full)) return null;
    const text = effectivePlan(readFileSync(full, 'utf8'), '', []);
    return { path, text, hash: planHash(text) };
}

/** The parts of a text, cut at line ends, each at most `PART_BYTES` unless one line is longer. */
export function partsOf(text) {
    const parts = [];
    let current = '';
    for (const line of text.replace(/\n$/, '').split('\n')) {
        const next = `${line}\n`;
        if (current && Buffer.byteLength(current + next) > PART_BYTES) {
            parts.push(current);
            current = '';
        }
        current += next;
    }
    if (current || parts.length === 0) parts.push(current);
    return parts;
}

/** The exact-form window of a plan, as the input of the question tool. */
export function windowOf(key, text) {
    const yes = `Одобряю план ${key}`;
    const no = `Не одобряю план ${key}`;
    return {
        questions: [
            {
                question: `Одобряете план ${key}?`,
                header: 'План',
                multiSelect: false,
                options: [
                    { label: yes, description: yes, preview: text },
                    { label: no, description: no },
                ],
            },
        ],
    };
}

export function runPlanCommand(command, args, ctx) {
    const [file] = args.filter((arg, index) => !arg.startsWith('--') && args[index - 1] !== '--part');
    if (command === 'plan-window') {
        const branch = ctx.git.branch();
        const plan = planOf(ctx.git, folderOf(branch, ctx.tasksDir ?? 'docs/tasks'));
        if (!plan) return { lines: [`plan-window: the branch ${branch} added no plan`], code: 1 };
        const key = branch.match(/^([A-Z]+-\d+)-/)?.[1] ?? branch;
        return { lines: [JSON.stringify(windowOf(key, plan.text))], code: 0 };
    }
    if (!file) return { lines: [`${command}: name the file — ${command} <file>`], code: 2 };
    const read = textOf(file, ctx);
    if (!read) return { lines: [`${command}: no file ${file}`], code: 1 };
    if (command === 'plan-read') {
        const parts = partsOf(read.text);
        const at = args.indexOf('--part');
        const n = at >= 0 ? Number(args[at + 1]) : 1;
        if (!Number.isInteger(n) || n < 1 || n > parts.length) return { lines: [`plan-read: no part ${args[at + 1]} — the text has ${parts.length}`], code: 2 };
        const k = parts.length;
        return { lines: [`PLAN-SHA256 ${read.hash} ${read.path} ${n}/${k}`, `${parts[n - 1]}PLAN-END ${read.hash} ${n}/${k}`], code: 0 };
    }
    if (command === 'plan-run') {
        const lines = runPlanText({ text: read.text, hash: read.hash, steps: ctx.steps, expect: ctx.expect, root: ctx.root, marksDir: ctx.marksDir });
        return { lines, code: 0 };
    }
    return { lines: [`plan commands: unknown ${command}`], code: 2 };
}
