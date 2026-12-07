#!/usr/bin/env bash
# Сценарии SC-AK-2124…SC-AK-2141 и SC-AK-2280: гейт плана. Роли доказывают чтение текущего отпечатка каноническими
# командами, окно о плане стоит только в точной форме, выход из режима плана и метка держатся на тех же доказательствах.
#
# Дерево с главной веткой и веткой задачи строится во временной папке; записи ролей пишутся так, как их
# пишет хост: вызов Bash с настоящим выводом движка и передача ответа.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "гейт плана"

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
export TMPDIR="$TMP/"
unset RT_FLOW_ENGINE RT_FLOW_TRANSCRIPT RT_PLAN_ASK_LIMIT RT_FLOW_TASKS_DIR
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

# --- SC-AK-2124 — чтение печатает отпечаток и каждую часть ---------------------------------------------
node -e 'const l=[];for(let i=0;i<180;i++)l.push("строка "+i+" "+"x".repeat(40)+(i%3?"  ":""));require("fs").writeFileSync(process.argv[1],l.join("\r\n"))' "$TMP/small.md"
node -e 'const l=[];for(let i=0;i<900;i++)l.push("line "+i+" "+"y".repeat(50));require("fs").writeFileSync(process.argv[1],l.join("\n")+"\n")' "$TMP/big.md"
want="$(node -e 'const t=require("fs").readFileSync(process.argv[1],"utf8").replace(/\r/g,"").split("\n").map((l)=>l.replace(/[ \t]+$/,"")).join("\n").replace(/\n+$/,"")+"\n";console.log(require("crypto").createHash("sha256").update(t).digest("hex"))' "$TMP/small.md")"
small="$(eng plan-read "$TMP/small.md")"
report "SC-AK-2124 — короткий план — одна часть между маркерами" "$(printf '%s' "$small" | head -1 | grep -c " 1/1$")/$(printf '%s' "$small" | tail -1)" "1/PLAN-END $want 1/1"
k="$(eng plan-read "$TMP/big.md" | head -1 | sed 's#.* 1/##')"
over=0
for n in $(seq 1 "$k"); do [ "$(eng plan-read "$TMP/big.md" --part "$n" | sed '1d;$d' | wc -c)" -le 24000 ] || over=$((over + 1)); done
report "SC-AK-2124 — длинный план — части не длиннее 24 000 байт" "$k/$over" "3/0"
report "SC-AK-2124 — --part 2 называет N/K" "$(eng plan-read "$TMP/big.md" --part 2 | head -1 | grep -c ' 2/3$')" 1

# --- SC-AK-2125 — доказывает только каноническое чтение всех частей -------------------------------------
OUT="$(eng plan-read "$F/plan.md")"
parts="$(for n in 1 2 3; do eng plan-read "$TMP/big.md" --part "$n" | jq -Rs .; done | jq -sc .)"
HB="$(hash_of "$TMP/big.md")"
got="$(OUT="$OUT" PARTS="$parts" node_in "
const { readProof } = await import('$CHECKS/plan-proof.mjs');
const rec = (calls) => ({ finished: true, calls });
const c = 'node tools/task-flow-script.mjs plan-read $F/plan.md';
const p = JSON.parse(process.env.PARTS), b = (n) => ({ command: 'node tools/task-flow-script.mjs plan-read big.md --part ' + n, output: p[n - 1] });
const forms = [
  rec([{ command: 'cat $F/plan.md', output: process.env.OUT }]),
  rec([]),
  rec([{ command: c + ' | head -50', output: process.env.OUT }]),
  rec([{ command: 'echo \"PLAN-END $HP 1/1\"', output: process.env.OUT }]),
];
const plan = forms.map((r) => Boolean(readProof(r, '$HP')?.whole));
const one = readProof(rec([b(1)]), '$HB');
console.log([...plan, Boolean(one?.whole), Boolean(readProof(rec([b(1), b(2), b(3)]), '$HB')?.whole), Boolean(readProof(rec([{ command: c, output: process.env.OUT }]), '$HP')?.whole)].join(' '));
")"
report "SC-AK-2125 — cat, чтение инструментом, пайп, подделка, одна часть из трёх, все части, одна часть из одной" "$got" "false false false false false true true"

# --- SC-AK-2126 — запись ролей не пишется ----------------------------------------------------------------
# Записи ролей лежат там же, где записи сессий: под каталогом записей хоста.
rec_file="$TMP/.claude/projects/-tree/s0/subagents/agent-x.jsonl"
guard() { printf '%s' "$1" | (cd "$R" && node "$ENGINE" guard 2>/dev/null); }
w="$(guard "$(jq -cn --arg f "$rec_file" --arg d "$R" '{tool_name:"Write",tool_input:{file_path:$f,content:"x"},cwd:$d}')")"
b="$(guard "$(jq -cn --arg c "echo x >> $rec_file" --arg d "$R" '{tool_name:"Bash",tool_input:{command:$c},cwd:$d}')")"
report "SC-AK-2126 — запись инструментом и командой оболочки в subagents/ отказана" "$([ -n "$w" ] && echo да)/$([ -n "$b" ] && echo да)" "да/да"

# --- SC-AK-2127 — запуск: Modules, красные проверки и dirty ---------------------------------------------
mkdir -p "$R/projects/x"
printf 'export const good = 1;\n' >"$R/projects/x/ok.mjs"
printf 'export const = ;\n' >"$R/projects/x/bad.mjs"
cat >"$TMP/run.md" <<'PLAN'
# Plan

| Part | What is chosen |
| --- | --- |
| Modules | `projects/x/ok.mjs:good`; `projects/x/new.mjs:fresh`; `projects/x/bad.mjs:bad` |

## Stages

### 1. Run

- **Steps:**
    1. Red before the code
       Check: `false` → exit 0
    2. A check that writes
       Check: `touch made.txt` → exit 0
