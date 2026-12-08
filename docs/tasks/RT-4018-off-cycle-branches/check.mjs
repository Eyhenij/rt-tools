#!/usr/bin/env node
/**
 * The checks of the steps of RT-4018: the file `docs/plans/session-cost-off-course.md` against the
 * meter. The meter's rows of the 21 branches begun after 19.11 are copied below from the run of 08.12,
 * because the journals of the start of the window leave the disk around 10.12 and a later run would
 * turn the check red without a change of the file.
 *
 *   node docs/tasks/RT-4018-off-cycle-branches/check.mjs branches|reasons|causes|decisions|old
 *
 * Each mode prints the number of faults as its last line and names each fault on stderr.
 */
import { existsSync, readFileSync } from 'node:fs';

const FILE = 'docs/plans/session-cost-off-course.md';
// `node tools/session-time.mjs --copies --cost --since 2026-11-10 --until 2026-12-06 --json`, field
// `cost.offCourse`, 08.12: the branches whose first journal record is on or after 2026-11-19T04:11:16Z.
const METER = new Map([
    ['RT-3958-plan-approval-once', [84.13, 10]],
    ['RT-3423-unnamed-and-step-guard-refusals', [83.21, 1]],
    ['RT-3977-plan-approval-onto-main', [78.56, 12]],
    ['RT-3960-window-last-full-path', [77.61, 4]],
    ['RT-3942-workcopy-plan-window', [77.56, 37]],
    ['RT-3871-azure-delivery', [68.71, 6]],
    ['RT-3964-plan-claims-mechanics', [57.32, 7]],
    ['RT-3934-closing-engine-defects', [56.25, 14]],
    ['RT-3425-flow-reads-branch-line', [24.3, 0]],
    ['RT-3434-step-after-archive', [23.84, 0]],
    ['RT-3918-ai-chat-no-access', [21.39, 9]],
    ['RT-3426-push-base-under-head', [18.12, 0]],
    ['RT-3473-ci-conform-push-hook', [13.4, 3]],
    ['RT-3869-tree-profile', [12.9, 15]],
    ['RT-3401-plan-red-on-plan-tree', [11.53, 2]],
    ['RT-3455-scenario-1598-twice', [10.08, 2]],
    ['RT-3343-ai-chat-reply-fork', [9.08, 2]],
    ['RT-3591-judge-passes-owner-decision', [7.59, 0]],
    ['RT-3612-structure-review', [6.39, 0]],
    ['RT-3991-plan-approval-from-main', [2.45, 0]],
    ['RT-3959-approval-holds-plan-text', [2.05, 0]],
]);
const TOTAL = [...METER.values()].reduce((sum, [money]) => sum + money, 0);
const SUBJECTS = new Set(['правила', 'продукт', 'правила и продукт']);
const PLACEHOLDER = /^(tbd|todo|нет|n\/a)$/i;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
// A word is a run with a letter and not a placeholder: dashes and «TBD» do not make a reason.
const words = (text) => (text ?? '').split(/\s+/).filter((word) => /\p{L}/u.test(word) && !PLACEHOLDER.test(word)).length;

const faults = [];
const fault = (text) => faults.push(text);
const money = (cell) => Number((cell ?? '').replace(/[$\s]/g, '') || NaN);
const near = (a, b) => Math.abs(a - b) < 0.005;

/** The rows of the table under a heading, each a list of trimmed cells; the header and its rule dropped. */
function tableOf(text, heading) {
    const lines = text.split('\n');
    const start = lines.indexOf(heading);
    if (start === -1) return null;
    const rows = [];
    for (const line of lines.slice(start + 1)) {
        if (line.startsWith('## ')) break;
        if (line.startsWith('|')) rows.push(line.split('|').slice(1, -1).map((cell) => cell.trim()));
    }
    return rows.slice(2);
}

