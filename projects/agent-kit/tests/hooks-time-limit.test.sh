#!/usr/bin/env bash
# rt-suite-waits: спит на пределах времени, которые проверяет; процессора берёт четверть своего времени
# Сценарии SC-AK-2045: хуки, которые зовут движок под пределом, по пределу снимают вызов вместе с
# потомками. Поддельный движок запускает потомка, который через 8 с пишет файл, и зависает. Хук с
# пределом 3 с отдаёт ход быстрее 7 с, и файла потомка после этого нет. Голый `alarm` перед `exec`
# снимал один node, и потомок писал файл.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "хуки: предел снимает вызов вместе с потомками"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
export TMPDIR="$TMP/"
unset RT_FLOW_ENGINE RT_FLOW_VERDICT_LIMIT RT_CONSCIENCE_LIMIT RT_MONITOR_CALL_LIMIT RT_STOP_CALL_LIMIT

# Каталог ссылок на всё из PATH, кроме `timeout`, `gtimeout` и perl; вид добавляет свои.
BASE="$TMP/base"
mkdir -p "$BASE"
( IFS=:; for dir in $PATH; do dir="$(cd "$dir" 2>/dev/null && pwd)" || continue; for f in "$dir"/*; do n="${f##*/}"
    case "$n" in timeout | gtimeout | perl) continue ;; esac
    [ -x "$f" ] && [ ! -e "$BASE/$n" ] && ln -s "$f" "$BASE/$n"; done; done )
# $1 — имя каталога, дальше — команды из PATH машины, которые в него попадают.
kind() {
    local bin="$TMP/$1" cmd
    shift
    cp -RP "$BASE" "$bin"
    for cmd in "$@"; do ln -s "$(command -v "$cmd")" "$bin/$cmd"; done
}
kind perl-only perl
REAL_TIMEOUT="$(command -v timeout || command -v gtimeout)"
report "SC-AK-2045 — на машине есть timeout или gtimeout" "$([ -n "$REAL_TIMEOUT" ] && echo есть || echo нет)" есть
mkdir -p "$TMP/timeout-only"
cp -RP "$BASE/." "$TMP/timeout-only/"
[ -n "$REAL_TIMEOUT" ] && ln -s "$REAL_TIMEOUT" "$TMP/timeout-only/timeout"

# Движок: потомок через 8 с пишет файл $CHILD, сам движок отмечает вызов файлом $ASKED и зависает.
ENGINE="$TMP/hang.mjs"
cat >"$ENGINE" <<'EOF'
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
writeFileSync(process.env.ASKED, 'x');
spawn('sh', ['-c', `sleep 8; touch "${process.env.CHILD}"`], { stdio: 'ignore' });
setTimeout(() => {}, 20000);
EOF
export ENGINE

# Запись сессии: фоновая задача пишет файл, Monitor смотрит его через tail -f; находка совести.
REC="$TMP/rec.jsonl"
{
    jq -cn --arg l "$TMP/set.log" '{type:"assistant",message:{content:[{type:"tool_use",id:"tb1",name:"Bash",input:{command:("bash set.sh > "+$l),run_in_background:true}}]}}'
    jq -cn --arg o "$TMP/set.log" '{type:"user",toolUseResult:{backgroundTaskId:"b1"},message:{content:[{type:"tool_result",tool_use_id:"tb1",content:("Command running in background with ID: b1. Output is being written to: "+$o)}]}}'
    jq -cn '{type:"user",message:{content:[{type:"text",text:"продолжай"}]}}'
    jq -cn --arg t 'СОВЕСТЬ: повтор
РАЗБОР: 2026-08-18-ready-work-left-in-drafts.md
ЧТО СЕЙЧАС: работа отдана и брошена черновиком
ЧЕМ КОНЧИЛОСЬ ТОГДА: готовая работа простояла невлитой' '{type:"user",message:{content:[{type:"tool_result",content:$t}]}}'
    jq -cn '{type:"assistant",message:{content:[{type:"text",text:"Понял."}]}}'
} >"$REC"
REPO="$TMP/repo"
git init -q "$REPO"

input_of() {
    case "$1" in
        monitor) jq -cn --arg p "$REC" --arg c "tail -f $TMP/set.log" --arg w "$TMP" '{session_id:"s",hook_event_name:"PreToolUse",tool_name:"Monitor",tool_input:{command:$c},transcript_path:$p,cwd:$w}' ;;
        stop-call) jq -cn --arg p "$REC" --arg w "$TMP" '{session_id:"s",hook_event_name:"PreToolUse",tool_name:"Bash",tool_input:{command:"ls"},transcript_path:$p,cwd:$w}' ;;
        *) jq -cn --arg p "$REC" --arg w "$REPO" '{session_id:"s",hook_event_name:"Stop",transcript_path:$p,cwd:$w,stop_hook_active:false}' ;;
    esac
}

