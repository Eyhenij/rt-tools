#!/usr/bin/env bash
# Сценарии вложения правил шага: вслед за прошедшим вызовом на ветке задачи приходят правила начала и
# правила измеренного шага, каждое один раз, в пределе хоста; замер идёт в фоне.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "правила шага"

TASK="$(fixture_repo RT-1-x)"
MAIN="$(fixture_repo main)"
WORK_TMP="$(mktemp -d)"
trap 'rm -rf "$TASK" "$MAIN" "$WORK_TMP"' EXIT
export TMPDIR="$WORK_TMP/" CLAUDE_PROJECT_DIR="$TASK" RT_START_RULES=task-delivery-loop
GATE="$WORK_TMP/claude-skill-gate"
ENGINE="$WORK_TMP/engine.mjs"
export RT_FLOW_ENGINE="$ENGINE"

# Правило $2 из $3 знаков в дереве $1.
rule() { mkdir -p "$1/.claude/skills/$2" && { printf 'ПРАВИЛО %s\n' "$2"; head -c "${3:-10}" /dev/zero | tr '\0' 'x'; printf '\n'; } > "$1/.claude/skills/$2/SKILL.md"; }
for dir in "$TASK" "$MAIN"; do for name in task-flow task-delivery-loop task-flow-start task-flow-plan; do rule "$dir" "$name"; done; done
# Движок отвечает строками $@ и считает свои вызовы.
engine() { { printf 'import { appendFileSync } from "node:fs";\nappendFileSync("%s", "x");\n' "$WORK_TMP/asked"; printf 'console.log("%s");\n' "$@"; } > "$ENGINE"; }
engine_dead() { printf 'process.exit(1);\n' > "$ENGINE"; }
asked() { [ -f "$WORK_TMP/asked" ] && wc -c < "$WORK_TMP/asked" | tr -d ' ' || echo 0; }
fresh() { wait_engine; rm -rf "$GATE" "$WORK_TMP/asked" "$TASK/.claude/rt-kit"; }
# Ждёт конца замера в фоне: отметка занятого замера снята.
wait_engine() { local i=0; while [ -d "$GATE/s1.step-busy" ] && [ "$i" -lt 100 ]; do sleep 0.1; i=$((i + 1)); done; }

# Вход прошедшего вызова: инструмент, его ввод, копия.
call() {
    local given="${2:-}"
    [ -n "$given" ] || given='{}'
    jq -cn --arg t "$1" --argjson i "$given" --arg d "${3:-$TASK}" '{session_id:"s1",hook_event_name:"PostToolUse",tool_name:$t,tool_input:$i,cwd:$d}'
}
hook() { printf '%s' "$1" | "$HOOKS/step-rules.sh" 2>/dev/null; }
text() { hook "$1" | jq -r '.hookSpecificOutput.additionalContext // empty'; }
# Имена правил, чьи тексты пришли ответом на вызов.
names() { text "$1" | sed -n 's|^=== .claude/skills/\(.*\)/SKILL.md ===$|\1|p' | tr '\n' ' ' | sed 's/ $//'; }
READ="$(call Read)"

# --- первый вызов ---------------------------------------------------------------------
engine_dead
report "SC-AK-2579 — первый вызов приносит правила начала" "$(names "$READ")" 'task-flow task-delivery-loop'
report "SC-AK-2579 — текст правила пришёл целиком" "$(fresh; text "$READ" | grep -c '^ПРАВИЛО task-flow$')" 1
report "SC-AK-2579 — пришедшее записано загруженным" "$(sort "$GATE/s1.loaded" | tr '\n' ' ')" 'task-delivery-loop task-flow '
fresh
report "SC-AK-2579 — уже загруженное не приходит" "$(mkdir -p "$GATE"; echo task-flow > "$GATE/s1.loaded"; names "$READ")" 'task-delivery-loop'
fresh
report "SC-AK-2579 — после правки правил нет" "$(names "$(call Edit '{"file_path":"/x"}')")" ''
for edit_tool in Write MultiEdit NotebookEdit mcp__webstorm__create_new_file; do
    report "SC-AK-2579 — после $edit_tool правил нет" "$(names "$(call "$edit_tool" '{"file_path":"/x"}')")" ''
done
for written in 'sed -i s/a/b/ x' 'git mv a b' 'echo x | tee a' 'cat >a'; do
    report "SC-AK-2579 — после правки командой «$written» правил нет" "$(names "$(call Bash "$(jq -cn --arg c "$written" '{command:$c}')")")" ''
done
report "SC-AK-2579 — следующий вызов их приносит" "$(names "$READ")" 'task-flow task-delivery-loop'
fresh
report "SC-AK-2579 — на главной ветке ничего не приходит" "$(CLAUDE_PROJECT_DIR="$MAIN" hook "$(call Read '' "$MAIN")")" ''
report "SC-AK-2579 — роли ничего не приходит" "$(hook "$(printf '%s' "$READ" | jq -c '. + {agent_id:"a1"}')")" ''
report "SC-AK-2579 — вызову без сессии ничего не приходит" "$(hook "$(printf '%s' "$READ" | jq -c 'del(.session_id)')")" ''
report "SC-AK-2579 — рядом идущий вызов молчит" "$(mkdir -p "$GATE/s1.step-lock"; hook "$READ")" ''
rmdir "$GATE/s1.step-lock" 2>/dev/null

