#!/usr/bin/env bash
# Сценарии SC-AK-2124…SC-AK-2141, SC-AK-2410…2421, SC-AK-2424, SC-AK-2425 и SC-AK-2461: гейт плана; запуск плана — `plan-proof-run.test.sh`. Роли доказывают чтение текущего отпечатка каноническими
# командами, окно о плане стоит только в точной форме, выход из режима плана и метка держатся на тех же доказательствах.
#
# Дерево с главной веткой и веткой задачи строится во временной папке; записи ролей пишутся так, как их
# пишет хост: вызов Bash с настоящим выводом движка и передача ответа.
. "$(dirname "${BASH_SOURCE[0]}")/plan-proof-lib.sh"

echo "гейт плана"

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
report "SC-AK-2132 — метка держит, план правлен после коммита — любое окно отказано" "$(ask "$PLAIN" true | grep -c 'differs from its last commit')" 1
(cd "$R" && git checkout -q -- "$F/plan.md")
report "SC-AK-2132 — метка держит, план тот же — окно проходит" "$(ask "$PLAIN" true | jq -r .refuse)" false
# Ветка задачи без плана: окно о плане отказано, обычное окно и ветка, названная планом эпика, проходят.
(cd "$R" && git checkout -qb RT-2-bare origin/main)
report "SC-AK-2131 — ветка задачи без плана — окно одобрения отказано: nothing to approve" "$(ask "$WIN" false | grep -c 'nothing to approve')" 1
report "SC-AK-2131 — ветка задачи без плана — обычное окно проходит без записи готовности" "$(ask "$PLAIN" false | jq -r .refuse)" false
(cd "$R" && git checkout -q "$BR")

# --- SC-AK-2461 — меню застрявшего шага проходит при любом состоянии плана ---------------------------
# Два окна 08.12 как есть, ключ задачи заменён ключом ветки пробы.
M1='{"questions":[{"question":"RT-1 застряла: обёртка вывода тестов и проверок по журналам сэкономит около 0,1% денег, а чтение файлов целиком стоит около 7%. Отложить RT-1 или вы подскажете путь? Путь напишите в свободном поле ответа, например «перенацелить на чтение файлов».","header":"RT-1","multiSelect":false,"options":[{"label":"отложить RT-1","description":"Задача помечается «отложено» в плане эпика, беру следующую свободную задачу эпика."},{"label":"подскажу путь","description":"Путь — в свободном поле ответа; беру его в работу тем же шагом."}]}]}'
M2='{"questions":[{"question":"RT-1: обёртка вывода тестов и проверок сэкономит около 0,1% денег, чтение файлов целиком стоит около 7%. Отложить задачу или подскажете путь? Путь — в свободном поле ответа.","header":"RT-1","options":[{"label":"отложить RT-1","description":"Помечаю «отложено» в плане эпика и беру следующую задачу."},{"label":"подскажу путь","description":"Путь — в свободном поле, беру его тем же шагом."}]}]}'
P0="$P" SUB0="$SUB"
session menu-unread
report "SC-AK-2461 — окно 08.12 05:07 при непрочитанном плане — проход" "$(decision "$(call "$M1")")" PASS
printf '\nдописано после коммита\n' >>"$R/$F/plan.md"
report "SC-AK-2461 — окно 08.12 05:08 при плане, правленном после коммита, — проход" "$(decision "$(call "$M2")")" PASS
(cd "$R" && git checkout -q -- "$F/plan.md")
form() { decision "$(call "$(printf '%s' "$M2" | jq -c "$1")")" >/dev/null; says "$2"; }
report "SC-AK-2461 — третий вариант, ключ другой задачи — не меню, отказ по плану" "$(decision "$(call "$(printf '%s' "$M2" | jq -c '.questions[0].options += [{label:"другое"}]')")")/$(decision "$(call "$(printf '%s' "$M2" | jq -c '.questions[0].options[0].label = "отложить RT-2"')")")" deny/deny
report "SC-AK-2461 — превью, выбор нескольких, два вопроса, описание 161, метка в «» и с заглавной — отказ называет условие" "$(form '.questions[0].options[1].preview = ""' 'no preview')/$(form '.questions[0].multiSelect = true' 'no multi-select')/$(form '.questions += .questions' 'one question')/$(form '.questions[0].options[0].description = ("x" * 161)' 'descriptions up to 160')/$(form '.questions[0].options[0].label = "«Отложить RT-1»"' 'the options exactly «отложить RT-1»')" названо/названо/названо/названо/названо
report "SC-AK-2461 — «согласны» и «принимает путь» в вопросе — проход" "$(decision "$(call "$(printf '%s' "$M2" | jq -c '.questions[0].question = "Согласны отложить RT-1? Свободное поле принимает путь."')")")" PASS
report "SC-AK-2461 — слово одобрения в описании — проход" "$(decision "$(call "$(printf '%s' "$M2" | jq -c '.questions[0].options[0].description = "Принимаю и откладываю"')")")" PASS
report "SC-AK-2461 — вопрос длиннее 400 знаков — отказ называет условие" "$(form '.questions[0].question += ("x" * 400)' 'a question up to 400 characters')" названо
report "SC-AK-2461 — «(Recommended)» в хвосте метки — проход; метка в „“ с точкой — отказ называет условие" "$(decision "$(call "$(printf '%s' "$M2" | jq -c '.questions[0].options[0].label += " (Recommended)"')")")/$(form '.questions[0].options[0].label = "“Отложить RT-1.”"' 'the options exactly «отложить RT-1»')" PASS/названо
P="$P0" SUB="$SUB0"
report "SC-AK-2461 — меню сломанной формы при держащей метке — проход прежним путём" "$(ask "$(printf '%s' "$M2" | jq -c '.questions[0].question += ("x" * 400)')" true | jq -r .refuse)" false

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

