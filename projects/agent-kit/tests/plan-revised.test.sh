#!/usr/bin/env bash
# Сценарии SC-AK-2190, SC-AK-2191 и SC-AK-2281: пересмотр плана после одобрения. Строку пересмотра читают роли, и
# plan-red переписывает метку с прежним ответом владельца — в другой сессии тоже. Строки владельца,
# изменённый разбор, дерево без ролей и зелёная замена метку не держат: решает окно владельца.
#
# Дерево с главной веткой и веткой задачи строится во временной папке; записи сессий и ролей пишутся так,
# как их пишет хост: вызов Bash с настоящим выводом движка, передача ответа, ответ окна.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "пересмотр плана после одобрения"

TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
export TMPDIR="$TMP/"
unset RT_FLOW_ENGINE RT_FLOW_TRANSCRIPT RT_FLOW_TASKS_DIR
ENGINE="$CHECKS/task-flow-script.mjs"
G=(git -c user.name=t -c user.email=t@t -c commit.gpgsign=false)
BR=RT-1-probe
F="docs/tasks/$BR"
R="$TMP/tree"
export RT_FLOW_RECORDS_HOME="$TMP/recs"
HOME_R="$RT_FLOW_RECORDS_HOME/$(printf '%s' "$R" | tr '/.' '--')"

# План: шаг 1.2 стоит в строке признака, оба шага красные до работы.
plan_text() {
    cat <<'EOF'
# Plan

**Behaviour:** unchanged — a probe fixture of the revision.

## Points

- **Sign:** `test -f other.txt` shows the work; SC-AK-90001 in `tests/sign.test.sh`.

## Decision

No decision: a probe fixture of the revision.

## Stages

### 1. The fixture

- **Steps:**
    1. A file is made
       Check: `test -f made.txt` → exit 0
    2. Another file is made
       Check: `test -f other.txt` → exit 0
EOF
}

mkdir -p "$R/.claude/agents" && cd "$R" || exit 1
git init -q -b main
for r in product-strategist goal-critic qa-engineer; do printf -- '---\nname: %s\n---\n' "$r" >".claude/agents/$r.md"; done
printf '{}\n' >.claude/rt-kit.json
git add -A && "${G[@]}" commit -qm base && git update-ref refs/remotes/origin/main HEAD
git checkout -qb "$BR" && mkdir -p "$F"
printf '# Grill\n\n> просьба владельца\n' >"$F/grill.md"
printf '# Progress\n\n## Steps\n\n- [>] 1.1 A file is made\n- [ ] 1.2 Another file is made\n\n## Decisions along the way\n\n' >"$F/progress.md"
git add -A && "${G[@]}" commit -qm folder
plan_text >"$F/plan.md" && git add -A && "${G[@]}" commit -qm plan
cd - >/dev/null || exit 1

eng() { (cd "$R" && node "$ENGINE" "$@" 2>&1); }
hash_of() { eng plan-read "$1" | head -1 | cut -d' ' -f2; }
HG="$(hash_of "$F/grill.md")"

# Сессия $1 в каталоге записей дерева; роли — каталог subagents рядом с записью.
session() { P="$HOME_R/$1.jsonl"; SUB="$HOME_R/$1/subagents"; mkdir -p "$SUB"; : >"$P"; }
# Ход роли: $1 — id, $2 — роль, $3 — строка вердикта, дальше — аргументы движка.
role() {
    local id="$1" type="$2" verdict="$3" n=0 args out
    shift 3
    printf '{"agentType":"%s"}\n' "$type" >"$SUB/agent-$id.meta.json"
    for args in "$@"; do
        n=$((n + 1))
        out="$(cd "$R" && eval "node \"$ENGINE\" $args" 2>&1)"
        jq -cn --arg c "node tools/task-flow-script.mjs $args" --arg i "$id-$n" '{type:"assistant",message:{content:[{type:"tool_use",id:$i,name:"Bash",input:{command:$c}}]}}' >>"$SUB/agent-$id.jsonl"
        jq -cn --arg o "$out" --arg i "$id-$n" '{type:"user",message:{content:[{type:"tool_result",tool_use_id:$i,content:$o}]}}' >>"$SUB/agent-$id.jsonl"
    done
    jq -cn --arg m "Cause: probe fixture
