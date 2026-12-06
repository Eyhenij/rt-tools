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
    report "SC-AK-2335 — на ветке задачи ($source) строка называет оба правила и отказ" \
        "$(RT_START_RULES=task-delivery-loop order "$TASK" "$source" | head -n 1 | grep -c '`task-flow` and `task-delivery-loop`.*refused')" 1
done
report "SC-AK-2336 — без RT_START_RULES строка называет одно task-flow" \
    "$(order "$TASK" | head -n 1 | grep -o '`[a-z-]*`' | tr '\n' ' ')" '`task-flow` '
report "SC-AK-2337 — дерево без разложенных правил начала строки не получает" "$(order "$BARE" | wc -c | tr -d ' ')" 0
report "SC-AK-2338 — на главной строка говорит, что правила грузятся с началом работы" \
    "$(RT_START_RULES=task-delivery-loop order "$MAIN" | head -n 1 | grep -c '^When work starts: load the rules `task-flow` and `task-delivery-loop`')" 1
report "SC-AK-2338 — главная из окружения: ветка задачи под этим именем — главная" \
    "$(RT_MAIN_BRANCH=RT-1-x order "$TASK" | grep -c '^When work starts')" 1
mkdir -p "$WORK_TMP" && : > "$WORK_TMP/claude-skill-gate-unwritten"
report "SC-AK-2366 — незаписанная запись названа строкой следующего старта" \
    "$(RT_START_RULES=task-delivery-loop order "$TASK" | grep -c 'could not be written')" 1
report "SC-AK-2366 — отметка незаписанной записи называется один раз" \
    "$(order "$TASK" | grep -c 'could not be written')" 0

suite_result "вывод старта"
