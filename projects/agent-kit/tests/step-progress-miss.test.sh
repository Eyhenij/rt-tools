#!/usr/bin/env bash
# Сценарии SC-AK-2543 и SC-AK-2544: команда `step N.M` отказывает, пока в progress на диске стоит раздел
# передачи прошлой сессии, и пока ни одна закоммиченная версия progress после плана не несёт ровно одну
# отметку `[>]`; чтение диффа ролью отказывает при разделе передачи в progress на HEAD. Отказ называет,
# как пройти; `step --done` и форма без промаха идут как раньше.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "отметки и раздел передачи в progress"

TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
export TMPDIR="$TMP/"
G=(git -c user.name=t -c user.email=t@t -c commit.gpgsign=false)
ENGINE="$CHECKS/task-flow-script.mjs"
B=RT-7-miss
F="docs/tasks/$B"

commit() { git add -A && "${G[@]}" commit -qm "$1"; }
# The progress of the two steps with the marks given, `$2` an extra section at its end.
progress() { printf '# Ход работы\n\n## Шаги\n\n- [%s] 1.1 Сказать\n- [%s] 1.2 Повторить\n%b' "${1:0:1}" "${1:1:1}" "${2:-}" >"$F/progress.md"; }
step() { node "$ENGINE" step "$@" 2>&1; }

R="$TMP/tree" && mkdir -p "$R" && cd "$R" || exit 1
git init -q -b main && "${G[@]}" commit -q --allow-empty -m start && git update-ref refs/remotes/origin/main HEAD
git checkout -qb "$B" && mkdir -p "$F"
printf '# Plan\n\n**Task:** RT-7 · **Branch:** %s\n\n## Decision\n\nNo decision: проба.\n\n## Task footprint\n\n| What | Where |\n| --- | --- |\n| Code (правится) | `src/a.mjs` |\n\n## Stages\n\n### 1. Первый\n\n- **Steps:**\n    1. Сказать\n       Check: `echo раз` → `раз`\n    2. Повторить\n       Check: `echo два` → `два`\n' "$B" >"$F/plan.md"
commit plan
MOVE='commit the progress with the first step at `\[>\]`, then measure'

# --- SC-AK-2544 — ни одна закоммиченная версия не несёт ровно одну `[>]` ----------------------------
progress '> '
report "SC-AK-2544 — progress только на диске: отказ называет, как пройти" "$(step 1.1 | grep -c "^step: no committed version.*$MOVE")" 1
progress 'xx' && commit 'all done'
report "SC-AK-2544 — закоммичены только [x]: отказ" "$(step 1.1 | grep -c "$MOVE")" 1
progress '  ' && commit 'none begun'
report "SC-AK-2544 — закоммичены только [ ]: отказ" "$(step 1.1 | grep -c "$MOVE")" 1
report "SC-AK-2544 — step --done не судит отметки" "$(step --done | grep -c "$MOVE")" 0
progress '> ' && commit 'first begun'
progress 'xx' && commit 'all done again'
report "SC-AK-2544 — есть версия с одной [>], позже все [x]: шаг меряется" "$(step 1.1)" 'ожидалось `раз` · получено раз · совпало'

# --- SC-AK-2543 — раздел передачи в progress -------------------------------------------------------
progress 'x>' '\n## Handover of the session\n\nчто было\n'
report "SC-AK-2543 — раздел «Handover of the session» на диске: отказ шага" \
    "$(step 1.2 | grep -c '^step: the progress holds the section «Handover of the session» of a past session: .*remove it from the progress, commit, then repeat$')" 1
progress 'x>' '\n## Передача захода\n\nчто было\n'
report "SC-AK-2543 — раздел «Передача захода» на диске: отказ шага" "$(step 1.2 | grep -c '«Передача захода»')" 1
progress 'x>' '\n## Решения по ходу\n\n- нет\n'
report "SC-AK-2543 — без раздела передачи: шаг меряется как раньше" "$(step 1.2)" 'ожидалось `два` · получено два · совпало'

# plan-diff-read судит progress на HEAD, а не на диске.
read_diff() { node "$ENGINE" plan-diff-read 2>&1 | head -1; }
progress 'x>' '\n## Handover of the session\n\nчто было\n' && commit handover
report "SC-AK-2543 — чтение диффа при разделе передачи на HEAD: отказ" \
    "$(read_diff | grep -c '^plan-diff-read: the progress holds the section «Handover of the session»')" 1
progress 'x>' && commit 'handover removed'
report "SC-AK-2543 — чтение диффа без раздела на HEAD: части диффа" "$(read_diff | grep -c '^DIFF-SHA256 ')" 1

suite_result "отметки и раздел передачи в progress"
