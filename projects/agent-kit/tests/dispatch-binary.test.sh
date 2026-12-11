#!/usr/bin/env bash
# rt-suite-waits: спит на пределах времени, которые проверяет; процессора берёт четверть своего времени
# Сценарии SC-AK-2511–SC-AK-2532 и SC-AK-2437–SC-AK-2452: диспетчер событий в бинарнике `rt-kit dispatch`. Поля ветки,
# карта веток и её хранение, строка команды, проверки команд с запоминанием, отказы бинарника, журнал
# конца хода и команда замера `check:kit-speed`. Набор гоняет настоящий бинарник через тонкий вход.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "диспетчер событий в бинарнике"

# Пустой ответ `mktemp` оставил бы `cd ""` на месте, и уборка удалила бы текущий каталог.
TMP="$(mktemp -d)" || exit 1
TMP="$(cd "${TMP:?}" && pwd -P)" || exit 1
trap 'chmod -R u+w "${TMP:?}" 2>/dev/null; rm -rf "${TMP:?}"' EXIT
export TMPDIR="$TMP/"
export NVM_DIR="$TMP/no-nvm"
JQ="$(command -v jq)"
NODE="$(command -v node)"
SPEED="$ASSETS/../../../tools/check-kit-speed.mjs"

# Дерево с входом и помощниками; ветки пишут своё имя в $CALLED.
REPO="$TMP/repo"
DISP="$REPO/.claude/hooks"
CACHE="$REPO/.claude/rt-kit/cache"
CALLED="$TMP/called"
mkdir -p "$DISP" "$REPO/.claude/rt-kit"
git init -q "$REPO"
git -C "$REPO" -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -q --allow-empty -m base
helpers() { cp "$HOOKS/dispatch.sh" "$HOOKS/utf8.sh" "$HOOKS/time-limit.sh" "$HOOKS/facts.sh" "$HOOKS/deny-tail.sh" "$HOOKS/binary.sh" "$DISP/"; }
helpers

# Ветка: имя, тело, затем строки объявления (`PreToolUse Bash`, `command: git push`).
branch() {
    local name="$1" body="$2" line
    shift 2
    {
        printf '#!/usr/bin/env bash\n'
        for line in "$@"; do
            case "$line" in command:*) printf '# rt-hook-command: %s\n' "${line#command: }" ;; *) printf '# rt-hook: %s\n' "$line" ;; esac
        done
        printf 'printf "%%s\\n" %s >>"%s"\n' "$name" "$CALLED"
        printf '%s\n' "$body"
    } >"$DISP/$name.sh"
    chmod +x "$DISP/$name.sh"
}
clear_branches() { find "$DISP" -name '*.sh' ! -name dispatch.sh ! -name utf8.sh ! -name time-limit.sh ! -name facts.sh ! -name deny-tail.sh ! -name binary.sh -delete; rm -f "$DISP"/*.txt; }

bash_input() { "$JQ" -cn --arg c "$1" --arg w "${2:-$REPO}" '{session_id:"s",tool_name:"Bash",tool_input:{command:$c},cwd:$w}'; }
edit_input() { "$JQ" -cn --arg t "${1:-Edit}" --arg w "$REPO" '{session_id:"s",tool_name:$t,tool_input:{file_path:"/w/a.ts"},cwd:$w}'; }
stop_input() { "$JQ" -cn --arg w "$REPO" '{session_id:"s",stop_hook_active:false,cwd:$w}'; }
start_input() { "$JQ" -cn --arg w "$REPO" '{session_id:"s",source:"startup",cwd:$w}'; }

# Событие $1 со входом $2 через вход дерева; остальные доводы — переменные окружения. Выходной поток
# в $out, поток ошибок в $err, код в $code: отказ без помощника ответа идёт кодом 2 в поток ошибок.
run_ev() {
    local event="$1" input="$2"
    shift 2
    rm -f "$CALLED"
    out="$(printf '%s' "$input" | (cd "$REPO" && env CLAUDE_PROJECT_DIR="$REPO" "$@" bash "$DISP/dispatch.sh" "$event" 2>"$TMP/err"))"
    code=$?
    err="$(cat "$TMP/err")"
}
called() { [ -f "$CALLED" ] && sort "$CALLED" | tr '\n' ' ' | sed 's/ $//'; }
has() { if printf '%s\n%s' "$out" "$err" | grep -qF -- "$1"; then echo есть; else echo нет; fi; }

# Каталог ссылок на всё из PATH, кроме node; `$TMP/bin-<name>` — он же с node из тела $2 или настоящим.
BASE="$TMP/base"
mkdir -p "$BASE"
( IFS=:; for dir in $PATH; do dir="$(cd "$dir" 2>/dev/null && pwd)" || continue; for f in "$dir"/*; do n="${f##*/}"
    case "$n" in node | git) continue ;; esac
    [ -x "$f" ] && [ ! -e "$BASE/$n" ] && ln -s "$f" "$BASE/$n"; done; done )
