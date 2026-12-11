#!/usr/bin/env bash
# Сценарий SC-AK-2566: отправка, которой не хватает одного лишь ответа роли на этот итог, отказана
# кодом ожидания; другой отказ, один или рядом с ожиданием, остаётся отказом с кодом 1.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "план и ветка: ответ роли ещё не пришёл"

TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
export TMPDIR="$TMP/"
G=(git -c user.name=t -c user.email=t@t -c commit.gpgsign=false)
R="$TMP/tree"

# Дерево: главная, ветка с коммитом плана и коммитом кода в файле следа.
(
    mkdir -p "$R/src" && cd "$R" || exit 1
    git init -q -b main
    printf 'a\n' >src/a.mjs
    git add -A && "${G[@]}" commit -qm base && git update-ref refs/remotes/origin/main HEAD
    git checkout -qb RT-1-probe && mkdir -p docs/tasks/RT-1-probe
    cat >docs/tasks/RT-1-probe/plan.md <<'EOF'
# Plan

**Task:** RT-1 · **Branch:** RT-1-probe

## Task footprint

| What | Where |
| --- | --- |
| Code (правится) | `src/a.mjs` |
EOF
    printf '# Progress\n' >docs/tasks/RT-1-probe/progress.md
    git add -A && "${G[@]}" commit -qm plan
    printf 'a2\n' >src/a.mjs && git add -A && "${G[@]}" commit -qm code
)

# Код отправки: $1 — последнее слово ответа роли (match, drift или none — роли нет) либо чтение, которое не
# засчитано: going — ход роли не кончился, stale — ответ о прежнем диффе, part — прочитана часть, piped — конвейер.
push_code() {
    (cd "$R" && node --input-type=module -e "
const { runDriftCommand } = await import('$CHECKS/plan-drift.mjs');
const ctx = { root: process.cwd(), holds: () => true, pathFull: () => false };
const read = runDriftCommand('plan-diff-read', [], ctx).lines;
const [, diff, hash] = read[0].split(' ');
const way = '$1';
const said = way === 'stale' ? 'c'.repeat(64) : diff;
const command = 'node tools/task-flow-script.mjs plan-diff-read' + (way === 'piped' ? ' | cat' : '');
const output = way === 'part' ? read[0].replace(/ 1\/1$/, ' 1/2') : read.join('\n').replaceAll(diff, said);
const answer = way === 'going' ? '' : 'PLAN-DIFF ' + said + ' ' + hash + ' ' + (way === 'drift' ? 'drift' : 'match');
const records = way === 'none' ? [] : [{ agentType: 'qa-engineer', finished: way !== 'going', calls: [{ command, output }], answer }];
console.log(runDriftCommand('plan-drift-call', ['--push'], { ...ctx, records: () => records }).code.toString());" 2>&1)
}

report "SC-AK-2566 — ответа роли нет — код ожидания" "$(push_code none)" 8
report "SC-AK-2566 — чтение роли ещё идёт — код ожидания" "$(push_code going)" 8
report "SC-AK-2566 — ответ о прежнем диффе — код ожидания" "$(push_code stale)" 8
report "SC-AK-2566 — прочитаны не все части — код ожидания" "$(push_code part)" 8
report "SC-AK-2566 — чтение через конвейер — код ожидания" "$(push_code piped)" 8
report "SC-AK-2566 — роль нашла правку мимо плана — прежний код" "$(push_code drift)" 1
report "SC-AK-2566 — роль нашла совпадение — проход" "$(push_code match)" 0
(cd "$R" && printf 'b\n' >src/b.mjs && git add -A && "${G[@]}" commit -qm outside)
report "SC-AK-2566 — ответа нет, а файл вне плана — прежний код" "$(push_code none)" 1

suite_result "план и ветка: ответ роли ещё не пришёл"