$verdict" --arg i "$id-h-$RANDOM" '{type:"assistant",message:{content:[{type:"tool_use",id:$i,name:"SubagentHandback",input:{message:$m}}]}}' >>"$SUB/agent-$id.jsonl"
    jq -cn --arg t "$type" '{type:"assistant",message:{content:[{type:"tool_use",id:"call",name:"Agent",input:{subagent_type:$t}}]}}' >>"$P"
}
# Три роли читают текущий план и разбор $1 (по умолчанию — HG).
all_read() {
    local hp grill="${1:-$HG}"
    hp="$(hash_of "$F/plan.md")"
    role ps product-strategist "PLAN-REVIEW $hp ok" "plan-read $F/plan.md"
    role gc goal-critic "PLAN-REVIEW $grill ok" "plan-read $F/grill.md"
    role qa qa-engineer "PLAN-REVIEW $hp ok" "plan-read $F/plan.md" "plan-run $F/plan.md"
}
red() { (cd "$R" && RT_FLOW_TRANSCRIPT="$P" node "$ENGINE" plan-red 2>&1); }
MARK="$R/.git/rt-kit/approval/$BR.json"
mark() { jq -r "$1" "$MARK" 2>/dev/null; }
said() { printf '%s' "$1" | grep -qF -- "$2" && echo названо || echo "не названо: $(printf '%s' "$1" | tail -1)"; }

# --- Одобрение владельца в сессии own: окно точной формы и ответ ----------------------------------
session own
all_read
WIN="$(eng plan-window)"
jq -cn --argjson w "$WIN" '{type:"assistant",message:{content:[{type:"tool_use",id:"w1",name:"AskUserQuestion",input:$w}]}}' >>"$P"
jq -cn '{type:"user",uuid:"u1",toolUseResult:{answers:{"Одобряете план RT-1?":"Одобряю план RT-1"}},message:{content:[{type:"tool_result",tool_use_id:"w1",content:"ok"}]}}' >>"$P"
OWN="$P"
first="$(red)"
report "SC-AK-2190 — первая метка записана окном владельца" "$(said "$first" 'the approval mark is written')" названо
H0="$(mark .planSha256)"

# Строка пересмотра $1 в ходе работы — от записанного хода; разбор и главная прежние.
revise() { (cd "$R" && git checkout -q -- "$F" && printf '%s\n' "$1" >>"$F/progress.md"); }

# --- SC-AK-2190 — пересмотр, прочитанный ролями в другой сессии, держит метку ------------------------
revise '- **Check of step 1.1 replaced:** `test -f made-2.txt` → exit 0'
session other && all_read
out="$(red)"
report "SC-AK-2190 — замена, красная на дереве плана, держит одобрение" "$(said "$out" 'the revision keeps the approval')" названо
report "SC-AK-2190 — место ответа прежнее: запись и uuid сессии own" "$(mark '.place.record + " " + .place.uuid')" "$OWN u1"
report "SC-AK-2190 — отпечаток метки новый" "$([ "$(mark .planSha256)" != "$H0" ] && echo новый)" новый
report "SC-AK-2190 — замер видит метку" "$(cd "$R" && node "$ENGINE" measure 2>&1 | grep -c 'plan.approved.*unmet\|no approval\|changed after the approval')" 0

revise '- **Превышение:** `src/a.mjs` holds 9 lines, the budget is 5 — нужен разбор входа
- **Файл добавлен:** `src/b.mjs` — помощник разбора'
session other2 && all_read
report "SC-AK-2190 — «превышение» о пути и «Файл добавлен» держат" "$(said "$(red)" 'the revision keeps the approval')" названо
# Случай RT-3915: набор и номер вне строки признака снимаются ролями. Номера примеров пятизначные.
revise '- **Превышение:** набор `tests/other.test.sh` не несёт SC-AK-90005 — номер ушёл в соседний набор'
session other3 && all_read
report "SC-AK-2190 — «превышение» о наборе и номере вне признака держит" "$(said "$(red)" 'the revision keeps the approval')" названо

# --- SC-AK-2281 — «Файл добавлен» на двух строках роли читают целиком, строку замены — одной строкой --
revise '- **Файл добавлен:** `src/c.mjs` — первая часть причины
  вторая часть причины
- **Check of step 1.1 replaced:** `test -f made-3.txt` → exit 0
  хвост замены'
read="$(eng plan-read "$F/plan.md")"
report "SC-AK-2281 — «Файл добавлен» склеен до следующего пункта" "$(printf '%s' "$read" | grep -cF 'первая часть причины вторая часть причины')" 1
report "SC-AK-2281 — строка замены осталась строкой файла" "$(printf '%s' "$read" | grep -c 'хвост замены')/$(printf '%s' "$read" | grep -cF 'made-3.txt')" 0/1