const mode = process.argv[2];
const text = existsSync(FILE) ? readFileSync(FILE, 'utf8') : '';
const branches = tableOf(text, '## Ветки') ?? [];
const causes = tableOf(text, '## Причины') ?? [];

if (text === '') fault(`no file ${FILE}`);
else if (mode === 'branches') {
    // | Ветка | Начало | Конец | Деньги | Часы | Сообщения | Предмет | Причина |
    const seen = new Set();
    for (const row of branches) {
        const [branch, first, last, cost, hours, owner, subject] = row;
        if (row.length !== 8) {
            fault(`${branch}: ${row.length} cells, not 8`);
            continue;
        }
        if (!/^\d+$/.test(owner)) fault(`${branch}: messages «${owner}»`);
        const meter = METER.get(branch);
        if (!meter) fault(`${branch}: not a branch of the meter after 19.11`);
        else if (!near(money(cost), meter[0]) || Number(owner) !== meter[1]) fault(`${branch}: ${cost} and ${owner} against $${meter[0]} and ${meter[1]}`);
        if (seen.has(branch)) fault(`${branch}: twice`);
        seen.add(branch);
        if (!DAY.test(first) || !DAY.test(last) || first > last || first < '2026-11-19' || last > '2026-12-07') fault(`${branch}: dates «${first}» «${last}»`);
        if (!/^\d+(\.\d+)?$/.test(hours) || Number(hours) > 24) fault(`${branch}: hours «${hours}»`);
        if (!SUBJECTS.has(subject)) fault(`${branch}: subject «${subject}»`);
    }
    for (const branch of METER.keys()) if (!seen.has(branch)) fault(`${branch}: no row`);
} else if (mode === 'reasons') {
    if (branches.length === 0) fault('no rows of branches');
    // `<причина> — <пояснение>`: a cause of a word or more, an explanation of two words or more.
    for (const row of branches) {
        const [cause, explanation] = (row[7] ?? '').split(' — ');
        if (words(cause) < 1 || words(explanation) < 2) fault(`${row[0]}: reason «${row[7] ?? ''}»`);
    }
} else if (mode === 'causes') {
    // | Причина | Веток | Деньги | Сообщения | Решение |
    const named = new Map();
    for (const row of branches) {
        const cause = (row[7] ?? '').split(' — ')[0];
        const [n, sum, owner] = named.get(cause) ?? [0, 0, 0];
        named.set(cause, [n + 1, sum + money(row[3] ?? ''), owner + Number(row[5])]);
    }
    if (causes.length === 0) fault('no rows of causes');
    for (const [cause, n, cost, owner] of causes) {
        const counted = named.get(cause);
        if (!counted) fault(`${cause}: no branch names it`);
        else if (Number(n) !== counted[0] || !near(money(cost), counted[1]) || Number(owner) !== counted[2]) fault(`${cause}: ${n}, ${cost}, ${owner} against the branches ${counted[0]}, $${counted[1].toFixed(2)}, ${counted[2]}`);
        named.delete(cause);
    }
    for (const cause of named.keys()) fault(`${cause}: no row of causes`);
} else if (mode === 'decisions') {
    if (causes.length === 0) fault('no rows of causes');
    for (const [cause, , cost, , decision] of causes) {
        const due = money(cost) >= TOTAL / 10 - 0.005;
        const [verdict, ...reasoning] = (decision ?? '').split(' — ');
        if (due && (!/^(не )?чинить$/i.test(verdict.trim()) || words(reasoning.join(' — ')) < 5)) fault(`${cause}: decision «${decision ?? ''}»`);
    }
} else if (mode === 'old') {
    if (!/^До 19\.11: 36 веток, \$1 697\.71, 233 сообщения владельца — /m.test(text)) fault('no line of the branches before 19.11');
} else fault(`unknown mode «${mode}»`);

for (const line of faults) process.stderr.write(`${line}\n`);
process.stdout.write(`${faults.length}\n`);
