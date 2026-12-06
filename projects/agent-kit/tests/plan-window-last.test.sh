#!/usr/bin/env bash
# Сценарии SC-AK-2344 и SC-AK-2345: роли пути названы в одном месте, `PATH_ROLES`, а запись plan.md и
# `plan-red` пропускают суд решения, причины и заявлений только при отметке, которая держит текст.
# Заявления судятся на коммите начала работы, на первой записи — на HEAD.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "окно последним: роли пути и суд по отметке"

TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
export TMPDIR="$TMP/"
unset RT_FLOW_ENGINE RT_FLOW_TRANSCRIPT RT_FLOW_TASKS_DIR
FLOW_PLAN="$CHECKS/flow-plan.mjs"
G=(git -c user.name=t -c user.email=t@t -c commit.gpgsign=false)

# --- SC-AK-2344 — набор ролей пути: полный, лёгкий, минус rolesOff и роли без файла ------------------
P="$TMP/paths"
mkdir -p "$P/.claude/rt-kit" "$P/.claude/agents" && (cd "$P" && git init -q -b main)
for r in product-strategist goal-critic qa-engineer; do printf '# %s\n' "$r" >"$P/.claude/agents/$r.md"; done
# $1 — настройки проверок главной ветки, $2 — настройки дерева; пусто — файла нет.
roles_of() {
    rm -f "$P/.claude/rt-kit/checks.json" "$P/.claude/rt-kit.json"
    [ -n "$1" ] && printf '%s' "$1" >"$P/.claude/rt-kit/checks.json"
    [ -n "${2:-}" ] && printf '%s' "$2" >"$P/.claude/rt-kit.json"
    (cd "$P" && git add -A && "${G[@]}" commit -qm s --allow-empty)
    node --input-type=module -e "console.log((await import('$FLOW_PLAN')).pathRoles('$P', 'план').join(' ') || 'никто')" 2>&1
}
report "SC-AK-2344 — полный путь — три роли" "$(roles_of '')" 'product-strategist goal-critic qa-engineer'
report "SC-AK-2344 — лёгкий путь — qa-engineer" "$(roles_of '{"planRolesCommand":"echo none #"}')" 'qa-engineer'
report "SC-AK-2344 — rolesOff главной ветки снимает роль" "$(roles_of '' '{"rolesOff":["goal-critic"]}')" 'product-strategist qa-engineer'
(cd "$P" && git rm -q .claude/agents/product-strategist.md)
report "SC-AK-2344 — роль без файла снята" "$(roles_of '')" 'goal-critic qa-engineer'
# Ответ после вызовов ролей $1 (буквы p, g, q) — его uuid или «нет».
answer_after() {
    node --input-type=module -e "
const { approvingEntry } = await import('$FLOW_PLAN');
const role = (name) => ({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Agent', input: { subagent_type: name } }] } });
const names = { p: 'product-strategist', g: 'goal-critic', q: 'qa-engineer' };
const answer = { type: 'user', uuid: 'a1', toolUseResult: { answers: { 'Одобряете план RT-1?': 'Одобряю план RT-1' } } };
console.log(approvingEntry([...process.argv[1].split('').map((c) => role(names[c])), answer], 'RT-1')?.uuid ?? 'нет');" "$1" 2>&1
}
report "SC-AK-2344 — ответ после трёх ролей полного пути засчитан" "$(answer_after pgq)" a1
report "SC-AK-2344 — ответ без qa-engineer не засчитан" "$(answer_after pg)" нет
report "SC-AK-2344 — имена ролей пути стоят в одной строке движка" "$(grep -c "'goal-critic'" "$FLOW_PLAN")" 1

# --- SC-AK-2345 — запись plan.md и plan-red судят текст, который отметка не держит ---------------------
R="$TMP/tree" BR=RT-1-probe F=docs/tasks/RT-1-probe
HEADER='# Plan

**Cause:** the probe broke — #1
**Behaviour:** unchanged — probe fixture
'
STAGES='
## Stages

### 1. Probe

- **Steps:**
    1. A probe
       Check: `false` → exit 0
'
# План без решения — суд его называет; план с решением и строкой Input — заявления.
printf -v BARE '%s%s' "$HEADER" "$STAGES"
printf -v CLAIMED '%s\n## Decision\n\nNo decision: probe fixture\n\n## Points\n\n| Part | What |\n| --- | --- |\n| Input | new: SC-AK-90001 |\n%s' "$HEADER" "$STAGES"
mkdir -p "$R/$F" && cd "$R" || exit 1
git init -q -b main && "${G[@]}" commit -q --allow-empty -m base && git update-ref refs/remotes/origin/main HEAD
git checkout -qb "$BR" && printf '%s' "$BARE" >"$F/plan.md" && git add -A && "${G[@]}" commit -qm plan
cd - >/dev/null || exit 1
: >"$TMP/x.jsonl"
mkdir -p "$R/.git/rt-kit/approval"
hash_of() { node --input-type=module -e "const t = await import('$ASSETS/task-flow/source/plan-text.mjs'); console.log(t.planHash(t.effectivePlan(process.argv[1], '', [])))" "$1"; }
mark() { jq -cn --arg h "$1" --arg r "$TMP/x.jsonl" --arg p "$F/plan.md" '{answer:"Одобряю план RT-1",place:{record:$r,uuid:"u"},planSha256:$h,planPath:$p}' >"$R/.git/rt-kit/approval/$BR.json"; }
written() {
    jq -cn --arg f "$R/$F/plan.md" --arg c "$1" --arg d "$R" '{session_id:"s",hook_event_name:"PreToolUse",tool_name:"Write",tool_input:{file_path:$f,content:$c},cwd:$d}' |
        (cd "$R" && node "$FLOW_PLAN" written 2>&1)
}
has() { case "$1" in *"$2"*) echo названо ;; *) echo "${1:-молчит}" ;; esac; }
mark "$(hash_of 'другой текст')"
report "SC-AK-2345 — отметка другого текста — запись судит решение" "$(has "$(written "$BARE")" 'the section «Решение» («Decision») is not there')" названо
mark "$(hash_of "$BARE")"
report "SC-AK-2345 — отметка держит записываемый текст — запись не судится" "$(written "$BARE")" ''
red() { (cd "$R" && node "$CHECKS/task-flow-script.mjs" plan-red 2>&1); }
mark "$(hash_of 'другой текст')"
report "SC-AK-2345 — отметка не держит текст — plan-red судит решение" "$(has "$(red)" 'the section «Решение» («Decision») is not there')" названо
mark "$(hash_of "$BARE")"
report "SC-AK-2345 — держащая отметка — plan-red решение не судит" "$(red | grep -c 'the section «Решение»')" 0
# Номер, который работа записала заголовком после коммита плана, на коммите начала работы свободен.
rm -f "$R/.git/rt-kit/approval/$BR.json"
mkdir -p "$R/docs/specs/x" && printf '### SC-AK-90001 — проба\n' >"$R/docs/specs/x/scenarios.md"
(cd "$R" && git add -A && "${G[@]}" commit -qm work)
report "SC-AK-2345 — заявления судятся на коммите начала работы" "$(written "$CLAIMED")" ''
(cd "$R" && git checkout -q -b RT-2-first main && mkdir -p docs/specs/x && printf '### SC-AK-90001 — проба\n' >docs/specs/x/scenarios.md && git add -A && "${G[@]}" commit -qm work)
first() {
    jq -cn --arg f "$R/docs/tasks/RT-2-first/plan.md" --arg c "$CLAIMED" --arg d "$R" '{session_id:"s",hook_event_name:"PreToolUse",tool_name:"Write",tool_input:{file_path:$f,content:$c},cwd:$d}' |
        (cd "$R" && node "$FLOW_PLAN" written 2>&1)
}
report "SC-AK-2345 — первая запись судит заявления на HEAD" "$(has "$(first)" 'declares SC-AK-90001 new')" названо

suite_result "окно последним: роли пути и суд по отметке"