PLAN
run="$(eng plan-run "$TMP/run.md")"
line() { printf '%s' "$run" | grep -c "^$1"; }
report "SC-AK-2127 — MODULE ok, new, broken" "$(line 'MODULE projects/x/ok.mjs:good ok$')/$(line 'MODULE projects/x/new.mjs:fresh new$')/$(line 'MODULE projects/x/bad.mjs:bad broken$')" "1/1/1"
report "SC-AK-2127 — красная проверка считается, запись в дереве — DIRTY" "$(line 'STEP 1.1 red')/$(line 'DIRTY made.txt$')/$(printf '%s' "$run" | tail -1 | grep -c '^PLAN-RUN-END [0-9a-f]\{64\} 1/1$')" "1/1/1"
rm -rf "$R/projects" "$R/made.txt"
got="$(node_in "
const { runProof } = await import('$CHECKS/plan-proof.mjs');
const r = (output) => runProof({ finished: true, calls: [{ command: 'node tools/task-flow-script.mjs plan-run p.md', output }] }, 'h');
console.log([r('STEP 1.1 red\nPLAN-RUN-END h 1/1'), r('DIRTY a\nPLAN-RUN-END h 1/1'), r('MODULE a:b broken\nPLAN-RUN-END h 1/1'), r('PLAN-RUN-END h 1/1 timeout')].join(' '));
")"
report "SC-AK-2127 — доказательство только у прогона без dirty, timeout и broken" "$got" "ok dirty broken timeout"

# --- SC-AK-2128 — роли пути и их выключатель читаются с главной -----------------------------------------
roles() { node_in "const m = await import('$CHECKS/flow-plan.mjs'); console.log(m.pathRoles('$1', 'x').join(' '));"; }
printf '{"rolesOff":["goal-critic"]}\n' >"$R/.claude/rt-kit.json"
rm "$R/.claude/agents/qa-engineer.md"
report "SC-AK-2128 — ветка выключает роль и удаляет файл роли — роли с главной" "$(roles "$R")" "product-strategist goal-critic qa-engineer"
(cd "$R" && git checkout -q -- .claude)

# --- SC-AK-2129 — лёгкий план требует qa-engineer и не лёгок мимо своих признаков -------------------------
L="$TMP/light"
cp -R "$R" "$L"
(cd "$L" && git checkout -qb mainline origin/main && mkdir -p tools .claude/rt-kit && printf 'echo none\n' >tools/roles.sh &&
    printf '{"planRolesCommand":"sh tools/roles.sh"}\n' >.claude/rt-kit/checks.json && git add -A && "${G[@]}" commit -qm light &&
    git update-ref refs/remotes/origin/main HEAD && git checkout -q "$BR" && "${G[@]}" rebase -q origin/main)
report "SC-AK-2129 — лёгкий план — одна роль" "$(roles "$L")" "qa-engineer"
R0="$R"
R="$L"
session light-session
report "SC-AK-2129 — лёгкий план, никто не читал — отказ называет qa-engineer" "$(decision "$(call "$PLAIN")")/$(says 'qa-engineer — no canonical reading')" "deny/названо"
role qa qa-engineer "PLAN-REVIEW $HP ok" "plan-read $F/plan.md" "plan-run $F/plan.md" && hand "$HP"
report "SC-AK-2129 — лёгкий план прочитан qa-engineer, записи готовности нет — окно о плане отказано" "$(decision "$(call "$(eng plan-window)")")/$(says 'no ready record of this plan text')" "deny/названо"
(cd "$L" && printf 'echo none # тронут\n' >tools/roles.sh && git add -A && "${G[@]}" commit -qm roles)
report "SC-AK-2129 — ветка правит команду лёгкого пути — план полный" "$(decision "$(call "$PLAIN")")/$(says 'product-strategist')" "deny/названо"
R="$R0"

# --- SC-AK-2130 — окно о плане стоит только в точной форме ---------------------------------------------
session full
all_read
WIN="$(eng plan-window)"
hand "$HP" && mkdir -p "$R/.git/rt-kit/ready" && jq -cn --arg h "$HP" '{planSha256:$h}' >"$R/.git/rt-kit/ready/$BR.json"
report "SC-AK-2130 — точная форма после записи готовности — проход" "$(decision "$(call "$WIN")")" PASS
report "SC-AK-2421 — окно плана задачи после отдачи файла проходит (RT-3954)" "$(decision "$(call "$WIN")")" PASS
report "SC-AK-2130 — обычное окно при доказательствах — проход" "$(decision "$(call "$PLAIN")")" PASS
two="$(printf '%s' "$WIN" | jq -c --argjson p "$PLAIN" '.questions += $p.questions')"
report "SC-AK-2130 — два вопроса — отказ" "$(decision "$(call "$two")")" deny
nokey="$(printf '%s' "$WIN" | jq -c '.questions[0].options |= map(.label |= sub(" RT-1$"; "") | .description = .label)')"
report "SC-AK-2130 — варианты без ключа — отказ" "$(decision "$(call "$nokey")")" deny
other="$(printf '%s' "$WIN" | jq -c '.questions[0].options[0].preview = "# Другой план\n"')"
report "SC-AK-2130 — превью с другим текстом — отказ, отказ называет plan-window" "$(decision "$(call "$other")")/$(says 'plan-window')" "deny/названо"

# --- SC-AK-2131 — план вне коммита — любое окно отказано ----------------------------------------------
(cd "$R" && git checkout -qb RT-2-draft origin/main && mkdir -p docs/tasks/RT-2-draft && printf '# Plan\n' >docs/tasks/RT-2-draft/plan.md)
report "SC-AK-2131 — plan.md записан и не в коммите — «Начинаем?» отказано" "$(decision "$(call "$PLAIN")")/$(says 'правка — в коммит плана, затем роли')" "deny/названо"
(cd "$R" && rm -rf docs/tasks/RT-2-draft && git checkout -q "$BR")

