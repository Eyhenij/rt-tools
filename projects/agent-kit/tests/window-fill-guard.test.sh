#!/usr/bin/env bash
# Сценарии стража заполнения окна: где он молчит, где напоминает и что пропускает после порога.
#
# Проверяется механика: доля считается по последней записи расхода, напоминание идёт ступенями,
# а закрытие захода проходит и после порога остановки. Размер окна и пороги задаются здесь же —
# иначе набор проверял бы настройку дерева, в котором его запустили.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "страж окна"

TREE="$(fixture_tree)"
export CLAUDE_PROJECT_DIR="$TREE"
export RT_WINDOW_TOKENS=200000
export RT_WINDOW_WARN_PCT=40
export RT_WINDOW_STOP_PCT=50
MARKS="$(mktemp -d)"
export TMPDIR="$MARKS/"
TURNS="$(mktemp -d)"
cleanup() { rm -rf "$TREE" "$TURNS" "$MARKS"; }
trap cleanup EXIT

# Запись захода: одна строка ответа с расходом. Довод — сколько токенов занято.
transcript() {
    local path
    path="$TURNS/fill-$1-$RANDOM.jsonl"
    jq -c -n --argjson f "$1" \
        '{type:"assistant",message:{usage:{input_tokens:$f,cache_creation_input_tokens:0,cache_read_input_tokens:0,output_tokens:0}}}' \
        > "$path"
    printf '%s' "$path"
}

# Вход события: путь к записи, имя события, сессия и, если надо, инструмент с целью.
input_window() {
    jq -n --arg p "$1" --arg e "$2" --arg s "$3" --arg t "${4:-}" --arg f "${5:-}" --arg c "${6:-}" \
        '{session_id:$s,hook_event_name:$e,transcript_path:$p}
         + (if $t == "" then {} else {tool_name:$t} end)
         + (if $f == "" and $c == "" then {} else {tool_input:((if $f == "" then {} else {file_path:$f} end) + (if $c == "" then {} else {command:$c} end))} end)'
}

# Что гард сказал на завершении вызова: ЕСТЬ | НЕТ.
expect_hint_window() {
    local label="$1" json="$2" want="$3" got
    if printf '%s' "$json" | "$HOOKS/window-fill-guard.sh" 2>/dev/null \
        | jq -r '.hookSpecificOutput.additionalContext // ""' 2>/dev/null | grep -q 'WINDOW FILL'; then
        got="ЕСТЬ"
    else
        got="НЕТ"
    fi
    report "$label" "$got" "$want"
}

# Решение на входе в вызов: DENY | PASS.
expect_window() {
    local label="$1" json="$2" want="$3" out got
    out="$(printf '%s' "$json" | "$HOOKS/window-fill-guard.sh" 2>/dev/null)"
    if [ -z "$out" ]; then
        got="PASS"
    else
        got="$(printf '%s' "$out" | jq -r 'if .hookSpecificOutput.permissionDecision == "deny" then "DENY" else "PASS" end' 2>/dev/null)"
    fi
    report "$label" "$got" "$want"
}

LOW="$(transcript 40000)"   # 20%
WARN="$(transcript 88000)"  # 44%
STOP="$(transcript 120000)" # 60%
CODE="$TREE/projects/kit/src/lib/a.ts"

# --- порог напоминания -------------------------------------------------------------------
# SC-AK-35 — гард окна молчит до порога напоминания
expect_hint_window "ниже порога напоминания" "$(input_window "$LOW" PostToolUse s1)" НЕТ
# SC-AK-36 — на пороге напоминания заход получает подсказку
expect_hint_window "на пороге напоминания" "$(input_window "$WARN" PostToolUse s2)" ЕСТЬ
# SC-AK-37 — напоминание повторяется по ступеням
expect_hint_window "та же ступень второй раз" "$(input_window "$WARN" PostToolUse s2)" НЕТ
expect_hint_window "следующая ступень" "$(input_window "$STOP" PostToolUse s2)" ЕСТЬ

# --- порог остановки ----------------------------------------------------------------------
# SC-AK-38 — после порога остановки работа отбивается
expect_window "правка кода после порога" "$(input_window "$STOP" PreToolUse s3 Edit "$CODE")" DENY
expect_window "команда не из закрытия захода" "$(input_window "$STOP" PreToolUse s3 Bash '' 'pnpm exec nx build')" DENY
expect_window "до порога остановки работа идёт" "$(input_window "$WARN" PreToolUse s3 Edit "$CODE")" PASS

