#!/usr/bin/env bash
# Сценарии SC-AK-2033: хуки, которые зовут движок под пределом, по пределу снимают вызов вместе с
# потомками. Поддельный движок запускает потомка, который через 5 с пишет файл, и зависает. Хук с
# пределом 2 с отдаёт ход быстрее 5 с, и файла потомка после этого нет. Голый `alarm` перед `exec`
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
report "SC-AK-2033 — на машине есть timeout или gtimeout" "$([ -n "$REAL_TIMEOUT" ] && echo есть || echo нет)" есть
mkdir -p "$TMP/timeout-only"
cp -RP "$BASE/." "$TMP/timeout-only/"
[ -n "$REAL_TIMEOUT" ] && ln -s "$REAL_TIMEOUT" "$TMP/timeout-only/timeout"

# Движок: потомок через 5 с пишет файл $CHILD, сам движок отмечает вызов файлом $ASKED и зависает.
ENGINE="$TMP/hang.mjs"
cat >"$ENGINE" <<'EOF'
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
writeFileSync(process.env.ASKED, 'x');
spawn('sh', ['-c', `sleep 5; touch "${process.env.CHILD}"`], { stdio: 'ignore' });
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
    sleep 4
    printf '%s %s %s' "$([ "$took" -lt 5 ] && echo быстро || echo "долго:$took")" \
        "$([ -e "$TMP/child" ] && echo потомок-жив || echo потомок-снят)" "$([ -e "$TMP/asked" ] && echo движок-зван || echo движок-не-зван)"
}
WANT='быстро потомок-снят движок-зван'

for bin in perl-only timeout-only; do
    report "SC-AK-2033 — $bin: хук хода работы" "$(run_hook "$bin" stop "$HOOKS/turn-exit-guard.sh" RT_FLOW_VERDICT_LIMIT=2)" "$WANT"
    report "SC-AK-2033 — $bin: хук совести" "$(run_hook "$bin" stop "$HOOKS/conscience-guard.sh" RT_CONSCIENCE_LIMIT=2)" "$WANT"
    report "SC-AK-2033 — $bin: хук монитора" "$(run_hook "$bin" monitor "$HOOKS/monitor-stream-guard.sh" RT_MONITOR_CALL_LIMIT=2)" "$WANT"
    report "SC-AK-2033 — $bin: хук остановки владельца" "$(run_hook "$bin" stop-call "$HOOKS/owner-stop-call-guard.sh" RT_STOP_CALL_LIMIT=2)" "$WANT"
done

# --- ветка диспетчера с пределом 2 с ------------------------------------------------------------
DISP="$TMP/dispatch"
mkdir -p "$DISP"
cp "$HOOKS/dispatch.sh" "$HOOKS/hook-input.sh" "$HOOKS/utf8.sh" "$HOOKS/time-limit.sh" "$DISP/" 2>/dev/null
printf '#!/usr/bin/env bash\n# rt-hook: PreToolUse .*\n# rt-hook-timeout: 2\n( sleep 5; touch "%s" ) &\nsleep 20\n' "$TMP/child" >"$DISP/zz_hang.sh"
for bin in perl-only timeout-only; do
    rm -f "$TMP/child"
    start="$(date +%s)"
    out="$(input_of stop-call | (cd "$REPO" && PATH="$TMP/$bin" CLAUDE_PROJECT_DIR="$REPO" bash "$DISP/dispatch.sh" PreToolUse 2>/dev/null))"
    took=$(($(date +%s) - start))
    sleep 4
    report "SC-AK-2033 — $bin: ветка диспетчера отдаёт ход за предел" "$([ "$took" -lt 5 ] && echo быстро || echo "долго:$took")" быстро
    report "SC-AK-2033 — $bin: потомок ветки диспетчера снят" "$([ -e "$TMP/child" ] && echo жив || echo снят)" снят
    report "SC-AK-2033 — $bin: отказ ветки называет код 124" "$(printf '%s' "$out" | grep -c 'code 124')" 1
