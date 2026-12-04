#!/usr/bin/env node
// rt-kit v0.44.0 · checks/board-folders.mjs · 5bada77e52d5 · правится надстройкой, не здесь
/**
 * Task branches that have not carried their folder in by a single commit — a part of the work queue
 * audit.
 *
 * Moved into a file of its own because the audit itself has grown to the length limit: it has many
 * subjects, and this one stands apart — it is the only one that reads the local repository and does
 * without the network and without the hosting.
 */
import { execFileSync } from 'node:child_process';

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// The folders are read from the disk, not from the work queue: the module is common to every hosting.
import { numberFromTaskDir, taskDirs } from './board-task-dirs.mjs';
import { CONFIG, ROOT } from './rt-kit-checks.config.mjs';

const TASK_KEY = CONFIG.board?.taskKey ?? '';

/**
 * A tree whose task folders live in the working copy (`flow.taskFolder: "workcopy"` of the tree
 * config) keeps them outside the index and out of every branch by design: neither check below has
 * anything to ask of it. The config is read here, not through the profile module of the engine: the
 * audit is laid out without the engine.
 */
function workcopy() {
    try {
        return JSON.parse(readFileSync(join(ROOT, '.claude', 'rt-kit.json'), 'utf8')).flow?.taskFolder === 'workcopy';
    } catch {
        return false;
    }
}

/**
 * Does the branch name itself the branch of an epic.
 *
 * An epic branch is named exactly like a task branch — the key, a number, a slug — and carries no
 * task folder at all: it holds the plan of its epic and the merges of its tasks. Judged by the name
 * alone it gave a divergence line for every epic of the tree, forever, and such a line is
 * indistinguishable from a real one.
 *
 * The plan is read out of the branch, not off the disk: a plan of a young epic lives only in its
 * own branch, and the working tree stands on whichever branch the session happens to be on. The
 * pattern is the one the creating command writes the header with — a second pattern of our own
 * would drift from the first in silence.
 *
 * The check stays without the network: it is the only part of the audit that reads the local
 * repository, and the epic label lives at the hosting.
 */
function namesItselfEpic(git, branch) {
    if (!CONFIG.plansDir) {
        return false;
    }
    const named = new RegExp(`\\*\\*(?:Ветка эпика|Ветка|Branch):\\*\\*\\s*\`?${branch}\`?`);

    // The paths come NUL-separated: by default git quotes anything outside ASCII, and a plan named
    // in the tree's own language would come back as escapes — neither found on disk nor matching the
    // suffix. Here the plans are named in the owner's language more often than not.
    let files;
    try {
        files = git(['ls-tree', '-r', '-z', '--name-only', branch, '--', CONFIG.plansDir]).split('\0');
    } catch {
        return false;
    }

    for (const file of files.map((one) => one.trim()).filter((one) => one.endsWith('.md'))) {
        try {
            if (named.test(git(['show', `${branch}:${file}`]))) {
                return true;
            }
        } catch {
            // A plan that cannot be read names no branch: the rest are still read.
        }
    }

    return false;
}

/**
 * The plan guard asks the folder from the disk, so an uncommitted one lets edits through for the
 * whole of the work, and the refusal comes at the very end: the turn exit guard takes the sign of
 * handed-over work from the branch history, and there is no folder there. At that minute there is
 * nothing left to fix with — the folder was taken apart by one's own hands, and one assembled anew
 * gives two extra commits in a ready PR.
 *
 * The branch history is judged, not its tip: the folder is taken apart by the last commit before
 * the PR is opened, and the tip of finished work lawfully carries no folder.
 *
 * Read from the local repository, without the network: branches of other machines are not visible
 * from here, and this check says nothing about them.
 */
export function checkBranchFolders(report, mainBranch) {
    const git = (args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    if (workcopy()) return;

    let branches;
    try {
        branches = git(['branch', '--format=%(refname:short)', '--list', `${TASK_KEY}-*`]).split('\n');
    } catch {
        return;
    }

    // A branch without a task number is lawful and lives locally — for a trial and a grill; it is
    // due no folder, and demanding one would mean refusing work that will not go into the main
    // branch.
    const numbered = new RegExp(`^${TASK_KEY}-\\d+-`);

    for (const branch of branches.map((one) => one.trim()).filter((one) => numbered.test(one))) {
        // An epic branch has no task folder by design, and demanding one is a demand of the
        // impossible: it carries the plan of its epic and the merges of its tasks, nothing of its own.
        if (namesItselfEpic(git, branch)) {
            continue;
        }
        try {
            // The branch contribution is empty — nothing to judge: a folder is put in by the very
            // first commit, not by creating it.
            if (!git(['log', '--format=%h', '-1', `${mainBranch}..${branch}`]).trim()) {
                continue;
            }
            if (git(['log', '--format=%h', '-1', branch, '--', `${CONFIG.tasksDir}/${branch}`]).trim()) {
                continue;
            }
        } catch {
            continue;
        }
        report(
            `${branch}: the task folder never travelled into the branch — commit ${CONFIG.tasksDir}/${branch}/, ` +
                `otherwise the refusal arrives at the exit of a turn, when there is nothing left to fix`
        );
    }
}

/**
 * Task folders with a number that hold not one file from the index.
 *
 * Only a draft without a number may live outside history. The task creating command lays a numbered
 * folder at once, and a task created "for later" leaves it on disk for good: the folder passes edits
 * without a refusal and follows its owner across every switch of branches. Ten such folders were
 * found by the owner in `git status`, not by a check.
 *
 * The index is asked, not the history: a folder added and not committed yet travels with the next
 * commit, and a line about it would ask for what is already done.
 */
export function checkUntrackedFolders(report) {
    if (workcopy()) return;
    let tracked;
    try {
        tracked = execFileSync('git', ['ls-files', '-z', '--', CONFIG.tasksDir], {
            cwd: ROOT,
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'ignore'],
        }).split('\0');
    } catch {
        // Not a repository: there is no index to compare with.
        return;
    }

    for (const name of taskDirs()) {
        if (numberFromTaskDir(name.split('/').pop()) === null) {
            continue;
        }
        const prefix = `${CONFIG.tasksDir}/${name}/`;
        if (tracked.some((file) => file.startsWith(prefix))) {
            continue;
        }
        report(
            `${prefix}: the task folder lies outside the index — take the branch of the task and commit the folder, ` +
                `or delete it, if the task is not taken now`
        );
    }
}