# $1 — подпись, $2 — каталог PATH, $3 — вид ввода, $4 — файл хука; дальше — переменные предела.
# Печатает «секунды файл-потомка вызов-движка».
run_hook() {
    local bin="$1" what="$2" hook="$3" start took
    shift 3
    rm -f "$TMP/child" "$TMP/asked"
    start="$(date +%s)"
    input_of "$what" | (cd "$REPO" && env PATH="$TMP/$bin" CLAUDE_PROJECT_DIR="$REPO" RT_FLOW_ENGINE="$ENGINE" \
        ASKED="$TMP/asked" CHILD="$TMP/child" "$@" bash "$hook" >/dev/null 2>&1)
    took=$(($(date +%s) - start))
    sleep "$((took < 10 ? 10 - took : 1))"
    printf '%s %s %s' "$([ "$took" -lt 7 ] && echo быстро || echo "долго:$took")" \
        "$([ -e "$TMP/child" ] && echo потомок-жив || echo потомок-снят)" "$([ -e "$TMP/asked" ] && echo движок-зван || echo движок-не-зван)"
}
WANT='быстро потомок-снят движок-зван'

for bin in perl-only timeout-only; do
    report "SC-AK-2045 — $bin: хук хода работы" "$(run_hook "$bin" stop "$HOOKS/turn-exit-guard.sh" RT_FLOW_VERDICT_LIMIT=3)" "$WANT"
    report "SC-AK-2045 — $bin: хук совести" "$(run_hook "$bin" stop "$HOOKS/conscience-guard.sh" RT_CONSCIENCE_LIMIT=3)" "$WANT"
    report "SC-AK-2045 — $bin: хук монитора" "$(run_hook "$bin" monitor "$HOOKS/monitor-stream-guard.sh" RT_MONITOR_CALL_LIMIT=3)" "$WANT"
    report "SC-AK-2045 — $bin: хук остановки владельца" "$(run_hook "$bin" stop-call "$HOOKS/owner-stop-call-guard.sh" RT_STOP_CALL_LIMIT=3)" "$WANT"
done

# --- ветка диспетчера с пределом 3 с ------------------------------------------------------------
DISP="$TMP/dispatch"
mkdir -p "$DISP"
cp "$HOOKS/dispatch.sh" "$HOOKS/hook-input.sh" "$HOOKS/utf8.sh" "$HOOKS/time-limit.sh" "$HOOKS/facts.sh" "$HOOKS/binary.sh" "$DISP/" 2>/dev/null
printf '#!/usr/bin/env bash\n# rt-hook: PreToolUse .*\n# rt-hook-timeout: 3\n( sleep 8; touch "%s" ) &\nsleep 20\n' "$TMP/child" >"$DISP/zz_hang.sh"
rm -f "$TMP/child"
start="$(date +%s)"
out="$(input_of stop-call | (cd "$REPO" && PATH="$TMP/perl-only" CLAUDE_PROJECT_DIR="$REPO" bash "$DISP/dispatch.sh" PreToolUse 2>/dev/null))"
took=$(($(date +%s) - start))
sleep "$((took < 10 ? 10 - took : 1))"
report "SC-AK-2045 — perl-only: ветка диспетчера отдаёт ход за предел" "$([ "$took" -lt 7 ] && echo быстро || echo "долго:$took")" быстро
report "SC-AK-2045 — perl-only: потомок ветки диспетчера снят" "$([ -e "$TMP/child" ] && echo жив || echo снят)" снят
report "SC-AK-2045 — perl-only: отказ ветки называет предел" "$(printf '%s' "$out" | grep -c 'zz_hang.sh ran past its limit of 3 s')" 1
out="$(input_of stop-call | (cd "$REPO" && PATH="$TMP/timeout-only" CLAUDE_PROJECT_DIR="$REPO" bash "$DISP/dispatch.sh" PreToolUse 2>/dev/null))"
report "SC-AK-2045 — timeout-only: диспетчер без perl отказывает, а не зовёт ветку" "$(printf '%s' "$out" | grep -c 'not found in PATH — perl')" 1

