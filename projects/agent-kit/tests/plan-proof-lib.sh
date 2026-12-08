#!/usr/bin/env bash
# Общий пролог наборов гейта плана: дерево с главной веткой и веткой задачи, записи ролей и вход хука.
# Подключают `plan-proof.test.sh` и `plan-proof-run.test.sh`.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
export TMPDIR="$TMP/"
unset RT_FLOW_ENGINE RT_FLOW_TRANSCRIPT RT_PLAN_ASK_LIMIT RT_FLOW_TASKS_DIR RT_FLOW_PLANS_DIR
ENGINE="$CHECKS/task-flow-script.mjs"
H="$HOOKS/plan-ask-guard.sh"
G=(git -c user.name=t -c user.email=t@t -c commit.gpgsign=false)
BR=RT-1-probe
F="docs/tasks/$BR"

# Дерево: на главной три роли, на ветке задачи план, разбор и ход работы.
tree() {
    mkdir -p "$1/.claude/agents" && cd "$1" || exit 1
    git init -q -b main
    for r in product-strategist goal-critic qa-engineer; do printf -- '---\nname: %s\n---\n' "$r" >"$1/.claude/agents/$r.md"; done
    printf '{}\n' >.claude/rt-kit.json
    git add -A && "${G[@]}" commit -qm base && git update-ref refs/remotes/origin/main HEAD
    git checkout -qb "$BR" && mkdir -p "$F"
    awk 'NR == 2 { print "\n**Cause:** probe fixture — #1" } 1' "$HERE/fixtures/plan-proof/plan.md" >"$F/plan.md"
    printf '# Grill\n\n> просьба владельца\n\n**Cause:** probe fixture — #1\n' >"$F/grill.md"
    printf '# Progress\n\n## Steps\n\n- [>] 1.1 The gate is a function\n- [ ] 1.2 A file that is not written yet\n' >"$F/progress.md"
    git add -A && "${G[@]}" commit -qm plan
}
R="$TMP/tree"
(tree "$R")
eng() { (cd "$R" && node "$ENGINE" "$@" 2>&1); }
hash_of() { eng plan-read "$1" | head -1 | cut -d' ' -f2; }
HP="$(hash_of "$F/plan.md")"
HG="$(hash_of "$F/grill.md")"

# Сессия: запись разговора и каталог записей ролей рядом с ней.
session() { P="$TMP/$1.jsonl"; SUB="$TMP/$1/subagents"; rm -rf "$TMP/$1"; mkdir -p "$SUB"; : >"$P"; }
# Ход роли: $1 — id, $2 — роль, $3 — последняя строка ответа (пусто — хода без передачи), дальше — аргументы движка.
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
    [ -z "$verdict" ] || jq -cn --arg m "Cause: probe fixture
$verdict" --arg i "$id-h" '{type:"assistant",message:{content:[{type:"tool_use",id:$i,name:"SubagentHandback",input:{message:$m}}]}}' >>"$SUB/agent-$id.jsonl"
}
all_read() {
    role ps product-strategist "PLAN-REVIEW $HP ok" "plan-read $F/plan.md"
    role gc goal-critic "PLAN-REVIEW $HG ok" "plan-read $F/grill.md"
    role qa qa-engineer "PLAN-REVIEW $HP ok" "plan-read $F/plan.md" "plan-run $F/plan.md"
}
# Отдача файла плана владельцу в запись сессии: $1 — отпечаток действующего текста.
hand() {
    jq -cn --arg f "$R/.claude/handoff/plan-${1:0:12}.md" '{type:"assistant",message:{content:[{type:"tool_use",id:"h",name:"SendUserFile",input:{files:[$f],display:"render"}}]}}' >>"$P"
    jq -cn '{type:"user",message:{content:[{type:"tool_result",tool_use_id:"h",content:"1 file delivered to user."}]}}' >>"$P"
}
PLAIN='{"questions":[{"question":"Начинаем?","header":"Ход","multiSelect":false,"options":[{"label":"Да","description":"Да"},{"label":"Нет","description":"Нет"}]}]}'
# Вход хука: $1 — tool_input, $2 — инструмент.
call() { jq -cn --argjson t "$1" --arg n "${2:-AskUserQuestion}" --arg p "$P" --arg d "$R" '{session_id:"s",hook_event_name:"PreToolUse",tool_name:$n,tool_input:$t,transcript_path:$p,cwd:$d}'; }
# «deny» или «PASS»; причина — в $TMP/reason.
decision() {
    local out
    out="$(printf '%s' "$1" | (cd "$R" && CLAUDE_PROJECT_DIR="$R" bash "${2:-$H}" "${@:3}" 2>/dev/null))"
    printf '%s' "$out" | jq -r '.hookSpecificOutput.permissionDecisionReason // empty' >"$TMP/reason" 2>/dev/null
    [ -z "$out" ] && echo PASS || printf '%s' "$out" | jq -r '.hookSpecificOutput.permissionDecision // "deny"'
}
says() { grep -qF -- "$1" "$TMP/reason" && echo названо || echo 'не названо'; }
node_in() { (cd "$R" && node --input-type=module -e "$1" 2>&1); }
# Вердикт движка с подставными метками и записями: $1 — tool_input, $2 — держит ли метка, $3 — папка меток.
ask() {
    node_in "
const { planAsk } = await import('$CHECKS/plan-commands.mjs');
const git = (await import('$ASSETS/task-flow/source/git.mjs')).open();
const ctx = { input: { tool_name: 'AskUserQuestion', tool_input: $1 }, git, root: '$R', marksDir: '${3:-$TMP/marks}', tasksDir: 'docs/tasks', holds: () => $2, records: () => [], roles: () => [], menu: (key) => ['отложить ' + key, 'подскажу путь'] };
console.log(JSON.stringify(planAsk(ctx)));
"
}
# Ответ окна точной формы на ветке $1: $2 — роли пути, $3 — записи ролей.
eask() {
    (cd "$R" && git checkout -q "$1")
    node_in "
const { planAsk } = await import('$CHECKS/plan-commands.mjs');
const git = (await import('$ASSETS/task-flow/source/git.mjs')).open();
const ctx = { input: { tool_name: 'AskUserQuestion', tool_input: $(eng plan-window) }, git, root: '$R', marksDir: '$TMP/marks', tasksDir: 'docs/tasks', holds: () => false, records: () => [${3:-}], roles: () => '$2'.split(' ').filter(Boolean) };
console.log(planAsk(ctx).text || 'PASS');
"
}

