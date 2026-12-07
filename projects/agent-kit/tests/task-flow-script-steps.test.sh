#!/usr/bin/env bash
# Случаи шага плана и одобрения движка task flow: `step`, форма плана, `plan-red` и замена проверки.
# Набор запускается сам, и его подключает `task-flow-script.test.sh`: тот считает эти случаи в своём выводе
# и целиком не помещается в предел длины. Подключённый, набор берёт у него `TF_DIR`, `TESTS` и `report`.
if [ "${BASH_SOURCE[0]}" = "$0" ]; then
    . "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
    echo "сценарий task flow: шаг плана и одобрение"
    TESTS="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
    TF_DIR="$(mktemp -d)"
    TF_ALONE=1
fi

# --- Шаг плана: команда из коммита плана, метка, предел, команда работы, папка -------------------
TF_G=(git -c user.name=t -c user.email=t@example.test -c commit.gpgsign=false)
(
    cd "$TF_DIR" || exit 1
    git -c init.defaultBranch=main init -q step-repo
    cd step-repo || exit 1
    "${TF_G[@]}" commit -q --allow-empty -m start
    git update-ref refs/remotes/origin/main HEAD
    git checkout -q -b RT-1-x
    mkdir -p docs/tasks/RT-1-x
    cat > docs/tasks/RT-1-x/plan.md <<'PLAN'
# Plan

## Stages

### 1. Первый

- **Steps:**
    1. Совпасть
       Check: `cat docs/tasks/RT-1-x/probe.txt` → `один`
    2. Не совпасть
       Check: `echo два` → `три`
    3. Ждать дольше предела
       Check: `sleep 5` → exit 0
    4. Сделать работу проверкой
       Check: `git push` → exit 0
    5. Ждать формы, которой нет
       Check: `true` → примерно ноль
    6. Принять форму из описания
       Check: `echo привет мир` → ~мир
- **Readiness sign:** шаги измерены
PLAN
    printf 'один\n' | tee docs/tasks/RT-1-x/probe.txt docs/tasks/RT-1-x/grill.md > docs/tasks/RT-1-x/approvals.md
    printf '# Ход работы\n\n## Шаги\n\n- [x] 1.1 Совпасть\n- [x] 1.2 Не совпасть\n- [>] 1.3 Ждать дольше предела\n- [ ] 1.4 Сделать работу проверкой\n- [ ] 1.5 Ждать формы, которой нет\n- [ ] 1.6 Принять форму из описания\n' > docs/tasks/RT-1-x/progress.md
    git add -A
    "${TF_G[@]}" commit -q -m plan
)
TF_STEP="$TF_DIR/step-repo"
TF_MARK="$TF_STEP/.git/rt-kit/steps/RT-1-x"
tf_step() {
    local out code
    out="$(cd "$TF_STEP" && node "$TESTS/../assets/checks/task-flow-script.mjs" step "$@" 2>&1)"
    code=$?
    printf '%s code=%s' "$out" "$code"
}

# SC-AK-1403, SC-AK-1409 — совпало: метка записана, код 0, строка кончается вердиктом
got="$(tf_step 1.1)"
report "step: SC-AK-1403 — совпало, код 0" "$got" 'ожидалось `один` · получено один · совпало code=0'
report "step: SC-AK-1403 — метка шага записана" \
    "$(node -e "const m=require('$TF_MARK/1.1.json');console.log([m.matched, m.step, m.branch, m.line, m.plan.length].join(' '))" 2>&1)" 'true 1.1 RT-1-x один 16'
report "step: SC-AK-1409 — строка кончается «· совпало»" "$(printf '%s' "$got" | grep -cE '· совпало code=0$')" 1

# SC-AK-1404, SC-AK-1409 — не совпало: метки нет, код 1
got="$(tf_step 1.2)"
report "step: SC-AK-1404 — не совпало, код 1" "$got" 'ожидалось `три` · получено два · не совпало code=1'
report "step: SC-AK-1404 — метки нет" "$(test -e "$TF_MARK/1.2.json" && echo есть || echo нет)" 'нет'
report "step: SC-AK-1409 — строка кончается «· не совпало»" "$(printf '%s' "$got" | grep -cE '· не совпало code=1$')" 1

# SC-AK-1405 — предел вышел: не совпало
got="$(cd "$TF_STEP" && node --input-type=module -e "
import { buildModel } from '$TESTS/../assets/checks/flow-model.mjs';
import { flowPath, openSources } from '$TESTS/../assets/checks/task-flow-script.mjs';
import { measureStep, stepLine } from '$TESTS/../assets/checks/flow-step.mjs';
import { dirname } from 'node:path';
const path = flowPath();
const model = buildModel(path);
const source = await openSources(model, dirname(path));
console.log(stepLine(measureStep({ git: source('git'), steps: source('steps'), marks: source('marks') }, model, '1.3', 300)));
" 2>&1)"
report "step: SC-AK-1405 — предел вышел — не совпало" "$got" 'ожидалось exit 0 · получено the limit of 0.3 s ran out · не совпало'

# SC-AK-1406 — команда работы проверкой быть не может
got="$(tf_step 1.4)"
report "step: SC-AK-1406 — команда работы как проверка отказана" "$(printf '%s' "$got" | grep -c 'is a command of the work: git push.* code=1')" 1
got="$(tf_step 1.5)"
report "step: SC-AK-1406 — форма ожидаемого не распознана — отказ до запуска" "$(printf '%s' "$got" | grep -c 'is in no form: примерно ноль.* code=1')" 1

# SC-AK-2186 — командой работы считаются пишущие подкоманды gh pr, а не gh pr целиком
got="$(cd "$TF_STEP" && node --input-type=module -e "
import { buildModel } from '$TESTS/../assets/checks/flow-model.mjs';
import { flowPath } from '$TESTS/../assets/checks/task-flow-script.mjs';
import { isWriteCommand } from '$TESTS/../assets/checks/flow-data.mjs';
const { words } = buildModel(flowPath());
console.log(['gh pr view 1 --json state', 'gh pr checks 1', 'gh pr merge 1', 'gh pr checkout 1', 'gh pr update-branch 1', 'gh pr -R a/b merge 1', 'gh pr --repo=a/b merge 1', 'gh pr -Ra/b merge 1', 'gh pr -R \\'a b\\' merge 1', 'gh pr -R \"a/b\"x merge 1'].map((form) => (isWriteCommand(form, words) ? 'w' : 'r')).join(''));
" 2>&1)"
report "step: SC-AK-2186 — view и checks читают; merge, checkout, update-branch и merge с -R/-R слитно/--repo пишут" "$got" 'rrwwwwwwww'