ln -s "$(command -v git)" "$BASE/git"
with_node() {
    local bin="$TMP/bin-$1"
    rm -rf "$bin"
    cp -RP "$BASE" "$bin"
    if [ -z "${2:-}" ]; then ln -s "$NODE" "$bin/node"; else printf '#!/bin/sh\n%s\n' "$2" >"$bin/node"; chmod +x "$bin/node"; fi
}
# Подставная программа $2 в каталоге $1: пишет свой старт в $3 и запускает настоящую $4.
stand_in() { mkdir -p "$1"; printf '#!/bin/sh\nprintf "%%s\\n" "%s" >>"%s"\nexec "%s" "$@"\n' "$2" "$3" "$4" >"$1/$2"; chmod +x "$1/$2"; }
with_node real
PATH_REAL="$TMP/bin-real"

# --- SC-AK-2511 — поля ветки -------------------------------------------------------------------------
branch fields 'printf "TOOL=%s|CMD=%s|FILE=%s|CWD=%s|SOURCE=[%s]|PARSED=%s\n" "$RT_HOOK_TOOL" "$RT_HOOK_CMD" "$RT_HOOK_FILE" "$RT_HOOK_CWD" "$RT_HOOK_SOURCE" "$RT_HOOK_PARSED" >"'"$TMP"'/fields"; printf "%s" "$RT_HOOK_INPUT" >"'"$TMP"'/input"' 'PreToolUse .*'
IN15='{"tool_name":"Bash","tool_input":{"command":"printf '"'"'x'"'"'","file_path":"/w/a.ts"},"cwd":"/w"}'
run_ev PreToolUse "$IN15" PATH="$PATH_REAL"
report "SC-AK-2511 — ветка получает поля вызова" "$(cat "$TMP/fields" 2>/dev/null)" "TOOL=Bash|CMD=printf 'x'|FILE=/w/a.ts|CWD=/w|SOURCE=[]|PARSED=1"
report "SC-AK-2511 — RT_HOOK_INPUT равен входу байт в байт" "$(cmp -s "$TMP/input" <(printf '%s' "$IN15") && echo равен)" 'равен'

