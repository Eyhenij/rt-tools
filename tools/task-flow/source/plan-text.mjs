// rt-kit v0.51.0 · task-flow/source/plan-text.mjs · c246915a468e · правится надстройкой, не здесь
/**
 * The source «source.plan-text» of the task flow description: the effective plan of a task and its
 * fingerprint. The one home of the revision templates: the engine of the steps and the measurer of the
 * design take them through their ports.
 *
 *   planHash(text)                  SHA-256 of the text without `\r` and trailing spaces
 *   LIFT                            { overrun, added } — an overrun or a waiver; a file added to the footprint
 *   effectivePlan(plan, progress, bodies)  the text the steps and the checks of the result read: the plan text, then the
 *                                   replacement lines of the progress, the overrun items of its decisions and
 *                                   of the own commit texts after the plan commit: the coupling check lifts
 *                                   growth by those texts. The commit that takes the folder apart stays out
 *   planTextAt(git, folder)         { base, sha, text, hash, edited } — the plan text: `base` the commit that
 *                                   added plan.md (the start of the work), `sha` the newest commit that added
 *                                   or changed it, `text` plan.md of `sha`, `hash` its fingerprint, `edited`
 *                                   the working plan.md, read from the root of the copy, differs from it or is
 *                                   gone from a folder that still stands; null where the branch added no plan.
 *                                   In a tree whose task folder lives in the working copy: plan.md of the
 *                                   disk, else its frozen copy; `base` and `sha` the approval head, `edited`
 *                                   never, and `written` the last write of the file
 *   heldText(folder)                the same read by the history of this copy, and `sameAt(sha)` — plan.md of
 *                                   that commit is the plan text, line ends and trailing spaces aside
 *   freshOf(git, at, path)          the progress without the replacement items of a step check an edit of
 *                                   the plan changed, written before that edit; an item is read whole by
 *                                   `replacementsOf` of the port of the steps
 *   planOf(git, folder)             { sha, text, hash } — the effective plan of a task folder: the plan text
 *                                   with the revisions of the course of work; `sha` is the start of the work
 */
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { read as frozenFile } from './frozen.mjs';
import { open as openGit } from './git.mjs';
import { marksDir, open as openMarks } from './marks.mjs';
import { open as openSteps } from './steps.mjs';

/** The text a fingerprint is taken of: line ends without `\r`, lines without trailing spaces. */
const normalized = (text) =>
    String(text ?? '')
        .replace(/\r/g, '')
        .split('\n')
        .map((line) => line.replace(/[ \t]+$/, ''))
        .join('\n');

export const planHash = (text) => createHash('sha256').update(normalized(text)).digest('hex');

export const LIFT = {
    overrun: /(?<!\p{L})(?:превышени[ея]|отказ от|overruns?|waived)(?!\p{L})/iu,
    added: /^-\s+\*\*(?:Файл добавлен|File added):\*\*\s+`?([^`\s]+)`?\s+—\s+\S/u,
};

/** The items of a text an overrun word stands in: a list item or a paragraph, spaces folded. */
const overrunItems = (text) =>
    String(text ?? '')
        .split(/\n\s*\n|\n(?=\s*[-*]\s)/)
        .map((item) => item.replace(/\s+/g, ' ').trim())
        .filter((item) => item && LIFT.overrun.test(item));

/**
 * The sections of the decisions of a progress, by the heading the measurer of the design reads
 * (`coupling-plan.mjs:decisionsOf`): a handover a hook rewrites lists commit subjects and stays out.
 */
const decisionsOf = (progress) =>
    String(progress ?? '')
        .split(/^(?=## )/m)
        .filter((part) => /^## .*(?:decision|решени)/iu.test(part))
        .join('\n');

/** The revisions of a progress in their order: a replacement and an item «Файл добавлен», each read whole and folded. */
const replacements = (progress) =>
    String(progress ?? '')
        .split(/\n\s*\n|\n(?=\s*[-*]\s|#)/)
        .flatMap((item) => {
            const [replaced] = openSteps().replacementsOf(item);
            if (replaced) return [replaced.line];
            return LIFT.added.test(item) ? [/\n\s*\S/.test(item) ? item.replace(/\s+/g, ' ').trim() : item.replace(/\n\s*$/, '')] : [];
        });

/** The revisions of a progress; an older progress put back for a rerun of a step takes those of `last`, the one committed. */
const revisionsOf = (progress, last) => {
    const [mine, theirs] = [progress, last].map((one) => [...replacements(one), ...overrunItems(decisionsOf(one))]);
    return mine.every((one) => theirs.includes(one)) ? theirs : mine;
};

export function effectivePlan(plan, progress, bodies = [], last = progress) {
    const revisions = [...revisionsOf(progress, last), ...bodies.flatMap(overrunItems)];
    const base = normalized(plan).replace(/\n+$/, '');
    return revisions.length === 0 ? `${base}\n` : `${base}\n\n## Revisions\n\n${revisions.join('\n')}\n`;
}

const textHash = (text) => planHash(effectivePlan(text, '', []));

