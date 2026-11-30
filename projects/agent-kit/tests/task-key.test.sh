#!/usr/bin/env bash
# Сценарии ключа задачи дерева: меню застревания и выходы эпика берут ключ из имени ветки, а не `RT`.
#
# Меню зовётся через `holdReason` с ключом и номером, которые движок берёт из ветки; ветка разбирается
# тем же выражением, что в `task-flow-script.mjs:runVerdict`. Выходы эпика меряются с двойниками
# источников из `flow-doubles.mjs`.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "ключ задачи дерева"

TESTS="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Случаи группы: JS печатает строки `метка|получено|ожидалось`, каждая идёт в report. Упавший node и
# строка без разделителя — провал группы, а не пустое совпадение.
tk_run() {
    local out code label got want
    out="$(cd "$TESTS" && node --input-type=module 2>&1)"
    code=$?
    report "группа случаев отработала без ошибки" "$code" 0
    while IFS= read -r line; do
        [ -n "$line" ] || continue
        case "$line" in
            *'|'*'|'*) IFS='|' read -r label got want <<< "$line"; report "$label" "$got" "$want" ;;
            *) report "строка группы без разделителя" "$line" 'метка|получено|ожидалось' ;;
        esac
    done <<< "$out"
}

# --- SC-AK-2034: меню несёт ключ ветки задачи ------------------------------------------------------
tk_run <<'JS'
import { readFileSync } from 'node:fs';
import { buildModel } from '../assets/checks/flow-model.mjs';
import { holdReason, menuCause, menuOptions } from '../assets/checks/flow-verdict.mjs';

const model = buildModel(new URL('../assets/task-flow/flow.js', import.meta.url).pathname);
const out = (label, got, want) => console.log(`${label}|${got}|${want}`);

// Выражение, которым движок берёт ключ и номер задачи из ветки, читается из его исходника.
const source = readFileSync(new URL('../assets/checks/task-flow-script.mjs', import.meta.url), 'utf8');
const taken = source.match(/const task = branch\?\.match\((\/.+\/)\)\?\.\[1\] \?\? null;/)?.[1] ?? null;
const pattern = taken ? new RegExp(taken.slice(1, -1)) : null;
const taskOf = (branch) => (pattern ? branch.match(pattern)?.[1] ?? null : 'no expression');

const stage = { state: 'этап-идёт', index: 7, reason: null };
const forbidden = (name) => (name === 'measure.session.forbidden' ? 'git-guard-delivery' : false);
const menuOn = (branch) => {
    const text = holdReason(model, stage, null, { cause: menuCause(forbidden), task: taskOf(branch) });
    return text.match(/«отложить [^»]*»/)?.[0] ?? 'no menu';
};

out('menu: SC-AK-2034 — ветка VM-4171-x даёт «отложить VM-4171»', menuOn('VM-4171-x'), '«отложить VM-4171»');
out('menu: SC-AK-2034 — ветка RT-7-x даёт «отложить RT-7», как раньше', menuOn('RT-7-x'), '«отложить RT-7»');
out('menu: SC-AK-2034 — ветка 4171-x без ключа оставляет «отложить RT-N»', menuOn('4171-x'), '«отложить RT-N»');
out('menu: SC-AK-2034 — ветка без номера оставляет «отложить RT-N»', menuOn('feature-x'), '«отложить RT-N»');
out('menu: SC-AK-2034 — без задачи варианты описания не меняются', menuOptions(model.words, null).join(', '), 'отложить RT-N, подскажу путь');
JS

# --- SC-AK-2035: выходы эпика ищут ветки задач по ключу ветки эпика -------------------------------
tk_run <<'JS'
import { gitDouble, treeDouble, hostDouble, ownerDouble } from './flow-doubles.mjs';
import * as epic from '../assets/task-flow/measure/epic.mjs';
import { keyOfBranch } from '../assets/task-flow/measure/epic-text.mjs';