# --- SC-AK-2512, SC-AK-2526 — большой вход и счёт по символам ---------------------------------------
clear_branches
branch big 'cat >"'"$TMP"'/stream"; printf "%s/%s\n" "${RT_HOOK_INPUT+input}" "${RT_HOOK_CMD+cmd}" >"'"$TMP"'/set"' 'PreToolUse .*'
skeleton="$(bash_input '')"
fill() { local n="$1" ch="$2" s=''; while [ "${#s}" -lt "$n" ]; do s="$s$ch$ch$ch$ch$ch$ch$ch$ch$ch$ch"; done; printf '%s' "${s:0:$n}"; }
IN16="$(bash_input "$(fill $((30001 - ${#skeleton})) a)")"
run_ev PreToolUse "$IN16" PATH="$PATH_REAL"
report "SC-AK-2512 — вход длиннее предела: поток целиком" "$(cmp -s "$TMP/stream" <(printf '%s' "$IN16") && echo целиком) ${#IN16}" 'целиком 30001'
report "SC-AK-2512 — RT_HOOK_INPUT и RT_HOOK_CMD не заданы" "$(cat "$TMP/set" 2>/dev/null)" '/'
IN30="$(bash_input "$(fill $((30000 - ${#skeleton})) я)")"
run_ev PreToolUse "$IN30" PATH="$PATH_REAL"
report "SC-AK-2526 — 30 000 символов двухбайтных букв: RT_HOOK_INPUT задан" "${#IN30} $(cat "$TMP/set" 2>/dev/null)" '30000 input/cmd'

# --- SC-AK-2513–2517, SC-AK-2437 — карта веток ------------------------------------------------------
clear_branches
branch first '' 'PreToolUse .*'
run_ev PreToolUse "$(bash_input ls)" PATH="$PATH_REAL"
branch added '' 'PreToolUse .*'
run_ev PreToolUse "$(bash_input ls)" PATH="$PATH_REAL"
report "SC-AK-2513 — ветка, добавленная после карты, позвана" "$(called)" 'added first'

clear_branches
branch decl '' 'PreToolUse Edit'
run_ev PreToolUse "$(edit_input Edit)" PATH="$PATH_REAL"
sed -i.bak 's/^# rt-hook: PreToolUse Edit$/# rt-hook: PreToolUse Write/' "$DISP/decl.sh" && rm -f "$DISP/decl.sh.bak"
run_ev PreToolUse "$(edit_input Write)" PATH="$PATH_REAL"
on_write="$(called)"
run_ev PreToolUse "$(edit_input Edit)" PATH="$PATH_REAL"
report "SC-AK-2514 — правленое объявление действует на следующем событии" "$on_write/$(called)" 'decl/'

clear_branches
branch stays '' 'PreToolUse .*'
branch removed '' 'PreToolUse .*'
run_ev PreToolUse "$(bash_input ls)" PATH="$PATH_REAL"
rm -f "$DISP/removed.sh"
run_ev PreToolUse "$(bash_input ls)" PATH="$PATH_REAL"
report "SC-AK-2515 — снятая ветка не позвана, о ней ни слова" "$(called) $code $(has removed)" 'stays 0 нет'

clear_branches
branch one '' 'PreToolUse .*'
branch two 'echo "{\"hookSpecificOutput\":{\"hookEventName\":\"PreToolUse\",\"additionalContext\":\"слово\"}}"' 'PreToolUse Bash'
rm -rf "$CACHE"
run_ev PreToolUse "$(bash_input ls)" PATH="$PATH_REAL"
fresh="$(called)|$code|$out"
size="$(wc -c <"$CACHE/map.json" | tr -d ' ')"
head -c $((size / 2)) "$CACHE/map.json" >"$TMP/half" && mv "$TMP/half" "$CACHE/map.json"
run_ev PreToolUse "$(bash_input ls)" PATH="$PATH_REAL"
report "SC-AK-2516 — карта, разрезанная пополам: как без карты" "$(called)|$code|$out" "$fresh"
"$JQ" -c '.version = "0.0.1"' "$CACHE/map.json" >"$TMP/old" 2>/dev/null || printf '{"version":"0.0.1","branches":[]}' >"$TMP/old"
mv "$TMP/old" "$CACHE/map.json"
run_ev PreToolUse "$(bash_input ls)" PATH="$PATH_REAL"
report "SC-AK-2516 — карта другой версии: как без карты" "$(called)|$code|$out" "$fresh"

# Двадцать событий разом перестраивают устаревшую карту; читатель в цикле разбирает каждое чтение.
clear_branches
mkdir -p "$TMP/c21"
for n in a b c; do
    printf '#!/usr/bin/env bash\n# rt-hook: PreToolUse .*\nprintf "%%s\\n" %s >>"%s/$RT_HOOK_CMD"\n' "$n" "$TMP/c21" >"$DISP/$n.sh"
done
run_ev PreToolUse "$(bash_input warm)" PATH="$PATH_REAL"
rm -f "$TMP/c21"/*
printf '#!/usr/bin/env bash\n# rt-hook: PreToolUse .*\nprintf "%%s\\n" d >>"%s/$RT_HOOK_CMD"\n' "$TMP/c21" >"$DISP/d.sh"
( while [ ! -e "$TMP/c21-stop" ]; do
    [ -e "$CACHE/map.json" ] && { "$JQ" -e . "$CACHE/map.json" >/dev/null 2>&1 || echo bad >>"$TMP/c21-bad"; }
    echo read >>"$TMP/c21-reads"
done ) &
reader=$!
for i in $(seq 1 20); do
    (printf '%s' "$(bash_input "ev$i")" | (cd "$REPO" && env CLAUDE_PROJECT_DIR="$REPO" PATH="$PATH_REAL" bash "$DISP/dispatch.sh" PreToolUse >/dev/null 2>&1)) &
done
for job in $(jobs -p); do [ "$job" = "$reader" ] || wait "$job"; done
touch "$TMP/c21-stop"
wait "$reader"
whole=0
for i in $(seq 1 20); do [ "$(sort "$TMP/c21/ev$i" 2>/dev/null | tr '\n' ' ')" = 'a b c d ' ] && whole=$((whole + 1)); done
report "SC-AK-2517 — каждое чтение карты разбирается" "$([ -s "$TMP/c21-reads" ] && echo читали) $(cat "$TMP/c21-bad" 2>/dev/null | wc -l | tr -d ' ')" 'читали 0'
report "SC-AK-2517 — каждое из двадцати событий позвало ветки каталога" "$whole" 20

clear_branches
branch decl37 '' 'PreToolUse (Edit)'
printf '#x\n' >>"$DISP/decl37.sh"
run_ev PreToolUse "$(edit_input Edit)" PATH="$PATH_REAL"
sed 's/^# rt-hook: PreToolUse (Edit)$/# rt-hook: PreToolUse Write/; s/^#x$/#xy/' "$DISP/decl37.sh" >"$TMP/decl37.sh"
chmod +x "$TMP/decl37.sh"
touch -r "$DISP/decl37.sh" "$TMP/decl37.sh"
report "SC-AK-2437 — замена того же размера" "$(wc -c <"$TMP/decl37.sh" | tr -d ' ')" "$(wc -c <"$DISP/decl37.sh" | tr -d ' ')"
mv "$TMP/decl37.sh" "$DISP/decl37.sh"
run_ev PreToolUse "$(edit_input Write)" PATH="$PATH_REAL"
report "SC-AK-2437 — ветка с прежним временем правки поймана: Write её зовёт" "$(called)" 'decl37'

# --- SC-AK-2518–2520, SC-AK-2527, SC-AK-2528 — строка команды ---------------------------------------
clear_branches
branch push '' 'PreToolUse Bash' 'command: git push'
branch any '' 'PreToolUse Bash'
run_ev PreToolUse "$(bash_input ls)" PATH="$PATH_REAL"
report "SC-AK-2518 — ветка со строкой команды не позвана на другой команде" "$(called)" 'any'
report "SC-AK-2520 — ветка без строки команды позвана на любой" "$(called | grep -c any)" 1
run_ev PreToolUse "$(bash_input 'cd x && git   push origin')" PATH="$PATH_REAL"
report "SC-AK-2519 — своя команда внутри цепочки зовёт ветку" "$(called)" 'any push'
pushes=''
for cmd in 'git -C . push origin x' 'git -c core.x=y push' 'git --no-pager push' 'git -C my\ dir push' \
    'git -C "my dir" push' '/usr/bin/git -C . push' 'cd x;git -C . push' 'cd x&&git -C . push'; do
    run_ev PreToolUse "$(bash_input "$cmd")" PATH="$PATH_REAL"
    pushes="$pushes$(called | grep -c push)"
done
report "SC-AK-2519 — флаги, путь к git и знаки оболочки не прячут команду" "$pushes" 11111111
run_ev PreToolUse "$(bash_input 'git pushx')" PATH="$PATH_REAL"
report "SC-AK-2528 — слово длиннее команды ветку не зовёт" "$(called)" 'any'
clear_branches
branch other '' 'PreToolUse Edit' 'Stop' 'command: git push'
run_ev PreToolUse "$(edit_input Edit)" PATH="$PATH_REAL"
on_edit="$(called)"
run_ev Stop "$(stop_input)" PATH="$PATH_REAL"
report "SC-AK-2527 — строка команды не трогает Edit и конец хода" "$on_edit/$(called)" 'other/other'

# --- SC-AK-2438, SC-AK-2439 — что не ветка ---------------------------------------------------------
clear_branches
branch judge '' 'PreToolUse .*'
printf '#!/usr/bin/env bash\n# rt-hook: PreToolUse .*\nprintf "%%s\\n" txt >>"%s"\n' "$CALLED" >"$DISP/zz.txt"
chmod +x "$DISP/zz.txt"
run_ev PreToolUse "$(bash_input ls)" PATH="$PATH_REAL"
report "SC-AK-2438 — файл не *.sh не ветка" "$(called)" 'judge'
rm -f "$DISP/zz.txt"
branch bad_sample '' 'PreToolUse (Bash'
run_ev PreToolUse "$(bash_input ls)" PATH="$PATH_REAL"
report "SC-AK-2439 — негодный образец не зовёт ничего, вызов судят прочие" "$(called) $code" 'judge 0'

# --- SC-AK-2521, SC-AK-2530, SC-AK-2532 — проверка node по ключу ------------------------------------
clear_branches
branch judge '' 'PreToolUse .*'
with_node swap
run_ev PreToolUse "$(bash_input ls)" PATH="$TMP/bin-swap"
first="$(called)"
rm -f "$TMP/bin-swap/node"
printf '#!/bin/sh\nexit 1\n' >"$TMP/bin-swap/node"
chmod +x "$TMP/bin-swap/node"
run_ev PreToolUse "$(bash_input ls)" PATH="$TMP/bin-swap"
report "SC-AK-2521 — node, сменивший файл, проверен заново: отказ словами о node" "$first|$(called)|$(has 'runs no script')" 'judge||есть'

with_node hang "[ -e '$TMP/hang' ] && exec sleep 30; exec '$NODE' \"\$@\""
# Предел 3 с, а не 1: набор идёт в пуле по числу ядер, и под нагрузкой соседей настоящий node
# стартует дольше секунды — второе событие тогда отказано по пределу, а не судит вызов.
touch "$TMP/hang"
run_ev PreToolUse "$(bash_input ls)" PATH="$TMP/bin-hang" RT_HOOK_LIMIT_PROBE=3
hung="$(called)|$(has 'did not answer within 3 s')"
rm -f "$TMP/hang"
run_ev PreToolUse "$(bash_input ls)" PATH="$TMP/bin-hang" RT_HOOK_LIMIT_PROBE=3
report "SC-AK-2530 — проверка за пределом не запомнена: node проверен снова" "$hung/$(called) $code" '|есть/judge 0'

with_node count
NLOG="$TMP/node-starts"
rm -f "$TMP/bin-count/node"
stand_in "$TMP/bin-count" node "$NLOG" "$NODE"
branch exits127 'exit 127' 'PreToolUse .*'
run_ev PreToolUse "$(bash_input ls)" PATH="$TMP/bin-count"
rm -f "$DISP/exits127.sh" "$NLOG"
run_ev PreToolUse "$(bash_input ls)" PATH="$TMP/bin-count"
after127="$(cat "$NLOG" 2>/dev/null | wc -l | tr -d ' ')"
rm -f "$NLOG"
run_ev PreToolUse "$(bash_input ls)" PATH="$TMP/bin-count"
report "SC-AK-2532 — ветка с кодом 127 сбрасывает node: проверен снова, затем из памяти" "${after127:-0}/$(cat "$NLOG" 2>/dev/null | wc -l | tr -d ' ')" '1/0'

# --- SC-AK-2531 — вход в сессию проверяет заново ---------------------------------------------------
clear_branches
branch judge '' 'PreToolUse .*'
PLOG="$TMP/probe-starts"
with_node probe
rm -f "$TMP/bin-probe/node" "$TMP/bin-probe/jq" "$TMP/bin-probe/perl"
for cmd in node jq perl; do stand_in "$TMP/bin-probe" "$cmd" "$PLOG" "$(command -v "$cmd" 2>/dev/null || printf '%s' "$NODE")"; done
run_ev PreToolUse "$(bash_input ls)" PATH="$TMP/bin-probe"
rm -f "$PLOG"
run_ev SessionStart "$(start_input)" PATH="$TMP/bin-probe"
report "SC-AK-2531 — вход в сессию запускает node, jq и perl по разу" "$(sort "$PLOG" 2>/dev/null | uniq -c | awk '{print $2 "=" $1}' | tr '\n' ' ')" 'jq=1 node=1 perl=1 '

# --- SC-AK-2522, SC-AK-2446, SC-AK-2452 — отказы входа --------------------------------------------
clear_branches
branch judge '' 'PreToolUse .*'
printf '#!/bin/sh\n[ "$1" = --version ] && echo "rt-kit 0.47.0" && exit 0\nexit 1\n' >"$TMP/stub"
chmod +x "$TMP/stub"
run_ev PreToolUse "$(bash_input ls)" PATH="$PATH_REAL" RT_KIT_BIN="$TMP/stub"
report "SC-AK-2522 — бинарник без ответа на пробу отказан как отсутствующий" \
    "$(has 'no runnable binary of the kit for') $(has 'Run this command alone in one call') $(called)" 'есть есть '
rm -f "$DISP/binary.sh"
run_ev PreToolUse "$(bash_input ls)" PATH="$PATH_REAL"
report "SC-AK-2446 — без binary.sh отказ прежними словами" "$(has 'the file binary.sh next to the dispatcher is missing, does not load or is of another version') $(called)" 'есть '
helpers
printf 'rt_runs() { :; }\nrt_limit_of() { :; }\n' >"$DISP/time-limit.sh"
run_ev PreToolUse "$(bash_input ls)" PATH="$PATH_REAL"
report "SC-AK-2452 — time-limit.sh без rt_limited отказан прежними словами" "$(has 'the file time-limit.sh next to the dispatcher is missing, does not load or is of another version') $(called)" 'есть '
helpers

# --- SC-AK-2529 — паника бинарника ------------------------------------------------------------------
JOURNAL="$REPO/.git/rt-kit/turn-exit.log"
rm -f "$JOURNAL"
run_ev PreToolUse "$(bash_input ls)" PATH="$PATH_REAL" RT_KIT_PANIC=1
report "SC-AK-2529 — паника отказывает вызову с именем и сообщением" "$(has 'rt-kit dispatch') $(has 'made to panic under RT_KIT_TEST') $(has deny) $(called)" 'есть есть есть '
run_ev Stop "$(stop_input)" PATH="$PATH_REAL" RT_KIT_PANIC=1
report "SC-AK-2529 — конец хода отпущен со строкой журнала" "$code [$out] $(grep -c 'движок упал: rt-kit dispatch panicked' "$JOURNAL" 2>/dev/null)" '0 [] 1'

# --- SC-AK-2440 — кэш не пишется -------------------------------------------------------------------
clear_branches
branch judge 'echo "{\"hookSpecificOutput\":{\"hookEventName\":\"PreToolUse\",\"additionalContext\":\"слово\"}}"' 'PreToolUse .*'
run_ev PreToolUse "$(bash_input ls)" PATH="$PATH_REAL"
writable="$code|$out|$(called)"
rm -rf "$CACHE"
chmod a-w "$REPO/.claude/rt-kit"
run_ev PreToolUse "$(bash_input ls)" PATH="$PATH_REAL"
once="$code|$out|$(called)"
run_ev PreToolUse "$(bash_input ls)" PATH="$PATH_REAL"
twice="$code|$out|$(called)"
chmod u+w "$REPO/.claude/rt-kit"
report "SC-AK-2440 — копия без записи кэша судит так же" "$([ "$once" = "$writable" ] && [ "$twice" = "$writable" ] && [ ! -e "$CACHE" ] && echo так-же)" 'так-же'

# --- SC-AK-2443 — журнал скорости -------------------------------------------------------------------
clear_branches
branch one '' 'PreToolUse .*'
branch two '' 'PreToolUse .*'
run_ev PreToolUse "$(bash_input ls)" PATH="$PATH_REAL" RT_KIT_SPEED_LOG="$TMP/speed.log"
report "SC-AK-2443 — старт и выход каждой из двух веток" \
    "$(awk -F'\t' '$3 ~ /^[0-9]+\.[0-9]+$/ {print $1 ":" $2}' "$TMP/speed.log" 2>/dev/null | sort | tr '\n' ' ')" 'one.sh:exit one.sh:start two.sh:exit two.sh:start '

# --- SC-AK-2447 — хвост переводов строки ------------------------------------------------------------
clear_branches
branch tail 'printf "текст\n\n\n"' 'PostToolUse .*'
printf '%s' "$(bash_input ls)" | (cd "$REPO" && CLAUDE_PROJECT_DIR="$REPO" PATH="$PATH_REAL" bash "$DISP/dispatch.sh" PostToolUse >"$TMP/tail.out" 2>/dev/null)
report "SC-AK-2447 — ответ кончается одним переводом строки" "$(cmp -s "$TMP/tail.out" <(printf 'текст\n') && echo один)" 'один'

# --- SC-AK-2448 — git не чаще раза на событие -------------------------------------------------------
clear_branches
# Ветка конца хода падает: диспетчер пишет журнал, а на подсказке владельца его читает — тот же git
# не должен идти вторым запуском рядом с вопросом о верхушке дерева или о слиянии.
branch judge '' 'PreToolUse .*' 'SessionStart startup' 'UserPromptSubmit'
branch stopfail 'exit 3' 'Stop'
GLOG="$TMP/git-starts"
with_node git
rm -f "$TMP/bin-git/git"
stand_in "$TMP/bin-git" git "$GLOG" "$(command -v git)"
gits=''
for ev in PreToolUse Stop SessionStart UserPromptSubmit; do
    case "$ev" in
        PreToolUse) in="$(bash_input ls)" ;;
        Stop) in="$(stop_input)" ;;
        UserPromptSubmit) in="$("$JQ" -cn --arg w "$REPO" '{session_id:"s",prompt:"дальше",cwd:$w}')" ;;
        *) in="$(start_input)" ;;
    esac
    rm -f "$GLOG"
    run_ev "$ev" "$in" PATH="$TMP/bin-git"
    n="$(cat "$GLOG" 2>/dev/null | wc -l | tr -d ' ')"
    gits="$gits $ev:$([ "${n:-0}" -le 1 ] && echo не-больше-раза || echo "$n")"
done
report "SC-AK-2448 — git запущен не больше раза на событие" "$gits" ' PreToolUse:не-больше-раза Stop:не-больше-раза SessionStart:не-больше-раза UserPromptSubmit:не-больше-раза'
report "SC-AK-2448 — упавшая ветка конца хода записана в журнал" "$(grep -c 'движок упал: stopfail.sh exited 3' "$REPO/.git/rt-kit/turn-exit.log" 2>/dev/null)" 1

# --- SC-AK-2449 — node под nvm доходит до ветки -----------------------------------------------------
clear_branches
branch which 'command -v node >"'"$TMP"'/which"' 'PreToolUse .*'
node_body() { printf '[ "$1" = -e ] && echo "rt %s" && exit 0\necho v%s' "$1" "$1"; }
with_node pin22 "$(node_body 22.1.0)"
mkdir -p "$TMP/nvm/versions/node/v99.0.0/bin"
printf '#!/bin/sh\n%s\n' "$(node_body 99.0.0)" >"$TMP/nvm/versions/node/v99.0.0/bin/node"
chmod +x "$TMP/nvm/versions/node/v99.0.0/bin/node"
printf '99.0.0\n' >"$REPO/.nvmrc"
run_ev PreToolUse "$(bash_input ls)" PATH="$TMP/bin-pin22" NVM_DIR="$TMP/nvm"
report "SC-AK-2449 — ветка получает node из nvm" "$(cat "$TMP/which" 2>/dev/null)" "$TMP/nvm/versions/node/v99.0.0/bin/node"
rm -f "$REPO/.nvmrc"

# --- SC-AK-2450 — локаль доходит до ветки -----------------------------------------------------------
clear_branches
branch locale 'printf "%s" "$LC_ALL" >"'"$TMP"'/locale"' 'PreToolUse .*'
if locale -a 2>/dev/null | grep -qx 'C.UTF-8'; then
    printf '%s' "$(bash_input ls)" | (cd "$REPO" && env -u LC_ALL -u LANG -u LC_CTYPE CLAUDE_PROJECT_DIR="$REPO" PATH="$PATH_REAL" bash "$DISP/dispatch.sh" PreToolUse >/dev/null 2>&1)
    report "SC-AK-2450 — пустая локаль: ветка получает C.UTF-8" "$(cat "$TMP/locale" 2>/dev/null)" 'C.UTF-8'
else
    report "SC-AK-2450 — машина без C.UTF-8: сценарий судит машину с ней" 'нет C.UTF-8' 'нет C.UTF-8'
fi

# --- SC-AK-2451 — упавшая ветка конца хода помощника ------------------------------------------------
clear_branches
branch sub 'echo broken; exit 1' 'SubagentStop'
rm -f "$JOURNAL"
run_ev SubagentStop "$(stop_input)" PATH="$PATH_REAL"
report "SC-AK-2451 — отказ с broken и кодом 1, журнал без строки" "$out $code $([ -e "$JOURNAL" ] && wc -l <"$JOURNAL" | tr -d ' ' || echo 0)" 'broken 1 0'

# --- SC-AK-2445 — sync называет снятый answers.sh -----------------------------------------------------
# Раскладку судит спек `src/lib/retired.spec.ts` тем же номером: sync — код TypeScript. Здесь —
# что пакет не кладёт файл и список снятого его называет.
report "SC-AK-2445 — answers.sh снят из пакета и назван в списке снятого" \
    "$([ ! -e "$ASSETS/hooks/answers.sh" ] && grep -c "id: 'hooks/answers.sh'" "$ASSETS/../src/lib/retired.ts")" 1

# --- SC-AK-2523–2525, SC-AK-2441, SC-AK-2442, SC-AK-2444 — команда замера --------------------------
clear_branches
SPEED_ENV=(CLAUDE_PROJECT_DIR="$REPO" RT_KIT_SUITE_RUNS="$TMP/no-runs.json" PATH="$PATH_REAL")
before="$(shasum "$ASSETS/../../../tools/kit-speed-threshold.json")"
speed() { said="$(cd "$REPO" && env "${SPEED_ENV[@]}" "$@" 2>&1)"; scode=$?; }
speed RT_KIT_LOAD=12 RT_KIT_CORES=10 "$NODE" "$SPEED"
report "SC-AK-2523 — нагруженная машина: красно, нагрузка названа, время не судится" \
    "$scode $(printf '%s' "$said" | grep -c 'load 12 on 10 cores') $(printf '%s' "$said" | grep -cE '[0-9]\.[0-9]{3} s')" '1 4 0'
speed "$NODE" "$SPEED" --count
report "SC-AK-2524 — один диспетчер не запускает node, jq и sed" "$scode $(printf '%s' "$said" | grep -o '^count: [0-9]*')" '0 count: 0'
# Хранилище проверок, которое не пишется, — тот же отказ запоминания, ради которого задача: проверки
# команд на вызове и конце хода счёт считает, отдельно печатает только проверки входа в сессию.
printf '#!/bin/sh\nd="$RT_KIT_HOOKS/../rt-kit"\n[ -n "$RT_KIT_HOOKS" ] && { rm -rf "$d/cache"; chmod a-w "$d"; }\nexec "%s" "$@"\n' "$RT_KIT_BIN" >"$TMP/no-store"
chmod +x "$TMP/no-store"
speed RT_KIT_BIN="$TMP/no-store" "$NODE" "$SPEED" --count
report "SC-AK-2524 — проверки без хранилища на вызове и конце хода посчитаны" \
    "$scode $(printf '%s' "$said" | grep -cE '^count: [1-9]')" '1 1'
speed RT_KIT_LOAD=12 RT_KIT_CORES=10 "$NODE" "$SPEED" --count
report "SC-AK-2442 — счёт не смотрит нагрузку" "$scode $(printf '%s' "$said" | grep -o '^count: [0-9]*')" '0 count: 0'
speed "$NODE" "$SPEED" --row suites-package
report "SC-AK-2441 — названная и не измеренная строка красна" "$scode $(printf '%s' "$said" | grep -c '^suites-package: not measured')" '1 1'
printf '{"suites-tree":{"seconds":35,"at":"2026-12-07T10:00:00Z"}}' >"$TMP/runs.json"
SLOG="$TMP/suite-starts"
mkdir -p "$TMP/bin-suite"
stand_in "$TMP/bin-suite" bash "$SLOG" "$(command -v bash)"
speed RT_KIT_SUITE_RUNS="$TMP/runs.json" PATH="$TMP/bin-suite:$PATH_REAL" "$NODE" "$SPEED" --row suites-tree
report "SC-AK-2444 — строка набора читает последний прогон и наборов не запускает" \
    "$scode|$said|$([ -e "$SLOG" ] && echo запускал)" '0|suites-tree: 35.000 s (run of 2026-12-07T10:00:00Z) against 40 s — ok · hook suites of the tree, 10 cores|'
for args in '--row overhead' '--row nope' '--write' '--count --row bash'; do
    # shellcheck disable=SC2086
    speed RT_KIT_LOAD=12 RT_KIT_CORES=10 "$NODE" "$SPEED" $args
done
report "SC-AK-2525 — команда не переписывает пороги" "$(shasum "$ASSETS/../../../tools/kit-speed-threshold.json")" "$before"

suite_result "диспетчер в бинарнике"
