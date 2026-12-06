#!/usr/bin/env bash
# Сценарии гарда входа из передачи: заход, начатый с передачи, не правит файлов без правила.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "гард входа из передачи"

TURNS="$(mktemp -d)"
export TMPDIR="$TURNS/"
RECORD="$TURNS/claude-skill-gate/tests.loaded"
mkdir -p "$TURNS/claude-skill-gate"
# Правила начала гард берёт из дерева копии: своё дерево с одним правилом, а не папка запуска набора.
export CLAUDE_PROJECT_DIR="$TURNS/tree"
mkdir -p "$CLAUDE_PROJECT_DIR/.claude/skills/task-flow" && printf '# task-flow\n' > "$CLAUDE_PROJECT_DIR/.claude/skills/task-flow/SKILL.md"
unset RT_START_RULES RT_TASK_FLOW_RULE RT_RULES_DIR
# Загрузка правила видна гарду только записью: строка вызова в журнале её не делает.
loaded() { : > "$RECORD"; for r in "$@"; do printf '%s\n' "$r" >> "$RECORD"; done; }
cleanup() { rm -rf "$TURNS"; }
trap cleanup EXIT

transcript() {
    local path
    path="$TURNS/turn-$RANDOM.jsonl"
    : >"$path"
    for line in "$@"; do printf '%s\n' "$line" >>"$path"; done
    printf '%s' "$path"
}

say() { jq -c -n --arg t "$1" '{type:"user",message:{content:[{type:"text",text:$t}]}}'; }
skill() { jq -c -n --arg s "$1" '{type:"assistant",message:{content:[{type:"tool_use",name:"Skill",input:{skill:$s}}]}}'; }
ran() { jq -c -n --arg c "$1" '{type:"assistant",message:{content:[{type:"tool_use",name:"Bash",input:{command:$c}}]}}'; }

edit_in() {
    jq -n --arg p "$1" '{session_id:"tests",tool_name:"Edit",tool_input:{file_path:"a.md"},transcript_path:$p}'
}
h() { expect_decision "$1" handoff-entry-guard.sh "$(edit_in "$2")" "$3"; }

loaded
h "SC-AK-342 — заход с передачей без правила правку не ведёт" \
    "$(transcript "$(say '.claude/handoff/2026-08-19-x.md — работай по нему')")" deny
h "SC-AK-2378 — вызов правила в журнале без записи вход не открывает" \
    "$(transcript "$(say '.claude/handoff/2026-08-19-x.md')" "$(skill 'task-flow')")" deny
loaded task-flow
h "SC-AK-343 — загруженное правило вход открывает" \
    "$(transcript "$(say '.claude/handoff/2026-08-19-x.md')" "$(skill 'task-flow')")" PASS
loaded
h "SC-AK-344 — заход без передачи гардом не судится" \
    "$(transcript "$(say 'почини сборку')")" PASS

# Правило, названное словом «передача захода», ловится наравне с путём к файлу: передачу дают и
# текстом, а не только путём.
h "SC-AK-345 — передача, вставленная текстом, ловится тоже" \
    "$(transcript "$(say 'вот передача захода прошлого агента, продолжай')")" deny

# Гард читает одну запись: чтение файла правила командой оболочки её не пишет и не засчитывается.
h "SC-AK-2378 — чтение правила командой оболочки не засчитывается" \
    "$(transcript "$(say 'handoff — работай')" "$(ran 'cat .claude/skills/task-flow/SKILL.md')")" deny

# Та же правка командой оболочки: гард судит запись файла, а не имя инструмента. Команда, которая
# ничего не пишет, гарда не будит — вход из передачи начинается с чтения дерева.
cmd_in() {
    jq -n --arg p "$1" --arg c "$2" \
        '{session_id:"tests",tool_name:"Bash",tool_input:{command:$c},transcript_path:$p}'
}
hc() { expect_decision "$1" handoff-entry-guard.sh "$(cmd_in "$2" "$3")" "$4"; }

hc "SC-AK-929 — запись командой без правила отбивается" \
    "$(transcript "$(say '.claude/handoff/2026-08-19-x.md — работай по нему')")" \
    'printf x > docs/a.md' deny
hc "SC-AK-929 — чтение командой проходит" \
    "$(transcript "$(say '.claude/handoff/2026-08-19-x.md — работай по нему')")" \
    'cat docs/a.md' PASS
loaded task-flow
hc "SC-AK-929 — с загруженным правилом запись командой проходит" \
    "$(transcript "$(say '.claude/handoff/2026-08-19-x.md')" "$(skill 'task-flow')")" \
    'printf x > docs/a.md' PASS

# Второе правило начала, разложенное деревом, требуется наравне с первым.
SECOND="$(mktemp -d "$TURNS/tree.XXXXXX")"
mkdir -p "$SECOND/.claude/skills/task-delivery-loop" && printf '# x\n' > "$SECOND/.claude/skills/task-delivery-loop/SKILL.md"
loaded task-flow
CLAUDE_PROJECT_DIR="$SECOND" RT_START_RULES=task-delivery-loop h "SC-AK-2378 — без второго правила начала вход закрыт" \
    "$(transcript "$(say '.claude/handoff/2026-08-19-x.md')")" deny
loaded task-flow task-delivery-loop
CLAUDE_PROJECT_DIR="$SECOND" RT_START_RULES=task-delivery-loop h "SC-AK-2378 — с обоими правилами начала вход открыт" \
    "$(transcript "$(say '.claude/handoff/2026-08-19-x.md')")" PASS

loaded
CLAUDE_PROJECT_DIR="$SECOND" RT_START_RULES=task-delivery-loop h "SC-AK-2364 — сессия без правил начала: правка отказана" \
    "$(transcript "$(say '.claude/handoff/2026-08-19-x.md')")" deny
CLAUDE_PROJECT_DIR="$SECOND" RT_START_RULES=task-delivery-loop h "SC-AK-2364 — роль правил начала не грузит: её правка проходит" \
    "$(transcript "$(say '.claude/handoff/2026-08-19-x.md')" | jq -c '. + {agent_id:"a1"}')" PASS

exit_code_of() {
    printf '%s' "$2" | "$HOOKS/handoff-entry-guard.sh" >/dev/null 2>&1
    report "$1" "код:$?" "код:0"
}
exit_code_of "пустой вход пропускается" ''
exit_code_of "неразбираемый вход пропускается" 'не json'
exit_code_of "записи хода нет — правка проходит" "$(edit_in "$TURNS/нет-такой.jsonl")"

suite_result "гард входа из передачи"
