#!/usr/bin/env bash
# Сценарии SC-AK-2065, SC-AK-2066 и SC-AK-2067: каждая ветка диспетчера идёт под пределом внутри
# предела записи настроек, ветка за пределом на событии без запрета не обрывает соседние, а зависшие
# perl, `jq` и `node` запрещают вызов. SC-AK-2042 — негодный файл рядом с диспетчером. Заглушки спят
# конечное время: на хуках, где предела нет, набор краснеет, а не висит.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "диспетчер: предел каждой ветки и каждого проверочного запуска"

TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
export TMPDIR="$TMP/"
export NVM_DIR="$TMP/no-nvm"
REPO="$TMP/repo"
git init -q "$REPO"
REAL_PERL="$(command -v perl)" REAL_JQ="$(command -v jq)" REAL_NODE="$(command -v node)"
# Сон заглушек несёт номер запуска набора: поиск оставшихся процессов не видит соседнего запуска.
HANG="sleep 12.3$$" LEFT="sleep 12.5$$"

# Каталог хуков из диспетчера и его соседей; ветки кладёт сам случай.
kit() {
    mkdir -p "$TMP/$1"
    for f in dispatch hook-input utf8 time-limit facts answers deny-tail binary roles; do cp "$HOOKS/$f.sh" "$TMP/$1/" 2>/dev/null; done
}
# Ветка: $1 — каталог, $2 — имя, $3 — объявление события, $4 — тело, дальше строки шапки.
branch() {
    local file="$TMP/$1/$2.sh"
    printf '#!/usr/bin/env bash\n# rt-hook: %s\n' "$3" >"$file"
    [ -n "${5:-}" ] && printf '%s\n' "$5" >>"$file"
    printf '%s\n' "$4" >>"$file"
}
# Корень проекта с настройками: $1 — имя, $2 — текст `settings.json`, $3 — текст `settings.local.json`.
root() {
    mkdir -p "$TMP/$1/.claude"
    [ -n "${2:-}" ] && printf '%s' "$2" >"$TMP/$1/.claude/settings.json"
    [ -n "${3:-}" ] && printf '%s' "$3" >"$TMP/$1/.claude/settings.local.json"
    printf '%s' "$TMP/$1"
}
# Настройки с записью диспетчера события $1 и пределом $2; пустой предел — записи без поля.
settings() {
    jq -cn --arg e "$1" --arg t "${2:-}" '{hooks:{($e):[{hooks:[
        ({type:"command",command:("\"$CLAUDE_PROJECT_DIR/.claude/hooks/dispatch.sh\" " + $e)} + (if $t == "" then {} else {timeout:($t|tonumber)} end))]}]}}'
}
input() {
    jq -cn --arg e "$1" --arg t "${2:-Bash}" --arg w "$REPO" '{session_id:"s",hook_event_name:$e,cwd:$w,stop_hook_active:false}
        + (if $e == "PreToolUse" or $e == "PostToolUse" or $e == "PermissionRequest" then {tool_name:$t,tool_input:{command:"ls"}} elif $e == "SessionStart" then {source:$t} else {} end)'
}
# $1 — каталог хуков, $2 — событие, дальше переменные окружения. Кладёт вывод в OUT, секунды в TOOK.
run() {
    local dir="$1" event="$2" start
    shift 2
    start="$(date +%s)"
    OUT="$(input "$event" "$([ "$event" = SessionStart ] && echo startup || echo Bash)" |
        (cd "$REPO" && env CLAUDE_PROJECT_DIR="$ROOT" "$@" bash "$TMP/$dir/dispatch.sh" "$event" 2>/dev/null))"
    CODE=$?
    TOOK=$(($(date +%s) - start))
}
denied() { printf '%s' "$OUT" | jq -e '.hookSpecificOutput.permissionDecision == "deny" or .decision == "block"' >/dev/null 2>&1; }
# Побайтно: за негодным байтом `grep` в UTF-8 слово не находит.
has() { printf '%s' "$OUT" | LC_ALL=C grep -qF -- "$1"; }
window_denied() { printf '%s' "$OUT" | jq -e '.hookSpecificOutput.hookEventName == "PermissionRequest" and .hookSpecificOutput.decision.behavior == "deny"' >/dev/null 2>&1; }
yes_if() { if "$@"; then echo да; else echo нет; fi; }