const out = (label, got, want) => console.log(`${label}|${got}|${want}`);
const PLAN = (branch, rows) => [
    '# Эпик', '', `**Эпик:** VM-10 · **Ветка эпика:** \`${branch}\``, '', '| # | Задача | Состояние |', '| --- | --- | --- |',
    ...rows.map(([n, task, state]) => `| ${n} | VM-${task} — задача | ${state} |`), '',
].join('\n');
const ROWS = [['1', 11, 'влито'], ['2', 12, 'идёт'], ['3', 13, 'впереди']];
const card = { 10: { open: true, status: 'in-progress', epic: null, isEpic: true }, 12: { open: true, status: 'in-progress', epic: '10' } };
const run = (cap, { epicBranch = 'VM-10-epic', branch = 'VM-12-flow', rows = ROWS, local = [], host = {}, copyEpic = null } = {}) =>
    String(cap({
        git: gitDouble({ branch, commits: [], local }),
        host: hostDouble({ ...host, issues: { ...card, ...(host.issues ?? {}) } }),
        tree: treeDouble({ 'docs/plans/epic.md': PLAN(epicBranch, rows) }, copyEpic),
        owner: ownerDouble([]),
    })());

out('epic: SC-AK-2035 — ключ ветки VM-10-epic — VM', keyOfBranch('VM-10-epic'), 'VM');
out('epic: SC-AK-2035 — выход 11: ветка VM-13-next следующей задачи на сервере', run(epic.nextTaken, { host: { remote: [{ name: 'VM-13-next', sha: 'n' }] } }), 'true');
out('epic: SC-AK-2035 — выход 11: ветка RT-13-next в дереве VM не засчитана', run(epic.nextTaken, { host: { remote: [{ name: 'RT-13-next', sha: 'n' }] } }), 'false');
out('epic: SC-AK-2035 — выход 12: «влито» без влитого PR, ветка VM-11-x на сервере — не выход', run(epic.mergedMarked, { rows: [['1', 11, 'влито'], ['2', 12, 'идёт']], host: { remote: [{ name: 'VM-11-x', sha: 'x' }] } }), 'false');
const tips = [{ name: 'VM-11-a', sha: 'a' }, { name: 'VM-12-flow', sha: 'b' }, { name: 'VM-13-next', sha: 'c' }];
out('epic: SC-AK-2035 — выход 13: вершины веток VM- в ветке эпика, PR эпика есть', run(epic.finished, { local: tips, host: { landed: { 'VM-10-epic': ['a', 'b', 'c'] }, pulls: { 'VM-10-epic': [{ number: 9, state: 'OPEN', base: 'main', reviewers: [] }] } } }), 'true');
out('epic: SC-AK-2035 — ветка эпика без ключа: ключ текущей ветки VM-12-flow', run(epic.nextTaken, { epicBranch: 'epic-ten', host: { remote: [{ name: 'VM-13-next', sha: 'n' }] } }), 'true');
const ahead13 = [['1', 11, 'влито'], ['2', 12, 'влито'], ['3', 13, 'впереди']];
out('epic: SC-AK-2035 — без ключа у обеих веток ключ берётся из строки «Эпик:» плана', run(epic.nextTaken, { epicBranch: 'epic-ten', branch: 'main', copyEpic: 10, rows: ahead13, host: { remote: [{ name: 'VM-13-next', sha: 'n' }] } }), 'true');
out('epic: SC-AK-2035 — без ключа у обеих веток ветка RT-13-next плана VM не засчитана', run(epic.nextTaken, { epicBranch: 'epic-ten', branch: 'main', copyEpic: 10, rows: ahead13, host: { remote: [{ name: 'RT-13-next', sha: 'n' }] } }), 'false');
out('epic: SC-AK-2035 — выход 12: «влито» при открытом PR ветки VM-11-x — не выход', run(epic.mergedMarked, { rows: [['1', 11, 'влито'], ['2', 12, 'идёт']], local: [{ name: 'VM-11-x', sha: 'x' }], host: { pulls: { 'VM-11-x': [{ number: 4, state: 'OPEN', base: 'VM-10-epic', reviewers: [] }] } } }), 'false');
JS

suite_result "ключ задачи дерева"