# --- предел ---------------------------------------------------------------------------
fresh
rule "$TASK" task-flow 600
rule "$TASK" task-delivery-loop 600
# Оба правила влезли бы в предел хоста, но не в него без доли соседних хуков.
export RT_GATE_CONTEXT_LIMIT=1700
report "SC-AK-2580 — приходит то, что влезло" "$(names "$READ")" 'task-flow'
report "SC-AK-2580 — остаток приходит следующим вызовом" "$(names "$READ")" 'task-delivery-loop'
fresh
report "SC-AK-2580 — ответ не длиннее предела" "$([ "$(text "$READ" | wc -m)" -le 1300 ] && echo да)" 'да'
export RT_GATE_CONTEXT_LIMIT=1300
fresh
rule "$TASK" task-flow 3000
first="$(text "$READ")"
report "SC-AK-2586 — правило длиннее предела названо путём" "$(printf '%s' "$first" | grep -c 'read by the tool Read: .claude/skills/task-flow/SKILL.md')" 1
report "SC-AK-2586 — оно не записано загруженным" "$(grep -c '^task-flow$' "$GATE/s1.loaded")" 0
report "SC-AK-2586 — второй раз оно не названо" "$(hook "$READ")" ''
unset RT_GATE_CONTEXT_LIMIT
rule "$TASK" task-flow
rule "$TASK" task-delivery-loop

# --- шаг ------------------------------------------------------------------------------
fresh
engine taken task-flow-start task-flow-plan
hook "$READ" >/dev/null; wait_engine
report "SC-AK-2581 — следующий вызов приносит правила шага" "$(names "$READ")" 'task-flow-start task-flow-plan'
report "SC-AK-2581 — когда всё пришло, вызов молчит" "$(hook "$READ")" ''
report "SC-AK-2582 — без сдвига дерева движок больше не спрошен" "$(hook "$READ" >/dev/null; wait_engine; asked)" 1
rule "$TASK" task-flow-resume
engine stage task-flow-resume task-flow-plan
git -C "$TASK" -c user.name=t -c user.email=t@e -c commit.gpgsign=false commit -q --allow-empty -m one 2>/dev/null
hook "$READ" >/dev/null; wait_engine
report "SC-AK-2582 — после коммита движок спрошен снова" "$(asked)" 2
report "SC-AK-2581 — смена шага приносит только новое" "$(names "$READ")" 'task-flow-resume'
report "SC-AK-2582 — после команды с сервером движок спрошен снова" "$(hook "$(call Bash '{"command":"git fetch -q origin"}')" >/dev/null; wait_engine; asked)" 3
report "SC-AK-2582 — после команды gh движок спрошен снова" "$(hook "$(call Bash '{"command":"GH_TOKEN=x /bin/gh pr list"}')" >/dev/null; wait_engine; asked)" 4
report "SC-AK-2582 — слово, которое кончается на gh, замера не зовёт" "$(hook "$(call Bash '{"command":"echo high level"}')" >/dev/null; wait_engine; asked)" 4
mkdir -p "$TASK/docs/tasks/RT-1-x" && sleep 1.1 && echo x > "$TASK/docs/tasks/RT-1-x/progress.md"
report "SC-AK-2582 — после правки папки задачи движок спрошен снова" "$(hook "$READ" >/dev/null; wait_engine; asked)" 5
touch -t 202001010000 "$GATE/s1.step-asked"
report "SC-AK-2582 — спустя пять минут движок спрошен снова" "$(hook "$READ" >/dev/null; wait_engine; asked)" 6
report "SC-AK-2582 — при идущем замере второй не начат" "$(mkdir -p "$GATE/s1.step-busy"; rm -f "$GATE/s1.step-asked"; hook "$READ" >/dev/null; rmdir "$GATE/s1.step-busy"; asked)" 6
printf 'setTimeout(() => console.log("taken\\ntask-flow-start"), 3000);\n' > "$ENGINE"
fresh
began="$(date +%s)"
report "SC-AK-2582 — медленный движок не держит вызов" "$(names "$READ")" 'task-flow task-delivery-loop'
report "SC-AK-2582 — вызов ответил раньше движка" "$([ $(($(date +%s) - began)) -lt 3 ] && echo да)" 'да'
engine_dead
fresh
hook "$READ" >/dev/null; wait_engine
report "SC-AK-2584 — сломанный движок: пришли одни правила начала" "$(sort "$GATE/s1.loaded" | tr '\n' ' ')" 'task-delivery-loop task-flow '
report "SC-AK-2584 — сломанный движок шага не называет" "$(hook "$READ")" ''
fresh
report "SC-AK-2584 — без движка приходят правила начала" "$(RT_FLOW_ENGINE=/нет CLAUDE_PROJECT_DIR="$TASK" names "$READ")" 'task-flow task-delivery-loop'
engine taken task-flow-start
fresh
hook "$READ" >/dev/null; wait_engine
sed -i.bak '1s/.*/RT-2-y/' "$GATE/s1.step"
report "SC-AK-2584 — шаг чужой ветки не берётся" "$(hook "$READ")" ''

# --- журнал ---------------------------------------------------------------------------
fresh
hook "$READ" >/dev/null; wait_engine; hook "$READ" >/dev/null
noted() { cat "$TASK"/.claude/rt-kit/observations/*.jsonl 2>/dev/null | jq -r 'select(.ev == "step-deliver") | "\(.res):\(.step):\(.chars)"' | tr '\n' ' '; }
report "SC-AK-2585 — каждое вложение пишет правило, шаг и знаки" "$(noted)" \
    "task-flow:start:$(wc -m < "$TASK/.claude/skills/task-flow/SKILL.md" | tr -d ' ') task-delivery-loop:start:$(wc -m < "$TASK/.claude/skills/task-delivery-loop/SKILL.md" | tr -d ' ') task-flow-start:taken:$(wc -m < "$TASK/.claude/skills/task-flow-start/SKILL.md" | tr -d ' ') "

suite_result "правила шага"