# --- предел, который получает ограничитель на настоящем запуске --------------------------------
mkdir -p "$TMP/logperl"
printf '#!/bin/sh\ncase "$2" in *setpgrp*) printf "%%s %%s\\n" "$3" "${5##*/}" >>"%s" ;; esac\nexec "%s" "$@"\n' "$TMP/limits" "$REAL_PERL" >"$TMP/logperl/perl"
chmod +x "$TMP/logperl/perl"
# $1 — каталог хуков, $2 — событие, дальше переменные. Печатает предел, с которым запущена ветка.
passed_limit() {
    local dir="$1" event="$2"
    shift 2
    rm -f "$TMP/limits"
    run "$dir" "$event" PATH="$TMP/logperl:$PATH" "$@"
    sed -n 's/ zz-quick\.sh$//p' "$TMP/limits" 2>/dev/null | head -1
}
# Число в пределах от $2 до $3: секунды самого запуска входят в остаток записи.
between() { [ -n "$1" ] && [ "$1" -ge "$2" ] && [ "$1" -le "$3" ] && echo да || echo "нет:${1:-пусто}"; }

kit plain
branch plain zz-quick 'PreToolUse .*' ':'
printf '# rt-hook: UserPromptSubmit\n' >>"$TMP/plain/zz-quick.sh"
ROOT="$(root bare)"
report "SC-AK-2065 — предел по умолчанию на вызове инструмента" "$(passed_limit plain PreToolUse)" 300
report "SC-AK-2065 — предел по умолчанию на вводе владельца" "$(passed_limit plain UserPromptSubmit)" 8
report "SC-AK-2065 — переменная с нечислом оставляет умолчание" "$(passed_limit plain PreToolUse RT_HOOK_LIMIT_ZZ_QUICK=abc)" 300
kit zero
branch zero zz-quick 'PreToolUse .*' ':' '# rt-hook-timeout: 0'
report "SC-AK-2065 — ноль в шапке значит умолчание" "$(passed_limit zero PreToolUse)" 300
ROOT="$(root hundred "$(settings PreToolUse 100)")"
report "SC-AK-2065 — предел не больше остатка записи" "$(between "$(passed_limit plain PreToolUse)" 70 90)" да
ROOT="$(root local "$(settings PreToolUse 600)" "$(settings PreToolUse 50)")"
report "SC-AK-2065 — короткая запись в местных настройках берётся наименьшей" "$(between "$(passed_limit plain PreToolUse)" 30 45)" да
kit long
branch long zz-quick 'PreToolUse .*' ':' '# rt-hook-timeout: 1800'
ROOT="$(root nofield "$(settings PreToolUse)")"
report "SC-AK-2065 — запись без поля берётся умолчанием приложения" "$(between "$(passed_limit long PreToolUse)" 560 580)" да
ROOT="$(root broken '{ broken')"
report "SC-AK-2065 — настройки не разбираются: умолчание приложения" "$(between "$(passed_limit long PreToolUse)" 560 580)" да
ROOT="$(root half "$(settings PreToolUse 50)" '{ broken')"
report "SC-AK-2065 — негодный второй файл настроек не отменяет короткую запись" "$(between "$(passed_limit plain PreToolUse)" 30 45)" да
ROOT="$(root raised "$(settings PreToolUse 900)")"
report "SC-AK-2065 — поднятая запись даёт переменной больше" "$(passed_limit plain PreToolUse RT_HOOK_LIMIT_ZZ_QUICK=700)" 700
# Повтор проверок всех шагов плана при открытии PR идёт минутами: под умолчанием PR не открыть.
kit rerun
branch rerun zz-quick 'PreToolUse .*' ':' "$(grep -m1 '^# rt-hook-timeout:' "$HOOKS/git-guard-delivery.sh")"
ROOT="$(root roomy "$(settings PreToolUse 6000)")"
report "SC-AK-2068 — проверке открытия PR хватает предела на повтор шагов" "$(passed_limit rerun PreToolUse)" 3600
kit own
branch own zz-quick 'PreToolUse .*' ':' '# rt-hook-timeout: 1200'
ROOT="$(root sum "$(settings PreToolUse 600)")"
report "SC-AK-2065 — своя ветка вне суммы режется по записи" "$(between "$(passed_limit own PreToolUse)" 560 580)" да