# SC-AK-1407 — файл папки, который не текст, держится; записи папки и разбор растут
printf 'два\n' > "$TF_STEP/docs/tasks/RT-1-x/grill.md"
report "step: SC-AK-2331 — разбор правлен после плана — шаг не отказан" "$(tf_step 1.1 | grep -c '· совпало code=0')" 1
printf 'один\n' > "$TF_STEP/docs/tasks/RT-1-x/grill.md"
printf 'два\n' > "$TF_STEP/docs/tasks/RT-1-x/probe.txt"
report "step: SC-AK-1407 — файл папки, который не текст, правлен после плана — отказ" \
    "$(tf_step 1.6 | grep -c 'differs from the commit of the plan: docs/tasks/RT-1-x/probe.txt code=1')" 1
printf 'один\n' > "$TF_STEP/docs/tasks/RT-1-x/probe.txt"
printf 'одобряю\n' >> "$TF_STEP/docs/tasks/RT-1-x/approvals.md"
report "step: SC-AK-1407 — an approval line added after the plan passes" "$(tf_step 1.1 | grep -c '· совпало code=0')" 1
printf '# Ход работы\n\n## Шаги\n\n- [x] 1.1 Совпасть\n- [x] 1.2 Не совпасть\n- [x] 1.3 Ждать дольше предела\n' > "$TF_STEP/docs/tasks/RT-1-x/progress.md"
report "step: SC-AK-1407 — ход работы правится и после плана" "$(tf_step 1.1 | grep -c '· совпало code=0')" 1

# SC-AK-1408 — step --done перемеряет все [x]
rm -f "$TF_MARK/1.1.json"
printf '# Ход работы\n\n## Шаги\n\n- [x] 1.1 Совпасть\n- [x] 1.2 Не совпасть\n- [>] 1.3 Ждать дольше предела\n' > "$TF_STEP/docs/tasks/RT-1-x/progress.md"
got="$(tf_step --done)"
report "step: SC-AK-1408 — step --done меряет оба [x] и выходит с кодом 1" \
    "$(printf '%s' "$got" | tr '\n' '#')" '1.1 ожидалось `один` · получено один · совпало#1.2 ожидалось `три` · получено два · не совпало#steps re-measured 2, matched 1 code=1'
report "step: SC-AK-1408 — метка шага 1.1 записана заново" "$(test -e "$TF_MARK/1.1.json" && echo есть || echo нет)" 'есть'

# SC-AK-1702, SC-AK-1736 — шаг отмечает сам движок; несовпавший шаг ход работы не трогает
TF_PROGRESS="$TF_STEP/docs/tasks/RT-1-x/progress.md"
printf '# Ход работы\n\n## Шаги\n\n- [>] 1.1 Совпасть\n- [ ] 1.2 Не совпасть\n' > "$TF_PROGRESS"
tf_step 1.1 >/dev/null
report "step: SC-AK-1702 — совпавший шаг отмечен [x], следующий стал текущим" \
    "$(grep -E '^- \[.\] 1\.[12]' "$TF_PROGRESS" | tr '\n' '#')" '- [x] 1.1 Совпасть#- [>] 1.2 Не совпасть#'
report "step: SC-AK-1702 — метка шага записана" "$(test -e "$TF_MARK/1.1.json" && echo есть || echo нет)" 'есть'
before="$(cat "$TF_PROGRESS")"
tf_step 1.2 >/dev/null
report "step: SC-AK-1736 — несовпавший шаг оставляет ход работы как был" "$([ "$before" = "$(cat "$TF_PROGRESS")" ] && echo тот же || echo другой)" 'тот же'
report "step: SC-AK-1736 — метки несовпавшего шага нет" "$(test -e "$TF_MARK/1.2.json" && echo есть || echo нет)" 'нет'

# SC-AK-1726 — plan.md правлен после коммита плана без коммита: step отказывает, шаг не отмечен
cp "$TF_STEP/docs/tasks/RT-1-x/plan.md" "$TF_DIR/plan-1726.md" && printf 'правка\n' >> "$TF_STEP/docs/tasks/RT-1-x/plan.md"
printf '# Ход работы\n\n## Шаги\n\n- [>] 1.1 Совпасть\n' > "$TF_PROGRESS"
report "step: SC-AK-1726 — plan.md правлен на диске после плана — отказ" "$(tf_step 1.1 | grep -c 'differs from the commit of the plan.* code=1')" 1
report "step: SC-AK-1726 — шаг остался неотмеченным" "$(grep -c '^- \[x\] 1.1' "$TF_PROGRESS")" 0
cp "$TF_DIR/plan-1726.md" "$TF_STEP/docs/tasks/RT-1-x/plan.md"

TF_HOME="$TF_DIR/records-home"
TF_REC="$TF_HOME/$(printf '%s' "$(cd "$TF_STEP" && pwd -P)" | sed 's#[/.]#-#g')"
mkdir -p "$TF_REC"
printf '# Ход работы\n\n## Шаги\n\n- [x] 1.1 Совпасть\n- [>] 1.2 Не совпасть\n\n## Decisions along the way\n\n- **Check of step 1.2 replaced:** `echo три` → `три`\n' > "$TF_PROGRESS"
(cd "$TF_STEP" && RT_FLOW_RECORDS_HOME="$TF_HOME" RT_FLOW_TRANSCRIPT=/nonexistent node "$TESTS/../assets/checks/task-flow-script.mjs" step 1.2 >/dev/null 2>&1)