# --- SC-AK-2132 — рабочий план отличен от коммита плана ----------------------------------------------
printf '\nдописано после ролей\n' >>"$R/$F/plan.md"
report "SC-AK-2132 — план переписан после ролей — любое окно отказано" "$(decision "$(call "$PLAIN")")/$(says 'differs from its last commit')" "deny/названо"
# Вердикт движка с подставными метками и записями: $1 — tool_input, $2 — держит ли метка, $3 — папка меток.
ask() {
    node_in "
const { planAsk } = await import('$CHECKS/plan-commands.mjs');
const git = (await import('$ASSETS/task-flow/source/git.mjs')).open();
const ctx = { input: { tool_name: 'AskUserQuestion', tool_input: $1 }, git, root: '$R', marksDir: '${3:-$TMP/marks}', tasksDir: 'docs/tasks', holds: () => $2, records: () => [], roles: () => [] };
console.log(JSON.stringify(planAsk(ctx)));
"
}
report "SC-AK-2132 — метка держит, план правлен после коммита — любое окно отказано" "$(ask "$PLAIN" true | grep -c 'differs from its last commit')" 1
(cd "$R" && git checkout -q -- "$F/plan.md")
report "SC-AK-2132 — метка держит, план тот же — окно проходит" "$(ask "$PLAIN" true | jq -r .refuse)" false
# Ветка задачи без плана: окно о плане отказано, обычное окно и ветка, названная планом эпика, проходят.
(cd "$R" && git checkout -qb RT-2-bare origin/main)
report "SC-AK-2131 — ветка задачи без плана — окно одобрения отказано: nothing to approve" "$(ask "$WIN" false | grep -c 'nothing to approve')" 1
report "SC-AK-2131 — ветка задачи без плана — обычное окно проходит без записи готовности" "$(ask "$PLAIN" false | jq -r .refuse)" false
(cd "$R" && git checkout -q "$BR")

# --- SC-AK-2170 — окно о плане на главной отказано ---------------------------------------------------
(cd "$R" && git checkout -q main)
report "SC-AK-2170 — главная: окно о плане — отказ с выходом на ветку эпика" "$(ask "$WIN" false | grep -c 'is not approved on main: an epic plan on its epic branch')" 1
report "SC-AK-2170 — главная: обычное окно проходит" "$(ask "$PLAIN" false | jq -r .refuse)" false

# --- SC-AK-2171 — окно о плане эпика: точная форма и отпечаток без столбца состояния ------------------
EP=docs/plans/epic.md
(cd "$R" && git checkout -qb RT-2-epic origin/main && mkdir -p docs/plans &&
    printf '# Эпик\n\n**Эпик:** RT-2 · **Ветка эпика:** `RT-2-epic`\n**Причина:** проба окна — #2\n\n| # | Задача | Состояние |\n| --- | --- | --- |\n| 1 | RT-3 · первая | ждёт |\n' >"$EP" &&
    git add -A && "${G[@]}" commit -qm epic)
HE="$(hash_of "$EP")"
EWIN="$(eng plan-window)"
report "SC-AK-2171 — plan-window ветки эпика — окно плана эпика" "$(printf '%s' "$EWIN" | jq -r '.questions[0].question')" 'Одобряете план RT-2?'
report "SC-AK-2171 — окно не в точной форме — отказ" "$(ask "$WIN" false | grep -c 'epic plan stands only in the exact form')" 1
report "SC-AK-2171 — окно точной формы проходит" "$(ask "$EWIN" false | jq -r .refuse)" false
sed -i.bak 's/| ждёт |/| влита |/' "$R/$EP" && rm -f "$R/$EP.bak"
report "SC-AK-2171 — смена состояния задачи отпечаток не меняет" "$(hash_of "$EP")" "$HE"
printf '| 2 | RT-4 · вторая | ждёт |\n' >>"$R/$EP"
report "SC-AK-2171 — новая строка задачи меняет отпечаток" "$( [ "$(hash_of "$EP")" != "$HE" ] && echo сменён)" сменён
(cd "$R" && git checkout -q -- "$EP")
report "SC-AK-2171 — без чтения ролями — отказ называет роль" "$(decision "$(call "$EWIN")")/$(says 'product-strategist')" "deny/названо"

# --- SC-AK-2172 — plan-red ветки эпика пишет метку плана эпика ---------------------------------------
P_SAVED="$P" SUB_SAVED="$SUB"
session e1
for r in "ps product-strategist" "gc goal-critic"; do set -- $r; role "$1" "$2" "PLAN-REVIEW $HE ok" "plan-read $EP"; done
role qa qa-engineer "PLAN-REVIEW $HE ok" "plan-read $EP" "plan-run $EP"
hand "$HE"
report "SC-AK-2172 — роли прочли план эпика — окно проходит" "$(decision "$(call "$EWIN")")" PASS
report "SC-AK-2421 — окно плана эпика после чтения ролями и отдачи файла проходит" "$(decision "$(call "$EWIN")")" PASS
HOME_R="$TMP/recs/$(printf '%s' "$R" | tr '/.' '--')"
mkdir -p "$HOME_R" && cp -R "$TMP/e1" "$HOME_R/e1"
jq -cn --argjson w "$EWIN" '{type:"assistant",message:{content:[{type:"tool_use",id:"w1",name:"AskUserQuestion",input:$w}]}}' >"$HOME_R/e1.jsonl"
jq -cn '{type:"user",uuid:"u1",toolUseResult:{answers:{"Одобряете план RT-2?":"Одобряю план RT-2"}},message:{content:[{type:"tool_result",tool_use_id:"w1",content:"ok"}]}}' >>"$HOME_R/e1.jsonl"
red="$(cd "$R" && RT_FLOW_RECORDS_HOME="$TMP/recs" RT_FLOW_TRANSCRIPT="$HOME_R/e1.jsonl" node "$ENGINE" plan-red 2>&1)"
report "SC-AK-2172 — plan-red пишет метку плана эпика" "$(printf '%s' "$red" | grep -c 'approval mark of the epic plan is written')" 1
report "SC-AK-2172 — метка несёт отпечаток плана эпика" "$(jq -r '.planSha256 + " " + (.epic|tostring)' "$R/$(cd "$R" && git rev-parse --git-common-dir)/rt-kit/approval/RT-2-epic.json" 2>/dev/null)" "$HE true"
(cd "$R" && git checkout -q "$BR")
P="$P_SAVED" SUB="$SUB_SAVED"