# --- SC-AK-2424, SC-AK-2425 — ответ окна плана эпика в записи другой сессии ---------------------------
# Своё дерево и свой каталог записей: ответ SC-AK-2172 сюда не попадает.
R_SAVED="$R" R="$TMP/xtree" XS="$TMP/recs-x" XP=docs/plans/epic8.md
(tree "$R")
(cd "$R" && git checkout -qb RT-8-epic origin/main && mkdir -p docs/plans &&
    printf '# Эпик\n\n**Эпик:** RT-8 · **Ветка эпика:** `RT-8-epic`\n**Причина:** проба поиска ответа — #8\n\n| # | Задача | Состояние |\n| --- | --- | --- |\n| 1 | RT-9 · первая | ждёт |\n' >"$XP" &&
    git add -A && "${G[@]}" commit -qm epic8)
X8="$(hash_of "$XP")" XW="$(eng plan-window)" XM="$R/.git/rt-kit/approval/RT-8-epic.json"
XH="$XS/$(printf '%s' "$R" | tr '/.' '--')"
# Запись $1 дерева; второй аргумент «читает» — роли пути прочли план эпика.
xs() {
    P="$XH/$1.jsonl" SUB="$XH/$1/subagents" && rm -rf "$XH/$1" && mkdir -p "$SUB" && : >"$P"
    [ -z "$2" ] && return
    role ps product-strategist "PLAN-REVIEW $X8 ok" "plan-read $XP"
    role gc goal-critic "PLAN-REVIEW $X8 ok" "plan-read $XP"
    role qa qa-engineer "PLAN-REVIEW $X8 ok" "plan-read $XP" "plan-run $XP"
}
# Ответ «Одобряю план RT-8» в записи $P на окно $1.
xanswer() {
    jq -cn --argjson w "$1" '{type:"assistant",message:{content:[{type:"tool_use",id:"x1",name:"AskUserQuestion",input:$w}]}}' >>"$P"
    jq -cn '{type:"user",uuid:"xu",toolUseResult:{answers:{"Одобряете план RT-8?":"Одобряю план RT-8"}},message:{content:[{type:"tool_result",tool_use_id:"x1",content:"ok"}]}}' >>"$P"
}
xred() { rm -f "$XM"; (cd "$R" && RT_FLOW_RECORDS_HOME="$XS" RT_FLOW_TRANSCRIPT="$1" node "$ENGINE" plan-red 2>&1); }
xplace() { jq -r '.place.record' "$XM" 2>/dev/null || echo нет; }
# Окно плана эпика из записи $1 через сам хук: «одобрено» — отказ называет plan-red.
xwin() {
    local v
    P="$XH/$1.jsonl" v="$(RT_FLOW_RECORDS_HOME="$XS" decision "$(call "$XW")")"
    grep -qF 'already approved this epic plan text in a window: node tools/task-flow-script.mjs plan-red' "$TMP/reason" && echo одобрено || echo "$v"
}
xs b1 читает && xs a1 читает && xs o1
report "SC-AK-2424 — ответа нет нигде — отметки нет, ход назван plan-window" "$(xred "$XH/b1.jsonl" | grep -c 'node tools/task-flow-script.mjs plan-window')/$(xplace)" "1/нет"
P="$XH/a1.jsonl" && xanswer "$XW"
report "SC-AK-2424 — ответ и чтения в записи другой сессии — отметка по той записи" "$(xred "$XH/o1.jsonl" >/dev/null; xplace)" "$XH/a1.jsonl"
report "SC-AK-2424 — своей записи нет — отметка по записи другой сессии" "$(xred '' >/dev/null; xplace)" "$XH/a1.jsonl"
report "SC-AK-2425 — окно о тексте с ответом в записи другой сессии отказано, называет plan-red" "$(xwin o1)" одобрено
rm -rf "$XH/a1" "$XH/a1.jsonl" && xs a2 && xanswer "$XW"
report "SC-AK-2424 — ответ в записи другой сессии, чтений нет ни в одной — отметки нет" "$(xred "$XH/o1.jsonl" >/dev/null; xplace)" нет
report "SC-AK-2424 — чтения в своей записи, ответ в записи другой сессии — отметка" "$(xred "$XH/b1.jsonl" >/dev/null; xplace)" "$XH/a2.jsonl"
rm -rf "$XH/a2" "$XH/a2.jsonl" && xs s1 читает && xanswer "$XW"
report "SC-AK-2425 — окно в той же сессии после ответа отказано, называет plan-red" "$(xwin s1)" одобрено
rm -rf "$XH/s1" "$XH/s1.jsonl" && xs z1 && xanswer "$(printf '%s' "$XW" | jq -c '.questions[0].options[0].preview = "# Другой план\n"')"
report "SC-AK-2425 — ответ о другом отпечатке — окно этим не отказано, ждёт чтения ролями" "$(xwin o1)/$(says 'product-strategist')" deny/названо
R="$R_SAVED" P="$P_SAVED" SUB="$SUB_SAVED"

