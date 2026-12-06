/**
 * The source «source.plan-text» of the task flow description: the effective plan of a task and its
 * fingerprint. The one home of the revision templates: the engine of the steps and the measurer of the
 * design take them through their ports.
 *
 *   planHash(text)                  SHA-256 of the text without `\r` and trailing spaces
 *   LIFT                            { replacement, overrun } — a replaced step check; an overrun or a waiver
 *   effectivePlan(plan, progress, bodies)  the text the owner approves: the plan of the plan commit, then the
 *                                   replacement lines of the progress, the overrun items of its decisions and
 *                                   of the own commit texts after the plan commit: the coupling check lifts
 *                                   growth by those texts. The commit that takes the folder apart stays out
 *   planOf(git, folder)             { sha, text, hash } — the effective plan of a task folder read by `git`,
 *                                   null where the branch added no plan
 *   currentOf(folder)               { plan, grillHash } — the same read by the history of this copy, and the
 *                                   fingerprint of the grill as it stands
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';

import { open as openGit } from './git.mjs';

/** The text a fingerprint is taken of: line ends without `\r`, lines without trailing spaces. */
const normalized = (text) =>
    String(text ?? '')
        .replace(/\r/g, '')
        .split('\n')
        .map((line) => line.replace(/[ \t]+$/, ''))
        .join('\n');

export const planHash = (text) => createHash('sha256').update(normalized(text)).digest('hex');

export const LIFT = {
    replacement:
        /^-\s+\*\*(?:Проверка шага|Check of step)\s+(\d+\.\d+)\s+(?:заменена|replaced):\*\*\s+`(.+)`\s+→\s+(.+?)(?:\s+·\s+(?:слово владельца|the owner's word):\s+«.+»)?\s*$/u,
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

/**
 * The replacement lines and the items «Файл добавлен» of a progress, in their order: both revise the plan.
 * A replacement stays one line of the file, as the engine of the steps reads it; an added file runs to the
 * next item, blank line or heading, spaces folded, as an overrun does.
 */
const replacements = (progress) =>
    String(progress ?? '')
        .split(/\n\s*\n|\n(?=\s*[-*]\s|#)/)
        .map((item) => (LIFT.replacement.test(item.split('\n')[0]) ? item.split('\n')[0] : item))
        .filter((item) => LIFT.replacement.test(item) || LIFT.added.test(item))
        .map((item) => (item.includes('\n') ? item.replace(/\s+/g, ' ').trim() : item));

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

/**
 * The effective plan of a folder: the plan of the oldest commit of the branch that added it, the working
 * progress, else its last version in the history, and the texts of the own commits after the plan commit
 * but the one that removes the plan: the record of the folder repeats the decisions already counted.
 */
export function planOf(git, folder) {
    const file = `${folder}/plan.md`;
    const sha = git.addedBy(file);
    if (!sha) return null;
    const plan = git.versionAt(file, sha) ?? '';
    const working = `${folder}/progress.md`;
    const last = git.lastVersion(working) ?? '';
    const progress = existsSync(working) ? readFileSync(working, 'utf8') : last;
    const own = git.commits().filter((commit) => commit.own);
    const after = own.slice(own.findIndex((commit) => commit.sha === sha) + 1);
    const bodies = after.filter((commit) => !(commit.deleted ?? []).includes(file)).map((commit) => commit.text ?? '');
    const text = effectivePlan(plan, progress, bodies, last);
    return { sha, text, hash: planHash(text) };
}

export function currentOf(folder) {
    const git = openGit();
    const grill = existsSync(`${folder}/grill.md`) ? readFileSync(`${folder}/grill.md`, 'utf8') : git.lastVersion(`${folder}/grill.md`);
    return { plan: planOf(git, folder), grillHash: grill === null ? null : planHash(effectivePlan(grill, '', [])) };
}