kit hang
branch hang zz-hang 'PreToolUse .*' 'sleep 25'
ROOT="$(root short "$(settings PreToolUse 20)")"
run hang PreToolUse
report "SC-AK-2065 — короткая запись: запрет раньше её предела" "$(yes_if denied) $([ "$TOOK" -lt 20 ] && echo быстро || echo "долго:$TOOK")" 'да быстро'
report "SC-AK-2065 — короткая запись: отказ называет поле записи" "$(yes_if has 'raises \"timeout\" of the dispatcher entry of PreToolUse')" да
ROOT="$(root spent "$(settings PreToolUse 3)")"
run hang PreToolUse
report "SC-AK-2067 — остаток вышел на проверках: назван предел записи, а не команда" \
    "$(yes_if denied) $(yes_if has 'raises \"timeout\" of the dispatcher entry of PreToolUse') $(yes_if has 'nvm install')" 'да да нет'
ROOT="$(root bare)"

kit child
branch child zz-child 'PreToolUse .*' 'sleep 12 & exit 0'
run child PreToolUse
report "SC-AK-2065 — потомок держит поток вывода, а диспетчер нет" "$([ "$TOOK" -lt 6 ] && echo быстро || echo "долго:$TOOK")" быстро
kit back
branch back zz-back 'PreToolUse .*' "( sleep 2; touch \"$TMP/survived\" ) >/dev/null 2>&1 & exit 0"
run back PreToolUse
sleep 4
report "SC-AK-2065 — фоновый потомок живёт после обычного выхода ветки" "$(yes_if test -e "$TMP/survived")" да

kit notmp
branch notmp zz-mark 'PreToolUse .*' "touch \"$TMP/called\""
printf '# rt-hook: SessionStart\n# rt-hook: Stop\n' >>"$TMP/notmp/zz-mark.sh"
run notmp PreToolUse TMPDIR="$TMP/absent/dir"
report "SC-AK-2065 — нет временного файла: запрет, ветка не зовётся" "$(yes_if denied) $(yes_if test -e "$TMP/called")" 'да нет'
report "SC-AK-2065 — нет временного файла: назван выход" "$(yes_if has 'frees the disk or fixes TMPDIR')" да
run notmp SessionStart TMPDIR="$TMP/absent/dir"
report "SC-AK-2065 — нет временного файла: на входе в сессию слова в контексте" "$(printf '%s' "$OUT" | jq -r '.hookSpecificOutput.additionalContext' 2>/dev/null | grep -c 'NOT JUDGED')" 1
OUT="$(input Stop | jq -c '.stop_hook_active = true' | (cd "$REPO" && env CLAUDE_PROJECT_DIR="$ROOT" TMPDIR="$TMP/absent/dir" bash "$TMP/notmp/dispatch.sh" Stop 2>/dev/null))"
report "SC-AK-2065 — нет временного файла: повторный конец хода отпущен" "${OUT:-пусто}" пусто
rm -f "$TMP/called"
OUT="$(input PreToolUse | (cd "$REPO" && CLAUDE_PROJECT_DIR="$ROOT" bash -c 'trap "" XFSZ; ulimit -f 0; exec bash "$0" PreToolUse' "$TMP/notmp/dispatch.sh" 2>&1))"
CODE=$?
report "SC-AK-2065 — оборванная запись ввода: запрет, ветка не зовётся" "$({ denied || [ "$CODE" = 2 ]; } && echo да || echo "нет:$CODE") $(yes_if test -e "$TMP/called")" 'да нет'
DENY="printf '{\"hookSpecificOutput\":{\"hookEventName\":\"PreToolUse\",\"permissionDecision\":\"deny\",\"permissionDecisionReason\":\"%3000s\"}}\\n' x"
for case in "cut0:$DENY; exit 0:с кодом 0" "cut1:$DENY:с кодом записи"; do
    name="${case%%:*}" body="${case#*:}"
    kit "$name"
    branch "$name" zz-deny 'PreToolUse .*' "${body%:*}"
    OUT="$(input PreToolUse | (cd "$REPO" && CLAUDE_PROJECT_DIR="$ROOT" bash -c 'trap "" XFSZ; ulimit -f 1; exec bash "$0" PreToolUse' "$TMP/$name/dispatch.sh" 2>/dev/null))"
    report "SC-AK-2065 — оборванный ответ ветки ${case##*:}: запрет с выходом" "$(yes_if denied) $(yes_if has 'frees the disk or fixes TMPDIR')" 'да да'
