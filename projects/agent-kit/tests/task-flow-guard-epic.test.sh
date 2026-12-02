#!/usr/bin/env bash
# Сценарии SC-AK-2077 и SC-AK-2078: на ветке эпика гард замысла не велит собирать папку задачи.
#
# Правило запрещает папку задачи на ветке эпика: там лежат план эпика и слияния задач. Отказ, который
# велит собрать папку, не оставляет законного хода. Ветку эпика называет строка плана эпика в каталоге
# планов из настроек проверок; ветка, которую план не называет, судится как прежде.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "гард замысла на ветке эпика"

COMP='libs/site/x/ui/src/lib/a.component.ts'
OTHER='libs/site/x/ui/src/lib/b.component.ts'
EPIC="$(fixture_repo_branched main RT-50-epic)"
trap 'rm -rf "$EPIC"' EXIT
unset RT_PLANS_DIR

# Причина отказа на правку файла; $3 — значение каталога планов в настройках проверок, если оно задано.
reason_at() {
    if [ "$#" -ge 3 ]; then
        mkdir -p "$1/.claude/rt-kit"
        jq -n --arg d "$3" '{plansDir:$d}' > "$1/.claude/rt-kit/checks.json"
    fi
    jq -n --arg f "$1/$2" --arg d "$1" '{session_id:"tests",tool_name:"Edit",tool_input:{file_path:$f},cwd:$d}' \
        | CLAUDE_PROJECT_DIR="$1" "$HOOKS/task-flow-guard.sh" 2>/dev/null \
        | jq -r '.hookSpecificOutput.permissionDecision + " " + (.hookSpecificOutput.permissionDecisionReason // "")' 2>/dev/null
    rm -f "$1/.claude/rt-kit/checks.json"
}
count_in() { printf '%s' "$1" | grep -oF -- "$2" | wc -l | tr -d ' '; }
case_of() { report "SC-AK-$1" "$2" "$3"; }

fixture_commit "$EPIC" docs/plans/epic.md "$(printf '# Эпик\n\n**Эпик:** RT-50 · **Ветка эпика:** `RT-50-epic`\n')" 'docs: план эпика'

r="$(reason_at "$EPIC" "$COMP")"
case_of '2077 — на ветке эпика правка кода отбивается' "$(count_in "$r" 'deny BLOCKED by task-flow')" 1
case_of '2077 — отказ называет ветку эпика' "$(count_in "$r" "'RT-50-epic' is the branch of an epic")" 1
case_of '2077 — отказ называет задачу эпика по номеру из имени ветки' "$(count_in "$r" 'npm run task:new -- --epic-of 50')" 1
case_of '2077 — отказ велит сначала закончить слияние в ветку эпика' "$(count_in "$r" 'A merge into it that stands is finished and committed first')" 1
case_of '2077 — отказ не велит собирать папку копией образца' "$(count_in "$r" 'cp -r')" 0

r="$(reason_at "$EPIC" "$COMP" 'docs/plans')"
case_of '2077 — каталог планов из настроек проверок узнаёт ветку эпика' "$(count_in "$r" 'is the branch of an epic')" 1
r="$(reason_at "$EPIC" "$COMP" '')"
case_of '2077 — пустой каталог планов в настройках проверок: отказ прежний' "$(count_in "$r" 'cp -r')" 1
r="$(reason_at "$EPIC" "$COMP" 'docs/nowhere')"
case_of '2077 — без плана в каталоге планов отказ прежний' "$(count_in "$r" 'cp -r')" 1

fixture_commit "$EPIC" docs/plans/epic.md "$(printf '# Эпик\n\n**Branch:** RT-50-epic\n')" 'docs: план эпика другим написанием'
r="$(reason_at "$EPIC" "$COMP")"
case_of '2077 — написание строки, которое читает команда задачи, тоже узнаётся' "$(count_in "$r" 'is the branch of an epic')" 1
fixture_commit "$EPIC" docs/plans/epic.md "$(printf '# Эпик\n\n**Epic branch:** `RT-50-epic`\n')" 'docs: план эпика чужим написанием'
r="$(reason_at "$EPIC" "$COMP")"
case_of '2077 — написание, которого команда задачи не читает, не узнаётся' "$(count_in "$r" 'is the branch of an epic')" 0
fixture_commit "$EPIC" docs/plans/epic.md "$(printf '# Эпик\n\n**Ветка эпика:** `RT-50-epic.2`\n')" 'docs: план ветки с точкой'
r="$(reason_at "$EPIC" "$COMP")"
case_of '2077 — имя с точкой после имени ветки — другая ветка' "$(count_in "$r" 'is the branch of an epic')" 0
fixture_commit "$EPIC" docs/plans/epic.md "$(printf '# Эпик\n\n**Ветка эпика:** `RT-50-epic-old`\n')" 'docs: план другой ветки'
r="$(reason_at "$EPIC" "$COMP")"
case_of '2077 — имя, которое лишь начинает имя другой ветки, не узнаётся' "$(count_in "$r" 'is the branch of an epic')" 0
fixture_commit "$EPIC" docs/plans/epic.md "$(printf '# Эпик\n\n**Ветка эпика:** `RT-50-epic`\n')" 'docs: план эпика'

# Случай записи приёмника: главная вливается в ветку эпика, и слияние стоит на конфликте.
git -C "$EPIC" checkout -q main
fixture_commit "$EPIC" "$OTHER" 'export class B {}' 'feat: соседний файл'
fixture_commit "$EPIC" "$COMP" 'export class A { main = 1; }' 'feat: правка в главной'
git -C "$EPIC" checkout -q RT-50-epic
fixture_commit "$EPIC" "$COMP" 'export class A { epic = 1; }' 'feat: слияние задачи эпика'
git -C "$EPIC" -c user.name=probe -c user.email=probe@example.com -c commit.gpgsign=false \
    merge -q main --no-edit >/dev/null 2>&1
case_of '2077 — файл в конфликте слияния на ветке эпика правится, как прежде' "$(reason_at "$EPIC" "$COMP" | wc -c | tr -d ' ')" 0
r="$(reason_at "$EPIC" "$OTHER")"
case_of '2077 — файл вне конфликта в том же слиянии получает ход ветки эпика' "$(count_in "$r" 'committed first')" 1
git -C "$EPIC" merge --abort >/dev/null 2>&1

git -C "$EPIC" checkout -q -b RT-51-task
r="$(reason_at "$EPIC" "$COMP")"
case_of '2078 — ветка, которую план не называет, получает прежний отказ' "$(count_in "$r" 'cp -r')" 1
case_of '2078 — в прежнем отказе нет слов о ветке эпика' "$(count_in "$r" 'is the branch of an epic')" 0

suite_result "гард замысла на ветке эпика"