# --- SC-AK-2267, SC-AK-2268 — окно о плане эпика ждёт строки причины и чтения разбора ролями пути -----
# Запись роли: $1 — роль, $2 — ответ, дальше — аргументы движка; «| head» в аргументе — чтение не каноническое.
rec() {
    local type="$1" answer="$2" calls='[]' a
    shift 2
    for a in "$@"; do calls="$(jq -c --arg c "node tools/task-flow-script.mjs $a" --arg o "$(eval "eng $a")" '. + [{command:$c,output:$o}]' <<<"$calls")"; done
    jq -cn --arg t "$type" --arg a "$answer" --argjson c "$calls" '{agentType:$t,finished:true,calls:$c,answer:$a}'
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
named() { case "$1" in *"$2"*) echo назван ;; *) echo "${1:-молчит}" ;; esac; }
EI=RT-3886-plan-approval-after-review
(cd "$R" && git checkout -qb "$EI" origin/main && mkdir -p docs/plans && cp "$HERE/fixtures/plan-proof/epic-rt3886.md" docs/plans/plan-approval-after-review.md &&
    git add -A && "${G[@]}" commit -qm rt3886)
report "SC-AK-2267 — план эпика RT-3886 из истории без строки причины — окно отказано" "$(named "$(eask "$EI" '')" 'the epic plan: the plan header carries no cause line')" назван
EA=RT-7-epic AN=docs/analysis.md EP7=docs/plans/epic7.md
(cd "$R" && git checkout -qb "$EA" origin/main && mkdir -p docs/plans && printf '# Разбор\n\nмеханизм: окно без чтения\n' >"$AN" &&
    printf '# Эпик\n\n**Эпик:** RT-7 · **Ветка эпика:** `RT-7-epic`\n**Причина:** окно без чтения, не `docs/нет.md` —\n  разбор `%s`\n\n## Состав\n' "$AN" >"$EP7" && git add -A && "${G[@]}" commit -qm epic7)