done

# --- файлы рядом с диспетчером ----------------------------------------------------------------
kit stale
branch stale zz-mark 'PreToolUse .*' "touch \"$TMP/stale-called\""
sed 's/^rt_record_room()/rt_record_room_gone()/' "$HOOKS/time-limit.sh" >"$TMP/stale/time-limit.sh"
run stale PreToolUse
report "SC-AK-2042 — ограничитель прежней редакции: запрет называет файл" \
    "$(yes_if denied) $(yes_if has 'the file time-limit.sh') $(yes_if test -e "$TMP/stale-called")" 'да да нет'
kit stale
rm -f "$TMP/stale/answers.sh"
run stale PreToolUse
report "SC-AK-2042 — нет файла ответов: запрет называет файл" "$(yes_if denied) $(yes_if has 'the file answers.sh')" 'да да'
sed '/^rt_answer_merge() {/,$d' "$HOOKS/answers.sh" >"$TMP/stale/answers.sh"
run stale PreToolUse
report "SC-AK-2042 — файл ответов обрезан: запрет называет файл" "$(yes_if denied) $(yes_if has 'the file answers.sh')" 'да да'

# --- пары «ветка, событие» пакета -------------------------------------------------------------
# Каждая пара — каталог с одной веткой: шапка пакетной, тело — зависание.
pair() {
    local file="$1" event="$2" n="$3" name matcher subject out start variable
    name="${file##*/}" name="${name%.sh}"
    matcher="$(sed -n "s/^# rt-hook:[[:space:]]*$event[[:space:]]*//p" "$file" | head -1)"
    subject="$(printf '%s' "$matcher" | sed -E 's/\(([^|()]*)\|[^()]*\)/\1/g; s/\|.*//; s/\.\*/x/g')"
    variable="RT_HOOK_LIMIT_$(printf '%s' "$name" | tr 'a-z' 'A-Z' | tr -c 'A-Z0-9' '_')"
    kit "pair$n"
    { echo '#!/usr/bin/env bash'; grep -E '^# rt-hook(-timeout)?:' "$file"; echo 'sleep 12'; } >"$TMP/pair$n/$name.sh"
    start="$(date +%s)"
    out="$(input "$event" "${subject:-Bash}" | (cd "$REPO" && env CLAUDE_PROJECT_DIR="$TMP/bare" "$variable=1" bash "$TMP/pair$n/dispatch.sh" "$event" 2>/dev/null))"
    if printf '%s' "$out" | grep -qF "$name.sh ran past its limit of 1 s" && [ $(($(date +%s) - start)) -lt 9 ] &&
        refused_on "$event" "$out"; then echo да; else echo нет; fi >"$TMP/pair$n.result"
}
# На событии с запретом слова о пределе должны быть запретом, а не сообщением.
refused_on() {
    case "$1" in
        PreToolUse | Stop | SubagentStop) OUT="$2" denied ;;
        PermissionRequest) OUT="$2" window_denied ;;
        *) return 0 ;;
    esac
}
n=0 labels=()
for file in "$HOOKS"/*.sh; do
    for event in $(sed -n 's/^# rt-hook:[[:space:]]*\([A-Za-z]*\).*/\1/p' "$file" | sort -u); do
        n=$((n + 1))
        labels[$n]="${file##*/} $event"
        pair "$file" "$event" "$n" &
        [ $((n % 8)) -eq 0 ] && wait
    done