# --- ограничитель, когда на машине есть и perl, и timeout --------------------------------------
kind both perl
[ -n "$REAL_TIMEOUT" ] && ln -s "$REAL_TIMEOUT" "$TMP/both/timeout"
LIB="$HOOKS/time-limit.sh"
# Вызов глух к TERM, отмечает старт файлом up-<имя>, а доживший пишет left-<имя>.
printf '#!/bin/sh\ntrap "" TERM\ntouch "%s/up-$1"\nsleep "$2"\ntouch "%s/left-$1"\n' "$TMP" "$TMP" >"$TMP/deaf.sh"
DEAF="sh '$TMP/deaf.sh'"
# Оболочка с ограничителем стоит во главе своей группы, как хук у приложения; $1 — текст вызова.
hooked() { PATH="$TMP/both" exec perl -e 'setpgrp(0, 0); exec @ARGV' bash -c ". '$LIB'; $1"; }
# Сигнал $1 группе вызова $3 после того, как отметился старт $2.
signalled() {
    local group tries=0
    hooked "$3" &
    group=$!
    while [ ! -e "$TMP/up-$2" ] && [ "$tries" -lt 50 ]; do sleep 0.2; tries=$((tries + 1)); done
    kill "-$1" -- "-$group" 2>/dev/null
}
fate() { [ -e "$TMP/up-$1" ] || { echo не-стартовал; return; }; [ -e "$TMP/left-$1" ] && echo жив || echo снят; }
hooked "rt_limited 3 sh -c \"($DEAF deaf 6) & wait\"" &
hooked "rt_limited 3 bash -c \". '$LIB'; v=\\\$(rt_limited 20 $DEAF nested 6)\"" &
# У TERM предел 30 с: вызов снимает только сигнал. У KILL предел 3 с, и вызов кончает свой alarm.
signalled TERM TERM "rt_limited 30 $DEAF TERM 6" 2>/dev/null
signalled TERM nestedTERM "rt_limited 30 bash -c \". '$LIB'; rt_limited 30 $DEAF nestedTERM 6\"" 2>/dev/null
signalled KILL KILL "rt_limited 3 $DEAF KILL 8" 2>/dev/null
wait 2>/dev/null
sleep 9
report "SC-AK-2045 — предел снимает потомка, глухого к TERM" "$(fate deaf)" снят
report "SC-AK-2045 — предел снимает глухой вызов под вложенным ограничителем" "$(fate nested)" снят
report "SC-AK-2045 — TERM группе хука снимает глухой вызов" "$(fate TERM)" снят
report "SC-AK-2045 — TERM группе хука снимает глухой вызов под вложенным ограничителем" "$(fate nestedTERM)" снят
report "SC-AK-2045 — после KILL группе хука прямой вызов кончает свой alarm" "$(fate KILL)" снят

# --- хуки без time-limit.sh рядом зовут движок без предела и не падают ----------------------------
BARE="$TMP/bare"
cp -R "$HOOKS" "$BARE"
rm -f "$BARE/time-limit.sh"
printf "import { writeFileSync } from 'node:fs'; writeFileSync(process.env.ASKED, 'x'); console.log('{}');\n" >"$TMP/quick.mjs"
for case in turn-exit:stop conscience:stop monitor-stream:monitor owner-stop-call:stop-call; do
    rm -f "$TMP/asked"
    code="$(input_of "${case#*:}" | (cd "$REPO" && PATH="$TMP/perl-only" CLAUDE_PROJECT_DIR="$REPO" RT_FLOW_ENGINE="$TMP/quick.mjs" ASKED="$TMP/asked" \
        bash "$BARE/${case%:*}-guard.sh" >/dev/null 2>&1; echo $?))"
    report "SC-AK-2045 — без time-limit.sh: ${case%:*} зовёт движок и не падает" "$code $([ -e "$TMP/asked" ] && echo зван || echo не-зван)" '0 зван'
done
rm -f "$DISP/time-limit.sh" "$TMP/asked"
printf '#!/usr/bin/env bash\n# rt-hook: PreToolUse .*\n# rt-hook-timeout: 2\ntouch "%s"\n' "$TMP/asked" >"$DISP/zz_hang.sh"
code="$(input_of stop-call | (cd "$REPO" && PATH="$TMP/perl-only" CLAUDE_PROJECT_DIR="$REPO" bash "$DISP/dispatch.sh" PreToolUse >/dev/null 2>&1; echo $?))"
report "SC-AK-2045 — без time-limit.sh: диспетчер запрещает вызов и ветку не зовёт" "$code $([ -e "$TMP/asked" ] && echo зван || echo не-зван)" '2 не-зван'

# Постоянный сторож по всем хукам пакета: поиск по названным файлам пропустил новый хук с голым alarm.
report "SC-AK-2069 — голого alarm нет ни в одном хуке" \
    "$(find "$HOOKS" -name '*.sh' ! -name time-limit.sh -exec grep -lE '^[^#]*alarm[[:space:]]*(\(|shift|[0-9]|\$|@)' {} + | wc -l | tr -d ' ')" 0

suite_result "хуки: предел снимает вызов вместе с потомками"
