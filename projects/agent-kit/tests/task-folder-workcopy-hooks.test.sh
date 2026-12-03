#!/usr/bin/env bash
# Сценарии хуков для папки задачи только в рабочей копии: проверка хода работы, начало сессии,
# проверки сдачи и отправки. Образцы дерева берутся из `task-folder-workcopy.test.sh` группой
# `helpers`. Первый аргумент называет группу, без аргумента идут все.
HOOKS_GROUP="${1:-all}"
# shellcheck disable=SC1091
. "$(dirname "${BASH_SOURCE[0]}")/task-folder-workcopy.test.sh" helpers
hooks_want() { [ "$HOOKS_GROUP" = all ] || [ "$HOOKS_GROUP" = "$1" ]; }

echo "хуки папки задачи в рабочей копии${1:+: $1}"

CODE_PATH=libs/site/x/ui/src/lib/a.component.ts
# Решение хука на правку кода в дереве: `deny`, `ask` или `pass`, когда хук промолчал.
code_edit_in() {
    mkdir -p "$1/$(dirname "$CODE_PATH")"
    edit_in "$1/$CODE_PATH" "$1" | CLAUDE_PROJECT_DIR="$1" "$HOOKS/task-flow-guard.sh" 2>/dev/null \
        | jq -r '.hookSpecificOutput.permissionDecision // "pass"' 2>/dev/null | grep . || echo pass
}
session_start_in() { printf '{}' | CLAUDE_PROJECT_DIR="$1" "$HOOKS/task-context-load.sh" 2>/dev/null | jq -r '.hookSpecificOutput.additionalContext // ""'; }

if hooks_want course; then
    # SC-AK-2128 — проверка хода работы не просит коммита папки
    REPO="$(approved_tree hooks-course)"
    printf '%s\n' '' '## Where we stand' '' '- **State:** `этап-идёт`' >> "$REPO/$BRANCH_DIR/progress.md"
    report 'SC-AK-2128 — папки нет в индексе' "$(git -C "$REPO" ls-files docs | wc -l | tr -d ' ')" '0'
    report 'SC-AK-2128 — правка кода при папке на диске проходит' "$(code_edit_in "$REPO")" 'pass'
    report 'SC-AK-2128 — ни один отказ не называет git add папки' \
        "$(edit_in "$REPO/$CODE_PATH" "$REPO" | CLAUDE_PROJECT_DIR="$REPO" "$HOOKS/task-flow-guard.sh" 2>/dev/null | grep -c 'git add')" '0'
    cp "$REPO/$BRANCH_DIR/progress.md" "$WORK/progress.keep"
    sed 's/`этап-идёт`/`задача-взята`/' "$WORK/progress.keep" > "$REPO/$BRANCH_DIR/progress.md"
    report 'SC-AK-2128 — та же правка в состоянии без кода отказана' "$(code_edit_in "$REPO")" 'deny'
    cp "$WORK/progress.keep" "$REPO/$BRANCH_DIR/progress.md"

    # SC-AK-2133 — правка кода после разбора папки проходит
    flow_in "$REPO" step 1.1 > /dev/null
    rm -rf "${REPO:?}/$BRANCH_DIR"
    report 'SC-AK-2133 — папка разобрана: правка кода проходит' "$(code_edit_in "$REPO")" 'pass'

    # SC-AK-2130 — начало сессии читает разобранную папку и папку, которой не было
    report 'SC-AK-2130 — все шаги зелёные: работа закрывается' "$(session_start_in "$REPO" | grep -c '^WORK IS CLOSING')" '1'
    REPO="$(tree_of hooks-none "$WORKCOPY" RT-7-probe)"
    report 'SC-AK-2130 — без отметки одобрения: работа мимо правила' "$(session_start_in "$REPO" | grep -c '^WORK WITHOUT A TASK FOLDER')" '1'

    # SC-AK-2134 — папка потеряна посреди этапов: начало сессии называет restore
    REPO="$(approved_tree hooks-lost 3)"
    flow_in "$REPO" step 1.1 > /dev/null
    rm -rf "${REPO:?}/$BRANCH_DIR"
    OUT="$(session_start_in "$REPO")"
    report 'SC-AK-2134 — начало сессии: папка потеряна' "$(grep -c '^THE TASK FOLDER IS LOST' <<< "$OUT")" '1'
    report 'SC-AK-2134 — начало сессии называет restore' "$(grep -c 'task-flow-script.mjs restore' <<< "$OUT")" '1'
fi

suite_result "хуки папки задачи в рабочей копии${1:+: $1}"
