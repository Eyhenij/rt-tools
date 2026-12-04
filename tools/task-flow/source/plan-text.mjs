// rt-kit v0.44.0 · task-flow/source/plan-text.mjs · 1d92a9200184 · правится надстройкой, не здесь
/**
 * The source «source.plan-text» of the task flow description: the effective plan of a task and its
 * fingerprint. The one home of the revision templates: the engine of the steps and the measurer of the
 * design take them through their ports.
 *
 *   planHash(text)                  SHA-256 of the text without `\r` and trailing spaces
 *   LIFT                            { replacement, overrun } — a replaced step check; an overrun or a waiver
 *   effectivePlan(plan, progress)   the text the owner approves: the plan of the plan commit, then the
 *                                   replacement lines of the progress and the overrun items of its decisions.
 *                                   Commit bodies stay out: a subject the engine does not execute would move
 *                                   the fingerprint, and so would the commit that takes the folder apart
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

/** The replacement lines of a progress, in their order. */
const replacements = (progress) =>
    String(progress ?? '')
        .split('\n')
        .filter((line) => LIFT.replacement.test(line));

export function effectivePlan(plan, progress) {
    const revisions = [...replacements(progress), ...overrunItems(decisionsOf(progress))];
    const base = normalized(plan).replace(/\n+$/, '');
    return revisions.length === 0 ? `${base}\n` : `${base}\n\n## Revisions\n\n${revisions.join('\n')}\n`;
}

/**
 * The effective plan of a folder: the plan of the oldest commit of the branch that added it, the working
 * progress, else its last version in the history.
 */
export function planOf(git, folder) {
    const sha = git.addedBy(`${folder}/plan.md`);
    if (!sha) return null;
    const plan = git.versionAt(`${folder}/plan.md`, sha) ?? '';
    const working = `${folder}/progress.md`;
    const progress = existsSync(working) ? readFileSync(working, 'utf8') : git.lastVersion(working) ?? '';
    const text = effectivePlan(plan, progress);
    return { sha, text, hash: planHash(text) };
}

export function currentOf(folder) {
    const git = openGit();
    const grill = existsSync(`${folder}/grill.md`) ? readFileSync(`${folder}/grill.md`, 'utf8') : git.lastVersion(`${folder}/grill.md`);
    return { plan: planOf(git, folder), grillHash: grill === null ? null : planHash(effectivePlan(grill, '', [])) };
}