done
wait
report "SC-AK-2065 — у пакета есть пары «ветка, событие»" "$([ "$n" -ge 56 ] && echo да || echo "нет:$n")" да
i=0
while [ "$i" -lt "$n" ]; do
    i=$((i + 1))
    report "SC-AK-2065 — пара ${labels[$i]}" "$(cat "$TMP/pair$i.result" 2>/dev/null)" да
done

# --- соседи на событиях без запрета -----------------------------------------------------------
ROOT="$(root bare)"
context() { printf '%s' "$OUT" | jq -r '.hookSpecificOutput.additionalContext' 2>/dev/null; }
for case in 'SessionStart:на входе в сессию' 'PostToolUse:после вызова' 'UserPromptSubmit:на вводе'; do
    event="${case%%:*}"
    kit "near$event"
    branch "near$event" aa-hang "$event" 'sleep 12'
    branch "near$event" zz-say "$event" 'echo NEIGHBOUR'
    run "near$event" "$event" RT_HOOK_LIMIT_AA_HANG=1
    report "SC-AK-2066 — соседи ${case#*:}: один ответ с обоими" "$(context | grep -cE 'NEIGHBOUR|aa-hang.sh ran past its limit of 1 s')" 2
done
kit all
for name in aa-hang bb-hang cc-hang; do branch all "$name" UserPromptSubmit 'sleep 12'; done
run all UserPromptSubmit
report "SC-AK-2066 — все ветки события зависли: диспетчер укладывается в запись" "$([ "$TOOK" -lt 30 ] && echo да || echo "нет:$TOOK")" да
report "SC-AK-2066 — все ветки события зависли: названы все три" "$(context | grep -cE '(aa|bb|cc)-hang.sh')" 3

