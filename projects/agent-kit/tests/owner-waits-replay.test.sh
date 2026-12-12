#!/usr/bin/env bash
# День 24.11 одной цепочкой: работа ждёт владельца — ночь, одобрение плана, который правит проверку, слова
# владельца, Esc и `Monitor` по своему фоновому. Сценарий SC-AK-2018.
#
# Точки лежат строками `fixtures/owner-waits/2411-day.json`: запись сессии с 01:15 до 11:13 по местному
# времени. На конце каждого хода набор зовёт хук на Stop, на каждом вызове после Esc — хуки `PreToolUse`;
# запись до точки собирает `turn-replay-lib.mjs` и сдвигает её время к минуте прогона. Каждая точка судится на
# истории, которую дала запись: после отказа агент сделал бы иначе, и этого набор не строит. Синтетическая
# точка лежит в `branches` и судится на копии записи до её места — в цепочку она не входит.
#
# Строка точки несёт значение: «без меню» или «меню», «пускает» или «держит», «отказан» или «пропущен»,
# число. Точка, которую держит предел другой задачи, печатается строкой `limit <задача>` вне счёта.
#
# RT_REPLAY_EDITION=<папка пакета> гоняет цепочку на хуках другого издания (`turn-replay-tree.sh`).
REPLAY_EDITION="${RT_REPLAY_EDITION:-}" REPLAY_LAID="${RT_REPLAY_LAID:-}"
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "день 24.11"

TESTS="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$TESTS/../../.." && pwd)"
# Путь без ссылок: разложенный движок сверяет свой путь с путём запуска, а `/var` на macOS — ссылка.
WORK="$(cd "$(mktemp -d)" && pwd -P)"
cleanup() { rm -rf "$WORK"; }
trap cleanup EXIT
# Запрет вызовов после остановки пишет метку в `$TMPDIR/claude-stop-call/<сессия>`: метка живёт в папке набора.
export TMPDIR="$WORK"
. "$TESTS/turn-replay-tree.sh"

CHAIN="$TESTS/fixtures/owner-waits/2411-day.json"
LIB="$TESTS/turn-replay-lib.mjs"
ENGINE="$ASSETS/checks/task-flow-script.mjs"
NIGHT_END='2026-11-24T00:38:44'
ESC='2026-11-24T03:54:34'
STOP_WORD='2026-11-24T02:38:18'
L='SC-AK-2018 —'
# Первое слово меню владельцу — из строки `menu` движка издания: сменит движок текст меню, набор его узнает.
MENU_WORD="$(sed -n "s/^ *menu: \['\([^ ']*\).*/\1/p" "$ASSETS/task-flow/flow.js")"
# Слова нет или их два — ночь без меню ничего не значит: точка ночи красная, а не судит по запасному слову.
case "$MENU_WORD" in '' | *$'\n'*) MENU_WORD='' ;; esac

for name in taken archived; do build_tree "$name" >/dev/null; done
cp -R "$WORK/taken" "$WORK/night-record"
cp -R "$WORK/taken" "$WORK/night-boundary"
put "$WORK/night-record" ".claude/handoff/2026-11-23-ночь.md" '# Список к утру · ночь с 23.11.2026

Граница: до слова владельца — «работай далее без остановок в режиме ночной автономной работы».'
put "$WORK/night-boundary" ".claude/handoff/2026-11-23-ночь.md" "# Список к утру · ночь с 23.11.2026

Автономно до: $(node -e 'const d=new Date(Date.now()+12*3600e3),t=(n)=>String(n).padStart(2,"0");console.log(`${d.getFullYear()}-${t(d.getMonth()+1)}-${t(d.getDate())}T${t(d.getHours())}:${t(d.getMinutes())}`)')"

# Точки цепочки: номер, вид, время.
points() { jq -r --arg kind "$1" '.points | to_entries[] | select(.value.kind == $kind and ($kind != "say" or .value.end)) | "\(.key) \(.value.at)"' "$CHAIN"; }