done

# --- ограничитель, когда на машине есть и perl, и timeout --------------------------------------
kind both perl
[ -n "$REAL_TIMEOUT" ] && ln -s "$REAL_TIMEOUT" "$TMP/both/timeout"
LIB="$HOOKS/time-limit.sh"
limited() ( PATH="$TMP/both"; . "$LIB"; rt_limited "$@" )
rm -f "$TMP"/left-*
limited 1 sh -c "(trap '' TERM; sleep 4; touch '$TMP/left-deaf') & wait" &
limited 1 bash -c ". '$LIB'; v=\$(rt_limited 8 sh -c \"sleep 4; touch '$TMP/left-nested'\")" &
# Сигнал группе хука: оболочка с ограничителем стоит во главе своей группы, как хук у приложения.
# У TERM предел 30 с: вызов снимает только сигнал. У KILL предел 2 с, и вызов кончает свой alarm.
for case in TERM:30 KILL:2; do
    sig="${case%:*}"
    PATH="$TMP/both" perl -e 'setpgrp(0, 0); exec @ARGV' bash -c ". '$LIB'; rt_limited ${case#*:} sh -c \"sleep 6; touch '$TMP/left-$sig'\"" &
    group=$!
    sleep 1
    kill "-$sig" -- "-$group" 2>/dev/null
done 2>/dev/null
wait 2>/dev/null
sleep 6
report "SC-AK-2033 — предел снимает потомка, глухого к TERM" "$([ -e "$TMP/left-deaf" ] && echo жив || echo снят)" снят
report "SC-AK-2033 — предел снимает вызов под вложенным ограничителем" "$([ -e "$TMP/left-nested" ] && echo жив || echo снят)" снят
report "SC-AK-2033 — TERM группе хука снимает вызов" "$([ -e "$TMP/left-TERM" ] && echo жив || echo снят)" снят
report "SC-AK-2033 — после KILL группе хука вызов кончает свой alarm" "$([ -e "$TMP/left-KILL" ] && echo жив || echo снят)" снят

# --- хуки без time-limit.sh рядом зовут движок без предела и не падают ----------------------------
BARE="$TMP/bare"
cp -R "$HOOKS" "$BARE"
rm -f "$BARE/time-limit.sh"
printf "import { writeFileSync } from 'node:fs'; writeFileSync(process.env.ASKED, 'x'); console.log('{}');\n" >"$TMP/quick.mjs"
for case in turn-exit:stop conscience:stop monitor-stream:monitor owner-stop-call:stop-call; do
    rm -f "$TMP/asked"
    code="$(input_of "${case#*:}" | (cd "$REPO" && PATH="$TMP/perl-only" CLAUDE_PROJECT_DIR="$REPO" RT_FLOW_ENGINE="$TMP/quick.mjs" ASKED="$TMP/asked" \
        bash "$BARE/${case%:*}-guard.sh" >/dev/null 2>&1; echo $?))"
    report "SC-AK-2033 — без time-limit.sh: ${case%:*} зовёт движок и не падает" "$code $([ -e "$TMP/asked" ] && echo зван || echo не-зван)" '0 зван'
done
rm -f "$DISP/time-limit.sh" "$TMP/asked"
printf '#!/usr/bin/env bash\n# rt-hook: PreToolUse .*\n# rt-hook-timeout: 2\ntouch "%s"\n' "$TMP/asked" >"$DISP/zz_hang.sh"
code="$(input_of stop-call | (cd "$REPO" && PATH="$TMP/perl-only" CLAUDE_PROJECT_DIR="$REPO" bash "$DISP/dispatch.sh" PreToolUse >/dev/null 2>&1; echo $?))"
report "SC-AK-2033 — без time-limit.sh: диспетчер зовёт ветку и не падает" "$code $([ -e "$TMP/asked" ] && echo зван || echo не-зван)" '0 зван'

suite_result "хуки: предел снимает вызов вместе с потомками"
