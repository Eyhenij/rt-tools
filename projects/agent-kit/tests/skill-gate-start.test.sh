#!/usr/bin/env bash
# Сценарии требования начала: на ветке задачи правка и команда с областью отказаны, пока не
# загружены правила начала, а прочие вызовы проходят — правила придут с ними сами.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "требование начала"

# Дерево на ветке задачи с разложенными правилами начала и гейтом.
start_tree() {
    local dir rule
    dir="$(fixture_repo "$1")"
    shift
    for rule in "$@"; do mkdir -p "$dir/.claude/skills/$rule" && printf '# %s\n' "$rule" > "$dir/.claude/skills/$rule/SKILL.md"; done
    printf '%s' "$dir"
}
TASK="$(start_tree RT-1-x task-flow task-delivery-loop)"
MAIN="$(start_tree main task-flow task-delivery-loop)"
NONE="$(start_tree RT-2-y)"
WORK_TMP="$(mktemp -d)"
cleanup() { rm -rf "$TASK" "$MAIN" "$NONE" "$WORK_TMP"; }
trap cleanup EXIT
export TMPDIR="$WORK_TMP/" CLAUDE_PROJECT_DIR="$TASK" RT_START_RULES=task-delivery-loop
unset RT_MAIN_BRANCH
RECORD="$WORK_TMP/claude-skill-gate/s1.loaded"

# Вход вызова: инструмент, его ввод, копия; сессия — s1, если не названа другая.
call() {
    local given="${2:-}"
    [ -n "$given" ] || given='{}'
    jq -cn --arg t "$1" --argjson i "$given" --arg d "${3:-$TASK}" --arg s "${4-s1}" \
        '{session_id:$s,tool_name:$t,tool_input:$i,cwd:$d} | if .session_id == "" then del(.session_id) else . end'
}
gate() { expect_decision "$1" skill-gate.sh "$2" "$3"; }
# Ввод правки и чтения собирается jq: экранированные кавычки внутри $(…) старый bash раскрывает скобками.
edit_of() { jq -cn --arg f "$1" '{file_path:$f,new_string:"x"}'; }
read_of() { jq -cn --arg f "$1" '{file_path:$f}'; }
fresh() { rm -rf "$WORK_TMP/claude-skill-gate" "$WORK_TMP"/claude-skill-gate-unwritten.*; }
# Отметка незаписанной записи копии задачи, по пути, который знает только gate-record.sh.
mark_of() { bash -c '. "$0"; rt_gate_unwritten_file' "$HOOKS/gate-record.sh"; }

fresh
EDIT="$(call Edit "$(edit_of "$TASK/src/a.ts")")"
gate "SC-AK-2358 — первое чтение на ветке задачи проходит" "$(call Read '{"file_path":"/x/a.md"}')" PASS
gate "SC-AK-2359 — вопрос владельцу проходит" "$(call AskUserQuestion '{"questions":[]}')" PASS
gate "SC-AK-2359 — поиск проходит" "$(call Grep '{"pattern":"x"}')" PASS
gate "SC-AK-2359 — команда скрипта хода проходит" "$(call Bash '{"command":"node tools/task-flow-script.mjs measure"}')" PASS
gate "SC-AK-2361 — правка отказана правилами начала раньше своей области" "$EDIT" deny
expect_reason "SC-AK-2361 — отказ называет оба правила начала" skill-gate.sh "$EDIT" '`task-flow` and `task-delivery-loop`'
expect_reason "SC-AK-2361 — отказ называет ветку целиком" skill-gate.sh "$EDIT" 'task branch «RT-1-x» an edit'
expect_reason "SC-AK-2361 — отказ говорит, что правила придут сами" skill-gate.sh "$EDIT" 'come by themselves'
gate "SC-AK-2362 — загрузка правила начала инструментом Skill проходит" "$(call Skill '{"skill":"task-flow"}')" PASS
# Команда, которой карта называет правило области: отказ, пока правил начала нет, и проход с ними.
mkdir -p "$TASK/.claude/rt-kit/defaults" "$TASK/.claude/skills/git-workflow"
printf '# git-workflow\n' > "$TASK/.claude/skills/git-workflow/SKILL.md"
printf 'skill_for() { [ "$1" = bash ] && case "$2" in "git merge "*) echo git-workflow ;; esac; return 0; }\n' > "$TASK/.claude/rt-kit/gate-map.sh"
gate "SC-AK-2583 — команда с областью отказана, пока правил начала нет" "$(call Bash '{"command":"git merge x"}')" deny
expect_reason "SC-AK-2583 — отказ называет правила начала, а не правило области" skill-gate.sh "$(call Bash '{"command":"git merge x"}')" 'the rules of the beginning — `task-flow`'
gate "SC-AK-2583 — команда без области проходит" "$(call Bash '{"command":"ls"}')" PASS
mkdir -p "$WORK_TMP/claude-skill-gate" && printf 'task-flow\ntask-delivery-loop\n' > "$RECORD"
expect_no_reason "SC-AK-2583 — с правилами начала команда с областью требованием не отбита" skill-gate.sh "$(call Bash '{"command":"git merge x"}')" 'start requirement'
fresh
rm -rf "$TASK/.claude/rt-kit" "$TASK/.claude/skills/git-workflow"
for tool in TaskStop KillShell ToolSearch TaskOutput; do
    gate "SC-AK-2363 — снятие фона $tool проходит" "$(call "$tool" '{}')" PASS