# --- проверочные запуски ----------------------------------------------------------------------
# $1 — имя каталога, $2 — команда, $3 — тело подделки.
fake() {
    mkdir -p "$TMP/$1"
    printf '#!/bin/sh\n%s\n' "$3" >"$TMP/$1/$2"
    chmod +x "$TMP/$1/$2"
}
fake perl-hang perl "$HANG"
fake jq-hang jq "$HANG"
fake both-hang perl "$HANG"
fake both-hang jq "$HANG"
fake parse-hang jq "case \"\$*\" in *@sh*) $HANG ;; *) exec '$REAL_JQ' \"\$@\" ;; esac"
fake node-hang node "$HANG"
fake node-count node "echo x >>'$TMP/node-calls'; $HANG"
for v in 21.0.0 22.0.0; do fake "nvm-hang/versions/node/v$v/bin" node "$HANG"; done
fake node-slow node "sleep 3; exec '$REAL_NODE' \"\$@\""
kit probe
branch probe zz-mark 'PreToolUse .*' "touch \"$TMP/probed\""
# $1 — каталог подделки, $2 — что должен назвать отказ.
probed() {
    run probe PreToolUse PATH="$TMP/$1:$PATH" RT_HOOK_LIMIT_PROBE=2
    printf '%s %s %s' "$({ denied || [ "$CODE" = 2 ]; } && echo запрет || echo пропуск)" \
        "$({ has "$2" && has 'did not answer within 2 s' && has 'RT_HOOK_LIMIT_PROBE'; } && echo названо || echo не-названо)" \
        "$([ "$TOOK" -lt 9 ] && echo быстро || echo "долго:$TOOK")"
}
WANT='запрет названо быстро'
report "SC-AK-2067 — perl не отвечает" "$(probed perl-hang 'perl at')" "$WANT"
report "SC-AK-2067 — jq не отвечает" "$(probed jq-hang 'jq at')" "$WANT"
report "SC-AK-2067 — perl и jq не отвечают" "$(probed both-hang 'jq at')" "$WANT"
report "SC-AK-2067 — jq завис на разборе ввода" "$(probed parse-hang 'on the input')" "$WANT"
report "SC-AK-2067 — node не отвечает" "$(probed node-hang 'node at')" "$WANT"
rm -f "$TMP/probed"
run probe PreToolUse PATH="$TMP/node-slow:$PATH" RT_HOOK_LIMIT_PROBE=8
slow="${OUT:-пусто} $(yes_if test -e "$TMP/probed")"
run probe PreToolUse PATH="$TMP/node-slow:$PATH" RT_HOOK_LIMIT_PROBE=1
report "SC-AK-2067 — предел поднят переменной, а без неё запрет" "$slow $(yes_if has 'did not answer within 1 s')" 'пусто да да'
run probe PreToolUse PATH="$TMP/node-count:$PATH" RT_HOOK_LIMIT_PROBE=2
report "SC-AK-2067 — зависший node запускается один раз" "$(wc -l <"$TMP/node-calls" 2>/dev/null | tr -d ' ')" 1
ROOT="$(root twenty "$(settings PreToolUse 20)")"
run probe PreToolUse PATH="$TMP/node-hang:$PATH" NVM_DIR="$TMP/nvm-hang" RT_HOOK_LIMIT_PROBE=30
report "SC-AK-2067 — проверки узлов делят остаток записи" "$(yes_if denied) $([ "$TOOK" -lt 20 ] && echo в-записи || echo "долго:$TOOK")" 'да в-записи'
ROOT="$(root bare)"
kit answer
branch answer zz-deny 'PreToolUse .*' "echo '{\"hookSpecificOutput\":{\"hookEventName\":\"PreToolUse\",\"permissionDecision\":\"deny\",\"permissionDecisionReason\":\"x\"}}'"
fake answer-hang jq "case \"\$*\" in *permissionDecision*) $HANG ;; *) exec '$REAL_JQ' \"\$@\" ;; esac"
run answer PreToolUse PATH="$TMP/answer-hang:$PATH" RT_HOOK_LIMIT_PROBE=2
report "SC-AK-2067 — jq завис на ответе проверки: запрет называет её" \
    "$(yes_if denied) $(yes_if has 'on the answer of zz-deny.sh') $([ "$TOOK" -lt 9 ] && echo быстро || echo "долго:$TOOK")" 'да да быстро'
ROOT="$(root bare)"
kit nofacts
branch nofacts zz-mark 'PreToolUse .*' ':'
rm -f "$TMP/nofacts/facts.sh"
run nofacts PreToolUse PATH="$TMP/jq-hang:$PATH" RT_HOOK_LIMIT_PROBE=2
report "SC-AK-2067 — без facts.sh разбор ввода идёт под пределом" \
    "$(yes_if denied) $(yes_if has 'on the input') $([ "$TOOK" -lt 9 ] && echo быстро || echo "долго:$TOOK")" 'да да быстро'

kit left
branch left zz-hang 'PreToolUse .*' "$LEFT & $LEFT"
ROOT="$(root bare)"
run left PreToolUse RT_HOOK_LIMIT_ZZ_HANG=1
branch_took=$TOOK
run probe PreToolUse PATH="$TMP/both-hang:$PATH" RT_HOOK_LIMIT_PROBE=1
sleep 1
report "SC-AK-2067 — после отказа процессов нет" \
    "$([ "$branch_took" -lt 7 ] && [ "$TOOK" -lt 7 ] && echo быстро || echo "долго:$branch_took,$TOOK") $(pgrep -f "sleep 12\.(3|5)$$\$" >/dev/null && echo живы || echo сняты)" 'быстро сняты'

