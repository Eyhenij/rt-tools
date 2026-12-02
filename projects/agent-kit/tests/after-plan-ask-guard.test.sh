#!/usr/bin/env bash
# Сценарии SC-AK-2115, SC-AK-2116: днём, когда план ветки одобрен, окно вопроса владельцу отказано, и отказ
# несёт готовую команду решателя на каждый вопрос окна. До одобрения, ночью, без номера задачи и при сломанном
# движке окно проходит эту проверку.
#
# Дерево собирается во временном каталоге: ветка задачи, коммит плана, отметка одобрения и запись разговора
# с ответом владельца — так, как их пишут plan-red и хост. Движок настоящий, из пакета.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "вопрос владельцу после плана"

H="$HOOKS/after-plan-ask-guard.sh"
TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
unset RT_FLOW_ENGINE RT_HANDOFF_DIR RT_FLOW_TRANSCRIPT RT_NIGHT_CALL_LIMIT
export RT_FLOW_RECORDS_HOME="$TMP/records"
T="$TMP/tree"
REC="$RT_FLOW_RECORDS_HOME/$(printf '%s' "$T" | tr '/.' '--')/s.jsonl"

mkdir -p "$T/docs/tasks/RT-1-x" "$(dirname "$REC")"
git -C "$T" init -q -b main
git -C "$T" -c user.name=t -c user.email=t@t commit -q --allow-empty -m base
git -C "$T" update-ref refs/remotes/origin/main HEAD
git -C "$T" checkout -q -b RT-1-x
printf '# Plan\n\n## Stages\n\n### 1. Этап\n\n- **Steps:**\n    1. Шаг\n       Check: `grep -c x f` → >= 1\n' >"$T/docs/tasks/RT-1-x/plan.md"
git -C "$T" add -A && git -C "$T" -c user.name=t -c user.email=t@t commit -q -m plan
PLAN="$(git -C "$T" rev-parse HEAD)"
jq -cn '{uuid:"u1",type:"user",toolUseResult:{answers:{"План RT-1 одобряете?":"Одобряю план RT-1"}},message:{content:[{type:"tool_result",content:"The user answered: \"План RT-1 одобряете?\"=\"Одобряю план RT-1\""}]}}' >"$REC"
approve() { mkdir -p "$T/.git/rt-kit/approval"; jq -n --arg p "$PLAN" --arg r "$REC" '{answer:"Одобряю план RT-1",plan:$p,place:{record:$r,uuid:"u1"}}' >"$T/.git/rt-kit/approval/RT-1-x.json"; }
unapprove() { rm -rf "$T/.git/rt-kit"; }
night() { mkdir -p "$T/.claude/handoff"; printf '# Список к утру\n\nАвтономно до: 2199-01-02T08:00\n' >"$T/.claude/handoff/2198-01-01-ночь.md"; }
day() { rm -rf "$T/.claude"; }

call() { jq -cn --arg d "$T" --arg q "${1:-Какой цвет взять?}" '{session_id:"s",hook_event_name:"PreToolUse",tool_name:"AskUserQuestion",tool_input:{questions:[{question:$q,header:"Выбор",multiSelect:false,options:[{label:"синий"},{label:"белый"}]}]},cwd:$d}'; }
# Ответ проверки: «deny» или «PASS»; причина — в файле $TMP/reason.
decision() {
    local out
    out="$(printf '%s' "$1" | (cd "$T" && CLAUDE_PROJECT_DIR="$T" bash "$H" 2>/dev/null))"
    printf '%s' "$out" | jq -r '.hookSpecificOutput.permissionDecisionReason // empty' >"$TMP/reason" 2>/dev/null
    [ -z "$out" ] && echo PASS || printf '%s' "$out" | jq -r '.hookSpecificOutput.permissionDecision // "deny"'
}
named() { grep -qF -- "$2" "$TMP/reason" && got=названо || got='не названо'; report "SC-AK-2115 — отказ называет $1" "$got" названо; }

day; approve
report "SC-AK-2115 — план одобрен, день: окно отказано" "$(decision "$(call)")" deny
named 'команду решателя с вопросом' "node tools/fork.mjs --question 'Какой цвет взять?'"
named 'варианты окна' "--option 'синий' --option 'белый'"
named 'признак исполнителю' '(--reversible | --kind irreversible|outward|payment)'
named 'цену каждого варианта' "--undo 'синий=<minutes>' --undo 'белый=<minutes>'"
named 'меню конца хода — отсрочка задачи' 'with the deferral as the one option: the task is marked «отложено» in the plan of the epic'
named 'ход для разбора другой задачи' 'switch to the branch of its epic, or to the main branch, and ask there'
named 'отсрочку строкой и дальше' 'is written as a line of the decisions along the way, and the work goes on without it'
named 'запрет вопроса текстом' 'Do not ask the question as text in the chat either'
decision "$(call "Взять 'синий'?")" >/dev/null
named 'вопрос с кавычкой целиком' "--question 'Взять '\\''синий'\\''?'"

unapprove
report "SC-AK-2116 — без отметки одобрения окно проходит" "$(decision "$(call)")" PASS
approve; night
report "SC-AK-2116 — ночью судит ночная проверка, эта пропускает" "$(decision "$(call)")" PASS
day
git -C "$T" checkout -q main
report "SC-AK-2116 — ветка без номера задачи: окно проходит" "$(decision "$(call)")" PASS
git -C "$T" checkout -q RT-1-x
git -C "$T" worktree add -q "$TMP/second" main 2>/dev/null
report "SC-AK-2116 — судится ветка рабочей копии сессии, а не корня" "$(decision "$(call | jq -c --arg d "$TMP/second" '.cwd=$d')")" PASS
mkdir -p "$TMP/outside"
report "SC-AK-2115 — рабочая папка вне репозитория: судится корень, окно отказано" "$(decision "$(call | jq -c --arg d "$TMP/outside" '.cwd=$d')")" deny
git -C "$T" checkout -q --detach && git -C "$TMP/second" checkout -q RT-1-x
report "SC-AK-2115 — корень без задачи, вторая копия на одобренной ветке: отказ" "$(decision "$(call | jq -c --arg d "$TMP/second" '.cwd=$d')")" deny
git -C "$TMP/second" checkout -q main && git -C "$T" checkout -q RT-1-x
printf 'process.exit(3)' >"$TMP/broken.mjs"
report "SC-AK-2116 — сломанный движок пропускает окно" "$(RT_FLOW_ENGINE="$TMP/broken.mjs" decision "$(call)")" PASS
report "SC-AK-2116 — другой инструмент не судится" "$(decision "$(call | jq -c '.tool_name="Bash"')")" PASS

suite_result after-plan-ask-guard