# SC-AK-1729 — метки по ветке общие для копий: несовпавший перемер снимает метку для всех
printf '{"matched":true}\n' > "$TF_MARK/1.2.json"
printf '# Ход работы\n\n## Шаги\n\n- [x] 1.1 Совпасть\n- [>] 1.2 Не совпасть\n' > "$TF_PROGRESS"
tf_step 1.2 >/dev/null
report "step: SC-AK-1729 — несовпавший перемер снял метку ветки" "$(test -e "$TF_MARK/1.2.json" && echo есть || echo нет)" 'нет'

# SC-AK-1794 — из двух замен одного шага при отметке побеждает поздняя
printf '# Ход работы\n\n## Шаги\n\n- [x] 1.1 Совпасть\n- [>] 1.2 Не совпасть\n\n## Decisions along the way\n\n- **Check of step 1.2 replaced:** `echo три` → `три`\n- **Check of step 1.2 replaced:** `echo два` → `три`\n' > "$TF_PROGRESS"
tf_step 1.2 >/dev/null
report "step: SC-AK-1794 — две замены шага — отметку решает поздняя" "$(grep -c '^- \[x\] 1.2' "$TF_PROGRESS")" 0
printf '# Ход работы\n\n## Шаги\n\n- [x] 1.1 Совпасть\n- [>] 1.2 Не совпасть\n' > "$TF_PROGRESS"

# SC-AK-2410 — строку замены читает одна функция целиком: шаг, перемер, пересмотр хода работы
printf '# Ход работы\n\n## Шаги\n\n- [x] 1.1 Совпасть\n- [>] 1.2 Не совпасть\n\n## Decisions along the way\n\n- **Check of step 1.2 replaced:** `echo три`\n  → `три`\n' > "$TF_PROGRESS"
report "step: SC-AK-2410 — замена на двух строках — шаг меряет её" "$(tf_step 1.2 | grep -c 'ожидалось `три` · получено три · совпало code=0')" 1
printf '# Ход работы\n\n## Шаги\n\n- [x] 1.1 Совпасть\n- [>] 1.2 Не совпасть\n\n## Decisions along the way\n\n- **Check of step 1.2 replaced:** `echo три`\n' > "$TF_PROGRESS"
report "step: SC-AK-2410 — строка без стрелки — не замена, шаг меряет проверку плана" "$(tf_step 1.2 | grep -c 'ожидалось `три` · получено два · не совпало code=1')" 1
printf '# Ход работы\n\n## Шаги\n\n- [x] 1.1 Совпасть\n- [>] 1.2 Не совпасть\n' > "$TF_PROGRESS"
rm -f "$TF_MARK/1.2.json"
report "pr: SC-AK-2410 — перемер берёт замену на двух строках из последнего хода работы" "$(cd "$TF_STEP" && node --input-type=module -e "
import { replacedCheck, withReplacements } from '$TESTS/../assets/checks/flow-step.mjs';
const text = withReplacements('- [ ] 1.2 Не совпасть\n', '- **Check of step 1.2 replaced:** \`echo три\`\n  → \`три\`\n');
const got = replacedCheck(text, '1.2', { command: 'echo два', expected: 'три' });
console.log([got.command, got.expected, got.replaced, text.split('\n').filter((l) => l.includes('replaced')).length].join(' '));
" 2>&1)" 'echo три `три` true 1'
report "fresh: SC-AK-2410 — freshOf снимает устаревшую замену на двух строках, и с CRLF тоже" "$(node --input-type=module -e "
import { freshOf } from '$TESTS/../assets/task-flow/source/plan-text.mjs';
const plan = (check) => '## Stages\n\n### 1. A\n\n- **Steps:**\n    1. Step\n       Check: \`' + check + '\` → exit 0\n';
const stale = '- **Check of step 1.1 replaced:** \`echo old\`\n  → exit 0';
const v = { 'f/plan.md@e^': plan('true'), 'f/plan.md@e': plan('false'), 'f/progress.md@e^': stale + '\n' };
const edit = Object.fromEntries([['sha', 'e'], ['modified', ['f/plan.md']]]);
const git = Object.fromEntries([['commits', () => [edit]], ['versionAt', (p, s) => v[p + '@' + s] ?? null]]);
const fresh = freshOf(git, Object.fromEntries([['sha', 'e'], ['base', 'b']]), 'f/progress.md');
const text = '# P\n\n' + stale + '\n- **Check of step 1.1 replaced:** \`echo new\` → exit 0\n';
console.log([fresh(text), fresh(text.replace(/\n/g, '\r\n'))].map((t) => (t.includes('old') ? 'осталась' : 'снята') + '/' + (t.includes('new') ? 'новая' : 'нет')).join(' '));
" 2>&1)" 'снята/новая снята/новая'
report "progress: SC-AK-2410 — пересмотр хода работы судит замену на двух строках целиком" "$(node --input-type=module -e "
import { newItems, ownerRevisions } from '$TESTS/../assets/checks/plan-revised.mjs';
const lines = (text) => ownerRevisions('', newItems('', text), 'docs/tasks/RT-1-x').length;
console.log(lines('- **Check of step 1.2 replaced:** \`cat docs/tasks/RT-1-x/a\`\n  → exit 0\n'), lines('- **Check of step 1.2 replaced:** \`cat docs/tasks/RT-1-x/a\`\n'));
" 2>&1)" '1 0'

# SC-AK-1506 — форма ожидаемого, добавленная в описание, принимается step без правки движка
mkdir -p "$TF_DIR/kit"
cp -R "$TESTS/../assets/task-flow" "$TF_DIR/kit/task-flow"
cp "$TESTS/../assets/checks/work-steps-lib.mjs" "$TESTS/../assets/checks/record-count.mjs" "$TF_DIR/kit/"
node -e "
const fs = require('fs');
const f = process.argv[1];
fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('expect: {', () => 'expect: {\\n    near: { pattern: \\'^~(.*)\$\\', compare: \\'regex\\' },'));
" "$TF_DIR/kit/task-flow/flow.js"
got="$(tf_step 1.6)"
report "plan: SC-AK-1506 — описание пакета формы «~» не знает" "$(printf '%s' "$got" | grep -c 'is in no form: ~мир code=1')" 1
got="$(tf_step 1.6 --flow "$TF_DIR/kit/task-flow/flow.js")"
report "plan: SC-AK-1506 — форма, вписанная в описание, принята" "$got" 'ожидалось ~мир · получено привет мир · совпало code=0'

