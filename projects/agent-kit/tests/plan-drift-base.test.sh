#!/usr/bin/env bash
# Сценарии SC-AK-2539 и SC-AK-2540: чтение диффа ролью прячет те же служебные каталоги, которые вердикт
# не судит; ветка стопки судится против родительской ветки, а не против ветки эпика. Своя копия ветки на
# сервере базой не бывает, родитель с правками после ответвления остаётся базой, ветка без стопки судится
# как прежде.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "база ветки и чтение диффа"

TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
export TMPDIR="$TMP/"
G=(git -c user.name=t -c user.email=t@t -c commit.gpgsign=false)
DRIFT="$CHECKS/plan-drift.mjs"

# План задачи: след называет только `src/a.mjs`.
plan_of() {
    printf '# Plan\n\n**Task:** %s · **Branch:** %s\n\n## Decision\n\nNo decision: проба.\n\n## Task footprint\n\n| What | Where |\n| --- | --- |\n| Code (правится) | `src/a.mjs` |\n' "${1%%-[a-z]*}" "$1"
}
commit() { git add -A && "${G[@]}" commit -qm "$1"; }
push() { git update-ref "refs/remotes/origin/$1" "$1"; }
# Ветка задачи от $2 с её планом и правкой файла $3.
task() {
    git checkout -qb "$1" "$2" && mkdir -p "docs/tasks/$1" && plan_of "$1" >"docs/tasks/$1/plan.md"
    printf '# Progress\n\n## Decisions along the way\n' >"docs/tasks/$1/progress.md" && commit "plan $1"
    printf '%s\n' "$1" >>"$3" && commit "edit $1"
}
# Файлы вне плана в вердикте ветки, которая сейчас выбрана.
outside() {
    node --input-type=module -e "
const { runDriftCommand } = await import('$DRIFT');
const out = runDriftCommand('plan-drift-call', [], { root: process.cwd(), holds: () => true, pathFull: () => false, records: () => [] });
console.log(JSON.parse(out.lines.join('\n')).outside.join(' ') || 'нет');" 2>&1
}

R="$TMP/tree" && mkdir -p "$R/src" "$R/docs/plans" && cd "$R" || exit 1
git init -q -b main
printf 'a\n' >src/a.mjs && printf 'old\n' >src/old.mjs
printf '# Эпик\n\n**Эпик:** RT-2 · **Ветка эпика:** `RT-2-epic`\n\n| # | Задача | Состояние |\n| --- | --- | --- |\n| 1 | RT-3 — родитель | впереди |\n| 2 | RT-4 — ребёнок | впереди |\n' >docs/plans/e.md
commit base && push main
git checkout -qb RT-2-epic && push RT-2-epic

# --- SC-AK-2540 — ветка стопки судится против родительской ветки -------------------------------------
task RT-3-parent RT-2-epic src/old.mjs && push RT-3-parent
task RT-4-child RT-3-parent src/a.mjs
report "SC-AK-2540 — файл родителя не назван вне плана ребёнка" "$(outside)" нет
printf 'x\n' >src/x.mjs && commit "x вне плана" && push RT-4-child
report "SC-AK-2540 — своя копия на сервере не база: файл вне плана назван" "$(outside)" src/x.mjs
git checkout -q RT-3-parent && printf 'later\n' >>src/old.mjs && commit "правка родителя после ответвления" && push RT-3-parent
git checkout -q RT-4-child
report "SC-AK-2540 — родитель с правкой после ответвления остаётся базой" "$(outside)" src/x.mjs
# Ребёнок, взятый от родителя и отправленный, базой родителя не бывает: он содержит его голову.
git checkout -q RT-3-parent && printf 'y\n' >src/y.mjs && commit "y вне плана родителя" && push RT-3-parent
git checkout -qb RT-4-grandchild && push RT-4-grandchild && git checkout -q RT-3-parent
report "SC-AK-2540 — отправленный ребёнок не база родителя: файлы вне плана названы" "$(outside)" "src/old.mjs src/y.mjs"
printf 'fix\n' >>src/y.mjs && commit "правка родителя после ребёнка"
report "SC-AK-2540 — правка родителя после ребёнка: ребёнок по-прежнему не база" "$(outside)" "src/old.mjs src/y.mjs"
git checkout -q RT-4-child

# Ветка без стопки: от главной, главная ушла вперёд.
git checkout -q main && printf 'main\n' >>src/old.mjs && commit "главная вперёд" && git checkout -q -b RT-5-solo HEAD~1
mkdir -p docs/tasks/RT-5-solo && plan_of RT-5-solo >docs/tasks/RT-5-solo/plan.md && printf '# Progress\n' >docs/tasks/RT-5-solo/progress.md && commit "plan RT-5-solo"
printf 'solo\n' >>src/a.mjs && commit "edit RT-5-solo" && git update-ref refs/remotes/origin/main main
report "SC-AK-2540 — ветка без стопки после ухода главной: правки главной не названы" "$(outside)" нет

# --- SC-AK-2546 — ветка без своего плана судится против родителя на HEAD -------------------------------
# Текст отказа вердикта ветки, которая сейчас выбрана, или «нет».
fault() {
    node --input-type=module -e "
const { driftFault } = await import('$DRIFT');
console.log(driftFault({ root: process.cwd(), holds: () => true, pathFull: () => false, records: () => [] }, '$1').text || 'нет');" 2>&1
}
git checkout -q RT-3-parent && push RT-3-parent && git checkout -qb RT-4-fresh
report "SC-AK-2546 — ветка без плана, родитель на HEAD: файлы родителя не названы" "$(fault RT-4-fresh)" нет
printf 'f\n' >src/f.mjs && commit "код до плана"
report "SC-AK-2546 — код до плана назван против родителя" "$(fault RT-4-fresh)" 'план не одобрен: src/f.mjs — план задачи, роли и окно до кода'
git checkout -qb RT-3-ahead && printf 'z\n' >src/z.mjs && commit "ребёнок впереди" && push RT-3-ahead && git checkout -q RT-4-fresh
report "SC-AK-2546 — ребёнок впереди HEAD не база" "$(fault RT-4-fresh)" 'план не одобрен: src/f.mjs — план задачи, роли и окно до кода'

# --- SC-AK-2539 — чтение роли прячет служебные каталоги вердикта --------------------------------------
git checkout -q RT-4-child
printf 'p\n' >docs/plans/findings.md && mkdir -p .claude/rt-kit && printf 'a\n' >.claude/rt-kit/assignments.md && printf 'b\n' >>src/a.mjs && commit "служебные и код"
read_text() {
    node --input-type=module -e "
import { spawnSync } from 'node:child_process';
const { diffReadOf } = await import('$DRIFT');
const git = (args) => { const r = spawnSync('git', args, { encoding: 'utf8' }); return r.status === 0 ? r.stdout : null; };
console.log(diffReadOf(git, { text: '# Plan', hash: 'h' }, 'RT-3-parent').parts.join(''));" 2>&1
}
TEXT="$(read_text)"
report "SC-AK-2539 — код в чтении стоит" "$(grep -c '^+++ b/src/a.mjs' <<<"$TEXT")" 1
report "SC-AK-2539 — docs/plans в чтении не стоит" "$(grep -c 'docs/plans/' <<<"$TEXT")" 0
report "SC-AK-2539 — список назначений в чтении не стоит" "$(grep -c 'assignments.md' <<<"$TEXT")" 0

suite_result "база ветки и чтение диффа"
