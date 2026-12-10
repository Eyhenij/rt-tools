#!/usr/bin/env bash
# Сценарии гарда правки под набором: правка пути внутри копии отказана, пока набор впереди жив.
#
# Набор здесь не настоящий: живой набор — это процесс, в команде которого стоит имя скрипта набора,
# и его номер в каталоге git копии. Гард спрашивает ровно это, и сценарии ставят ровно это.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "гард правки под набором"

TREE="$(fixture_repo RT-1-probe)"
OTHER="$(fixture_repo RT-2-probe)"
OUT="$(mktemp -d)"
RUN="$(mktemp -d)"
pids=()
cleanup() {
    local p
    for p in "${pids[@]}"; do kill "$p" 2>/dev/null; done
    rm -rf "$TREE" "$OTHER" "$OUT" "$RUN"
}
trap cleanup EXIT

mkdir -p "$TREE/docs/tasks/RT-1-probe" "$TREE/.claude/rt-kit/observations" "$TREE/dist"
printf '%s\n' 'dist/' > "$TREE/.gitignore"
printf '%s\n' '# Ход работы' > "$TREE/docs/tasks/RT-1-probe/progress.md"

# Живой набор: процесс, чья команда называет скрипт набора; его сон короток, чтобы после остановки
# не жить минуту. Чужой процесс: просто сон. Оба отпущены оболочкой: их конец не печатается в хвост.
printf '%s\n' 'while :; do sleep 1; done' > "$RUN/git-guard-push-ahead.sh"
bash "$RUN/git-guard-push-ahead.sh" </dev/null >/dev/null 2>&1 &
SET=$!
disown "$SET"
pids+=("$SET")
sleep 60 </dev/null >/dev/null 2>&1 &
FOREIGN=$!
disown "$FOREIGN"
pids+=("$FOREIGN")
bash -c 'exit 0' &
DEAD=$!
wait "$DEAD" 2>/dev/null
sleep 0.3

MARK="$TREE/.git/rt-push-ahead.pid"
mark() { if [ -z "$1" ]; then rm -f "$MARK"; else printf '%s\n' "$1" > "$MARK"; fi; }

tool_in() { # tool, field, path
    jq -n --arg t "$1" --arg k "$2" --arg f "$3" --arg d "$TREE" \
        '{session_id:"tests",hook_event_name:"PreToolUse",tool_name:$t,tool_input:{($k):$f},cwd:$d}'
}
run() {
    printf '%s' "$1" | CLAUDE_PROJECT_DIR="$TREE" "$HOOKS/push-ahead-edit-guard.sh" 2>/dev/null
}
decision() {
    local out
    out="$(run "$1")"
    [ -z "$out" ] && { printf 'PASS'; return 0; }
    printf '%s' "$out" | jq -r '.hookSpecificOutput.permissionDecision // "deny"' 2>/dev/null
}
says() {
    run "$1" | jq -r '.hookSpecificOutput.permissionDecisionReason // ""' 2>/dev/null | grep -cE "$2"
}

PROGRESS="$TREE/docs/tasks/RT-1-probe/progress.md"
mark "$SET"

report "SC-AK-2551 — Edit внутри копии под живым набором отказан" \
    "$(decision "$(tool_in Edit file_path "$PROGRESS")")" deny
report "SC-AK-2551 — MultiEdit тоже" \
    "$(decision "$(tool_in MultiEdit file_path "$PROGRESS")")" deny
report "SC-AK-2551 — Write нового файла тоже" \
    "$(decision "$(tool_in Write file_path "$TREE/docs/new/draft.md")")" deny
report "SC-AK-2551 — NotebookEdit тоже" \
    "$(decision "$(tool_in NotebookEdit notebook_path "$TREE/docs/n.ipynb")")" deny
report "SC-AK-2551 — создание файла WebStorm по пути от корня тоже" \
    "$(decision "$(tool_in mcp__webstorm__create_new_file pathInProject docs/w.md)")" deny
report "SC-AK-2551 — отказ называет номер набора" \
    "$(says "$(tool_in Edit file_path "$PROGRESS")" "process $SET")" 1
report "SC-AK-2551 — и путь от корня копии" \
    "$(says "$(tool_in Edit file_path "$PROGRESS")" 'docs/tasks/RT-1-probe/progress.md')" 1
report "SC-AK-2551 — и оба хода: ждать уведомления или остановить" \
    "$(says "$(tool_in Edit file_path "$PROGRESS")" 'Wait for the notice of the set.*kill -TERM')" 1

report "SC-AK-2552 — путь вне копии проходит" \
    "$(decision "$(tool_in Write file_path "$OUT/draft.md")")" PASS
report "SC-AK-2552 — игнорируемый git путь проходит" \
    "$(decision "$(tool_in Write file_path "$TREE/dist/a.js")")" PASS
report "SC-AK-2552 — запись наблюдений проходит" \
    "$(decision "$(tool_in Write file_path "$TREE/.claude/rt-kit/observations/a.jsonl")")" PASS
report "SC-AK-2552 — чужой инструмент не судится" \
    "$(decision "$(tool_in Read file_path "$PROGRESS")")" PASS
printf '%s\n' "$SET" > "$OTHER/.git/rt-push-ahead.pid"
mark ""
report "SC-AK-2551 — правка во второй копии под её живым набором отказана" \
    "$(decision "$(tool_in Write file_path "$OTHER/docs/a.md")")" deny
report "SC-AK-2551 — отказ называет путь от корня той копии" \
    "$(says "$(tool_in Write file_path "$OTHER/docs/a.md")" 'writes `docs/a.md`')" 1
report "SC-AK-2552 — копия сессии без набора не держит правку, пока набор идёт в соседней" \
    "$(decision "$(tool_in Edit file_path "$PROGRESS")")" PASS
rm -f "$OTHER/.git/rt-push-ahead.pid"
mark "$DEAD"
report "SC-AK-2552 — мёртвый номер не держит правку" \
    "$(decision "$(tool_in Edit file_path "$PROGRESS")")" PASS
mark "$FOREIGN"
report "SC-AK-2552 — номер чужого процесса не держит правку" \
    "$(decision "$(tool_in Edit file_path "$PROGRESS")")" PASS
mark "not-a-number"
report "SC-AK-2552 — испорченный номер не держит правку" \
    "$(decision "$(tool_in Edit file_path "$PROGRESS")")" PASS
mark ""
report "SC-AK-2552 — без номера правка проходит" \
    "$(decision "$(tool_in Edit file_path "$PROGRESS")")" PASS

suite_result "гард правки под набором"
