#!/usr/bin/env bash
# Сценарии SC-AK-2708…SC-AK-2712: ветка эпика в дереве, где папка задачи лежит только на диске
# (`flow.taskFolder: "workcopy"`), и база ветки из профиля дерева. План влитой задачи держит замороженная
# копия рядом с отметкой одобрения; история такого дерева плана не несёт.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "план и ветка: папка в рабочей копии"

TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
export TMPDIR="$TMP/"
G=(git -c user.name=t -c user.email=t@t -c commit.gpgsign=false)
DRIFT="$CHECKS/plan-drift.mjs"
FROZEN="$ASSETS/task-flow/source/frozen.mjs"

commit_all() { git add -A && "${G[@]}" commit -qm "${1:-code}"; }
field() { printf '%s' "$1" | tail -1 | jq -r "$2" 2>/dev/null || echo 'не JSON'; }
names() { printf '%s' "$1" | tail -1 | jq -r '.text // ""' 2>/dev/null | grep -qF -- "$2" && echo названо || echo 'не названо'; }
# Вердикт команды на ветке, выписанной в дереве $1.
drift() {
    (cd "$1" && node --input-type=module -e "
const { runDriftCommand } = await import('$DRIFT');
console.log(runDriftCommand('plan-drift-call', process.argv.slice(1), { root: process.cwd(), holds: () => true, pathFull: () => false, records: () => [] }).lines.join('\n'));" -- "${@:2}" 2>&1)
}

# Дерево $1 с блоком `flow` из $2 и ветка эпика, где хук уже стоит.
epic() {
    mkdir -p "$1/src" "$1/.claude/hooks" "$1/docs/plans" && cd "$1" && git init -q -b main &&
        printf '%s\n' "$2" >.claude/rt-kit.json && printf 'a\n' >src/a.mjs && printf 'h\n' >"$1/.claude/hooks/plan-drift-stop.sh" &&
        printf '# Эпик\n\n**Ветка эпика:** `RT-1-epic`\n' >docs/plans/e.md && commit_all base &&
        git update-ref refs/remotes/origin/main HEAD && git checkout -qb RT-1-epic
}
# Одобрение ветки $1 как его пишет `plan-red`: след называет $2, голова — $3 или HEAD.
approve() {
    (cd "$PWD" && B="$1" NAMED="$2" HEAD_AT="${3:-$(git rev-parse HEAD)}" DIR="$TMP/folder" node --input-type=module -e "
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
const { freeze } = await import('$FROZEN');
const { marksDir, open } = await import('$ASSETS/task-flow/source/marks.mjs');
const { B, NAMED, HEAD_AT, DIR } = process.env;
rmSync(DIR, { recursive: true, force: true });
mkdirSync(DIR, { recursive: true });
writeFileSync(DIR + '/plan.md', '# Plan\n\n## Task footprint\n\n| What | Where |\n| --- | --- |\n| Code (edited) | \`' + NAMED + '\` |\n');
open().writeApproval(B, { answer: 'Одобряю план', branch: B, head: HEAD_AT, files: freeze(marksDir(), B, DIR) });")
}
# Задача: ветка $1 от эпика, одобрение следа $2, коммит файла $3 с текстом $4, слияние с текстом $5.
task() {
    git checkout -q RT-1-epic && git checkout -qb "$1" && approve "$1" "$2" &&
        printf '%s\n' "$1" >"$3" && commit_all "$4" && merged "$1" "$5"
}
merged() { git checkout -q RT-1-epic && "${G[@]}" merge -q --no-ff --no-edit "$1" -m "$2"; }
WORKCOPY='{"flow":{"taskFolder":"workcopy"}}'
TYPED='{"flow":{"taskFolder":"workcopy","branch":"type/key-number"}}'
GONE='не называет задачу с планом'

# --- SC-AK-2708 — слияние задачи с одобренным планом проходит ---------------------------------------
R="$TMP/a1"
(epic "$R" "$WORKCOPY" && task RT-7-probe src/p.mjs src/p.mjs code "Merge branch 'RT-7-probe' into RT-1-epic")
report "SC-AK-2708 — ветка RT-7-probe, слияние называет ветку — проход" "$(field "$(drift "$R")" .refuse)" false
(cd "$R" && task RT-8-key src/k.mjs src/k.mjs code "[RT-8] Задача (#9)")
report "SC-AK-2708 — слияние кнопкой называет ключ — проход" "$(field "$(drift "$R")" .refuse)" false
R="$TMP/a2"
(epic "$R" "$TYPED" && task fix/AB-1 src/p.mjs src/p.mjs code "Merge pull request #9 from Owner/fix/AB-1")
report "SC-AK-2708 — ветка fix/AB-1 после имени владельца — проход" "$(field "$(drift "$R")" .refuse)" false
(cd "$R" && task fix/AB-2 src/q.mjs src/q.mjs code "AB-2: задача")
report "SC-AK-2708 — ветка fix/AB-2, ключ в заголовке — проход" "$(field "$(drift "$R")" .refuse)" false

# --- SC-AK-2709 — слияние, под которое одобренного плана нет, отказано -------------------------------
# Дерево с одной влитой задачей по ключу RT-7, одобрение следа src/p.mjs.
fresh() { (epic "$1" "$WORKCOPY" && task RT-7-probe src/p.mjs src/p.mjs code "$2"); }
R="$TMP/b1" && fresh "$R" "[RT-7] Задача" && rm "$R/.git/rt-kit/approval/RT-7-probe.json"
out="$(drift "$R")"
report "SC-AK-2709 — отметки нет — отказ" "$(names "$out" "$GONE")" названо
report "SC-AK-2709 — отметки нет — причина названа" "$(names "$out" 'одобренного плана RT-7 на этой машине нет')" названо
R="$TMP/b2" && fresh "$R" "[RT-7] Задача" && printf '| More | `src/z.mjs` |\n' >>"$R/.git/rt-kit/approval/RT-7-probe/plan.md"
report "SC-AK-2709 — копия правлена — отказ" "$(names "$(drift "$R")" "$GONE: замороженная копия плана ветки RT-7-probe правлена")" названо
R="$TMP/b3" && fresh "$R" "[RT-7] Задача"
(cd "$R" && git checkout -q -b elsewhere main && printf 'e\n' >src/e.mjs && commit_all && git checkout -q RT-1-epic && approve RT-7-probe src/p.mjs "$(git rev-parse elsewhere)")
report "SC-AK-2709 — голова одобрения не на стороне задачи — отказ" "$(names "$(drift "$R")" "$GONE: голова одобрения ветки RT-7-probe")" названо
R="$TMP/b4" && fresh "$R" "[RT-7] Задача"
(cd "$R" && printf '{"branch":"RT-7-epic","head":"%s"}' "$(git rev-parse main)" >.git/rt-kit/approval/RT-7-epic.json)
report "SC-AK-2709 — отметка эпика без файлов под ключ не подходит — проход" "$(field "$(drift "$R")" .refuse)" false
(cd "$R" && approve RT-7-again src/p.mjs "$(git rev-parse main)")
report "SC-AK-2709 — по ключу подходят две отметки — отказ" "$(names "$(drift "$R")" "$GONE: под ключ RT-7 одобрены две ветки")" названо
R="$TMP/b8" && fresh "$R" "Merge branch 'RT-7-probe' into RT-1-epic"
(cd "$R" && approve RT-7-again src/q.mjs "$(git rev-parse main)")
report "SC-AK-2708 — отметок под ключ две, слияние называет ветку — проход" "$(field "$(drift "$R")" .refuse)" false
R="$TMP/b5" && fresh "$R" $'Слияние задачи\n\nСм. RT-7'
report "SC-AK-2709 — ключ только в теле слияния — отказ" "$(names "$(drift "$R")" "$GONE: ключа задачи нет в заголовке")" названо
# Задача RT-9 без одобрения, в слиянии названа и чужая одобренная RT-7: план чужой задачи слияние не пропускает.
n=0
for text in '[RT-9] продолжение RT-7 (#3)' "Merge branch 'RT-9-next' into RT-7-probe" $'[RT-9] задача\n\nпосле RT-7-probe'; do
    n=$((n + 1)) R="$TMP/b6$n" && fresh "$R" "[RT-7] Задача"
    (cd "$R" && git checkout -q -b RT-9-next && printf 'more\n' >src/p.mjs && commit_all && merged RT-9-next "$text")
    report "SC-AK-2709 — слияние называет и чужую задачу, вид $n — отказ" "$(names "$(drift "$R")" "$GONE: одобренного плана RT-9")" названо
done
R="$TMP/b7" && fresh "$R" "[RT-7] Задача после RT-9"
(cd "$R" && approve RT-9-next src/q.mjs "$(git rev-parse main)")
report "SC-AK-2709 — первый ключ заголовка называет задачу — проход" "$(field "$(drift "$R")" .refuse)" false

# --- SC-AK-2710 — файл вне одобренного плана отказан с ключом задачи ---------------------------------
R="$TMP/c1"
(epic "$R" "$TYPED" && task fix/AB-1 src/p.mjs src/out.mjs code "Merge branch 'fix/AB-1'")
report "SC-AK-2710 — файл вне плана — отказ с ключом" "$(names "$(drift "$R")" 'AB-1: src/out.mjs')" названо

# --- SC-AK-2711 — файл, добавленный строкой коммита задачи, проходит ---------------------------------
R="$TMP/d1"
(epic "$R" "$WORKCOPY" && task RT-7-probe src/p.mjs src/out.mjs $'code\n\n- **Файл добавлен:** `src/out.mjs` — нужен для случая' "[RT-7] Задача")
report "SC-AK-2711 — строка «Файл добавлен» в коммите задачи — проход" "$(field "$(drift "$R")" .refuse)" false
R="$TMP/d2"
(epic "$R" "$WORKCOPY" && task RT-7-probe src/p.mjs src/out.mjs code $'[RT-7] Задача\n\n- **Файл добавлен:** `src/out.mjs` — нужен')
report "SC-AK-2711 — строка только в тексте слияния — отказ" "$(names "$(drift "$R")" 'RT-7: src/out.mjs')" названо

R="$TMP/d3"
(epic "$R" "$WORKCOPY" && task RT-7-probe src/p.mjs src/out.mjs $'code\n\n- **Файл добавлен:** `src/out.mjs` —\n  нужен для случая' "[RT-7] Задача")
report "SC-AK-2711 — причина строки перенесена — проход" "$(field "$(drift "$R")" .refuse)" false
# Ветка задачи перед отправкой: строка лишь в ходе работы на диске уйдёт вместе с папкой.
R="$TMP/d4"
(epic "$R" "$WORKCOPY" && git checkout -q main && git checkout -qb RT-7-probe && approve RT-7-probe src/p.mjs && printf 'o\n' >src/out.mjs && commit_all &&
    mkdir -p docs/tasks/RT-7-probe && cp .git/rt-kit/approval/RT-7-probe/plan.md docs/tasks/RT-7-probe/ &&
    printf '# Progress\n\n- **Файл добавлен:** `src/out.mjs` — нужен\n' >docs/tasks/RT-7-probe/progress.md)
report "SC-AK-2711 — строка хода работы на диске, отправки нет — проход" "$(field "$(drift "$R")" .refuse)" false
report "SC-AK-2711 — строка лишь на диске при отправке — отказ" "$(drift "$R" --push | grep -c 'только ходом работы на диске: src/out.mjs')" 1
(cd "$R" && "${G[@]}" commit -q --allow-empty -m $'added\n\n- **Файл добавлен:** `src/out.mjs` — нужен')
report "SC-AK-2711 — строка в коммите при отправке — снято" "$(drift "$R" --push | grep -c 'только ходом работы на диске')" 0

# --- SC-AK-2712 — база ветки берётся из профиля дерева ----------------------------------------------
R="$TMP/e1"
(
    mkdir -p "$R/src" "$R/.claude" && cd "$R" && git init -q -b main && printf '{"flow":{"base":"develop"}}\n' >.claude/rt-kit.json &&
        printf 'a\n' >src/a.mjs && commit_all base && git update-ref refs/remotes/origin/main HEAD &&
        git checkout -qb develop && printf 'd\n' >src/d.mjs && commit_all dev && git update-ref refs/remotes/origin/develop HEAD &&
        git checkout -qb RT-7-probe && mkdir -p docs/tasks/RT-7-probe &&
        printf '# Plan\n\n## Task footprint\n\n| What | Where |\n| --- | --- |\n| Code (edited) | `src/p.mjs` |\n' >docs/tasks/RT-7-probe/plan.md && commit_all plan &&
        printf 'p\n' >src/p.mjs && commit_all
)
out="$(drift "$R")"
report "SC-AK-2712 — файл базы develop не файл задачи — проход" "$(names "$out" src/d.mjs),$(field "$out" .refuse)" 'не названо,false'
(cd "$R" && printf 'x\n' >src/x.mjs && commit_all)
report "SC-AK-2712 — свой файл вне плана — отказ" "$(names "$(drift "$R")" src/x.mjs)" названо
(cd "$R" && git checkout -q develop && printf 'l\n' >src/l.mjs && commit_all)
report "SC-AK-2712 — сама база планом не судится" "$(field "$(drift "$R")" .refuse)" false

# Ветка эпика от develop, что впереди main: её слияние в эпик — не слияние задачи, её коммиты — не коммиты эпика.
R="$TMP/e2"
(epic "$R" '{"flow":{"taskFolder":"workcopy","base":"develop"}}' && printf 'o\n' >src/ahead.mjs && commit_all ahead && git update-ref refs/remotes/origin/develop HEAD &&
    task RT-7-probe src/p.mjs src/p.mjs code "[RT-7] Задача" &&
    git checkout -q -b develop origin/develop && printf 'd\n' >src/d.mjs && commit_all dev && git update-ref refs/remotes/origin/develop HEAD &&
    merged develop 'Merge develop into RT-1-epic')
report "SC-AK-2712 — слияние базы develop в ветку эпика — проход" "$(field "$(drift "$R")" .refuse)" false

# Задача от вершины эпика, куда develop влит, но не отправлен: файлы develop не её.
R="$TMP/e3"
(epic "$R" '{"flow":{"base":"develop"}}' && git update-ref refs/remotes/origin/develop HEAD &&
    for n in 1 2 3 4; do printf '%s\n' "$n" >"docs/plans/$n.md" && commit_all "plan $n"; done && git update-ref refs/remotes/origin/RT-1-epic HEAD &&
    git checkout -q -b develop origin/develop && printf 'd\n' >src/d.mjs && commit_all dev && git update-ref refs/remotes/origin/develop HEAD &&
    merged develop 'Merge develop into RT-1-epic' && git checkout -qb RT-7-probe && mkdir -p docs/tasks/RT-7-probe &&
    printf '# Plan\n\n## Task footprint\n\n| What | Where |\n| --- | --- |\n| Code (edited) | `src/p.mjs` |\n' >docs/tasks/RT-7-probe/plan.md && commit_all plan &&
    printf 'p\n' >src/p.mjs && commit_all)
report "SC-AK-2712 — develop влит в эпик, но не отправлен — проход" "$(field "$(drift "$R")" .refuse)" false

suite_result "план и ветка: папка в рабочей копии"