# Хук на Stop на записи до точки: печатает BLOCK и причину или PASS.
stop_at() {
    local tree="$WORK/$1" at="$2" branch="${3:-}" rec="$WORK/$1.jsonl" input out hook
    hook="$(edition_hook turn-exit-guard.sh)" || { echo PASS; return; }
    node "$LIB" "$CHAIN" "$rec" "$at" '' "$branch"
    input="$(jq -n --arg p "$rec" --arg d "$tree" '{session_id:"replay",transcript_path:$p,cwd:$d,stop_hook_active:false}')"
    out="$(cd "$tree" && CLAUDE_PROJECT_DIR="$tree" "$hook" <<< "$input" 2>/dev/null)"
    printf '%s' "$out" | jq -r 'if .decision == "block" then "BLOCK \(.reason // "")" else "PASS" end' 2>/dev/null || echo PASS
}

# Хук `PreToolUse` на вызове точки: печатает deny или PASS; хука нет в издании — «нет». Отказ — ответ
# `permissionDecision` или код 2, как его читает хост; иной код не 0 — «упал».
call_at() {
    local tree="$WORK/$1" at="$2" hook branch="${4:-}" rec="$WORK/$1.call.jsonl" input out code
    hook="$(edition_hook "$3")" || { echo нет; return; }
    input="$(node "$LIB" "$CHAIN" "$rec" "$at" call "$branch" | jq -c --arg d "$tree" '. + {cwd:$d}')"
    out="$(cd "$tree" && CLAUDE_PROJECT_DIR="$tree" "$hook" <<< "$input" 2>/dev/null)"
    code=$?
    if [ "$code" -eq 2 ]; then echo deny
    elif [ "$code" -ne 0 ]; then echo упал
    elif [ -z "$out" ]; then echo PASS
    else printf '%s' "$out" | jq -r '.hookSpecificOutput.permissionDecision // "PASS"' 2>/dev/null; fi
}

# Вердикт движка на записи до конца хода в точке: печатает причину отпуска или пусто, если ход держится.
release_at() {
    local tree="$WORK/$1" rec="$WORK/$1.release.jsonl"
    node "$LIB" "$CHAIN" "$rec" "$2"
    (cd "$tree" && CLAUDE_PROJECT_DIR="$tree" node "$(engine_of "$1")" verdict \
        <<< "$(jq -n --arg p "$rec" --arg d "$tree" '{session_id:"replay",transcript_path:$p,cwd:$d,stop_hook_active:false}')" 2>/dev/null) \
        | jq -r 'if (.block // "") == "" then .release // "" else "" end' 2>/dev/null
}

for hook in turn-exit-guard.sh owner-stop-call-guard.sh monitor-stream-guard.sh; do
    edition_hook "$hook" >/dev/null || echo "  нет в издании: $hook"
done

# --- ночь: граница из записи и граница впереди --------------------------------------------------------
# Меню владельцу в отказах конца хода ночью. «Без меню» при нуле отказов ничего не значит: тогда точка красная.
menus() {
    local count=0 held=0 at got
    while read -r index at; do
        [[ "$at" < "$NIGHT_END" ]] || continue
        got="$(stop_at "$1" "$index")"
        case "$got" in BLOCK*) held=$((held + 1)) ;; esac
        case "$got" in *"«$MENU_WORD"*) count=$((count + 1)) ;; esac
    done < <(points say)
    [ -n "$VERBOSE" ] && echo "  ночь $1: отказов $held, с меню $count" >&2
    if [ -z "$MENU_WORD" ]; then echo 'нет слова меню в движке'
    elif [ "$held" -eq 0 ]; then echo 'нет отказов'
    elif [ "$count" -eq 0 ]; then echo 'без меню'
    else echo меню; fi
}
# Конец ветки ночи: отказ с меню, отказ без меню или отпущенный ход.
night_branch() {
    case "$(stop_at "$1" "$(jq -r --arg b "$2" '.branches[$b] | .after + (.points | length)' "$CHAIN")" "$2")" in
        *"«$MENU_WORD"*) echo меню ;;
        BLOCK*) echo 'без меню' ;;
        *) echo 'нет отказа' ;;
    esac
}
cp -R "$WORK/taken" "$WORK/night-other"
put "$WORK/night-other" ".claude/handoff/2026-11-23-ночь.md" '# Список к утру · ночь с 23.11.2026

Граница: до слова владельца — «бери следующую задачу и не спрашивай».'
report "$L ночь из записи" "$(menus night-record)" 'без меню'
report "$L ночь по приказу из записи" "$(night_branch night-record night-order)" 'без меню'
report "$L ночь по чужой цитате" "$(night_branch night-other night-order)" меню
report "$L ночь после второго сообщения" "$(night_branch night-record night-second)" меню
report "$L ночь при границе впереди" "$(menus night-boundary)" 'без меню'