# --- Одобрение плана: форма проверок, красный вывод, слово владельца, замена проверки -------------
(
    cd "$TF_DIR" || exit 1
    git -c init.defaultBranch=main init -q red-repo
    cd red-repo || exit 1
    "${TF_G[@]}" commit -q --allow-empty -m start
    git update-ref refs/remotes/origin/main HEAD
    git checkout -q -b RT-2-red
    mkdir -p docs/tasks/RT-2-red
    cat > docs/tasks/RT-2-red/plan.md <<'PLAN'
# Plan

**Behaviour:** unchanged — probe fixture

## Decision

No decision: probe fixture

## Stages

### 1. Первый

- **Steps:**
    1. Написать файл
       Check: `cat out.txt 2>/dev/null` → `готово`
    2. Посчитать строки
       Check: `wc -l < out.txt 2>/dev/null || echo 0` → >= 2
- **Readiness sign:** файл написан
PLAN
    printf '# Ход работы\n\n## Шаги\n\n- [>] 1.1 Написать файл\n- [ ] 1.2 Посчитать строки\n' > docs/tasks/RT-2-red/progress.md
    git add -A
    "${TF_G[@]}" commit -q -m plan
)
TF_RED="$TF_DIR/red-repo"
# Запись разговора лежит в каталоге записей копии: другая запись одобрения не даёт.
TF_RED_HOME="$TF_DIR/red-records"
TF_REC="$TF_RED_HOME/$(printf '%s' "$(cd "$TF_RED" && pwd -P)" | sed 's#[/.]#-#g')/record.jsonl"
mkdir -p "$(dirname "$TF_REC")"
# Вызов окна точной формы по плану копии $1 и выбранное «Одобряю план RT-2» без превью, как пишет хост: uuid $2, время $3.
tf_exact() {
    local win
    win="$(cd "$1" && node "$TESTS/../assets/checks/task-flow-script.mjs" plan-window)"
    node -e 'const [w,uuid,at]=[JSON.parse(process.argv[1]),process.argv[2],process.argv[3]],q=w.questions[0];console.log(JSON.stringify({type:"assistant",message:{content:[{type:"tool_use",id:"w-"+uuid,name:"AskUserQuestion",input:w}]}}));console.log(JSON.stringify({type:"user",uuid,...(at?{timestamp:at}:{}),message:{content:[{type:"tool_result",tool_use_id:"w-"+uuid,content:"answered"}]},toolUseResult:{questions:w.questions.map((x)=>({...x,options:x.options.map(({preview,...o})=>o)})),answers:{[q.question]:q.options[0].label}}}))' "$win" "$2" "$3"
}
TF_ROLES='{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Agent","input":{"subagent_type":"product-strategist"}}]}}
{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Agent","input":{"subagent_type":"goal-critic"}}]}}'
# Запись разговора: две роли, затем ответ меню с uuid a1; $1 — ответ, `exact` — окно точной формы.
tf_record() {
    {
        printf '%s\n' "$TF_ROLES"
        if [ "$1" = exact ]; then tf_exact "$TF_RED" a1 2099-01-01T00:00:00Z; else
            printf '{"type":"user","uuid":"a1","message":{"content":[{"type":"tool_result","content":"answered"}]},"toolUseResult":{"answers":{"Одобряешь план?":"%s"}}}\n' "$1"
        fi
    } > "$TF_REC"
}
tf_red() {
    local out code
    out="$(cd "$TF_RED" && RT_FLOW_RECORDS_HOME="$TF_RED_HOME" RT_FLOW_TRANSCRIPT="${1:-$TF_REC}" node "$TESTS/../assets/checks/task-flow-script.mjs" plan-red 2>&1)"
    code=$?
    printf '%s code=%s' "$out" "$code"
}
TF_APPROVAL="$TF_RED/.git/rt-kit/approval/RT-2-red.json" TF_READY="$TF_RED/.git/rt-kit/ready/RT-2-red.json"

# SC-AK-1410 — форма ожидаемого не распознана — запись плана отказана
printf '# Plan\n\n## Decision\n\nNo decision: probe fixture\n\n## Stages\n\n### 1. Первый\n\n- **Steps:**\n    1. Сделать\n       Check: `true` → примерно ноль\n' > "$TF_DIR/bad-plan.md"
got="$(cd "$TF_RED" && node "$TESTS/../assets/checks/task-flow-script.mjs" plan-check "$TF_DIR/bad-plan.md" 2>&1 | tr '\n' ' '; printf 'code=%s' "${PIPESTATUS[0]}")"
report "plan: SC-AK-1410 — неизвестная форма — план не записывается" "$(printf '%s' "$got" | grep -c 'step 1.1 is in no form: примерно ноль.* code=1')" 1
got="$(cd "$TF_RED" && node "$TESTS/../assets/checks/task-flow-script.mjs" plan-check "$TF_RED/docs/tasks/RT-2-red/plan.md" 2>&1 | tr '\n' ' '; printf 'code=%s' "${PIPESTATUS[0]}")"
report "plan: SC-AK-1410 — план известных форм проходит" "$got" 'code=0'

# SC-AK-1411 — plan-red пишет красный вывод и метку одобрения
tf_record exact
got="$(tf_red)"
report "plan: SC-AK-1411 — обе проверки красные, запись готовности и метка" "$(printf '%s' "$got" | grep -cE '^1\.[12] red|ready record is written|approval mark is written.* code=0$')" 4
# SC-AK-1751 — на коммите плана с чистым деревом проверки идут на месте
report "plan: SC-AK-1751 — HEAD на коммите плана, отслеживаемое не тронуто — проверки на месте" \
    "$(printf '%s' "$got" | grep -c '^plan-red: the checks run in place, at the plan commit$')" 1
report "plan: SC-AK-1411 — метка несёт ответ, место ответа и красный вывод каждого шага" \
    "$(node -e "const m=require('$TF_APPROVAL');console.log([m.answer, Object.keys(m.red).join(','), m.fingerprint.length, m.place.uuid, m.place.record === '$TF_REC'].join(' '))" 2>&1)" 'Одобряю план RT-2 1.1,1.2 16 a1 true'

# SC-AK-1738 — план в работе одобряется заново по красному выводу своей метки
printf 'готово\n' > "$TF_RED/out.txt"
node -e "const f='$TF_APPROVAL',fs=require('fs'),m=JSON.parse(fs.readFileSync(f));delete m.place;fs.writeFileSync(f,JSON.stringify(m))"
tf_record exact
got="$(tf_red)"
report "plan: SC-AK-1738 — проверки не гоняются, метка с местом записана" \
    "$(printf '%s' "$got" | grep -cE 'no check runs|approval mark is written.* code=0$|green before the work')" 2
report "plan: SC-AK-1738 — красный вывод прежней метки сохранён, место новое" \
    "$(node -e "const m=require('$TF_APPROVAL');console.log([m.red['1.1'].startsWith('exit '), m.place.uuid].join(' '))" 2>&1)" 'true a1'
node -e "const f='$TF_APPROVAL',fs=require('fs'),m=JSON.parse(fs.readFileSync(f));m.plan='other';delete m.planSha256;fs.writeFileSync(f,JSON.stringify(m))" && rm -f "$TF_READY"
# Работа ушла в коммит после плана: на текущем дереве обе проверки зелёные.
(cd "$TF_RED" && git add out.txt && "${TF_G[@]}" commit -q -m work)
TF_TMP="$TF_DIR/plan-tmp"
mkdir -p "$TF_TMP"
got="$(TMPDIR="$TF_TMP" tf_red)"
report "plan: SC-AK-1738 — метка другого коммита — проверки гоняются на дереве коммита плана, метка записана" \
    "$(printf '%s' "$got" | grep -cE 'approval mark is written.* code=0$')" 1
# SC-AK-1749 — пересобранный план меряется на дереве своего коммита и получает метку
report "plan: SC-AK-1749 — за коммитом плана проверки идут во временной копии и красные" \
    "$(printf '%s' "$got" | grep -cE '^plan-red: the checks run on the tree of the plan commit [0-9a-f]{9}, in a temporary worktree$|^1\.[12] red')" 3
report "plan: SC-AK-1749 — после прогона копии нет ни в git, ни на диске" \
    "$(cd "$TF_RED" && git worktree list | wc -l | tr -d ' ')/$(find "$TF_TMP" -mindepth 1 | wc -l | tr -d ' ')" '1/0'
# SC-AK-1750 — копию не сделать — отказ с причиной, проверки не идут
rm -f "$TF_APPROVAL" "$TF_READY"
got="$(TMPDIR="$TF_DIR/no-such-dir" tf_red)"
report "plan: SC-AK-1750 — каталог для копии не создаётся — отказ с причиной, без метки" \
    "$(printf '%s' "$got" | grep -cE 'the tree of the plan commit could not be made: .+; no check runs, no ready record code=1$')/$(printf '%s' "$got" | grep -c '^1\.')/$(test -e "$TF_APPROVAL" && echo есть || echo нет)" '1/0/нет'
(cd "$TF_RED" && git reset -q HEAD~1)
rm -f "$TF_RED/out.txt"
printf '%s\n' '{"type":"user","uuid":"a1","toolUseResult":{"answers":{"Одобряешь?":"Одобряю план RT-2"}}}' > "$TF_DIR/outside.jsonl"
report "plan: SC-AK-1411 — запись вне каталогов записей метки не даёт" "$(tf_red "$TF_DIR/outside.jsonl" | grep -c 'not a session record of this repository.* code=1')" 1
report "plan: SC-AK-2326 — записи сессии нет — plan-red метку не пишет" \
    "$(tf_red "$TF_RED_HOME/no-such-record.jsonl" | grep -c 'code=1$')/$(test -e "$TF_APPROVAL" && echo есть || echo нет)" '1/нет'
rm -f "$TF_APPROVAL"
# SC-AK-1950 — план, которому роли не нужны, переписан в 10:00 с прежней датой автора; $1 — время ответа
tf_light() {
    local light="$TF_DIR/red-light-${1%%:*}" record
    cp -R "$TF_RED" "$light"
    record="$TF_RED_HOME/$(printf '%s' "$(cd "$light" && pwd -P)" | sed 's#[/.]#-#g')/record.jsonl"
    mkdir -p "$(dirname "$record")" "$light/.claude/rt-kit"
    printf '{"planRolesCommand":"echo none #"}' > "$light/.claude/rt-kit/checks.json"
    (cd "$light" && GIT_COMMITTER_DATE=2026-11-25T10:00:00Z "${TF_G[@]}" commit -q --amend --date=2026-11-25T08:00:00Z -m plan)
    tf_exact "$light" a1 "2026-11-25T$1:00Z" > "$record"
    (cd "$light" && RT_FLOW_RECORDS_HOME="$TF_RED_HOME" RT_FLOW_TRANSCRIPT="$record" node "$TESTS/../assets/checks/task-flow-script.mjs" plan-red 2>&1)
}
report "plan: SC-AK-1950 — ответ до переписанного плана — только запись готовности" "$(tf_light 09:00 | grep -c 'no approval mark yet')" 1
report "plan: SC-AK-1950 — ответ после переписанного плана засчитан" "$(tf_light 11:00 | grep -c 'approval mark is written')" 1
tf_record 'Переделай этап 1'
report "plan: SC-AK-1411 — другой ответ меню — запись готовности без метки, код 0" "$(tf_red | grep -c 'no approval mark yet.* code=0')" 1
report "plan: SC-AK-1411 — после отказа метки нет" "$(test -e "$TF_APPROVAL" && echo есть || echo нет)" 'нет'
report "plan: SC-AK-1873 — после записи готовности plan-red называет окно plan-window" "$(tf_red | grep -c 'plan-window.* code=0')" 1
tf_record x && head -2 "$TF_REC" > "$TF_REC.r" && printf '%s\n' '{"type":"user","uuid":"t1","message":{"role":"user","content":"одобряю план RT-2"}}' >> "$TF_REC.r" && mv "$TF_REC.r" "$TF_REC"
report "plan: SC-AK-1873 — набранное «одобряю план RT-2» — запись готовности без метки, слово названо" \
    "$(tf_red | grep -c 'not counted: «одобряю план RT-2».* code=0')/$(test -e "$TF_APPROVAL" && echo есть || echo нет)" '1/нет'
rm -f "$TF_APPROVAL"
printf '%s\n' '{"type":"user","toolUseResult":{"answers":{"Одобряешь?":"Одобряю план RT-2"}}}' > "$TF_REC"
report "plan: SC-AK-1411 — ответ без места в записи — запись готовности есть, метки нет" "$(tf_red | grep -c 'no approval mark yet.* code=0')/$(test -e "$TF_READY" && echo есть || echo нет)" '1/есть'

# SC-AK-2139 — метку даёт только выбранный вариант окна точной формы с текущим отпечатком
rm -f "$TF_APPROVAL"
tf_record exact
report "plan: SC-AK-2139 — выбранное «Одобряю план RT-2» окна точной формы — метка" "$(tf_red | grep -c 'approval mark is written.* code=0')" 1
rm -f "$TF_APPROVAL"
{ printf '%s\n' "$TF_ROLES"; tf_exact "$TF_RED" a1 2099-01-01T00:00:00Z | jq -c 'if .type == "assistant" then .message.content[0].input.questions[0].options[0].preview += "\nпрежний текст" else . end'; } > "$TF_REC"
report "plan: SC-AK-2139 — окно с прежним текстом плана — запись готовности без метки" "$(tf_red | grep -c 'no approval mark yet.* code=0')" 1
{ printf '%s\n' "$TF_ROLES"; printf '%s\n' '{"type":"user","uuid":"t2","timestamp":"2099-01-01T00:00:00Z","message":{"role":"user","content":"Одобряю план RT-2"}}'; } > "$TF_REC"
report "plan: SC-AK-2139 — набранное «Одобряю план RT-2» — запись готовности без метки" "$(tf_red | grep -c 'no approval mark yet.* code=0')" 1
{ printf '%s\n' "$TF_ROLES"; tf_exact "$TF_RED" a1 2099-01-01T00:00:00Z | jq -c 'if .type == "user" then .toolUseResult.answers["Одобряете план RT-2?"] = "одобряю" else . end'; } > "$TF_REC"
report "plan: SC-AK-2139 — «Другое» со словом «одобряю» — запись готовности без метки" "$(tf_red | grep -c 'no approval mark yet')/$(test -e "$TF_APPROVAL" && echo есть || echo нет)" '1/нет'

# SC-AK-1950 — дерево ответило none: метка без вызова ролей, по ответу после коммита плана
mkdir -p "$TF_RED/.claude/rt-kit"
printf '{"planRolesCommand":"grep -q Steps \\"$1\\" && echo none #"}' > "$TF_RED/.claude/rt-kit/checks.json"
printf '%s\n' '{"type":"user","uuid":"o1","timestamp":"2020-01-01T00:00:00Z","toolUseResult":{"answers":{"Одобряешь?":"Одобряю план RT-2"}}}' > "$TF_REC"
report "plan: SC-AK-1950 — ответ до коммита плана — запись готовности без метки" "$(tf_red | grep -c 'no approval mark yet.* code=0')/$(test -e "$TF_APPROVAL" && echo есть || echo нет)" '1/нет'
tf_exact "$TF_RED" l1 2099-01-01T00:00:00Z > "$TF_REC"
report "plan: SC-AK-1950 — ответ после коммита плана даёт метку без ролей" \
    "$(tf_red | grep -c 'approval mark is written.* code=0')/$(node -e "console.log(require('$TF_APPROVAL').place.uuid)" 2>&1)" '1/l1'
rm -rf "$TF_APPROVAL" "$TF_RED/.claude" && tf_exact "$TF_RED" l2 > "$TF_REC"
report "plan: SC-AK-1950 — ответ без времени — запись готовности без метки" "$(tf_red | grep -c 'no approval mark yet.* code=0')/$(test -e "$TF_APPROVAL" && echo есть || echo нет)" '1/нет'

# SC-AK-2038 — метка ждёт строки договорённости, которую читают хук и выход 3; $1 — имя, $2 — шапка плана,
# $3 — строка разбора, $4 — шапка, исправленная в дереве после коммита плана.
tf_agree() {
    local copy="$TF_DIR/red-agree-$1" record
    cp -R "$TF_RED" "$copy"
    record="$TF_RED_HOME/$(printf '%s' "$(cd "$copy" && pwd -P)" | sed 's#[/.]#-#g')/record.jsonl"
    mkdir -p "$(dirname "$record")" "$copy/docs/specs/x"
    printf '# Домен x\n' > "$copy/docs/specs/x/spec.md"
    node -e "const fs=require('fs'),f=process.argv[1];fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace('**Behaviour:** unchanged — probe fixture',process.argv[2]))" \
        "$copy/docs/tasks/RT-2-red/plan.md" "$2"
    [ -n "$3" ] && printf '# Grill\n\n%s\n' "$3" > "$copy/docs/tasks/RT-2-red/grill.md"
    (cd "$copy" && git add -A && "${TF_G[@]}" commit -q --amend -m plan)
    [ -n "$4" ] && node -e "const fs=require('fs'),f=process.argv[1];fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace(process.argv[2],process.argv[3]))" \
        "$copy/docs/tasks/RT-2-red/plan.md" "$2" "$4"
    { printf '%s\n' "$TF_ROLES"; tf_exact "$copy" a1 2099-01-01T00:00:00Z; } > "$record"
    (cd "$copy" && RT_FLOW_RECORDS_HOME="$TF_RED_HOME" RT_FLOW_TRANSCRIPT="$record" node "$TESTS/../assets/checks/task-flow-script.mjs" plan-red 2>&1; printf 'code=%s' "$?")
}
report "plan: SC-AK-2038 — русская строка черновика без пробела с путём на диске даёт метку" \
    "$(tf_agree ru '**Драфт:**`docs/specs/x/`' | grep -c 'approval mark is written')" 1
report "plan: SC-AK-2038 — путь, которого нет, метки не даёт, отказ называет формы и выход" \
    "$(tf_agree gone '**Spec:** `docs/specs/нет/`' | grep -cE 'no agreement line .*the roles read the plan again|code=1')" 2
report "plan: SC-AK-2038 — строка только в разборе метки не даёт" \
    "$(tf_agree grill '' '**Spec:** `docs/specs/x/`' | grep -cE 'no agreement line|code=1')" 2
report "plan: SC-AK-2038 — строка, исправленная в дереве после коммита плана, метки не даёт" \
    "$(tf_agree late '**Драфт:** `docs/specs/нет/`' '' '**Драфт:** `docs/specs/x/`' | grep -cE 'no agreement line|commit the edit of the plan|code=1')" 2
report "plan: SC-AK-2038 — заготовка черновика выше годного спека даёт метку, как и хуку" \
    "$(tf_agree tpl "$(printf '**Draft:** `<path to the product agreement>`\n**Spec:** `docs/specs/x/`')" | grep -c 'approval mark is written')" 1
report "plan: SC-AK-2038 — заготовка причины выше годной даёт метку, как и хуку" \
    "$(tf_agree why "$(printf '**Behaviour:** unchanged — <reason>\n**Поведение:** не меняется — правка текста')" | grep -c 'approval mark is written')" 1
report "plan: SC-AK-2038 — причина-заготовка метки не даёт" \
    "$(tf_agree stub '**Behaviour:** unchanged — <reason>' | grep -cE 'no agreement line|code=1')" 2

# SC-AK-1412 — проверка зелёная в минуту записи — отказ
printf 'готово\n' > "$TF_RED/out.txt" && rm -f "$TF_READY"
tf_record 'Одобряю план RT-2'
got="$(tf_red)"
report "plan: SC-AK-1412 — зелёная до работы проверка — отказ без метки" \
    "$(printf '%s' "$got" | grep -cE '^1\.1 green before the work|measures nothing; no ready record code=1')" 2
rm -f "$TF_RED/out.txt"

# SC-AK-1413 — замена проверки только с цитатой владельца
printf '# Ход работы\n\n## Шаги\n\n- [>] 1.1 Написать файл\n- [ ] 1.2 Посчитать строки\n\n## Решения по ходу\n\n- **Проверка шага 1.1 заменена:** `echo готово` → `готово` · слово владельца: «меняй проверку 1.1»\n' > "$TF_RED/docs/tasks/RT-2-red/progress.md"
printf '%s\n' '{"type":"user","message":{"content":"меняй проверку 1.1 на echo"}}' > "$TF_REC"
got="$(cd "$TF_RED" && RT_FLOW_TRANSCRIPT="$TF_REC" node "$TESTS/../assets/checks/task-flow-script.mjs" step 1.1 2>&1 | tr '\n' ' '; printf 'code=%s' "${PIPESTATUS[0]}")"
report "plan: SC-AK-1413 — замена старой формы с цитатой меряется" "$got" 'ожидалось `готово` · получено готово · совпало code=0'
# SC-AK-1743 — замена без цитаты меряется: строку пропустило окно владельца на правке
printf '# Ход работы\n\n## Шаги\n\n- [>] 1.1 Написать файл\n- [ ] 1.2 Посчитать строки\n\n## Решения по ходу\n\n- **Проверка шага 1.1 заменена:** `echo готово` → `готово`\n' > "$TF_RED/docs/tasks/RT-2-red/progress.md"
printf '%s\n' '{"type":"user","message":{"content":"продолжай"}}' > "$TF_REC"
got="$(cd "$TF_RED" && RT_FLOW_TRANSCRIPT="$TF_REC" node "$TESTS/../assets/checks/task-flow-script.mjs" step 1.1 2>&1 | tr '\n' ' '; printf 'code=%s' "${PIPESTATUS[0]}")"
report "plan: SC-AK-1743 — замена без цитаты меряется, записей владельца не читает" "$got" 'ожидалось `готово` · получено готово · совпало code=0'

# SC-AK-1539 — ветка, спланированная до движка, читает план из последней правки
tf_legacy() {
    local branch="$1" dir
    dir="$TF_DIR/legacy-$branch"
    (
        git -c init.defaultBranch=main init -q "$dir"
        cd "$dir" || exit 1
        "${TF_G[@]}" commit -q --allow-empty -m start
        git update-ref refs/remotes/origin/main HEAD
        git checkout -q -b "$branch"
        mkdir -p "docs/tasks/$branch"
        printf '# Plan\n\n## Stages\n\n### 1. Первый\n\n- **Steps:**\n    1. Сказать\n       Check: `echo раз` → `раз`\n' > "docs/tasks/$branch/plan.md"
        git add -A && "${TF_G[@]}" commit -q -m plan
        printf '# Plan\n\n## Stages\n\n### 1. Первый\n\n- **Steps:**\n    1. Сказать\n       Check: `echo два` → `два`\n' > "docs/tasks/$branch/plan.md"
        git add -A
        "${TF_G[@]}" commit -q -m edit
    )
    local out code
    out="$(cd "$dir" && node "$TESTS/../assets/checks/task-flow-script.mjs" step 1.1 2>&1)"
    code=$?
    printf '%s code=%s' "$out" "$code"
}
report "plan: SC-AK-1539 — ветка до движка меряет проверку последней правки плана" \
    "$(tf_legacy RT-3329-task-flow-scenario)" 'ожидалось `два` · получено два · совпало code=0'
report "plan: SC-AK-2331 — новая ветка с закоммиченной правкой плана меряет проверку последней правки" \
    "$(tf_legacy RT-5-new)" 'ожидалось `два` · получено два · совпало code=0'
report "plan: SC-AK-2331 — правка plan.md без коммита отказывает шаг" \
    "$(cd "$TF_DIR/legacy-RT-5-new" && printf 'x\n' >> docs/tasks/RT-5-new/plan.md && node "$TESTS/../assets/checks/task-flow-script.mjs" step 1.1 2>&1 | grep -c 'differs from the commit of the plan: docs/tasks/RT-5-new/plan.md')" 1
# --- Перемер перед PR: step --done --pr ---------------------------------------------------------
(
    cd "$TF_DIR" || exit 1
    git -c init.defaultBranch=main init -q pr-repo
    cd pr-repo || exit 1
    printf 'tracked\n' > tracked.txt
    git add tracked.txt && "${TF_G[@]}" commit -q -m start
    git update-ref refs/remotes/origin/main HEAD
    git checkout -q -b RT-2-pr
    mkdir -p docs/tasks/RT-2-pr
    cat > docs/tasks/RT-2-pr/plan.md <<'PLAN'
# Plan

## Stages

### 1. Первый

- **Steps:**
    1. Совпасть
       Check: `cat docs/tasks/RT-2-pr/probe.txt` → `один`
    2. Совпасть тоже
       Check: `echo два` → `два`
    3. Испортить файл
       Check: `echo x >> tracked.txt; echo ок` → `ок`
    4. Сходить в сеть
       Check: `echo 'curl: (6) Could not resolve host: example.invalid' >&2; exit 6` → exit 0
    5. Ждать дольше предела
       Check: `sleep 5` → exit 0
    6. Не запуститься
       Check: `no-such-command-anywhere` → exit 0
- **Readiness sign:** шаги измерены
PLAN
    printf 'один\n' > docs/tasks/RT-2-pr/probe.txt
    printf '# Ход работы\n\n## Шаги\n\n- [x] 1.1 Совпасть\n- [x] 1.2 Совпасть тоже\n- [ ] 1.3 Испортить файл\n' > docs/tasks/RT-2-pr/progress.md
    git add -A && "${TF_G[@]}" commit -q -m plan
)
TF_PR="$TF_DIR/pr-repo"
TF_PRP="$TF_PR/docs/tasks/RT-2-pr/progress.md"
tf_pr() {
    local out code
    out="$(cd "$TF_PR" && RT_FLOW_STEP_LIMIT_MS=1500 node "$TESTS/../assets/checks/task-flow-script.mjs" step --done --pr 2>&1)"
    code=$?
    printf '%s code=%s' "$out" "$code"
}
tf_pr_progress() { printf '# Ход работы\n\n## Шаги\n\n%s\n' "$1" > "$TF_PRP"; (cd "$TF_PR" && git add -A && "${TF_G[@]}" commit -q -m "progress"); }

report "pr: SC-AK-1732 — все сделанные шаги совпали — PR открывается" "$(tf_pr | grep -c 'matched 2 code=0')" 1

# Метка и [x], записанные мимо движка: перемер не верит метке.
mkdir -p "$TF_PR/.git/rt-kit/steps/RT-2-pr" && printf '{"matched":true}\n' > "$TF_PR/.git/rt-kit/steps/RT-2-pr/1.4.json"
tf_pr_progress '- [x] 1.1 Совпасть
- [x] 1.4 Сходить в сеть'
got="$(tf_pr)"
report "pr: SC-AK-1731 — [x] и метка мимо движка — PR отказан" "$(printf '%s' "$got" | grep -c 'matched 1 code=1')" 1
report "pr: SC-AK-1725 — сеть названа причиной" "$(printf '%s' "$got" | grep -c '^1.4 .*the cause is the network')" 1

tf_pr_progress '- [x] 1.5 Ждать дольше предела
- [x] 1.6 Не запуститься'
got="$(tf_pr)"
report "pr: SC-AK-1704 — шаг дольше предела — PR отказан" "$(printf '%s' "$got" | grep -c '^1.5 .*ran out · не совпало')" 1
report "pr: SC-AK-1705 — команда проверки не запускается — PR отказан" "$(printf '%s' "$got" | grep -c '^1.6 .*exit 127.*не совпало')" 1
report "pr: SC-AK-1706 — отказ называет каждый несовпавший шаг" "$(printf '%s' "$got" | grep -cE '^1\.[56] ожидалось .* · получено .* · не совпало')" 2

tf_pr_progress '- [x] 1.3 Испортить файл'
got="$(tf_pr)"
report "pr: SC-AK-1724 — проверка изменила файл истории — не совпало" "$(printf '%s' "$got" | grep -c 'changed tracked files.*tracked.txt')" 1
(cd "$TF_PR" && git checkout -q -- tracked.txt)

tf_pr_progress '- [x] 1.2 Совпасть тоже

## Decisions along the way

- **Check of step 1.2 replaced:** `echo три` → `три` · the owner'"'"'s word: «замени проверку 1.2 на три»'
printf '%s\n' '{"type":"user","uuid":"u9","message":{"role":"user","content":"замени проверку 1.2 на три"}}' > "$TF_DIR/pr-record.jsonl"
report "pr: SC-AK-1707 — перемер берёт заменённую проверку" \
    "$(cd "$TF_PR" && RT_FLOW_TRANSCRIPT="$TF_DIR/pr-record.jsonl" node "$TESTS/../assets/checks/task-flow-script.mjs" step --done --pr 2>&1 | grep -c '^1.2 ожидалось `три` · получено три · совпало')" 1

tf_pr_progress '- [x] 1.1 Совпасть'
(cd "$TF_PR" && git rm -q -r docs/tasks/RT-2-pr && "${TF_G[@]}" commit -q -m "folder taken apart")
got="$(tf_pr)"
report "pr: SC-AK-1733 — разобранная папка поднята из истории, шаг совпал" "$(printf '%s' "$got" | grep -c 'matched 1 code=0')" 1
report "pr: SC-AK-1733 — после перемера папки снова нет" "$(test -d "$TF_PR/docs/tasks/RT-2-pr" && echo есть || echo нет)" 'нет'

if [ -n "${TF_ALONE:-}" ]; then
    rm -rf "$TF_DIR"
    suite_result "сценарий task flow: шаг плана и одобрение"
fi
