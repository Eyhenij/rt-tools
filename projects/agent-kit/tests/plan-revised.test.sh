#!/usr/bin/env bash
# Сценарии SC-AK-2322, SC-AK-2338 и SC-AK-2281: ход работы после одобрения. Строка хода работы метку не снимает,
# и plan-red её не переписывает. Новую строку, которую называет ownerRevisions, страж хода работы отдаёт
# владельцу: диапазон номеров строки признака читается целиком.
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

- **Sign:** `test -f other.txt` shows the work; SC-AK-90001…SC-AK-90003 in `tests/sign.test.sh`.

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
report "SC-AK-2322 — первая метка записана окном владельца" "$(said "$first" 'the approval mark is written')" названо
H0="$(mark .planSha256)"

# Строка пересмотра $1 в ходе работы — от записанного хода; разбор и главная прежние.
revise() { (cd "$R" && git checkout -q -- "$F" && printf '%s\n' "$1" >>"$F/progress.md"); }
holds() { (cd "$R" && node "$ENGINE" measure 2>&1 | grep -c 'plan.approved.*unmet\|no approval\|changed after the approval'); }

# --- SC-AK-2322 — строки хода работы метку не снимают, plan-red её не переписывает --------------------
revise '- **Check of step 1.1 replaced:** `test -f made-2.txt` → exit 0'
report "SC-AK-2322 — замена проверки шага — метка держится" "$(holds)" 0
revise '- **Превышение:** `src/a.mjs` holds 9 lines, the budget is 5 — нужен разбор входа
- **Файл добавлен:** `src/b.mjs` — помощник разбора'
report "SC-AK-2322 — «превышение» о пути и «Файл добавлен» — метка держится" "$(holds)" 0
report "SC-AK-2322 — метка не переписана: отпечаток прежний" "$(mark .planSha256)" "$H0"
report "SC-AK-2322 — новая метка без grillSha256 и revisions" "$(mark '(has("grillSha256") or has("revisions"))')" false

# --- SC-AK-2281 — «Файл добавлен» на двух строках действующий план читает целиком ----------------------
revise '- **Файл добавлен:** `src/c.mjs` — первая часть причины
  вторая часть причины
- **Check of step 1.1 replaced:** `test -f made-3.txt` → exit 0
  хвост замены'
effective="$(cd "$R" && node --input-type=module -e "const g = (await import('$ASSETS/task-flow/source/git.mjs')).open(); console.log((await import('$ASSETS/task-flow/source/plan-text.mjs')).planOf(g, '$F').text)" 2>&1)"
report "SC-AK-2281 — «Файл добавлен» склеен до следующего пункта" "$(printf '%s' "$effective" | grep -cF 'первая часть причины вторая часть причины')" 1
report "SC-AK-2281 — строка замены осталась строкой файла" "$(printf '%s' "$effective" | grep -c 'хвост замены')/$(printf '%s' "$effective" | grep -cF 'made-3.txt')" 0/1
(cd "$R" && git checkout -q -- "$F")

# --- SC-AK-2338 — новую строку, которую называет ownerRevisions, страж отдаёт владельцу -------------------
# Ответ стража на правку хода работы, которая дописывает строку $1: пусто — проходит.
guard_of() {
    (cd "$R" && LINE="$1" node --input-type=module -e "
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const { judgeCall } = await import('$CHECKS/flow-guard.mjs');
const path = '$F/progress.md';
const before = readFileSync(path, 'utf8');
const ctx = {
    tasksDir: 'docs/tasks', branch: '$BR', marksDir: '.git/rt-kit', plansDir: 'docs/plans', protectedPaths: [], legacy: [],
    read: (p) => readFileSync(p, 'utf8'), committed: (p) => execFileSync('git', ['show', 'HEAD:' + p], { encoding: 'utf8' }),
    stateIndex: () => -1, measured: () => null,
};
console.log(judgeCall({ tool: 'Edit', path, edits: [{ oldString: before, newString: before + process.env.LINE + '\n' }] }, ctx) ?? 'проходит');
" 2>&1)
}
asks() {
    local out
    out="$(guard_of "$2")"
    report "SC-AK-2338 — $1" "$(printf '%s' "$out" | grep -qF "$3" && printf '%s' "$out" | grep -qF "is the owner's decision" && echo владельцу || echo "$out")" владельцу
}
asks "«отказ от шага 1.2»" '- отказ от шага 1.2: файл не нужен' 'waives a step or a stage'
asks "«waived stage 1»" '- waived stage 1 — the owner moved it' 'waives a step or a stage'
asks "замена шага из строки признака" '- **Check of step 1.2 replaced:** `test -f other-2.txt` → exit 0' 'stands in the Sign line'
asks "замена на чтение папки задачи" "- **Check of step 1.1 replaced:** \`grep -c done $F/progress.md\` → >= 1" 'reads the task folder'
asks "строка со словом владельца" "- шаг 1.1 идёт вторым · the owner's word: «да»" "carries the owner's word"
asks "«превышение» в две строки — читается целиком" $'- **Превышение:** номер ушёл, набор\n  `tests/sign.test.sh` его не несёт' 'lifts a suite or a number of the Sign line'
asks "«превышение» о наборе и номере из признака" '- **Превышение:** набор `tests/sign.test.sh` не несёт SC-AK-90001 — номер ушёл' 'lifts a suite or a number of the Sign line'
asks "«превышение» о номере внутри диапазона признака" '- **Превышение:** SC-AK-90002 ушёл в соседний набор' 'lifts a suite or a number of the Sign line'
asks "«отказ от 1.2» без слова «шаг»" '- отказ от 1.2: файл не нужен' 'waives a step or a stage'
report "SC-AK-2338 — замена вне признака — проходит" "$(guard_of '- **Check of step 1.1 replaced:** `test -f made-2.txt` → exit 0')" проходит
report "SC-AK-2338 — «превышение» о наборе и номере вне признака — проходит" "$(guard_of '- **Превышение:** набор `tests/other.test.sh` не несёт SC-AK-90005 — номер ушёл')" проходит
report "SC-AK-2338 — замена вне признака со словом владельца — проходит" "$(guard_of "- **Check of step 1.1 replaced:** \`test -f m.txt\` → exit 0 · the owner's word: «да»")" проходит
report "SC-AK-2338 — «Файл добавлен» — проходит" "$(guard_of '- **Файл добавлен:** `src/b.mjs` — помощник разбора')" проходит

suite_result "пересмотр плана после одобрения"
