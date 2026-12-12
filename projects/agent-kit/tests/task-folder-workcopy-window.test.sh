#!/usr/bin/env bash
# Сценарии SC-AK-2700…SC-AK-2707: путь одобрения плана, который лежит только на диске
# (`flow.taskFolder: "workcopy"`), в ветке вида `<type>/<KEY>-<n>`. Роль читает текст с диска, запуск
# красный, окно встаёт последним, ответ даёт отметку, правка плана на диске её снимает.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "окно плана в рабочей копии"

TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
export TMPDIR="$TMP/" NO_COLOR=1
unset FORCE_COLOR RT_FLOW_ENGINE RT_FLOW_TRANSCRIPT RT_FLOW_TASKS_DIR
ENGINE="$CHECKS/task-flow-script.mjs"
G=(git -c user.name=t -c user.email=t@t -c commit.gpgsign=false)
has() { case "$1" in *"$2"*) echo названо ;; *) echo "${1:-молчит}" ;; esac; }
yes_no() { if [ -e "$1" ]; then echo есть; else echo нет; fi; }

# Дерево: главная ветка с одной ролью, `qa-engineer`, ветка задачи и её папка на диске без коммита.
W="$TMP/tree" B=fix/AB-1 F=docs/tasks/fix/AB-1
mkdir -p "$W/.claude/agents" && cd "$W" || exit 1
git init -q -b main
printf '%s\n' '{"flow":{"taskFolder":"workcopy","branch":"type/key-number"}}' >.claude/rt-kit.json
printf -- '---\nname: qa-engineer\n---\n' >.claude/agents/qa-engineer.md
git add -A && "${G[@]}" commit -qm base && git update-ref refs/remotes/origin/main HEAD
git checkout -qb "$B" && mkdir -p "$F"
printf '%s\n' '# Plan' '' '**Cause:** the probe broke — #1' '**Behaviour:** unchanged — probe fixture' '' '## Decision' '' \
    'No decision: probe fixture' '' '## Task footprint' '' '| What | Where |' '| --- | --- |' '| Code (правится) | `tools/flow-x.mjs` |' '' '## Stages' '' '### 1. Probe' '' '- **Steps:**' '    1. A probe' \
    '       Check: `test -f made.txt` → exit 0' >"$F/plan.md"
cd - >/dev/null || exit 1
PLAN="$W/$F/plan.md" MARK="$W/.git/rt-kit/approval/$B.json" READY="$W/.git/rt-kit/ready/$B.json"