# --- SC-AK-2267, SC-AK-2268 — окно о плане эпика ждёт строки причины и чтения разбора ролями пути -----
# Запись роли: $1 — роль, $2 — ответ, дальше — аргументы движка; «| head» в аргументе — чтение не каноническое.
rec() {
    local type="$1" answer="$2" calls='[]' a
    shift 2
    for a in "$@"; do calls="$(jq -c --arg c "node tools/task-flow-script.mjs $a" --arg o "$(eval "eng $a")" '. + [{command:$c,output:$o}]' <<<"$calls")"; done
    jq -cn --arg t "$type" --arg a "$answer" --argjson c "$calls" '{agentType:$t,finished:true,calls:$c,answer:$a}'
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

# --- SC-AK-2433 — окно плана эпика находит план в каталоге из настройки дерева ----------------------------
R0="$R" R="$TMP/t2433" SP=docs/epics/epic12.md
(tree "$R" && git checkout -qb RT-12-epic origin/main && mkdir -p docs/epics .claude/rt-kit &&
    printf '{ "plansDir": "docs/epics" }\n' >.claude/rt-kit/checks.json &&
    printf '# Эпик\n\n**Эпик:** RT-12 · **Ветка эпика:** `RT-12-epic`\n**Причина:** проба каталога — #12\n\n| # | Задача | Состояние |\n| --- | --- | --- |\n| 1 | RT-13 · первая | ждёт |\n' >"$SP" &&
    git add -A && "${G[@]}" commit -qm epic12)
report "SC-AK-2433 — plan-window ветки эпика находит план в каталоге настройки" "$(eng plan-window | jq -r '.questions[0].question' 2>/dev/null)" 'Одобряете план RT-12?'
report "SC-AK-2433 — переменная RT_FLOW_PLANS_DIR стоит первой" \
    "$(cd "$R" && RT_FLOW_PLANS_DIR=docs/none node "$ENGINE" plan-window 2>&1)" 'plan-window: the branch RT-12-epic added no plan'
R="$R0"

# --- SC-AK-2434 — замер эпика находит план в каталоге из настройки дерева --------------------------------
work_task() {
    node --input-type=module -e "
const { workTask } = await import('$ASSETS/task-flow/measure/epic-of.mjs');
const files = { '.claude/rt-kit/checks.json': process.env.CFG === 'none' ? null : process.env.CFG, 'docs/epics/e.md': '**Эпик:** RT-12 · **Ветка эпика:** \`RT-12-epic\`' };
const tree = { read: (path) => files[path] ?? null, list: (dir) => (dir === 'docs/epics' ? ['e.md'] : []) };
console.log(workTask({ git: { branch: () => 'RT-12-epic', taskOf: (name) => Number(name.split('-')[1]) }, tree }));
" 2>&1
}
report "SC-AK-2434 — ветка эпика из каталога настройки — не ветка задачи" "$(CFG='{ "plansDir": "docs/epics" }' work_task)" null
report "SC-AK-2434 — без файла настройки план в docs/plans не найден — ветка читается задачей" "$(CFG=none work_task)" 12
report "SC-AK-2434 — сломанная настройка читается как её отсутствие" "$(CFG='' work_task)" 12

suite_result "гейт плана"
