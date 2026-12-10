#!/usr/bin/env bash
# Сценарии вывода старта: строка приказа первым местом, порядок частей и предел.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "вывод старта"

# Дерево с разложенными правилами начала. Доводы: ветка, затем имена разложенных правил.
order_tree() {
    local dir rule
    dir="$(fixture_repo "$1")"
    shift
    for rule in "$@"; do mkdir -p "$dir/.claude/skills/$rule" && printf '# %s\n' "$rule" > "$dir/.claude/skills/$rule/SKILL.md"; done
    printf '%s' "$dir"
}
WORK_TMP="$(mktemp -d)"
order() { printf '{"source":"%s","hook_event_name":"SessionStart"}' "${2:-startup}" | TMPDIR="$WORK_TMP/" CLAUDE_PROJECT_DIR="$1" bash "$ASSETS/hooks/start-order.sh" 2>/dev/null; }

TASK="$(order_tree RT-1-x task-flow task-delivery-loop)"
MAIN="$(order_tree main task-flow task-delivery-loop)"
BARE="$(order_tree RT-2-y)"
cleanup() { rm -rf "$TASK" "$MAIN" "$BARE" "$WORK_TMP"; }
trap cleanup EXIT

for source in startup resume compact clear; do
    report "SC-AK-2395 — на ветке задачи ($source) строка называет оба правила и что они придут сами" \
        "$(RT_START_RULES=task-delivery-loop order "$TASK" "$source" | head -n 1 | grep -c '`task-flow` and `task-delivery-loop`.*come by themselves')" 1
done
report "SC-AK-2396 — без RT_START_RULES строка называет одно task-flow" \
    "$(order "$TASK" | head -n 1 | grep -o '`[a-z-]*`' | tr '\n' ' ')" '`task-flow` '
report "SC-AK-2397 — дерево без разложенных правил начала строки не получает" "$(order "$BARE" | wc -c | tr -d ' ')" 0
report "SC-AK-2398 — на главной строка говорит, что правила грузятся с началом работы" \
    "$(RT_START_RULES=task-delivery-loop order "$MAIN" | head -n 1 | grep -c '^When work starts: load the rules `task-flow` and `task-delivery-loop`')" 1
report "SC-AK-2398 — главная из окружения: ветка задачи под этим именем — главная" \
    "$(RT_MAIN_BRANCH=RT-1-x order "$TASK" | grep -c '^When work starts')" 1
# Отметка незаписанной записи копии $1, по пути, который знает только gate-record.sh.
mark_of() { TMPDIR="$WORK_TMP/" CLAUDE_PROJECT_DIR="$1" bash -c '. "$0"; rt_gate_unwritten_file' "$ASSETS/hooks/gate-record.sh"; }
mkdir -p "$WORK_TMP" && : > "$(mark_of "$MAIN")"
report "SC-AK-2366 — отметка другой копии строкой этой копии не названа" \
    "$(order "$TASK" | grep -c 'could not be written')" 0
rm -f "$(mark_of "$MAIN")"
: > "$(mark_of "$TASK")"
report "SC-AK-2366 — незаписанная запись названа строкой следующего старта" \
    "$(RT_START_RULES=task-delivery-loop order "$TASK" | grep -c 'could not be written')" 1
report "SC-AK-2366 — отметка незаписанной записи называется один раз" \
    "$(order "$TASK" | grep -c 'could not be written')" 0

# Путь временной папки входит в строку: с длинным путём обе строки остаются в потолке хука.
# Длина задана всему пути: свою папку бегун набора кладёт глубже, чем одиночный запуск.
long_tmp="$WORK_TMP/x"
while [ "${#long_tmp}" -lt 150 ]; do long_tmp="${long_tmp}x"; done
mkdir -p "$long_tmp" && : > "$long_tmp/$(basename "$(mark_of "$TASK")")"
report "SC-AK-2366 — с длинным путём временной папки строка названа целиком" \
    "$(WORK_TMP="$long_tmp" RT_START_RULES=task-delivery-loop order "$TASK" | grep -c 'could not be written')" 1

# Настоящие хуки старта пакета, собранные диспетчером: порядок частей, локаль и предел.
REAL="$(order_tree RT-3-real task-flow task-delivery-loop)"
mkdir -p "$REAL/docs/tasks/RT-3-real" "$REAL/docs/constitution" "$REAL/.claude/rt-kit/defaults"
cp "$ASSETS/defaults/turn-map.md" "$REAL/.claude/rt-kit/defaults/turn-map.md" 2>/dev/null
{ printf '# План\n\n'; i=0; while [ "$i" -lt 3000 ]; do printf -- '- строка плана, которой в старте не место\n'; i=$((i + 1)); done; } > "$REAL/docs/tasks/RT-3-real/plan.md"
printf '# Ход работы\n\n## Где стоим\n\n- **Состояние:** `этап-идёт`\n\n## Передача захода\n\nМЕТКА-ПЕРЕДАЧИ\n' > "$REAL/docs/tasks/RT-3-real/progress.md"
printf '# Закон о пробе\n\nТекст.\n' > "$REAL/docs/constitution/probe.md"
{ printf '# Glossary\n\n## Not written here\n\n| x | y |\n\n## Words\n\n'; i=0; while [ "$i" -lt 3000 ]; do printf -- '- слово словаря номер %s\n' "$i"; i=$((i + 1)); done; } > "$REAL/docs/GLOSSARY.md"
joined() { printf '{"source":"startup","hook_event_name":"SessionStart","session_id":"start-output"}' | TMPDIR="$WORK_TMP/" LC_ALL="${1:-C}" CLAUDE_PROJECT_DIR="$REAL" RT_START_RULES=task-delivery-loop bash "$ASSETS/hooks/dispatch.sh" SessionStart 2>/dev/null | jq -r '.hookSpecificOutput.additionalContext' 2>/dev/null; }
OUT="$(joined)"
report "SC-AK-2380 — первой строкой стоит приказ" "$(printf '%s' "$OUT" | head -n 1 | grep -c '^On this task branch the rules')" 1
report "SC-AK-2380 — части идут: приказ, «Где стоим», передача, карта, законы, словарь" \
    "$(printf '%s' "$OUT" | grep -noE '^On this task branch|^WORK STATE|МЕТКА-ПЕРЕДАЧИ|^TURN MAP|turn map — the work states|PROJECT LAWS|^The index of the project laws|^PROJECT GLOSSARY' | cut -d: -f2 | sed -E 's/^(On this task branch|WORK STATE|МЕТКА-ПЕРЕДАЧИ|PROJECT LAWS|PROJECT GLOSSARY).*/\1/; s/^(TURN MAP|The turn map).*/MAP/; s/^The index.*/PROJECT LAWS/' | tr '\n' '|')" \
    'On this task branch|WORK STATE|МЕТКА-ПЕРЕДАЧИ|MAP|PROJECT LAWS|PROJECT GLOSSARY|'
report "SC-AK-2382 — порядок частей тот же при другой локали" "$(joined en_US.UTF-8 | head -c 400)" "$(printf '%s' "$OUT" | head -c 400)"
report "SC-AK-2399 — склеенный вывод старта короче предела старта 9500" \
    "$([ "$(printf '%s' "$OUT" | LC_ALL=en_US.UTF-8 wc -m | tr -d ' ')" -lt 9500 ] && echo да || echo нет)" да
rm -rf "$REAL"

suite_result "вывод старта"