# SC-AK-39 — закрытие захода после порога остановки проходит
expect_window "ход работы" "$(input_window "$STOP" PreToolUse s3 Edit "$TREE/docs/tasks/RT-1-x/progress.md")" PASS
expect_window "передача" "$(input_window "$STOP" PreToolUse s3 Write "$TREE/.claude/handoff/RT-1-x.md")" PASS
expect_window "SC-AK-2088 — передача в новом каталоге" "$(input_window "$STOP" PreToolUse s3 Write "$TREE/.rt-handoff/RT-1-x.md")" PASS
expect_window "SC-AK-2088 — список прежнего каталога по относительному пути" "$(input_window "$STOP" PreToolUse s3 Edit '.claude/handoff/2198-01-01-ночь.md')" PASS
expect_window "SC-AK-2088 — похожий путь вне каталогов отбит" "$(input_window "$STOP" PreToolUse s3 Edit "$TREE/docs/rt-handoff/x.md")" DENY
CLOSE_CALL="$(awk '/^## 6\. / { at = 1; next } at && /^## / { at = 0 } at && /^```bash$/ { code = 1; next } code && /^```$/ { code = 0 } code' "$ASSETS/commands/next-session.md")"
expect_window "SC-AK-2088 — блок закрытия сессии проходит" "$(input_window "$STOP" PreToolUse s3 Bash '' "$CLOSE_CALL")" PASS
expect_window "коммит" "$(input_window "$STOP" PreToolUse s3 Bash '' 'git commit -m x')" PASS
expect_window "клиент хостинга" "$(input_window "$STOP" PreToolUse s3 Bash '' 'gh pr create --base main')" PASS
expect_window "сверка" "$(input_window "$STOP" PreToolUse s3 Bash '' 'npm run check:board')" PASS
expect_window "колонка задачи" "$(input_window "$STOP" PreToolUse s3 Bash '' 'npm run task:move -- 1 in-review')" PASS
expect_window "чтение файла" "$(input_window "$STOP" PreToolUse s3 Read "$CODE")" PASS
expect_window "вопрос владельцу" "$(input_window "$STOP" PreToolUse s3 AskUserQuestion)" PASS

# --- сжатие объявлено: напоминание зовёт работать дальше, а не закрывать заход --------------

# Текст напоминания на первом пороге: закрывать заход или идти дальше.
expect_hint_text() {
    local label="$1" json="$2" want="$3" got
    got="$(printf '%s' "$json" | "$HOOKS/window-fill-guard.sh" 2>/dev/null \
        | jq -r '.hookSpecificOutput.additionalContext // ""' 2>/dev/null)"
    if printf '%s' "$got" | grep -q "$want"; then
        report "$label" "$want" "$want"
    else
        report "$label" "$got" "$want"
    fi
}

# SC-AK-475 — страж напоминает до порога сжатия
CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=45 \
    expect_hint_text "сжатие объявлено — напоминание зовёт работать" "$(input_window "$WARN" PostToolUse c1)" 'Work on'
CLAUDE_AUTOCOMPACT_PCT_OVERRIDE='' \
    expect_hint_text "сжатия нет — напоминание зовёт закрывать заход" "$(input_window "$WARN" PostToolUse c2)" 'to choose the stopping point'

# SC-AK-476 — между порогом сжатия и порогом остановки страж работу не отбивает
CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=45 \
    expect_window "запас между порогами" "$(input_window "$WARN" PreToolUse c3 Edit "$CODE")" PASS

# SC-AK-477 — после порога остановки страж отбивает, как прежде
CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=45 \
    expect_window "сжатие не пришло — страховка сработала" "$(input_window "$STOP" PreToolUse c4 Edit "$CODE")" DENY
CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=45 \
    expect_hint_text "отказ называет несработавшее сжатие" "$(input_window "$STOP" PostToolUse c5)" 'did not come'

# Порог сжатия, объявленный не ниже порога остановки, стражем не читается: разводит их сверка,
# а страж на такой паре ведёт себя как без сжатия вовсе.
CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=50 \
    expect_hint_text "сжатие вровень с остановкой — прежний текст" "$(input_window "$WARN" PostToolUse c6)" 'to choose the stopping point'

# SC-AK-728 — отказ называет форму вызова, а не только требование
# Список разрешённых команд стоит в профиле дерева, а вызов судится по началу строки: требование
# без формы разбирается перебором, и перебор стоит хода за попытку.
expect_reason "отказ называет команды, которые проходят" window-fill-guard.sh \
    "$(input_window "$STOP" PreToolUse s5 Edit "$CODE")" 'git'