H7="$(cd "$R" && git checkout -q "$EA" && node "$ENGINE" plan-read "$EP7" | head -1 | cut -d' ' -f2)" CZ="Cause: окно без чтения"$'\n'
full7() { rec "$1" "${2:-Cause: окно без чтения}
PLAN-REVIEW $H7 ok" "plan-read $EP7" "${3:-plan-read $AN}"; }
report "SC-AK-2267 — источник — путь разбора, роли его не читали — отказ называет обе роли" \
    "$(named "$(eask "$EA" 'product-strategist goal-critic' "$(rec product-strategist "${CZ}PLAN-REVIEW $H7 ok" "plan-read $EP7"),$(rec goal-critic "${CZ}PLAN-REVIEW $H7 ok" "plan-read $EP7")")" "goal-critic — no canonical reading of the analysis $AN")" назван
report "SC-AK-2267 — разбор прочитан через «| head» — отказ" "$(named "$(eask "$EA" 'product-strategist' "$(full7 product-strategist '' "plan-read $AN | head -2")")" 'no canonical reading of the analysis')" назван
report "SC-AK-2267 — разбор прочитан, ответ без строки «Cause:» — отказ" "$(named "$(eask "$EA" 'product-strategist' "$(full7 product-strategist 'прочитано')")" 'line «Cause: …»')" назван
report "SC-AK-2267 — отказ даёт роли готовую команду чтения" "$(named "$(eask "$EA" 'goal-critic' "$(rec goal-critic "${CZ}PLAN-REVIEW $H7 ok" "plan-read $EP7")")" "plan-read $AN\` over every part")" назван
mv "$R/$AN" "$R/$AN.off"
report "SC-AK-2267 — файла разбора нет — отказ называет путь" "$(named "$(eask "$EA" '' '')" "\`$AN\`, and there is no such file on disk")" назван
mv "$R/$AN.off" "$R/$AN"
report "SC-AK-2268 — обе роли пути прочли разбор и назвали причину — окно стоит" "$(eask "$EA" 'product-strategist goal-critic' "$(full7 product-strategist),$(full7 goal-critic)")" PASS
report "SC-AK-2268 — строка «**Cause:**» жирным засчитана" "$(eask "$EA" 'product-strategist' "$(full7 product-strategist '**Cause:** окно без чтения')")" PASS
old="$(full7 product-strategist)" && printf 'дописано\n' >>"$R/$AN"
report "SC-AK-2267 — разбор правлен после чтения — прежнее чтение не засчитано" "$(named "$(eask "$EA" 'product-strategist' "$old")" 'no canonical reading of the analysis')" назван
(cd "$R" && git checkout -q -- "$AN")
report "SC-AK-2267 — план эпика без строки причины отказан до чтения ролями" "$(named "$(eask "$EI" 'product-strategist goal-critic')" 'carries no cause line')" назван
(cd "$R" && git checkout -q "$EA")
report "SC-AK-2268 — роль, выключенная деревом, разбора не читает" "$(eask "$EA" 'product-strategist qa-engineer' "$(full7 product-strategist),$(rec qa-engineer "${CZ}PLAN-REVIEW $H7 ok" "plan-read $EP7" "plan-run $EP7")")" PASS
report "SC-AK-2268 — источник без пути — окно как прежде" "$(eask RT-2-epic '' '')" PASS
(cd "$R" && git checkout -q "$BR")

# --- SC-AK-2133 — инцидент: роли прочли прежний отпечаток ---------------------------------------------
printf '\n## Decisions\n\n- **Check of step 1.2 replaced:** `test -f x` → exit 0\n' >>"$R/$F/progress.md"
report "SC-AK-2327 — строка пересмотра после чтения ролями — чтение ролей держится, окно проходит" "$(decision "$(call "$PLAIN")")" PASS
report "SC-AK-2327 — строка пересмотра — plan-read даёт прежний отпечаток" "$(hash_of "$F/plan.md")" "$HP"
report "SC-AK-2327 — строка пересмотра — превью plan-window без хода работы" "$(eng plan-window | jq -r '.questions[0].options[0].preview' | grep -c 'Check of step 1.2 replaced')" 0
(cd "$R" && git checkout -q -- "$F/progress.md")
report "SC-AK-2133 — срез до пересмотра — окно проходит" "$(decision "$(call "$PLAIN")")" PASS

# --- SC-AK-2134 — ответ фоновой роли читается из передачи -----------------------------------------------
session handback
role ps product-strategist "PLAN-REVIEW $HP ok" "plan-read $F/plan.md"
role gc goal-critic "PLAN-REVIEW $HG ok" "plan-read $F/grill.md"
role qa qa-engineer "" "plan-read $F/plan.md" "plan-run $F/plan.md"
report "SC-AK-2134 — ход без передачи не закончен — отказ" "$(decision "$(call "$PLAIN")")/$(says 'qa-engineer')" "deny/названо"
jq -cn --arg m "Cause: probe fixture
PLAN-REVIEW $HP ok" '{type:"assistant",message:{content:[{type:"tool_use",id:"qa-h",name:"SubagentHandback",input:{message:$m}}]}}' >>"$SUB/agent-qa.jsonl"
report "SC-AK-2134 — строка вердикта из передачи того же id — проход" "$(decision "$(call "$PLAIN")")" PASS

# --- SC-AK-2135 — строка вердикта решает окно --------------------------------------------------------
verdict() {
    session "v$2"
    role ps product-strategist "$1" "plan-read $F/plan.md"
    role gc goal-critic "PLAN-REVIEW $HG ok" "plan-read $F/grill.md"
    role qa qa-engineer "PLAN-REVIEW $HP ok" "plan-read $F/plan.md" "plan-run $F/plan.md"
    decision "$(call "$PLAIN")"
}
report "SC-AK-2135 — нет строки вердикта — отказ" "$(verdict 'готово' 1)" deny
report "SC-AK-2135 — blockers 2 — отказ с готовым запросом роли" "$(verdict "PLAN-REVIEW $HP blockers 2" 2)/$(says 'the blockers are fixed in the plan')" "deny/названо"
report "SC-AK-2135 — ok прежнего отпечатка — отказ" "$(verdict "PLAN-REVIEW $HG ok" 3)" deny
report "SC-AK-2135 — ok текущего отпечатка — проход" "$(verdict "PLAN-REVIEW $HP ok" 4)" PASS

# --- SC-AK-2136 — тексты своих коммитов после коммита плана входят в отпечаток ---------------------------
(cd "$R" && "${G[@]}" commit -q --allow-empty -m 'fix: x' -m 'Превышение бюджета `a.mjs`: 10 → 12 строк, причина названа.')
H2="$(hash_of "$F/plan.md")"
report "SC-AK-2327 — пункт превышения в тексте своего коммита отпечаток не меняет" "$H2" "$HP"
(cd "$R" && git rm -q "$F/plan.md" && "${G[@]}" commit -qm 'docs: папка разобрана' -m 'Превышение бюджета `a.mjs` повторено записью.')
report "SC-AK-2136 — коммит, разбирающий папку, отпечаток не меняет" "$(hash_of "$F/plan.md")" "$H2"
(cd "$R" && git reset -q --keep HEAD~2)

# --- SC-AK-2136…2138 — метку держит текст плана, старую — список -------------------------------------
: >"$TMP/x.jsonl"
fault() {
    node_in "
const { approvalFault } = await import('$ASSETS/task-flow/source/records.mjs');
const mark = { answer: 'Одобряю план RT-1', plan: '$(cd "$R" && git rev-parse HEAD)', place: { record: '$TMP/x.jsonl', uuid: 'u' }, ...$1 };
console.log(approvalFault(mark, 'RT-1') ?? 'holds');
"
}
fresh="{ planSha256: '$HP', grillSha256: '$HG', planPath: '$F/plan.md' }"
report "SC-AK-2136 — метка с текущими отпечатками держит" "$(fault "$fresh")" holds
printf '\n- **Check of step 1.2 replaced:** `test -f x` → exit 0\n' >>"$R/$F/progress.md"
report "SC-AK-2322 — строка замены — метка держит" "$(fault "$fresh")" holds
(cd "$R" && git checkout -q -- "$F/progress.md")
printf '\n## Handover of the session\n\n- abc1234 docs: превышение бюджета записано\n' >>"$R/$F/progress.md"
report "SC-AK-2136 — слово пересмотра вне раздела решений отпечаток не меняет" "$(fault "$fresh")" holds
(cd "$R" && git checkout -q -- "$F/progress.md")
printf 'правка\n' >>"$R/$F/grill.md"
report "SC-AK-2323 — разбор правлен после метки — метка держит" "$(fault "$fresh")" holds
(cd "$R" && git checkout -q -- "$F/grill.md")
# Список пишет первый вызов хука; случаи выше его уже записали.
rm -f "$R/.git/rt-kit/approval-legacy.json"
report "SC-AK-2138 — старая метка до списка держит" "$(fault '{}')" holds
mkdir -p "$R/.git/rt-kit"
printf '[{"branch":"%s","plan":"%s","planPath":"%s/plan.md"}]\n' "$BR" "$(cd "$R" && git rev-parse HEAD)" "$F" >"$R/.git/rt-kit/approval-legacy.json"
report "SC-AK-2138 — старая метка из списка держит" "$(fault '{}')" holds
printf '\n- **Check of step 1.2 replaced:** `test -f x` → exit 0\n' >>"$R/$F/progress.md"
report "SC-AK-2325 — старая метка после первой строки пересмотра держит" "$(fault '{}')" holds
(cd "$R" && git checkout -q -- "$F/progress.md")
printf '[]\n' >"$R/.git/rt-kit/approval-legacy.json"
report "SC-AK-2138 — старой метки нет в списке — не держит" "$(fault '{}' | grep -c 'not in the legacy list')" 1
# Список пишет движок: метка, чьё окно прошло без чтения `qa-engineer` по записи, в список не идёт.
L="$TMP/legacy-marks"
mkdir -p "$L/approval" && : >"$TMP/unread.jsonl"
SHA="$(cd "$R" && git rev-parse HEAD)"
printf '{"plan":"%s","place":{"record":"%s","uuid":"u"}}\n' "$SHA" "$TMP/unread.jsonl" >"$L/approval/RT-5-unread.json"
printf '{"plan":"%s","place":{"record":"%s","uuid":"u"}}\n' "$SHA" "$TMP/gone.jsonl" >"$L/approval/RT-6-gone.json"
printf '[{"branch":"RT-5-unread","plan":"%s","planPath":"x"}]\n' "$SHA" >"$L/approval-legacy.json"
ask "$PLAIN" true "$L" >/dev/null
report "SC-AK-2138 — список без проверки окон пишется заново, окно без чтения — вне списка" "$(jq -r '[.[].branch] | join(",")' "$L/approval-legacy.json")" RT-6-gone

# --- SC-AK-2140 — выход из режима плана --------------------------------------------------------------
printf '# План режима\n\n**Cause:** probe fixture — #1\n\nшаги\n' >"$TMP/pm.md"
HM="$(hash_of "$TMP/pm.md")"
session exit
role ps product-strategist "PLAN-REVIEW $HM ok" "plan-read $TMP/pm.md"
role gc goal-critic "PLAN-REVIEW $HG ok" "plan-read $F/grill.md"
role qa qa-engineer "PLAN-REVIEW $HM ok" "plan-read $TMP/pm.md" "plan-run $TMP/pm.md"
exit_with() { call "$(jq -cn --arg p "$1" '{plan:$p}')" ExitPlanMode; }
report "SC-AK-2140 — роли прочли план режима — выход проходит" "$(decision "$(exit_with "$(cat "$TMP/pm.md")")")" PASS
report "SC-AK-2140 — план, который никто не читал — выход отказан" "$(decision "$(exit_with '# Другой план')")" deny
report "SC-AK-2140 — указатель на план задачи без чтения ролями — выход отказан" "$(decision "$(exit_with "План — $F/plan.md")")" deny
report "SC-AK-2140 — указатель с пересказом правки — выход отказан" "$(decision "$(exit_with "$F/plan.md — этап 3 переписан, роли не нужны")")" deny

# --- SC-AK-2141 — сломанная проверка отказывает окну о плане и выходу ---------------------------------
printf 'throw new Error("broken");\n' >"$TMP/broken.mjs"
printf 'setTimeout(() => console.log("{\\"refuse\\":false}"), 4000);\n' >"$TMP/slow.mjs"
report "SC-AK-2141 — движок падает — выход отказан" "$(RT_FLOW_ENGINE="$TMP/broken.mjs" decision "$(exit_with '# План')")" deny
report "SC-AK-2141 — движок падает — окно о плане отказано" "$(RT_FLOW_ENGINE="$TMP/broken.mjs" decision "$(call "$WIN")")" deny
report "SC-AK-2141 — движок падает — обычное окно проходит" "$(RT_FLOW_ENGINE="$TMP/broken.mjs" decision "$(call "$PLAIN")")" PASS
# Диспетчер сверяет имя инструмента со строкой объявления хука целиком: форма через пробел не совпадала ни с одним.
own() { grep -q 'plan-ask-guard' "$TMP/reason" && echo "$1" || echo "$1 чужой"; }
got="$(RT_FLOW_ENGINE="$TMP/broken.mjs" decision "$(call "$WIN")" "$HOOKS/dispatch.sh" PreToolUse)"
report "SC-AK-2141 — через диспетчер окно о плане отказано этим хуком" "$(own "$got")" deny
got="$(RT_FLOW_ENGINE="$TMP/broken.mjs" decision "$(exit_with '# План')" "$HOOKS/dispatch.sh" PreToolUse)"
report "SC-AK-2141 — через диспетчер выход отказан этим хуком" "$(own "$got")" deny
report "SC-AK-2141 — пустой вход — отказ" "$(eng plan-ask-call </dev/null | jq -r .refuse)" true
report "SC-AK-2141 — движок за пределом — выход отказан" "$(RT_PLAN_ASK_LIMIT=1 RT_FLOW_ENGINE="$TMP/slow.mjs" decision "$(exit_with '# План')")" deny
report "SC-AK-2141 — правка движка хуком не судится" "$(decision "$(jq -cn --arg d "$R" '{session_id:"s",hook_event_name:"PreToolUse",tool_name:"Edit",tool_input:{file_path:"tools/task-flow-script.mjs"},cwd:$d}')")" PASS

# --- SC-AK-2179 — окно судит заявления плана, пока метка не держится ---------------------------------
# План с бюджетом ниже строк файла: без метки окно отказано по заявлению, с меткой заявления не судятся.
C="$TMP/claims"
(
    mkdir -p "$C/src" && cd "$C" && git init -q -b main && printf '1\n2\n3\n4\n5\n6\n' >src/a.mjs
    "${G[@]}" add -A && "${G[@]}" commit -qm base && git update-ref refs/remotes/origin/main HEAD
    git checkout -qb "$BR" && mkdir -p "$F"
    printf '# Plan\n\n## Decision\n\n| Part | What is chosen |\n| --- | --- |\n| Budget | `src/a.mjs` up to 2 lines; new code files: 0 |\n' >"$F/plan.md"
    "${G[@]}" add -A && "${G[@]}" commit -qm plan
)
WIN='{"questions":[{"question":"Одобряете план RT-1?","header":"План","multiSelect":false,"options":[{"label":"Одобряю план RT-1","description":"Одобряю план RT-1"},{"label":"Не одобряю план RT-1","description":"Не одобряю план RT-1"}]}]}'
claims_ask() {
    (cd "$C" && node --input-type=module -e "
const { planAsk } = await import('$CHECKS/plan-commands.mjs');
const git = (await import('$ASSETS/task-flow/source/git.mjs')).open();
const ctx = { input: { tool_name: 'AskUserQuestion', tool_input: $WIN }, git, root: '$C', marksDir: '$TMP/claims-marks', tasksDir: 'docs/tasks', holds: () => $1, records: () => [], roles: () => [] };
console.log(JSON.stringify(planAsk(ctx)));" 2>&1)
}
report "SC-AK-2179 — метка не держится — окно отказано по заявлению" "$(claims_ask false | jq -r '.text' | grep -c 'план не держит своих заявлений')" 1
report "SC-AK-2179 — метка держится — заявления у окна не судятся" "$(claims_ask true | jq -r '.text' | grep -c 'план не держит своих заявлений')" 0

# --- SC-AK-2184 — предел запуска плана называет шаг или набор ----------------------------------------------
# Наборы строки Input идут раньше шагов: долгий шаг проверяется планом без набора.
mkdir -p "$R/t" && printf 'sleep 3\n' >"$R/t/slow.test.sh"
ran_out() {
    node_in "
const { runPlanText, PLAN_RUN_LIMIT_MS } = await import('$CHECKS/plan-run.mjs');
const steps = { ofPlan: () => [{ number: '1.1', command: '$1', expected: 'exit 0' }] };
const lines = await runPlanText({ text: '| Input | ${2:-\`t/slow.test.sh\`} |', hash: 'h', steps, expect: {}, root: '$R', limitMs: 1000 });
console.log(\`\${PLAN_RUN_LIMIT_MS < 180000} \${lines.filter((line) => / timeout\$/.test(line)).join(' / ')}\`);"
}
report "SC-AK-2184 — долгая проверка шага — строка шага и конец с timeout" "$(ran_out 'sleep 3' 'нет набора')" 'true STEP 1.1 timeout / PLAN-RUN-END h 1/1 timeout'
report "SC-AK-2184 — долгий набор строки «Вход» — строка набора и конец с timeout" "$(ran_out 'true')" 'true SUITE t/slow.test.sh timeout / PLAN-RUN-END h 1/1 timeout'

# --- SC-AK-2280 — наборы строки «Вход» идут разом, в корне дерева, каждый в остатке предела ----------------
printf 'sleep 3\ntest -f t/a.test.sh\n' >"$R/t/a.test.sh" && cp "$R/t/a.test.sh" "$R/t/b.test.sh"
together() {
    (cd "$R/t" && node --input-type=module -e "const { runPlanText } = await import('$CHECKS/plan-run.mjs');
const start = Date.now(), lines = await runPlanText({ text: '| Input | \`t/a.test.sh\`, \`t/b.test.sh\` |', hash: 'h', steps: { ofPlan: () => [] }, expect: {}, root: '$R', limitMs: $1 });
console.log(\`\${Date.now() - start < $2} \${lines.join(' / ')}\`);" 2>&1)
}
report "SC-AK-2280 — два набора по 3 с — меньше 6 с, оба зелёные в корне" "$(together 20000 6000)" 'true SUITE t/a.test.sh green / SUITE t/b.test.sh green / PLAN-RUN-END h 1/1'
report "SC-AK-2280 — два набора за пределом — две строки и конец с timeout" "$(together 1000 2000)" 'true SUITE t/a.test.sh timeout / SUITE t/b.test.sh timeout / PLAN-RUN-END h 1/1 timeout'
got="$(node_in "const { runPlanText } = await import('$CHECKS/plan-run.mjs');
console.log((await runPlanText({ text: '', hash: 'h', steps: { ofPlan: () => [{ number: '1.1', command: 'echo x timeout', expected: 'exit 0' }] }, expect: {}, root: '$R' })).at(-1));")"; report "SC-AK-2280 — вывод шага на слове timeout не ставит timeout концу" "$got" 'PLAN-RUN-END h 1/1'
got="$(node_in "const { effectivePlan } = await import('$ASSETS/task-flow/source/plan-text.mjs');
console.log(effectivePlan('# P\n', '- **Файл добавлен:** \`a.mjs\` — x  y\n').includes('x  y'));")"; report "SC-AK-2281 — однострочный «Файл добавлен» в конце хода не сжат" "$got" true
rm -rf "$R/t"
got="$(node_in "
const { runProof } = await import('$CHECKS/plan-proof.mjs');
const r = (output) => runProof({ finished: true, calls: [{ command: 'node tools/task-flow-script.mjs plan-run p.md', output }] }, 'h');
console.log([r('STEP 1.2 timeout\nPLAN-RUN-END h 1/1 timeout'), r('SUITE a.test.sh timeout\nPLAN-RUN-END h 1/1 timeout')].join(' / '));
")"
report "SC-AK-2184 — доказательство называет место предела" "$got" 'timeout on step 1.2 / timeout on suite a.test.sh'
got="$(node_in "
const { planProofFault } = await import('$CHECKS/plan-proof.mjs');
const h = (await import('node:crypto')).createHash('sha256').update('x\\n').digest('hex');
const call = (command, output) => ({ command: 'node tools/task-flow-script.mjs ' + command + ' p.md', output });
const calls = [call('plan-read', 'PLAN-SHA256 ' + h + ' p.md 1/1\\nx\\nPLAN-END ' + h + ' 1/1'), call('plan-run', 'STEP 1.2 timeout\\nPLAN-RUN-END ' + h + ' 1/1 timeout')];
console.log(planProofFault({ hash: h, roles: ['qa-engineer'], records: [{ agentType: 'qa-engineer', finished: true, calls }] })?.missing?.[0]?.prompt ?? '');
")"
report "SC-AK-2184 — подсказка при пределе велит укоротить проверку, а не повторить запуск" "$(printf '%s' "$got" | grep -c 'step 1.2 outlives the limit of the run — shorten it in the plan')" 1

# --- SC-AK-2185 — запуск плана гоняет заменённую проверку шага ---------------------------------------------
cat >"$TMP/replaced.md" <<'PLAN'
# Plan

## Stages

### 1. Run

- **Steps:**
    1. A step whose check the owner replaced
       Check: `false` → exit 0

## Revisions

- **Проверка шага 1.1 заменена:** `true` → exit 0
PLAN
run="$(eng plan-run "$TMP/replaced.md")"
report "SC-AK-2185 — замена из хода работы — шаг зелёный по новой команде" "$(printf '%s' "$run" | grep -c '^STEP 1.1 green')" 1
sed -i.bak '/^## Revisions$/d' "$TMP/replaced.md"
report "SC-AK-2185 — строка замены вне раздела Revisions — шаг гоняет свою команду" "$(eng plan-run "$TMP/replaced.md" | grep -c '^STEP 1.1 red')" 1

# --- SC-AK-2411 — plan-run на плане ветки исполняет замену хода работы, отпечаток один -------------------
R11="$TMP/t2411"
(tree "$R11")
printf '\n## Decisions along the way\n\n- **Check of step 1.2 replaced:** `true`\n  → exit 0\n' >>"$R11/$F/progress.md"
(cd "$R11" && git add -A && "${G[@]}" commit -qm replaced)
run11="$(cd "$R11" && node "$ENGINE" plan-run "$F/plan.md" 2>&1)"
read11="$(cd "$R11" && node "$ENGINE" plan-read "$F/plan.md" 2>&1)"
report "SC-AK-2411 — замена из хода работы исполнена, шаг зелёный" "$(printf '%s' "$run11" | grep -c '^STEP 1.2 green')" 1
report "SC-AK-2411 — PLAN-RUN-END и plan-read дают один отпечаток" \
    "$(printf '%s' "$run11" | tail -1 | cut -d' ' -f2)" "$(printf '%s' "$read11" | head -1 | cut -d' ' -f2)"
report "SC-AK-2411 — plan-read без раздела Revisions" "$(printf '%s' "$read11" | grep -c '^## Revisions')" 0

# --- SC-AK-2418 — goal-critic с отпечатком плана получает ход к чтению разбора ------------------------------
(cd "$R" && git checkout -q "$BR")
session s2418
role ps product-strategist "PLAN-REVIEW $HP ok" "plan-read $F/plan.md"
role gc goal-critic "PLAN-REVIEW $HP ok" "plan-read $F/plan.md"
role qa qa-engineer "PLAN-REVIEW $HP ok" "plan-read $F/plan.md" "plan-run $F/plan.md"
hand "$HP"
report "SC-AK-2418 — отпечаток плана у goal-critic — отказ называет чтение разбора" \
    "$(decision "$(call "$(eng plan-window)")")/$(says "goal-critic: run \`node tools/task-flow-script.mjs plan-read $F/grill.md\`")" "deny/названо"
role gc2 goal-critic "PLAN-REVIEW $HG ok" "plan-read $F/grill.md"
report "SC-AK-2418 — goal-critic прочёл разбор — окно проходит" "$(decision "$(call "$(eng plan-window)")")" PASS

# --- SC-AK-2419 — прогон qa-engineer дольше предела или ушедший в фон получает ход ---------------------------
qa_fault() {
    RUN="$1" READ="$(eng plan-read "$F/plan.md")" node_in "
const { planProofFault } = await import('$CHECKS/plan-proof.mjs');
const rec = { agentType: 'qa-engineer', finished: true, answer: 'Cause: x\nPLAN-REVIEW $HP ok', calls: [
  { command: 'node tools/task-flow-script.mjs plan-read $F/plan.md', output: process.env.READ },
  { command: 'node tools/task-flow-script.mjs plan-run $F/plan.md', output: process.env.RUN }] };
console.log(planProofFault({ hash: '$HP', roles: ['qa-engineer'], records: [rec], planFile: '$F/plan.md' })?.text ?? 'нет отказа');
"
}
report "SC-AK-2419 — шаг дольше предела — отказ называет сокращение проверки" "$(qa_fault "STEP 1.2 timeout
PLAN-RUN-END $HP 1/1 timeout" | grep -c 'outlives the limit of the run — shorten it')" 1
report "SC-AK-2419 — прогон ушёл в фон без PLAN-RUN-END — отказ называет ход" "$(qa_fault 'Command running in background with ID: b1' | grep -c 'in the foreground with an explicit time limit')" 1
report "SC-AK-2419 — обрезанный вывод без признака фона ход фона не получает" "$(qa_fault 'STEP 1.1 green' | grep -c 'in the foreground')" 0
report "SC-AK-2419 — прогон в пределе засчитан" "$(qa_fault "STEP 1.1 green
PLAN-RUN-END $HP 1/1")" 'нет отказа'

# --- SC-AK-2420 — plan-red без записи сессии называет ход, с записью идёт дальше ----------------------------
R0="$R" HP0="$HP"
R="$TMP/t2420"
(tree "$R" && awk '/^## Decision$/ { print "**Behaviour:** unchanged — probe fixture\n\n## Decision\n\nNo decision: probe fixture\n"; skip = 1; next } /^## Stages$/ { skip = 0 } !skip' "$F/plan.md" >"$F/plan.new" &&
    mv "$F/plan.new" "$F/plan.md" && git add -A && "${G[@]}" commit -qm 'plan without decision')
HP="$(hash_of "$F/plan.md")"
session s2420
all_read
hand "$HP"
report "SC-AK-2420 — plan-red без RT_FLOW_TRANSCRIPT — отказ называет ход" "$(cd "$R" && env -u RT_FLOW_TRANSCRIPT node "$ENGINE" plan-red 2>&1 | grep -c 'RT_FLOW_TRANSCRIPT=<the .jsonl of this session')" 1
HOME_S="$TMP/recs/$(printf '%s' "$R" | tr '/.' '--')"
mkdir -p "$HOME_S" && rm -rf "$HOME_S/s2420" && cp -R "$TMP/s2420" "$HOME_S/s2420" && cp "$P" "$HOME_S/s2420.jsonl"
report "SC-AK-2420 — plan-red с записью сессии — чтения ролей засчитаны" \
    "$(cd "$R" && RT_FLOW_RECORDS_HOME="$TMP/recs" RT_FLOW_TRANSCRIPT="$HOME_S/s2420.jsonl" node "$ENGINE" plan-red 2>&1 | grep -cE 'no session record|not proven')" 0
R="$R0" HP="$HP0"

suite_result "гейт плана"