# --- SC-AK-2191 — строки владельца, разбор, роли и зелёная замена метку не держат ----------------------
keeps_not() {
    local label="$1" line="$2" why="$3" before out
    revise "$line"
    session "n$RANDOM" && all_read
    before="$(mark .planSha256)"
    out="$(red)"
    report "SC-AK-2191 — $label" "$(said "$out" "$why")/$([ "$(mark .planSha256)" = "$before" ] && echo метка-прежняя)" "названо/метка-прежняя"
}
keeps_not "«отказ от шага 1.2» — к владельцу" '- отказ от шага 1.2: файл не нужен' 'waives a step or a stage'
keeps_not "«waived stage 1» — к владельцу" '- waived stage 1 — the owner moved it' 'waives a step or a stage'
keeps_not "замена шага из строки признака — к владельцу" '- **Check of step 1.2 replaced:** `test -f other-2.txt` → exit 0' 'stands in the Sign line'
keeps_not "замена на чтение папки задачи — к владельцу" "- **Check of step 1.1 replaced:** \`grep -c done $F/progress.md\` → >= 1" 'reads the task folder'
keeps_not "строка со словом владельца — к владельцу" "- **Check of step 1.1 replaced:** \`test -f m.txt\` → exit 0 · the owner's word: «да»" "carries the owner's word"
keeps_not "замена на зелёную проверку" '- **Check of step 1.1 replaced:** `true` → exit 0' 'is green at the plan commit'
keeps_not "«превышение» о наборе и номере из признака — к владельцу" '- **Превышение:** набор `tests/sign.test.sh` не несёт SC-AK-90001 — номер ушёл' 'lifts a suite or a number of the Sign line'
keeps_not "«отказ от 1.2» без слова «шаг» — к владельцу" '- отказ от 1.2: файл не нужен' 'waives a step or a stage'
keeps_not "слово владельца с ’ — к владельцу" "- **Check of step 1.1 replaced:** \`test -f m.txt\` → exit 0 · the owner’s word: «да»" "carries the owner's word"

# Строку владельца одобрило окно; следующий пересмотр к ней не возвращается.
OWNED="- **Check of step 1.1 replaced:** \`test -f m.txt\` → exit 0 · the owner's word: «да»"
revise "$OWNED"
session window && all_read
jq -cn --argjson w "$(eng plan-window)" '{type:"assistant",message:{content:[{type:"tool_use",id:"w2",name:"AskUserQuestion",input:$w}]}}' >>"$P"
jq -cn '{type:"user",uuid:"u2",toolUseResult:{answers:{"Одобряете план RT-1?":"Одобряю план RT-1"}},message:{content:[{type:"tool_result",tool_use_id:"w2",content:"ok"}]}}' >>"$P"
report "SC-AK-2191 — строка владельца идёт в окно, окно пишет метку" "$(said "$(red)" 'the approval mark is written')" названо
revise "$OWNED
- **Превышение:** \`src/a.mjs\` holds 9 lines, the budget is 5 — нужен разбор входа"
session after && all_read
report "SC-AK-2190 — строка, одобренная окном, не держит следующий пересмотр" "$(said "$(red)" 'the revision keeps the approval')" названо

# Роли не прочли новый отпечаток: читают прежний план, пересмотр — после.
(cd "$R" && git checkout -q -- "$F")
session stale && all_read
revise '- **Check of step 1.1 replaced:** `test -f made-3.txt` → exit 0'
before="$(mark .planSha256)" && out="$(red)"
report "SC-AK-2191 — роли без чтения нового отпечатка" "$(said "$out" 'no canonical reading')/$([ "$(mark .planSha256)" = "$before" ] && echo метка-прежняя)" "названо/метка-прежняя"

# Разбор изменён после одобрения.
revise '- **Check of step 1.1 replaced:** `test -f made-4.txt` → exit 0'
printf '\nещё слово\n' >>"$R/$F/grill.md"
session grill && all_read "$(hash_of "$F/grill.md")"
before="$(mark .planSha256)" && out="$(red)"
report "SC-AK-2191 — разбор изменён" "$(said "$out" 'the grill changed after the approval')/$([ "$(mark .planSha256)" = "$before" ] && echo метка-прежняя)" "названо/метка-прежняя"

# Дерево без ролей: главная ветка их сняла.
(cd "$R" && git checkout -q -- "$F" && git checkout -q main && git rm -rq .claude/agents && "${G[@]}" commit -qm 'no roles' && git update-ref refs/remotes/origin/main HEAD && git checkout -q "$BR")
revise '- **Check of step 1.1 replaced:** `test -f made-5.txt` → exit 0'
session bare
before="$(mark .planSha256)" && out="$(red)"
report "SC-AK-2191 — дерево без ролей" "$(said "$out" 'no role of the path reads it')/$([ "$(mark .planSha256)" = "$before" ] && echo метка-прежняя)" "названо/метка-прежняя"

suite_result "пересмотр плана после одобрения"