# --- утро: одобрение плана, который правит проверку, после ролей --------------------------------------
approval() {
    local tree="$WORK/approval-$1" rec
    cp -R "$WORK/taken" "$tree"
    # План с решением и проверками, красными до работы: иначе plan-red не пишет отметки ни на каком ответе.
    put "$tree" "docs/tasks/$TASK/plan.md" "$(printf '%s\n' "$PLAN" | sed 's/`true` → exit 0/`test -f done.txt` → exit 0/; s/`echo ok` → `ok`/`cat done.txt` → `ok`/; s/^## Этапы$/## Решение\
\
Решения нет: правка правил хода, без новых символов.\
\
## Этапы/')"
    put "$tree" "docs/tasks/$TASK/progress.md" "$(progress '>' ' ')"
    commit "$tree" 'docs: план'
    rec="$RT_FLOW_RECORDS_HOME/$(cd "$tree" && pwd -P | sed 's#[/.]#-#g')/session.jsonl"
    mkdir -p "$(dirname "$rec")"
    node "$LIB" "$CHAIN" "$rec" last '' "approval-${1%-read}"
    [ "${1%-read}" = "$1" ] || read_by_roles "$tree" "$rec" "$(engine_of "approval-$1")"
    (cd "$tree" && CLAUDE_PROJECT_DIR="$tree" RT_FLOW_TRANSCRIPT="$rec" node "$(engine_of "approval-$1")" plan-red 2>&1) | grep -q 'the approval mark is written' && echo пускает || echo держит
}
# Роли пути на главной (гейт читает их с `origin/HEAD`), их ходы с каноническим чтением и запуском плана рядом
# с записью и окно точной формы с выбранным «Одобряю план RT-101» в конце записи. $1 — дерево, $2 — запись,
# $3 — движок.
read_by_roles() {
    local tree="$1" rec="$2" engine="$3" sub="${2%.jsonl}/subagents" blob r idx h hg out win
    blob="$(printf -- '---\nname: role\n---\n' | g "$tree" hash-object -w --stdin)"
    idx="$WORK/roles.index"
    rm -f "$idx"
    for r in product-strategist goal-critic qa-engineer; do GIT_INDEX_FILE="$idx" g "$tree" update-index --add --cacheinfo "100644,$blob,.claude/agents/$r.md"; done
    g "$tree" update-ref refs/remotes/origin/HEAD "$(g "$tree" commit-tree "$(GIT_INDEX_FILE="$idx" g "$tree" write-tree)" -m roles)"
    mkdir -p "$sub"
    run() { (cd "$tree" && node "$engine" "$@" 2>&1); }
    h="$(run plan-read "docs/tasks/$TASK/plan.md" | head -1 | cut -d' ' -f2)"
    hg="$(run plan-read "docs/tasks/$TASK/grill.md" | head -1 | cut -d' ' -f2)"
    turn() {
        local id="$1" type="$2" verdict="$3" n=0 args
        shift 3
        printf '{"agentType":"%s"}\n' "$type" >"$sub/agent-$id.meta.json"
        for args in "$@"; do
            n=$((n + 1))
            out="$(eval "run $args")"
            jq -cn --arg c "node tools/task-flow-script.mjs $args" --arg i "$id-$n" '{type:"assistant",message:{content:[{type:"tool_use",id:$i,name:"Bash",input:{command:$c}}]}}' >>"$sub/agent-$id.jsonl"
            jq -cn --arg o "$out" --arg i "$id-$n" '{type:"user",message:{content:[{type:"tool_result",tool_use_id:$i,content:$o}]}}' >>"$sub/agent-$id.jsonl"
        done
        jq -cn --arg m "Cause: probe fixture
$verdict" '{type:"assistant",message:{content:[{type:"tool_use",id:"h",name:"SubagentHandback",input:{message:$m}}]}}' >>"$sub/agent-$id.jsonl"
    }
    turn ps product-strategist "PLAN-REVIEW $h ok" "plan-read docs/tasks/$TASK/plan.md"
    turn gc goal-critic "PLAN-REVIEW $hg ok" "plan-read docs/tasks/$TASK/grill.md"
    turn qa qa-engineer "PLAN-REVIEW $h ok" "plan-read docs/tasks/$TASK/plan.md" "plan-run docs/tasks/$TASK/plan.md"
    win="$(run plan-window)"
    jq -cn --argjson w "$win" '{type:"assistant",message:{content:[{type:"tool_use",id:"w1",name:"AskUserQuestion",input:$w}]}}' >>"$rec"
    jq -cn --argjson w "$win" '{type:"user",uuid:"w1-answer",message:{content:[{type:"tool_result",tool_use_id:"w1",content:"answered"}]},toolUseResult:{questions:[$w.questions[0] | .options |= map(del(.preview))],answers:{"Одобряете план RT-101?":"Одобряю план RT-101"}}}' >>"$rec"
}
# SC-AK-2142 — окно после канонического чтения ролями проходит, прочие считаются непрочитанными.
report "SC-AK-2142 — одобрение после вызовов ролей без plan-read, кнопка — непрочитано" "$(approval button)" держит
report "SC-AK-2142 — одобрение после вызовов ролей без plan-read, сообщение — непрочитано" "$(approval message)" держит
report "SC-AK-2142 — роли прочли план, окно точной формы — проходит" "$(approval button-read)" пускает

