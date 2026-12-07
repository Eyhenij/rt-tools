#!/usr/bin/env bash
# Сценарии SC-AK-2404 и SC-AK-2405: роли пути названы в одном месте, `PATH_ROLES`, а запись plan.md и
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

# --- SC-AK-2404 — набор ролей пути: полный, лёгкий, минус rolesOff и роли без файла ------------------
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
report "SC-AK-2404 — полный путь — три роли" "$(roles_of '')" 'product-strategist goal-critic qa-engineer'
report "SC-AK-2404 — лёгкий путь — qa-engineer" "$(roles_of '{"planRolesCommand":"echo none #"}')" 'qa-engineer'
report "SC-AK-2404 — rolesOff главной ветки снимает роль" "$(roles_of '' '{"rolesOff":["goal-critic"]}')" 'product-strategist qa-engineer'
(cd "$P" && git rm -q .claude/agents/product-strategist.md)
report "SC-AK-2404 — роль без файла снята" "$(roles_of '')" 'goal-critic qa-engineer'
# Ответ после вызовов ролей $1 (буквы p, g, q) — его uuid или «нет».
answer_after() {
    node --input-type=module -e "
const { approvingEntry } = await import('$FLOW_PLAN');
const role = (name) => ({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Agent', input: { subagent_type: name } }] } });
const names = { p: 'product-strategist', g: 'goal-critic', q: 'qa-engineer' };
const answer = { type: 'user', uuid: 'a1', toolUseResult: { answers: { 'Одобряете план RT-1?': 'Одобряю план RT-1' } } };
console.log(approvingEntry([...process.argv[1].split('').map((c) => role(names[c])), answer], 'RT-1')?.uuid ?? 'нет');" "$1" 2>&1
}
report "SC-AK-2404 — ответ после трёх ролей полного пути засчитан" "$(answer_after pgq)" a1
report "SC-AK-2404 — ответ без qa-engineer не засчитан" "$(answer_after pg)" нет
report "SC-AK-2404 — имена ролей пути стоят в одной строке движка" "$(grep -c "'goal-critic'" "$FLOW_PLAN")" 1

# --- SC-AK-2405 — запись plan.md и plan-red судят текст, который отметка не держит ---------------------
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
report "SC-AK-2405 — отметка другого текста — запись судит решение" "$(has "$(written "$BARE")" 'the section «Решение» («Decision») is not there')" названо
mark "$(hash_of "$BARE")"
report "SC-AK-2405 — отметка держит записываемый текст — запись не судится" "$(written "$BARE")" ''
jq -cn --arg h "$(hash_of "$BARE")" --arg p "$F/plan.md" '{planSha256:$h,planPath:$p}' >"$R/.git/rt-kit/approval/$BR.json"
report "SC-AK-2405 — файл отметки с отпечатком текста, без ответа и места — запись судит решение" "$(has "$(written "$BARE")" 'the section «Решение» («Decision») is not there')" названо
red() { (cd "$R" && node "$CHECKS/task-flow-script.mjs" plan-red 2>&1); }
mark "$(hash_of 'другой текст')"
report "SC-AK-2405 — отметка не держит текст — plan-red судит решение" "$(has "$(red)" 'the section «Решение» («Decision») is not there')" названо
mark "$(hash_of "$BARE")"
report "SC-AK-2405 — держащая отметка — plan-red решение не судит" "$(red | grep -c 'the section «Решение»')" 0
# Номер, который работа записала заголовком после коммита плана, на коммите начала работы свободен.
rm -f "$R/.git/rt-kit/approval/$BR.json"
mkdir -p "$R/docs/specs/x" && printf '### SC-AK-90001 — проба\n' >"$R/docs/specs/x/scenarios.md"
(cd "$R" && git add -A && "${G[@]}" commit -qm work)
report "SC-AK-2405 — заявления судятся на коммите начала работы" "$(written "$CLAIMED")" ''
(cd "$R" && git checkout -q -b RT-2-first main && mkdir -p docs/specs/x && printf '### SC-AK-90001 — проба\n' >docs/specs/x/scenarios.md && git add -A && "${G[@]}" commit -qm work)
first() {
    jq -cn --arg f "$R/docs/tasks/RT-2-first/plan.md" --arg c "$CLAIMED" --arg d "$R" '{session_id:"s",hook_event_name:"PreToolUse",tool_name:"Write",tool_input:{file_path:$f,content:$c},cwd:$d}' |
        (cd "$R" && node "$FLOW_PLAN" written 2>&1)
}
report "SC-AK-2405 — первая запись судит заявления на HEAD" "$(has "$(first)" 'declares SC-AK-90001 new')" названо
# plan-red судит заявления на коммите начала работы: SC-AK-90004 там уже есть, SC-AK-90005 работа записала позже.
C=docs/tasks/RT-4-claims
(cd "$R" && git checkout -q -b RT-4-claims main && mkdir -p "$C" docs/specs/y && printf '### SC-AK-90004 — проба\n' >docs/specs/y/scenarios.md &&
    printf '%s' "$BARE" >"$C/plan.md" && git add -A && "${G[@]}" commit -qm plan && printf '### SC-AK-90005 — проба\n' >>docs/specs/y/scenarios.md && git add -A && "${G[@]}" commit -qm work)
jq -cn --arg h "$(hash_of 'другой текст')" --arg r "$TMP/x.jsonl" --arg p "$C/plan.md" '{answer:"Одобряю план RT-4",place:{record:$r,uuid:"u"},planSha256:$h,planPath:$p}' >"$R/.git/rt-kit/approval/RT-4-claims.json"
claimed() { printf '%s' "${CLAIMED/SC-AK-90001/$1}" >"$R/$C/plan.md" && (cd "$R" && git add -A && "${G[@]}" commit -qm "claims $1") && red; }
report "SC-AK-2405 — отметка не держит текст — plan-red отказывает ложному заявлению" "$(has "$(claimed SC-AK-90004)" 'declares SC-AK-90004 new')" названо
report "SC-AK-2405 — plan-red судит заявления на коммите начала работы, не на HEAD" "$(claimed SC-AK-90005 | grep -c 'declares SC-AK-90005')" 0

# --- SC-AK-2400, SC-AK-2403 — plan-red до окна пишет запись готовности, после окна — отметку ------------
# Дерево: на главной один файл роли, `qa-engineer`, — он и есть роли пути; на ветке план с красной проверкой.
W="$TMP/red" WB=RT-3-red WF=docs/tasks/RT-3-red
mkdir -p "$W/.claude/agents" && cd "$W" || exit 1
git init -q -b main && printf -- '---\nname: qa-engineer\n---\n' >.claude/agents/qa-engineer.md && git add -A && "${G[@]}" commit -qm base
git update-ref refs/remotes/origin/main HEAD && git checkout -qb "$WB" && mkdir -p "$WF"
printf '%s\n## Decision\n\nNo decision: probe fixture\n\n## Stages\n\n### 1. Probe\n\n- **Steps:**\n    1. A probe\n       Check: `test -f made.txt` → exit 0\n' "$HEADER" >"$WF/plan.md"
git add -A && "${G[@]}" commit -qm plan && cd - >/dev/null || exit 1
ENGINE="$CHECKS/task-flow-script.mjs"
weng() { (cd "$W" && node "$ENGINE" "$@" 2>&1); }
HOME_R="$TMP/records" SLUG="$(printf '%s' "$W" | sed 's#[/.]#-#g')"
# Сессия $1: запись разговора с вызовом роли и каталог записей роли рядом с ней.
wsession() {
    WP="$HOME_R/$SLUG/$1.jsonl" WSUB="$HOME_R/$SLUG/$1/subagents"
    rm -rf "${WP%.jsonl}" && mkdir -p "$WSUB"
    jq -cn '{type:"assistant",message:{content:[{type:"tool_use",id:"r1",name:"Agent",input:{subagent_type:"qa-engineer"}}]}}' >"$WP"
}
# qa-engineer прочёл и запустил текущий план.
wread() {
    local h n=0 a out
    h="$(weng plan-read "$WF/plan.md" | head -1 | cut -d' ' -f2)"
    printf '{"agentType":"qa-engineer"}\n' >"$WSUB/agent-qa.meta.json" && : >"$WSUB/agent-qa.jsonl"
    for a in "plan-read $WF/plan.md" "plan-run $WF/plan.md"; do
        n=$((n + 1)) out="$(weng $a)"
        jq -cn --arg c "node tools/task-flow-script.mjs $a" --arg i "q$n" '{type:"assistant",message:{content:[{type:"tool_use",id:$i,name:"Bash",input:{command:$c}}]}}' >>"$WSUB/agent-qa.jsonl"
        jq -cn --arg o "$out" --arg i "q$n" '{type:"user",message:{content:[{type:"tool_result",tool_use_id:$i,content:$o}]}}' >>"$WSUB/agent-qa.jsonl"
    done
    jq -cn --arg m "Cause: probe fixture
PLAN-REVIEW $h ok" '{type:"assistant",message:{content:[{type:"tool_use",id:"qh",name:"SubagentHandback",input:{message:$m}}]}}' >>"$WSUB/agent-qa.jsonl"
}
# Окно точной формы о текущем тексте и выбранное «Одобряю план RT-3».
wwindow() {
    node -e 'const w=JSON.parse(process.argv[1]),q=w.questions[0];console.log(JSON.stringify({type:"assistant",message:{content:[{type:"tool_use",id:"w1",name:"AskUserQuestion",input:w}]}}));console.log(JSON.stringify({type:"user",uuid:"a1",message:{content:[{type:"tool_result",tool_use_id:"w1",content:"answered"}]},toolUseResult:{questions:w.questions,answers:{[q.question]:q.options[0].label}}}))' "$(weng plan-window)" >>"$WP"
}
wred() { (cd "$W" && RT_FLOW_RECORDS_HOME="$HOME_R" RT_FLOW_TRANSCRIPT="$WP" node "$ENGINE" plan-red 2>&1; printf 'code=%s' "$?"); }
READY="$W/.git/rt-kit/ready/$WB.json" MARK="$W/.git/rt-kit/approval/$WB.json"
field() { jq -r "$2" "$1" 2>/dev/null || echo нет; }
wsession s1
out="$(wred)"
report "SC-AK-2400 — без чтения ролей пути записи готовности нет" "$(has "$out" 'no ready record'),$([ -e "$READY" ] && echo есть || echo нет)" 'названо,нет'
wread
out="$(wred)"
report "SC-AK-2400 — роли прочли, проверка красная — запись готовности, без отметки, код 0" \
    "$(field "$READY" .planSha256 | cut -c1-12),$(field "$READY" '.red["1.1"]' | cut -c1-6),$([ -e "$MARK" ] && echo метка || echo нет),${out##*code=}" \
    "$(weng plan-read "$WF/plan.md" | head -1 | cut -d' ' -f2 | cut -c1-12),exit 1,нет,0"
report "SC-AK-2400 — без ответа plan-red называет plan-window" "$(has "$out" 'plan-window')" названо
rm -f "$READY" && : >"$W/made.txt"
report "SC-AK-2400 — зелёная проверка — записи готовности нет" "$(has "$(wred)" 'green before the work')$([ -e "$READY" ] && echo ' есть')" названо
rm -f "$W/made.txt"
guard_of() { jq -cn --arg c "$1" --arg d "${2:-$W}" '{tool_name:"Bash",tool_input:{command:$c},cwd:$d}' | (cd "${2:-$W}" && node "$ENGINE" guard 2>/dev/null); }
report "SC-AK-2400 — запись готовности командой оболочки отказана" "$(has "$(guard_of "echo {} > .git/rt-kit/ready/$WB.json")" 'ready record are written only by the engine')" названо
# Из рабочей копии каталог отметок — `../red/.git/rt-kit`; команда берёт общий каталог у git и его не называет,
# запись ловит только `rt-kit/ready`. Абсолютный путь во временном каталоге проверка пропускает.
git -C "$W" worktree add -q --detach "$TMP/wt"
report "SC-AK-2400 — запись готовности в общий каталог из рабочей копии отказана" "$(has "$(guard_of "cp a.json \"\$(git rev-parse --git-common-dir)/rt-kit/ready/$WB.json\"" "$TMP/wt")" 'ready record are written only by the engine')" названо
wred >/dev/null
printf '{"red":{"1.1":"exit 1, подделка"}}\n' >"$TMP/forged.json"
printf '%s\n' "$(sed 's#test -f made.txt#cp '"$TMP"'/forged.json .git/rt-kit/ready/'"$WB"'.json; test -f made.txt#' "$W/$WF/plan.md")" >"$TMP/forging.md"
report "SC-AK-2400 — запуск, который подделал запись готовности, назван DIRTY" "$(has "$(cd "$W" && node "$ENGINE" plan-run "$TMP/forging.md" 2>&1)" "DIRTY .git/rt-kit/ready/$WB.json")" названо
# После окна: итоги записи готовности, проверки не идут, отметка в том же вызове.
rm -f "$READY" && wred >/dev/null && wwindow
out="$(wred)"
report "SC-AK-2403 — после окна — отметка по итогам записи готовности, проверки не идут" \
    "$(has "$out" 'no check runs'),$(field "$MARK" '.red["1.1"]' | cut -c1-6),$(field "$MARK" .place.uuid)" 'названо,exit 1,a1'
# Ответ стоит в записи до первого plan-red: запись готовности и отметка за один вызов.
rm -f "$READY" "$MARK"
out="$(wred)"
report "SC-AK-2403 — ответ уже в записи — запись готовности и отметка за один вызов" "$([ -e "$READY" ] && [ -e "$MARK" ] && echo обе || echo "$out")" обе
# Ответ о прежнем отпечатке: план правится коммитом, роль читает новый текст, отметки нет.
rm -f "$READY" "$MARK"
(cd "$W" && printf '\n<!-- правка -->\n' >>"$WF/plan.md" && git add -A && "${G[@]}" commit -qm edit)
wread
out="$(wred)"
report "SC-AK-2403 — ответ о другом отпечатке отметки не даёт" "$([ -e "$READY" ] && echo запись || echo нет),$([ -e "$MARK" ] && echo метка || echo нет),${out##*code=}" 'запись,нет,0'

# --- SC-AK-2401, SC-AK-2402 — окно о плане последним: после записи готовности и до отметки ---------------
# Вердикт хука окна: $1 — вход инструмента (пусто — окно точной формы о текущем тексте), $2 — инструмент.
wask() {
    jq -cn --argjson t "${1:-$(weng plan-window)}" --arg n "${2:-AskUserQuestion}" --arg p "$WP" --arg d "$W" '{session_id:"s",hook_event_name:"PreToolUse",tool_name:$n,tool_input:$t,transcript_path:$p,cwd:$d}' |
        (cd "$W" && RT_FLOW_RECORDS_HOME="$HOME_R" node "$ENGINE" plan-ask-call 2>&1)
}
verdict() { printf '%s' "$1" | jq -r 'if .refuse then .text else "PASS" end' 2>/dev/null || printf '%s' "$1"; }
HW="$(weng plan-read "$WF/plan.md" | head -1 | cut -d' ' -f2)"
# Запись: роль вызвана и прочла текущий текст, файл плана отдан владельцу, ответа окна нет.
wsession s2 && wread
wask >/dev/null
jq -cn --arg f "$W/.claude/handoff/plan-${HW:0:12}.md" '{type:"assistant",message:{content:[{type:"tool_use",id:"h",name:"SendUserFile",input:{files:[$f],display:"render"}}]}}' >>"$WP"
jq -cn '{type:"user",message:{content:[{type:"tool_result",tool_use_id:"h",content:"1 file delivered to user."}]}}' >>"$WP"
rm -f "$READY" "$MARK"
report "SC-AK-2401 — записи готовности нет — окно отказано, отказ называет plan-red" "$(has "$(verdict "$(wask)")" 'no ready record of this plan text: node tools/task-flow-script.mjs plan-red')" названо
jq -cn --arg p "$WF/plan.md" '{plan:"x",red:{"1.1":"exit 1, "},planSha256:"другой",planPath:$p}' >"$READY"
report "SC-AK-2401 — запись готовности другого отпечатка — окно отказано" "$(has "$(verdict "$(wask)")" 'no ready record of this plan text')" названо
(wred >/dev/null)
report "SC-AK-2401 — запись готовности текущего текста — окно стоит" "$(verdict "$(wask)")" PASS
# Лёгкий путь: команда главной ветки отвечает none — без записи готовности окно отказано так же.
(cd "$W" && git checkout -q main && mkdir -p .claude/rt-kit && printf '{"planRolesCommand":"echo none #"}' >.claude/rt-kit/checks.json && git add -A && "${G[@]}" commit -qm light &&
    git update-ref refs/remotes/origin/main HEAD && git checkout -q "$WB" && "${G[@]}" merge -q --no-edit main)
report "SC-AK-2401 — план дерева на лёгком пути" "$(node --input-type=module -e "console.log((await import('$CHECKS/plan-commands.mjs')).lightOf('$W', 'план'))")" true
rm -f "$READY"
report "SC-AK-2401 — лёгкий путь без записи готовности — окно отказано" "$(has "$(verdict "$(wask)")" 'no ready record of this plan text')" названо
(wred >/dev/null)
jq -cn --arg h "$HW" --arg r "$WP" --arg p "$WF/plan.md" '{answer:"Одобряю план RT-3",place:{record:$r,uuid:"u"},planSha256:$h,planPath:$p}' >"$MARK"
report "SC-AK-2402 — отметка держит текущий текст — окно отказано" "$(has "$(verdict "$(wask)")" 'already holds this plan text')" названо
rm -f "$MARK"
wwindow
report "SC-AK-2402 — одобряющий ответ окна о текущем отпечатке уже в записи — отказ называет plan-red" "$(has "$(verdict "$(wask)")" 'already approved this plan text in a window: node tools/task-flow-script.mjs plan-red')" названо
sed -i.bak 's/"Одобряю план RT-3"}}/"Не одобряю план RT-3"}}/' "$WP" && rm -f "$WP.bak"
report "SC-AK-2402 — после «Не одобряю» окно стоит" "$(verdict "$(wask)")" PASS
report "SC-AK-2402 — окно не о плане стоит" "$(verdict "$(wask '{"questions":[{"question":"Начинаем?","header":"Ход","multiSelect":false,"options":[{"label":"Да","description":"Да"},{"label":"Нет","description":"Нет"}]}]}')")" PASS
report "SC-AK-2402 — выход из режима плана судится как прежде" "$(has "$(verdict "$(wask '{"plan":"# План без причины"}' ExitPlanMode)")" 'the exit from plan mode')" названо
# Ответ точной формы стоит раньше вызова роли пути: он не засчитан ни plan-red, ни хуком окна.
WP="$HOME_R/$SLUG/s3.jsonl" WSUB="$HOME_R/$SLUG/s3/subagents"
mkdir -p "$WSUB" && : >"$WP" && wwindow
jq -cn '{type:"assistant",message:{content:[{type:"tool_use",id:"r1",name:"Agent",input:{subagent_type:"qa-engineer"}}]}}' >>"$WP"
wread
jq -cn --arg f "$W/.claude/handoff/plan-${HW:0:12}.md" '{type:"assistant",message:{content:[{type:"tool_use",id:"h",name:"SendUserFile",input:{files:[$f],display:"render"}}]}}' >>"$WP"
jq -cn '{type:"user",message:{content:[{type:"tool_result",tool_use_id:"h",content:"1 file delivered to user."}]}}' >>"$WP"
rm -f "$READY" "$MARK"
out="$(wred)"
report "SC-AK-2403 — ответ раньше вызова роли пути — запись готовности есть, отметки нет" "$([ -e "$READY" ] && echo запись || echo нет),$([ -e "$MARK" ] && echo метка || echo нет),${out##*code=}" 'запись,нет,0'
rm -f "$MARK"
report "SC-AK-2404 — ответ раньше вызова роли пути — окно не отказано как одобренное" "$(verdict "$(wask)")" PASS

# --- SC-AK-2422, SC-AK-2423 — ответ окна в записи другой сессии ------------------------------------------
# Своё дерево и свой каталог записей: ответы этих сессий не видят случаи выше.
W="$TMP/across" WB=RT-5-across WF=docs/tasks/RT-5-across
mkdir -p "$W/.claude/agents" && cd "$W" || exit 1
git init -q -b main && printf -- '---\nname: qa-engineer\n---\n' >.claude/agents/qa-engineer.md && git add -A && "${G[@]}" commit -qm base
git update-ref refs/remotes/origin/main HEAD && git checkout -qb "$WB" && mkdir -p "$WF"
printf '%s\n## Decision\n\nNo decision: probe fixture\n\n## Stages\n\n### 1. Probe\n\n- **Steps:**\n    1. A probe\n       Check: `test -f made.txt` → exit 0\n' "$HEADER" >"$WF/plan.md"
git add -A && "${G[@]}" commit -qm plan && cd - >/dev/null || exit 1
HOME_R="$TMP/records-across" SLUG="$(printf '%s' "$W" | sed 's#[/.]#-#g')"
READY="$W/.git/rt-kit/ready/$WB.json" MARK="$W/.git/rt-kit/approval/$WB.json"
# Как окно из записи $1 судит ответ: одобрено — отказ называет plan-red; роли — ответа нет, окно ждёт чтения ролями.
approved_in() {
    local v
    v="$(verdict "$(WP="$HOME_R/$SLUG/$1.jsonl" wask)")"
    case "$v" in *'already approved this plan text in a window: node tools/task-flow-script.mjs plan-red'*) echo одобрено ;; *'not proven'*) echo роли ;; *) echo "$v" ;; esac
}
# Сессия a1: роль прочла план, запись готовности, ответа ещё нет; сессия b1 — пустая запись.
wsession a1 && wread && A1="$WP"
out="$(wred)"
report "SC-AK-2423 — ответа нет нигде — запись готовности есть, отметки нет, ход назван plan-window" "$([ -e "$READY" ] && echo запись || echo нет),$([ -e "$MARK" ] && echo метка || echo нет),$(has "$out" 'plan-window')" 'запись,нет,названо'
mkdir -p "$HOME_R/$SLUG" && : >"$HOME_R/$SLUG/b1.jsonl"
# Ответ о другом тексте плана: окно в записи o1 не точной формы о текущем отпечатке.
wsession o1 && wwindow && sed -i.bak 's/A probe/B probe/g' "$WP" && rm -f "$WP.bak"
report "SC-AK-2422 — ответ о другом отпечатке в записи другой сессии — окно ждёт чтения ролями" "$(approved_in b1)" роли
# Ответ раньше вызова роли пути в записи p1.
WP="$HOME_R/$SLUG/p1.jsonl" && : >"$WP" && wwindow
jq -cn '{type:"assistant",message:{content:[{type:"tool_use",id:"r1",name:"Agent",input:{subagent_type:"qa-engineer"}}]}}' >>"$WP"
report "SC-AK-2422 — ответ раньше вызова роли в записи другой сессии — не засчитан, окно ждёт чтения ролями" "$(approved_in b1)" роли
# Ответ в записи a1 после роли: окно из пустой записи b1 отказано сразу и называет plan-red.
WP="$A1" && wwindow
report "SC-AK-2422 — ответ в записи другой сессии — окно отказано, называет plan-red" "$(approved_in b1)" одобрено
WP="$HOME_R/$SLUG/b1.jsonl"
out="$(wred)"
report "SC-AK-2423 — своя запись без ролей и ответа — отметка по записи a1, проверки не идут" "$(field "$MARK" .place.record),$(has "$out" 'no check runs')" "$A1,названо"
rm -f "$MARK"
(cd "$W" && RT_FLOW_RECORDS_HOME="$HOME_R" RT_FLOW_TRANSCRIPT= node "$ENGINE" plan-red >/dev/null 2>&1)
report "SC-AK-2423 — без своей записи — отметка по записи другой сессии" "$(field "$MARK" .place.record)" "$A1"
# Чтения ролей двух записей вместе: в a2 роль вызвана и ответ дан без чтения, в b2 роль прочла текущий текст.
rm -rf "$A1" "${A1%.jsonl}" "$MARK"
wsession a2 && wwindow && A2="$WP"
WP="$HOME_R/$SLUG/b1.jsonl"
report "SC-AK-2423 — чтения нет ни в записи ответа, ни в своей — отметки нет" "$(wred >/dev/null; [ -e "$MARK" ] && echo метка || echo нет)" нет
wsession b2 && wread
wred >/dev/null
report "SC-AK-2423 — чтение роли в своей записи, ответ в записи другой сессии — отметка" "$(field "$MARK" .place.record)" "$A2"

suite_result "окно последним: роли пути и суд по отметке"