done
expect_no_reason "SC-AK-2363 — запись хода работы своей ветки требование начала не отказывает" skill-gate.sh \
    "$(call Edit "$(edit_of "$TASK/docs/tasks/RT-1-x/progress.md")")" 'start requirement'
gate "SC-AK-2363 — запись плана той же папки отказана" "$(call Edit "$(edit_of "$TASK/docs/tasks/RT-1-x/plan.md")")" deny
gate "SC-AK-2364 — вызов роли не судится" "$(printf '%s' "$EDIT" | jq -c '. + {agent_id:"a1"}')" PASS
gate "SC-AK-2365 — вызов без session_id не судится" "$(call Edit "$(edit_of "$TASK/src/a.ts")" "$TASK" '')" PASS

mkdir -p "$WORK_TMP/claude-skill-gate" && printf 'task-flow\n' > "$RECORD"
expect_reason "SC-AK-2360 — с одним правилом отказ называет только другое" skill-gate.sh "$EDIT" 'beginning — `task-delivery-loop`\.'
printf 'task-delivery-loop\n' >> "$RECORD"
gate "SC-AK-2371 — с обоими правилами правка проходит" "$EDIT" PASS
gate "SC-AK-2368 — новая сессия начинает без записи" "$(call Edit "$(edit_of "$TASK/src/a.ts")" "$TASK" s2)" deny
: > "$RECORD"
gate "SC-AK-2367 — запись снята перезарядкой: правка снова отказана" "$EDIT" deny

gate "SC-AK-2373 — на главной ветке требование ничего не отказывает" "$(CLAUDE_PROJECT_DIR="$MAIN" call Edit "$(edit_of "$MAIN/src/a.ts")" "$MAIN")" PASS
RT_MAIN_BRANCH=RT-1-x gate "SC-AK-2374 — главная из окружения: вызов проходит" "$EDIT" PASS
gate "SC-AK-2375 — судится ветка копии вызова: копия на главной проходит" "$(call Edit "$(edit_of "$MAIN/src/a.ts")" "$MAIN")" PASS
git -C "$TASK" -c user.name=t -c user.email=t@e -c commit.gpgsign=false commit -q --allow-empty -m one 2>/dev/null
git -C "$TASK" checkout -q --detach 2>/dev/null
gate "SC-AK-2376 — отсоединённая голова ничего не отказывает" "$EDIT" PASS
git -C "$TASK" checkout -q RT-1-x 2>/dev/null
RT_START_RULES='' expect_reason "SC-AK-2369 — без RT_START_RULES требуется одно task-flow" skill-gate.sh "$EDIT" 'beginning — `task-flow`\.'
mkdir -p "$NONE/.claude/skills/task-flow" && printf '# task-flow\n' > "$NONE/.claude/skills/task-flow/SKILL.md"
CLAUDE_PROJECT_DIR="$NONE" expect_reason "SC-AK-2370 — неразложенное правило не требуется" skill-gate.sh "$(call Edit "$(edit_of "$NONE/src/a.ts")" "$NONE")" 'beginning — `task-flow`\.'
rm -rf "$NONE/.claude/skills/task-flow"
CLAUDE_PROJECT_DIR="$NONE" gate "SC-AK-2379 — дерево без разложенных правил начала требования не получает" "$(call Edit "$(edit_of "$NONE/src/a.ts")" "$NONE")" PASS

# Список инструментов с областью равен ветвям инструментов гейта: каждое имя ветви — в списке.
outside=""
for name in $(awk '/^case "\$tool" in$/ { on = 1; next } on && /^esac$/ { exit } on && /^    [^ *][^ ]*\)/ { sub(/\).*/, ""); gsub(/\|/, " "); print }' "$HOOKS/skill-gate.sh"); do
    bash -c '. "$0"; rt_gate_area_tool "$1"' "$HOOKS/skill-gate-start.sh" "${name//\*/x}" || outside="$outside $name"
done
report "SC-AK-2372 — каждая ветвь инструментов гейта стоит в списке инструментов с областью" "${outside:-none}" none
report "SC-AK-2372 — ветви инструментов гейта прочитаны: ветвей не меньше четырёх" \
    "$(awk '/^case "\$tool" in$/ { on = 1; next } on && /^esac$/ { exit } on && /^    [^ *][^ ]*\)/' "$HOOKS/skill-gate.sh" | wc -l | awk '{ print ($1 >= 4) ? "да" : "нет" }')" да

fresh; : > "$WORK_TMP/claude-skill-gate"
gate "SC-AK-2366 — незаписываемая запись пропускает вызов" "$EDIT" PASS
report "SC-AK-2366 — незаписываемая запись оставляет отметку" "$([ -f "$(mark_of)" ] && echo да || echo нет)" да
rm -f "$WORK_TMP/claude-skill-gate"
gate "SC-AK-2388 — запись снова пишется: требование вернулось" "$EDIT" deny

suite_result "требование начала"