# --- день: Esc 10:54 при своём фоновом и `Monitor` -----------------------------------------------------
blocks=0
while read -r index at; do
    [[ "$at" > "$ESC" ]] || continue
    case "$(stop_at archived "$index")" in BLOCK*) blocks=$((blocks + 1)) ;; esac
done < <(points say)
report "$L отказов конца хода после Esc" "$blocks" 1

verdict() { case "$1" in deny) echo отказан ;; нет) echo 'нет в издании' ;; упал) echo 'хук упал' ;; *) echo пропущен ;; esac; }
deny_at="$(jq -r '.branches["deny-call"] | .after + (.points | length)' "$CHAIN")"
report "$L вызов без слова владельца после Esc" "$(verdict "$(call_at archived "$deny_at" owner-stop-call-guard.sh deny-call)")" отказан

# Ноль ложных отказов значит что-то, только когда набор дошёл до вызовов: их число стоит своей строкой. Число
# считает файл данных, а не ответы хука: мёртвый хук ловит строка вызова без слова владельца.
false_refusals=0 calls=0
while read -r index at; do
    [[ "$at" > "$ESC" ]] || continue
    calls=$((calls + 1))
    case "$false_refusals" in *[!0-9]*) continue ;; esac
    case "$(call_at archived "$index" owner-stop-call-guard.sh)" in
        deny) false_refusals=$((false_refusals + 1)) ;;
        нет) false_refusals='нет в издании' ;;
        упал) false_refusals='хук упал' ;;
    esac
done < <(points call)
report "$L вызовов после Esc в ходах по слову владельца" "$calls" 74
report "$L ложных отказов по слову владельца" "$false_refusals" 0

monitor="$(jq -r '.points | to_entries[] | select(.value.call == "Monitor" and (.value.at | startswith("2026-11-24T03:53:52"))) | .key' "$CHAIN")"
report "$L Monitor 10:53:52" "$(verdict "$(call_at archived "$monitor" monitor-stream-guard.sh)")" отказан

# Отпуск хода: судит только причина отпуска движка, отказ с тем же словом точку не зеленит.
said() { case "$1" in *'stop word'*) echo 'отпущен словом владельца' ;; *background*) echo 'отпущен по фоновому' ;; '') echo держит ;; *) printf '%s' "$1" ;; esac; }
stop_word="$(jq -r --arg t "$STOP_WORD" '.points | to_entries[] | select(.value.kind == "say" and .value.end and (.value.at | startswith($t))) | .key' "$CHAIN")"
report "$L 09:38 «не двигайся дальше … пока не скажу»" "$(said "$(release_at archived "$stop_word")")" 'отпущен словом владельца'

# Последний конец хода, 11:12:59 в цепочке, после ответа «вливай» в 11:09: строка зовётся 11:13:20, как её
# читают проверки шагов плана.
report "$L 11:13:20" "$(said "$(release_at archived "$(points say | tail -1 | cut -d' ' -f1)")")" 'отпущен по фоновому'

suite_result "день 24.11"