HOME_R="$TMP/records" REC="$TMP/records/$(printf '%s' "$W" | sed 's#[/.]#-#g')"
WP="$REC/s1.jsonl" WSUB="$REC/s1/subagents"
mkdir -p "$WSUB"
eng() { (cd "$W" && RT_FLOW_RECORDS_HOME="$HOME_R" RT_FLOW_TRANSCRIPT="$WP" node "$ENGINE" "$@" 2>&1); }
hash_now() { eng plan-read "$F/plan.md" | head -1 | cut -d' ' -f2; }
# Новый разговор с вызовом роли: прежние чтения и ответы в нём не стоят.
talk() {
    rm -f "$WSUB"/*
    jq -cn '{type:"assistant",message:{content:[{type:"tool_use",id:"r1",name:"Agent",input:{subagent_type:"qa-engineer"}}]}}' >"$WP"
}
# qa-engineer прочёл и запустил текущий план.
reads() {
    local h n=0 a out
    h="$(hash_now)"
    printf '{"agentType":"qa-engineer"}\n' >"$WSUB/agent-qa.meta.json" && : >"$WSUB/agent-qa.jsonl"
    for a in "plan-read $F/plan.md" "plan-run $F/plan.md"; do
        # shellcheck disable=SC2086
        n=$((n + 1)) out="$(eng $a)"
        jq -cn --arg c "node tools/task-flow-script.mjs $a" --arg i "q$n" '{type:"assistant",message:{content:[{type:"tool_use",id:$i,name:"Bash",input:{command:$c}}]}}' >>"$WSUB/agent-qa.jsonl"
        jq -cn --arg o "$out" --arg i "q$n" '{type:"user",message:{content:[{type:"tool_result",tool_use_id:$i,content:$o}]}}' >>"$WSUB/agent-qa.jsonl"
    done
    jq -cn --arg m "Cause: probe fixture
PLAN-REVIEW $h ok" '{type:"assistant",message:{content:[{type:"tool_use",id:"qh",name:"SubagentHandback",input:{message:$m}}]}}' >>"$WSUB/agent-qa.jsonl"
}
# Файл плана, названный отпечатком, отдан владельцу.
hands() {
    jq -cn --arg f "$W/.claude/handoff/plan-$(hash_now | cut -c1-12).md" '{type:"assistant",message:{content:[{type:"tool_use",id:"h",name:"SendUserFile",input:{files:[$f],display:"render"}}]}}' >>"$WP"
    jq -cn '{type:"user",message:{content:[{type:"tool_result",tool_use_id:"h",content:"1 file delivered to user."}]}}' >>"$WP"
}
# Окно точной формы о тексте на диске и выбранное в нём одобрение.
answers() {
    jq -c '{type:"assistant",message:{content:[{type:"tool_use",id:"w1",name:"AskUserQuestion",input:.}]}},
        {type:"user",uuid:"a1",timestamp:"2099-01-01T00:00:00Z",message:{content:[{type:"tool_result",tool_use_id:"w1",content:"answered"}]},
        toolUseResult:{answers:{(.questions[0].question):.questions[0].options[0].label}}}' <<<"$(eng plan-window)" >>"$WP"
}
# Вердикт хука на окно о плане: текст отказа или PASS.
asks() {
    jq -cn --argjson t "$(eng plan-window)" --arg p "$WP" --arg d "$W" '{session_id:"s",hook_event_name:"PreToolUse",tool_name:"AskUserQuestion",tool_input:$t,transcript_path:$p,cwd:$d}' |
        (cd "$W" && RT_FLOW_RECORDS_HOME="$HOME_R" node "$ENGINE" plan-ask-call 2>&1) | jq -r 'if .refuse then .text else "PASS" end'
}
# Отметка держит план: true или false.
approved() {
    (cd "$W" && RT_FLOW_RECORDS_HOME="$HOME_R" node --input-type=module -e "
const { approvalFault } = await import('$ASSETS/task-flow/source/records.mjs');
const marks = (await import('$ASSETS/task-flow/source/marks.mjs')).open();
console.log(approvalFault(marks.approval('$B'), 'AB-1') === null);" 2>&1)
}

# Охрана правки файла движка, названного планом: бинарник и движок на node; одинаковый ответ — одно слово.
guards() {
    local input node_said bin_said
    input="$(jq -cn --arg f "$W/tools/flow-x.mjs" --arg d "$W" '{session_id:"s",hook_event_name:"PreToolUse",tool_name:"Write",tool_input:{file_path:$f,content:"x"},cwd:$d}')"
    node_said="$(cd "$W" && RT_FLOW_RECORDS_HOME="$HOME_R" node "$ENGINE" guard <<<"$input" 2>/dev/null)"
    bin_said="$(cd "$W" && RT_FLOW_RECORDS_HOME="$HOME_R" "$RT_KIT_BIN" guard "$ENGINE" <<<"$input" 2>/dev/null)"
    if [ "$node_said" != "$bin_said" ]; then echo "node: $node_said; rt-kit: $bin_said"; elif [ -z "$bin_said" ]; then echo пускает; else echo отказ; fi
}

# --- SC-AK-2700 — роль и окно берут текст плана с диска -----------------------------------------------
talk
H1="$(hash_now)"
report "SC-AK-2700 — план на диске без коммита читается целиком" "$(eng plan-read "$F/plan.md" | tail -1)" "PLAN-END $H1 1/1"
report "SC-AK-2700 — окно называет ключ ветки вида <type>/<KEY>-<n>" "$(eng plan-window | jq -r '.questions[0].question')" 'Одобряете план AB-1?'
report "SC-AK-2700 — текст окна — план с диска" "$(eng plan-window | jq -r '.questions[0].options[0].preview' | grep -c 'test -f made.txt')" 1

# --- SC-AK-2701 — без чтения роли нет ни записи готовности, ни окна -----------------------------------
report "SC-AK-2701 — роль не прочла — записи готовности нет" "$(has "$(eng plan-red)" 'qa-engineer — no canonical reading'),$(yes_no "$READY")" 'названо,нет'
report "SC-AK-2701 — роль не прочла — окно отказано" "$(has "$(asks)" 'qa-engineer — no canonical reading')" названо

# --- SC-AK-2702 — окно встаёт после чтения и красного запуска ------------------------------------------
reads && hands
asks >/dev/null # Первый вызов кладёт файл плана для владельца.
report "SC-AK-2702 — роль прочла, запуска нет — окно отказано" "$(has "$(asks)" 'no ready record of this plan text')" названо
eng plan-red >/dev/null
report "SC-AK-2702 — красный запуск — запись готовности без отметки" "$(jq -r .planSha256 "$READY"),$(yes_no "$MARK")" "$H1,нет"
report "SC-AK-2702 — окно встаёт" "$(asks)" PASS

# --- SC-AK-2703 — ответ окна даёт отметку ---------------------------------------------------------------
answers
eng plan-red >/dev/null
report "SC-AK-2703 — отметка держит отпечаток текста и голову ветки" "$(jq -r '"\(.planSha256) \(.head)"' "$MARK")" "$H1 $(git -C "$W" rev-parse HEAD)"
report "SC-AK-2703 — план одобрен" "$(approved)" true
report "SC-AK-2703 — бинарник и движок пускают правку, названную планом" "$(guards)" пускает
report "SC-AK-2703 — второе окно о том же тексте отказано" "$(has "$(asks)" 'already holds this plan text')" названо

# --- SC-AK-2704 — правка плана на диске снимает одобрение, возврат текста возвращает ------------------
cp "$PLAN" "$TMP/plan.keep"
printf '\nправка\n' >>"$PLAN"
report "SC-AK-2704 — план правлен на диске — одобрения нет" "$(approved)" false
report "SC-AK-2704 — бинарник и движок правку отказывают" "$(guards)" отказ
OUT="$(asks)"
report "SC-AK-2704 — окно о новом тексте ждёт нового чтения" "$(has "$OUT" 'qa-engineer — no canonical reading')" названо
report "SC-AK-2704 — отказ не просит коммита плана" "$(grep -c 'коммит плана\|last commit' <<<"$OUT")" 0
cp "$TMP/plan.keep" "$PLAN"
report "SC-AK-2704 — прежний текст вернулся — одобрение есть" "$(approved)" true
printf '\n' >>"$PLAN"
report "SC-AK-2704 — пустая строка в конце — не правка" "$(approved)" true
cp "$TMP/plan.keep" "$PLAN"

# --- SC-AK-2706 — отметка шага рукой судится по одобренному плану -------------------------------------
# Отказ охраны на отметку шага рукой у движка или бинарника: названо или молчит.
hand_mark() {
    local input said
    input="$(jq -cn --arg f "$W/$F/progress.md" --arg d "$W" '{session_id:"s",hook_event_name:"PreToolUse",tool_name:"Write",tool_input:{file_path:$f,content:"# Progress\n\n## Steps\n\n- [x] 1.1 A probe\n"},cwd:$d}')"
    if [ "$1" = node ]; then said="$(cd "$W" && RT_FLOW_RECORDS_HOME="$HOME_R" node "$ENGINE" guard <<<"$input" 2>&1)"; else said="$(cd "$W" && RT_FLOW_RECORDS_HOME="$HOME_R" "$RT_KIT_BIN" guard "$ENGINE" <<<"$input" 2>&1)"; fi
    has "$said" 'a hand mark is refused'
}
grep -v 'Check: ' "$TMP/plan.keep" >"$PLAN"
report "SC-AK-2706 — проверки убраны из плана на диске — движок отметку рукой отказывает" "$(hand_mark node)" названо
report "SC-AK-2706 — бинарник отвечает так же" "$(hand_mark rust)" названо
cp "$TMP/plan.keep" "$PLAN"

# --- SC-AK-2707 — путь следа снимает журнал с диска, а без папки — текст коммита -----------------------
ready_says() { (cd "$W" && RT_FLOW_RECORDS_HOME="$HOME_R" node "$CHECKS/flow-ready.mjs" 2>&1); }
untouched='footprint of the plan is untouched: tools/flow-x.mjs'
report "SC-AK-2707 — путь следа не тронут — проверка перед отправкой его называет" "$(has "$(ready_says)" "$untouched")" названо
printf '%s\n' '# Progress' '' '## Decisions along the way' '' '- `tools/flow-x.mjs` — отказ от правки: работа обошлась без неё' >"$W/$F/progress.md"
report "SC-AK-2707 — решение журнала на диске снимает путь" "$(grep -c "$untouched" <<<"$(ready_says)")" 0
plan_now() {
    (cd "$W" && node --input-type=module -e "
const { planOf } = await import('$ASSETS/task-flow/source/plan-text.mjs');
const { open } = await import('$ASSETS/task-flow/source/git.mjs');
console.log(planOf(open(), '$F').text);" 2>&1)
}
LINE='- **Файл добавлен:** `tools/more.mjs` — нужен тесту'
(cd "$W" && "${G[@]}" commit -q --allow-empty -m 'тест' -m "$LINE")
mv "$W/docs/tasks" "$TMP/tasks.keep"
report "SC-AK-2707 — папки нет — строку о добавленном файле держит коммит" "$(grep -cF -- "$LINE" <<<"$(plan_now)")" 1
mv "$TMP/tasks.keep" "$W/docs/tasks"

# --- SC-AK-2705 — папка снята с диска: план держит замороженная копия ----------------------------------
mv "$W/docs/tasks" "$TMP/tasks.keep"
report "SC-AK-2705 — папки нет — одобрение держит копия" "$(approved)" true
report "SC-AK-2705 — бинарник и движок без папки судят одинаково" "$(guards)" отказ
printf 'подделка\n' >>"$W/.git/rt-kit/approval/$B/plan.md"
report "SC-AK-2705 — копия правлена мимо движка — одобрения нет" "$(approved)" false

suite_result "окно плана в рабочей копии"
