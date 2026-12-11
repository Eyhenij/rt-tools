// rt-kit v0.52.0 · checks/plan-tree.mjs · 6b330a324eae · правится надстройкой, не здесь
/**
 * The tree the checks of a plan run on: a temporary copy of the repository at the plan commit, with the
 * files of a task folder that lives in the working copy carried into it. `plan-red` calls it.
 */
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, rmSync, statSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { StepRefused } from './flow-plan-of.mjs';

const gitOut = (args, cwd) => spawnSync('git', args, { cwd, encoding: 'utf8' });

/**
 * Where the checks of the plan commit `sha` run: `{ cwd, place, remove }`. In place when HEAD is the
 * plan commit and no tracked file differs; otherwise a detached worktree of the commit with every
 * existing `node_modules` linked. Throws `StepRefused` when the worktree cannot be made.
 */
export function planTree(sha, base = tmpdir()) {
    const root = gitOut(['rev-parse', '--show-toplevel']).stdout.trim();
    const head = gitOut(['rev-parse', 'HEAD'], root).stdout.trim();
    const dirty = gitOut(['status', '--porcelain', '--untracked-files=no'], root).stdout.trim();
    if (head === sha && dirty === '') return { cwd: root, place: 'in place, at the plan commit', remove: () => {} };
    let holder = null;
    let tree = null;
    const remove = () => {
        if (tree) gitOut(['worktree', 'remove', '--force', tree], root);
        if (holder) rmSync(holder, { recursive: true, force: true });
        gitOut(['worktree', 'prune'], root);
    };
    try {
        gitOut(['worktree', 'prune'], root);
        holder = mkdtempSync(join(base, 'rt-plan-red-'));
        const made = gitOut(['worktree', 'add', '--detach', '-q', join(holder, 'tree'), sha], root);
        if (made.status !== 0) throw new Error((made.stderr || `git worktree add exited ${made.status}`).trim());
        tree = join(holder, 'tree');
        const dirs = gitOut(['ls-tree', '-d', '-r', '--name-only', sha], root).stdout.split('\n').filter(Boolean);
        for (const dir of ['', ...dirs]) {
            const own = join(root, dir, 'node_modules');
            if (existsSync(own) && existsSync(join(tree, dir)) && !existsSync(join(tree, dir, 'node_modules'))) symlinkSync(own, join(tree, dir, 'node_modules'));
        }
    } catch (error) {
        remove();
        throw new StepRefused(`the tree of the plan commit could not be made: ${error.message}`);
    }
    return { cwd: tree, place: `on the tree of the plan commit ${sha.slice(0, 9)}, in a temporary worktree`, remove };
}

/** The files of the folder on disk that are no text, put into the temporary tree of the checks. */
export const carry = (plan, cwd) => cpSync(plan.dir, join(cwd, plan.folder), { recursive: true, filter: (path) => statSync(path).isDirectory() || !path.endsWith('.md') });