# --- SC-AK-2070 — окно разрешения запрещено там же, где вызов ---------------------------------------
ROOT="$(root bare)"
# Запрет окна приложение читает только решением с кодом 0; $1 — что должен назвать отказ.
window_refused() { { [ "$CODE" = 0 ] && window_denied && has "$1"; } && echo да || echo "нет:$CODE"; }
# $1 — каталог, $2 — тело ветки окна, дальше переменные запуска.
window_case() {
    local dir="$1" body="$2"
    shift 2
    kit "$dir"
    branch "$dir" zz-window PermissionRequest "$body"
    run "$dir" PermissionRequest "$@"
}
window_case w-limit 'sleep 12' RT_HOOK_LIMIT_ZZ_WINDOW=1
report 'SC-AK-2070 — ветка за пределом запрещает окно' "$(window_refused 'BLOCKED: zz-window.sh ran past its limit of 1 s')" да
# Возврат каретки и цвет в выводе ветки: с ними в тексте решение перестаёт разбираться.
window_case w-control 'printf "SAID\r\033[31m\n" >&2; exit 1'
report 'SC-AK-2070 — управляющий знак в выводе ветки не ломает запрет окна' "$(window_refused SAID)" да
# Половина буквы в выводе: `sed` в UTF-8 отказывался от всей строки, и запрет оставался без слов.
window_case w-byte 'printf "SAID \320 tail\n" >&2; exit 2'
report 'SC-AK-2070 — негодный байт не стирает слова запрета окна' "$(window_refused SAID) $(window_refused tail)" 'да да'
# Второй писатель отказа — у ограничителя: его слова доходят и с управляющим знаком, и с половиной буквы.
limiter_said() {
    (. "$HOOKS/time-limit.sh"; rt_refusal_answer PermissionRequest "$(printf 'SAID\r\033 \320 tail')") |
        jq -r '.hookSpecificOutput.decision.message' 2>/dev/null
}
report 'SC-AK-2070 — писатель отказа у ограничителя держит те же знаки' "$(limiter_said | grep -c '^SAID.*tail$')" 1
window_case w-unparsed '<<<<<<< HEAD'
report 'SC-AK-2070 — неразобранная ветка запрещает окно' "$(window_refused 'zz-window.sh does not parse')" да
window_case w-code 'echo SAID >&2; exit 2'
report 'SC-AK-2070 — ветка с кодом 2 запрещает окно' "$(window_refused SAID)" да
window_case w-notmp ':' TMPDIR="$TMP/absent/dir"
report 'SC-AK-2070 — без временного файла окно запрещено' "$(window_refused 'frees the disk or fixes TMPDIR')" да
window_case w-answer "echo '{\"hookSpecificOutput\":{\"hookEventName\":\"PermissionRequest\",\"decision\":{\"behavior\":\"deny\",\"permissionDecision\":\"x\"}}}'" \
    PATH="$TMP/answer-hang:$PATH" RT_HOOK_LIMIT_PROBE=2
report 'SC-AK-2070 — зависший jq на ответе запрещает окно' "$(window_refused 'on the answer of zz-window.sh')" да
# Файл рядом с диспетчером: $1 — каталог, $2 — файл, $3 — выражение sed, пустое — файла нет.
window_stale() {
    kit "$1"
    branch "$1" zz-window PermissionRequest ':'
    if [ -n "$3" ]; then sed "$3" "$HOOKS/$2" >"$TMP/$1/$2"; else rm -f "$TMP/$1/$2"; fi
    run "$1" PermissionRequest
    window_refused "the file $2"
}
report 'SC-AK-2070 — без time-limit.sh окно запрещено' "$(window_stale w-nolimit time-limit.sh '')" да
report 'SC-AK-2070 — прежний time-limit.sh запрещает окно' \
    "$(window_stale w-oldlimit time-limit.sh '/^rt_window_deny() {$/,/^}$/d')" да
report 'SC-AK-2070 — прежний answers.sh запрещает окно' \
    "$(window_stale w-oldjournal answers.sh '/^rt_answer_journal() {$/,/^}$/d') $(window_stale w-oldunparsed answers.sh '/^rt_answer_unparsed() {$/,/^}$/d')" 'да да'

suite_result "диспетчер: предел каждой ветки и каждого проверочного запуска"