/**
 * The plan text of a folder that lives in the working copy: plan.md of the disk, or its frozen copy once
 * the folder is gone. The commit it stands at is the approval head: the head of the mark while that head
 * is an ancestor of HEAD, else HEAD.
 */
function diskTextAt(git, folder) {
    const branch = git.branch();
    const file = join(git.root?.() || '', folder, 'plan.md');
    const onDisk = existsSync(file);
    const text = !branch || !folder.endsWith(`/${branch}`) ? null : onDisk ? readFileSync(file, 'utf8') : frozenFile(marksDir(), branch, 'plan.md');
    if (text === null) return null;
    const head = openMarks().approval(branch)?.head;
    const kept = head && spawnSync('git', ['merge-base', '--is-ancestor', head, 'HEAD']).status === 0;
    const sha = kept ? head : git.head();
    const { mtimeMs, ctimeMs } = onDisk ? statSync(file) : { mtimeMs: 0, ctimeMs: 0 };
    return { base: sha, sha, text, hash: textHash(text), edited: false, written: Math.max(mtimeMs, ctimeMs) };
}

/**
 * The plan text of a folder: plan.md of the newest commit of the branch that added or changed it. The
 * approval mark is held by its fingerprint; the course of work never enters it. The fingerprint is the
 * one of an effective plan without revisions, so a mark given to a plan nobody revised still holds.
 */
export function planTextAt(git, folder) {
    if (git.profile?.().taskFolder === 'workcopy') return diskTextAt(git, folder);
    const file = `${folder}/plan.md`;
    const base = git.addedBy(file);
    if (!base) return null;
    const sha = git.lastChangedBy(file) ?? base;
    const text = git.versionAt(file, sha) ?? '';
    const full = join(git.root?.() || '', file);
    const edited = existsSync(full) ? normalized(readFileSync(full, 'utf8')) !== normalized(text) : existsSync(dirname(full));
    return { base, sha, text, hash: textHash(text), edited };
}

export function heldText(folder) {
    const git = openGit();
    const at = planTextAt(git, folder);
    const sameAt = (sha) => at !== null && planHash(git.versionAt(`${folder}/plan.md`, sha) ?? '\0') === planHash(at.text);
    return at && { ...at, sameAt };
}

/**
 * The progress without the replacement lines written for an old text of a step check: for every commit
 * that edited plan.md, the lines the progress held just before it that name a step whose check that edit
 * changed. A line of an untouched step, or one written with or after the edit, stays.
 */
export function freshOf(git, at, progressPath) {
    const plan = `${dirname(progressPath)}/plan.md`;
    const checksOf = (text) => new Map(openSteps().checks(String(text ?? '')).map((c) => [c.number, `${c.command}\0${c.expected}`]));
    const stale = new Map();
    for (const edit of at.sha === at.base ? [] : git.commits().filter((c) => c.modified.includes(plan))) {
        const [was, now] = [checksOf(git.versionAt(plan, `${edit.sha}^`)), checksOf(git.versionAt(plan, edit.sha))];
        const held = openSteps()
            .replacementsOf(git.versionAt(progressPath, `${edit.sha}^`))
            .filter((one) => was.get(one.number) !== now.get(one.number))
            .map((one) => one.raw);
        for (const raw of new Set(held)) stale.set(raw, Math.max(stale.get(raw) ?? 0, held.filter((one) => one === raw).length));
    }
    return (text) => {
        if (stale.size === 0) return text;
        let left = `\n${String(text ?? '').replace(/\r/g, '')}\n`;
        for (const [raw, count] of stale) for (let n = 0; n < count && left.includes(`\n${raw}\n`); n += 1) left = left.replace(`\n${raw}\n`, '\n');
        return left.slice(1, -1);
    };
}

/**
 * The effective plan of a folder: the plan text, the working progress, else its last version in the
 * history, and the texts of the own commits after the start of the work but the one that removes the
 * plan: the record of the folder repeats the decisions already counted.
 */
export function planOf(git, folder) {
    const at = planTextAt(git, folder);
    if (!at) return null;
    const { base: sha } = at;
    const file = `${folder}/plan.md`;
    const working = `${folder}/progress.md`;
    const fresh = freshOf(git, at, working);
    const last = fresh(git.lastVersion(working) ?? '');
    const progress = existsSync(working) ? fresh(readFileSync(working, 'utf8')) : last;
    const own = git.commits().filter((commit) => commit.own);
    const after = own.slice(own.findIndex((commit) => commit.sha === sha) + 1);
    const bodies = after.filter((commit) => !(commit.deleted ?? []).includes(file)).map((commit) => commit.text ?? '');
    // A progress kept off the history is gone with its folder: a commit carries the lines «Файл добавлен» too.
    const added = git.profile?.().taskFolder === 'workcopy' ? bodies.flatMap((body) => body.split('\n').filter((line) => LIFT.added.test(line))) : [];
    const text = effectivePlan(at.text, [progress, ...added].join('\n'), bodies, last);
    return { sha, text, hash: planHash(text) };
}