expect_reason "отказ говорит, что судит по началу строки" window-fill-guard.sh \
    "$(input_window "$STOP" PreToolUse s5 Edit "$CODE")" 'entering a directory'

# --- отказ в пользу работы -----------------------------------------------------------------
# SC-AK-40 — дерево без размера окна стража не получает
RT_WINDOW_TOKENS='' expect_window "размер окна не задан" "$(input_window "$STOP" PreToolUse s4 Edit "$CODE")" PASS
# SC-AK-41 — сломанный гард окна работу не останавливает
expect_window "записи захода нет" "$(input_window "$TURNS/нет-такой.jsonl" PreToolUse s4 Edit "$CODE")" PASS
expect_window "вход пустой" '' PASS
expect_window "запись без расхода" "$(input_window "$(printf '%s' '{"type":"user"}' > "$TURNS/empty.jsonl"; printf '%s' "$TURNS/empty.jsonl")" PreToolUse s4 Edit "$CODE")" PASS

# --- сжатие: замер до границы не считается, метка до границы снимается ----------------------

# Запись: строка расхода, граница сжатия и, если задано, строка расхода после неё.
squeezed() {
    local path
    path="$TURNS/squeezed-$1-${2:-none}-$RANDOM.jsonl"
    jq -c -n --argjson f "$1" \
        '{type:"assistant",message:{usage:{input_tokens:$f,cache_creation_input_tokens:0,cache_read_input_tokens:0,output_tokens:0}}}' \
        > "$path"
    printf '%s\n' '{"type":"system","subtype":"compact_boundary"}' >> "$path"
    if [ -n "${2:-}" ]; then
        jq -c -n --argjson f "$2" \
            '{type:"assistant",message:{usage:{input_tokens:$f,cache_creation_input_tokens:0,cache_read_input_tokens:0,output_tokens:0}}}' \
            >> "$path"
    fi
    printf '%s' "$path"
}

# Есть ли метка остановки сессии после вызова: ЕСТЬ | НЕТ.
expect_mark() {
    local label="$1" json="$2" sid="$3" want="$4" got
    printf '%s' "$json" | "$HOOKS/window-fill-guard.sh" >/dev/null 2>&1
    if [ -f "${TMPDIR}claude-window-stop/$sid" ] || [ -f "${TMPDIR%/}/claude-window-stop/$sid" ]; then got="ЕСТЬ"; else got="НЕТ"; fi
    report "$label" "$got" "$want"
}

set_mark() { mkdir -p "${TMPDIR%/}/claude-window-stop" && : > "${TMPDIR%/}/claude-window-stop/$1"; }

# SC-AK-2026 — замер до сжатия не держит первый вызов после него
expect_window "SC-AK-2026 после сжатия замера ещё нет" "$(input_window "$(squeezed 120000)" PreToolUse q1 Edit "$CODE")" PASS
expect_window "SC-AK-2026 после сжатия замер ниже порога" "$(input_window "$(squeezed 120000 40000)" PreToolUse q2 Edit "$CODE")" PASS
expect_window "SC-AK-2026 после сжатия замер выше порога" "$(input_window "$(squeezed 40000 120000)" PreToolUse q3 Edit "$CODE")" DENY

# SC-AK-2027 — метка остановки до сжатия снимается на первом вызове после него
set_mark q4
expect_mark "SC-AK-2027 сжатие без замера снимает метку" "$(input_window "$(squeezed 120000)" PreToolUse q4 Read "$CODE")" q4 НЕТ
set_mark q5
expect_mark "SC-AK-2027 замер после сжатия ниже порога снимает метку" "$(input_window "$(squeezed 120000 40000)" PostToolUse q5)" q5 НЕТ
set_mark q6
expect_mark "SC-AK-2027 без сжатия метка стоит" "$(input_window "$STOP" PostToolUse q6)" q6 ЕСТЬ
SYNTH="$TURNS/synthetic-$RANDOM.jsonl"
cp "$STOP" "$SYNTH"
printf '%s\n' '{"type":"assistant","message":{"model":"<synthetic>","usage":{"input_tokens":0,"cache_creation_input_tokens":0,"cache_read_input_tokens":0,"output_tokens":0}}}' >> "$SYNTH"
set_mark q7
expect_mark "SC-AK-2027 синтетический ответ с нулевым расходом метку не снимает" "$(input_window "$SYNTH" PostToolUse q7)" q7 ЕСТЬ

suite_result "страж окна"
