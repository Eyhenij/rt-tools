#!/usr/bin/env bash
# Сценарии SC-AK-2174…SC-AK-2179, SC-AK-2183: заявления плана сверяются с деревом до чтения ролями. Проверка шага,
# которая ждёт код выхода набора тестов, бюджет ниже строк файла, неверное число зацепления «было», файл кода
# следа без числа зацепления и лишние новые пути Modules — ошибка плана. SC-AK-2333…SC-AK-2335: вызывающий вне
# следа, номер, который не называет ни один текст, и `grep -c` по нескольким файлам — тоже ошибка плана.
# SC-AK-2336: предел запуска берётся с главной ветки, набор Input запускается один раз, шаги читают его вывод.
# SC-AK-2337: красный запуск plan-red дольше предела не даёт метку и называет самый долгий набор или шаг.
#
# Решение судится на числах, которые подставляет набор: число строк и число связей приходят аргументом.
# Чтение дерева git и командой зацепления проверяет отдельный случай на временном дереве.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "заявления плана"

TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
export TMPDIR="$TMP/"
CLAIMS="$CHECKS/plan-claims.mjs"
STEPS="$CHECKS/work-steps-lib.mjs"
EXPECT='{"exit":{"pattern":"^exit (\\d+)$","compare":"exit"},"line":{"pattern":"^`(.*)`$","compare":"line"},"regex":{"pattern":"^/(.*)/$","compare":"regex"},"number":{"pattern":"^(=|>=|<=) ?(-?\\d+)$","compare":"number"}}'

# План: $1 — строка Budget, $2 — строка Coupling, $3 — строка Code следа, $4 — проверка шага 1.1, $5 — строка Modules.
plan() {
    cat <<EOF
# Plan

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | ${5:-\`src/a.mjs:run\` — запуск} |
| Coupling | $2 |
| Budget | $1 |

## Task footprint

| What | Where |
| --- | --- |
| Code (правится) | $3 |
| Tests (правится) | \`tests/a.test.sh\` |

## Stages

### 1. Этап

- **Steps:**
    1. Шаг
       Check: ${4:-\`grep -q x src/a.mjs\` → exit 1}
EOF
}

# Ошибки решения: $1 — файл плана, $2 — строки по путям (JSON), $3 — связи по путям; «none» — команда не ответила.
claims() {
    node --input-type=module -e "
import { readFileSync } from 'node:fs';
const { claimsFault } = await import('$CLAIMS');
const { stepsOfPlan } = await import('$STEPS');
const [file, lines, links] = process.argv.slice(1).map((one, at) => (at === 0 ? readFileSync(one, 'utf8') : JSON.parse(one)));
const line = (path) => (path in lines ? lines[path] : null);
const coupling = (path) => (links[path] === 'none' ? undefined : path in links ? links[path] : null);
for (const fault of claimsFault({ text: file, steps: stepsOfPlan(file), expect: $EXPECT, lines: line, coupling })) console.log(fault);
" "$@" 2>&1
}
count() { [ -z "$1" ] && echo 0 || printf '%s\n' "$1" | grep -c .; }
has() { printf '%s' "$1" | grep -qF -- "$2" && echo названо || echo 'не названо'; }

P="$TMP/plan.md"
GOOD_BUDGET='`src/a.mjs` up to 10 lines; new code files: 0; new dependencies: 0'
GOOD_COUPLING='`src/a.mjs` outgoing 2 → 3'
GOOD_CODE='`src/a.mjs`, `src/data.json`'
LINES='{"src/a.mjs":8}'
LINKS='{"src/a.mjs":2}'

plan "$GOOD_BUDGET" "$GOOD_COUPLING" "$GOOD_CODE" >"$P"
report "SC-AK-2179 — план, чьи заявления держатся, — без ошибок" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 0

# --- SC-AK-2174 — проверка шага ждёт код выхода набора тестов ----------------------------------------
plan "$GOOD_BUDGET" "$GOOD_COUPLING" "$GOOD_CODE" '`bash tests/a.test.sh` → exit 1' >"$P"
out="$(claims "$P" "$LINES" "$LINKS")"
report "SC-AK-2174 — набор с ожиданием exit 1 — ошибка шага" "$(has "$out" 'the check of step 1.1 runs a test suite')" названо
plan "$GOOD_BUDGET" "$GOOD_COUPLING" "$GOOD_CODE" '`pnpm exec nx test @rt/a` → exit 0' >"$P"
report "SC-AK-2174 — nx test с ожиданием exit 0 — ошибка шага" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 1
plan "$GOOD_BUDGET" "$GOOD_COUPLING" "$GOOD_CODE" '`bash tests/a.test.sh` → /^a: \d+ ok, 0 провалов$/' >"$P"
report "SC-AK-2174 — набор по числу пройденных случаев — проход" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 0
plan "$GOOD_BUDGET" "$GOOD_COUPLING" "$GOOD_CODE" '`grep -q x src/a.mjs` → exit 1' >"$P"
report "SC-AK-2174 — grep -q с ожиданием exit 1 — проход" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 0
plan "$GOOD_BUDGET" "$GOOD_COUPLING" "$GOOD_CODE" "\`grep -q 'SC-1 ' tests/x.test.sh\` → exit 1" >"$P"
report "SC-AK-2174 — grep -q по файлу набора — проход" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 0
plan "$GOOD_BUDGET" "$GOOD_COUPLING" "$GOOD_CODE" '`test -f tests/a.test.sh` → exit 0' >"$P"
report "SC-AK-2174 — test -f файла набора — проход" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 0
plan "$GOOD_BUDGET" "$GOOD_COUPLING" "$GOOD_CODE" '`node --test tools/tests/a.test.mjs` → exit 1' >"$P"
report "SC-AK-2174 — node --test набора с exit 1 — ошибка шага" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 1

# --- SC-AK-2175 — бюджет ниже строк файла -------------------------------------------------------------
plan '`src/a.mjs` up to 5 lines; new code files: 0; new dependencies: 0' "$GOOD_COUPLING" "$GOOD_CODE" >"$P"
out="$(claims "$P" "$LINES" "$LINKS")"
report "SC-AK-2175 — up to 5 при 8 строках — ошибка" "$(has "$out" 'gives `src/a.mjs` up to 5 lines, and the file has 8 now')" названо
plan '`src/a.mjs` up to 5 lines — сокращается; new code files: 0; new dependencies: 0' "$GOOD_COUPLING" "$GOOD_CODE" >"$P"
report "SC-AK-2175 — «сокращается» — проход" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 0
plan '`src/a.mjs` plus 2; new code files: 0; new dependencies: 0' "$GOOD_COUPLING" "$GOOD_CODE" >"$P"
report "SC-AK-2175 — plus N — проход" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 0
plan '`src/a.mjs` up to 10 lines; `src/new.mjs` up to 3; new code files: 0; new dependencies: 0' "$GOOD_COUPLING" "$GOOD_CODE" >"$P"
report "SC-AK-2175 — новый файл в бюджете — проход" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 0
plan '`src/a.mjs` up to 5, `src/b.mjs` up to 3 — сокращается; new code files: 0; new dependencies: 0' "$GOOD_COUPLING" "$GOOD_CODE" >"$P"
out="$(claims "$P" '{"src/a.mjs":8,"src/b.mjs":4}' "$LINKS")"
report "SC-AK-2175 — «сокращается» соседа не снимает отказ" "$(has "$out" 'gives `src/a.mjs` up to 5')" названо
report "SC-AK-2175 — «сокращается» своего пути — проход" "$(has "$out" 'src/b.mjs')" 'не названо'
plan '`src/a.mjs` up to 5 (не сокращается: растёт); new code files: 0; new dependencies: 0' "$GOOD_COUPLING" "$GOOD_CODE" >"$P"
report "SC-AK-2175 — «не сокращается» — ошибка" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 1
plan '`src/a.mjs:run` up to 5 lines; new code files: 0; new dependencies: 0' "$GOOD_COUPLING" "$GOOD_CODE" >"$P"
report "SC-AK-2175 — путь с символом судится по файлу" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 1

# --- SC-AK-2176 — число зацепления «было» расходится с командой ---------------------------------------
plan "$GOOD_BUDGET" '`src/a.mjs` outgoing 1 → 3' "$GOOD_CODE" >"$P"
out="$(claims "$P" "$LINES" "$LINKS")"
report "SC-AK-2176 — было 1 при счёте 2 — ошибка" "$(has "$out" 'gives `src/a.mjs` outgoing 1 before the work, and the coupling command counts 2')" названо
report "SC-AK-2176 — команда не ответила — ошибка" "$(has "$(claims "$P" "$LINES" '{"src/a.mjs":"none"}')" 'the coupling command did not answer')" названо
plan "$GOOD_BUDGET" "$GOOD_COUPLING; \`src/new.mjs\` outgoing 0 → 1" "$GOOD_CODE, \`src/new.mjs\`" >"$P"
report "SC-AK-2176 — новый файл считается с нуля — проход" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 0
plan "$GOOD_BUDGET" '`a.mjs` outgoing 2 → 3' '`src/b.mjs`' >"$P"
report "SC-AK-2176 — неточный путь называется отсутствующим" "$(has "$(claims "$P" "$LINES" "$LINKS")" 'no such file stands on the judged tree')" названо

# --- SC-AK-2177 — файл кода следа без числа зацепления ------------------------------------------------
plan "$GOOD_BUDGET" "$GOOD_COUPLING" "$GOOD_CODE, \`src/b.sh\`" >"$P"
out="$(claims "$P" '{"src/a.mjs":8,"src/b.sh":4}' '{"src/a.mjs":2,"src/b.sh":1}')"
report "SC-AK-2177 — хук без числа — ошибка" "$(has "$out" 'names `src/b.sh` in the footprint of code')" названо
report "SC-AK-2177 — файл, которого команда не читает, — проход" "$(count "$(claims "$P" '{"src/a.mjs":8,"src/b.sh":4}' "$LINKS")")" 0
report "SC-AK-2177 — строка тестов следа не судится" "$(has "$out" 'tests/a.test.sh')" 'не названо'

# --- SC-AK-2178 — лишние новые пути Modules ----------------------------------------------------------
plan "$GOOD_BUDGET" "$GOOD_COUPLING" "$GOOD_CODE" '' '`src/a.mjs:run` — запуск; `src/n1.mjs:x` — одно; `src/n2.mjs:y` — другое' >"$P"
out="$(claims "$P" "$LINES" "$LINKS")"
report "SC-AK-2178 — два новых пути при обещанном 0 — ошибка" "$(has "$out" 'names 2 new paths in Modules and promises «new code files: 0»')" названо
plan '`src/a.mjs` up to 10 lines; new code files: 2; new dependencies: 0' "$GOOD_COUPLING" "$GOOD_CODE" '' '`src/a.mjs:run` — запуск; `src/n1.mjs:x` — одно; `src/n2.mjs:y` — другое' >"$P"
report "SC-AK-2178 — обещано 2 — проход" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 0
plan '`src/a.mjs` up to 10 lines' "$GOOD_COUPLING" "$GOOD_CODE" '' '`src/a.mjs:run` — запуск; `src/n1.mjs:x` — одно' >"$P"
report "SC-AK-2178 — число новых файлов не названо — не судится здесь" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 0

# --- SC-AK-2183 — файл кода корня в следе сверяется с зацеплением -----------------------------------
plan "$GOOD_BUDGET" "$GOOD_COUPLING" "$GOOD_CODE, \`eslint.config.mjs\`" >"$P"
out="$(claims "$P" '{"src/a.mjs":8,"eslint.config.mjs":20}' '{"src/a.mjs":2,"eslint.config.mjs":1}')"
report "SC-AK-2183 — файл кода корня без числа — ошибка" "$(has "$out" 'names `eslint.config.mjs` in the footprint of code')" названо
plan "$GOOD_BUDGET" "$GOOD_COUPLING; \`eslint.config.mjs\` outgoing 1 → 1" "$GOOD_CODE, \`eslint.config.mjs\`" >"$P"
report "SC-AK-2183 — файл кода корня с числом — проход" "$(count "$(claims "$P" '{"src/a.mjs":8,"eslint.config.mjs":20}' '{"src/a.mjs":2,"eslint.config.mjs":1}')")" 0
plan "$GOOD_BUDGET" "$GOOD_COUPLING" "$GOOD_CODE" '' '`src/a.mjs:run` — запуск, как `plan-drift.mjs`' >"$P"
report "SC-AK-2183 — голое имя в описании Modules — не новый путь" "$(count "$(claims "$P" "$LINES" "$LINKS")")" 0

# --- Чтение дерева: число строк коммита и счёт команды зацепления ------------------------------------
R="$TMP/tree"
mkdir -p "$R/src" "$R/tools" && cd "$R" || exit 1
git init -q -b main
printf '1\n2\n3\n4\n5\n6\n7\n8\n' >src/a.mjs
cat >tools/check-coupling.mjs <<'EOF'
const arg = process.argv[2] ?? '';
if (arg.startsWith('--base=')) process.exit(0);
const path = arg.replace('--module=', '');
if (path === 'src/a.mjs') console.log('src/a.mjs: incoming 0, outgoing 2, past an entry 0');
else { console.error(`check-coupling: the module «${path}» is not among 1 read`); process.exit(1); }
EOF
git add -A && git -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -qm base
plan '`src/a.mjs` up to 5 lines; new code files: 0; new dependencies: 0' '`src/a.mjs` outgoing 1 → 3' "$GOOD_CODE" >"$P"
out="$(node --input-type=module -e "
import { readFileSync } from 'node:fs';
const { claimsOf } = await import('$CLAIMS');
const { stepsOfPlan } = await import('$STEPS');
const text = readFileSync('$P', 'utf8');
for (const fault of claimsOf({ root: process.cwd(), text, sha: 'HEAD', steps: stepsOfPlan(text), expect: $EXPECT })) console.log(fault);
" 2>&1)"
report "claimsOf — строки берутся с коммита" "$(has "$out" 'the file has 8 now')" названо
report "claimsOf — связи берутся у команды дерева" "$(has "$out" 'the coupling command counts 2')" названо
of_tree() {
    node --input-type=module -e "
import { readFileSync } from 'node:fs';
const { claimsOf } = await import('$CLAIMS');
const { stepsOfPlan } = await import('$STEPS');
const text = readFileSync('$P', 'utf8');
for (const fault of claimsOf({ root: process.cwd(), text, sha: 'HEAD', steps: stepsOfPlan(text), expect: $EXPECT })) console.log(fault);
" 2>&1
}
plan "$GOOD_BUDGET" '`a.mjs` outgoing 2 → 3' "$GOOD_CODE" >"$P"
report "SC-AK-2176 — хвост пути одного модуля — разворачивается по дереву" "$(count "$(of_tree)")" 0
N="$TMP/bare"
mkdir -p "$N/src" && (cd "$N" && git init -q -b main && printf 'a\n' >src/a.mjs && git add -A && git -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -qm base)
plan "$GOOD_BUDGET" '`mail/read.mjs` outgoing 1 → 2' "$GOOD_CODE" >"$P"
report "SC-AK-2176 — дерево без команды зацепления — Coupling не судится" "$(has "$(cd "$N" && of_tree)" 'outgoing 1 before the work')" 'не названо'
plan "$GOOD_BUDGET" 'no code: the tree has no coupling command' '`src/new.mjs`' >"$P"
report "SC-AK-2176 — дерево без команды зацепления — числа для нового файла не требуются" "$(has "$(cd "$N" && of_tree)" 'gives it no number')" 'не названо'

# --- SC-AK-2179 — ложное заявление отказывает запись, окно и команду ---------------------------------
# Полный план ветки задачи: форма и решение целы, бюджет `src/a.mjs` — $1.
full() {
    cat <<EOF
# Plan

**Task:** RT-1 · **Branch:** RT-1-probe
**Behaviour:** unchanged — набор проверяет заявления
**Cause:** набор проверяет заявления — #1

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | \`src/a.mjs:run\` — запуск |
| Dependencies | ничего не импортирует, никто не импортирует |
| Coupling | \`src/a.mjs\` outgoing 2 → 2 |
| Patterns | no pattern: одна функция без вариантов |
| Terms | новых слов нет, термины прежние |
| Input | no input: набор подставляет план сам |
| Bounds | контракты и данные остаются прежними |
| Priority | простота над скоростью для набора |
| Budget | \`src/a.mjs\` $1; new code files: 0; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Code (правится) | \`src/a.mjs\` |

## Stages

### 1. Этап

- **Steps:**
    1. Шаг
       Check: \`grep -q zzz src/a.mjs\` → exit 1
EOF
}
B=RT-1-probe
git -C "$R" update-ref refs/remotes/origin/main HEAD
git -C "$R" checkout -qb "$B"
mkdir -p "$R/docs/tasks/$B"
full 'up to 5 lines' >"$TMP/false.md"
full 'up to 20 lines' >"$TMP/true.md"
write_call() { jq -cn --arg f "$R/docs/tasks/$B/plan.md" --arg c "$(cat "$1")" --arg d "$R" '{session_id:"s",hook_event_name:"PreToolUse",tool_name:"Write",tool_input:{file_path:$f,content:$c},cwd:$d}'; }
written() { write_call "$1" | (cd "$R" && node "$CHECKS/flow-plan.mjs" written 2>&1); }
out="$(written "$TMP/false.md")"
report "SC-AK-2179 — запись плана с ложным бюджетом — отказ" "$(has "$out" 'the decision of the plan gives `src/a.mjs` up to 5 lines')" названо
report "SC-AK-2179 — запись плана, чьи заявления держатся, — проход" "$(written "$TMP/true.md")" ''
# Последняя правка шаблона снимает последнюю заглушку: план судится целиком.
sed 's/^    1\. Шаг$/    1. <шаг>/' "$TMP/false.md" >"$TMP/filling.md"
edit_call() { jq -cn --arg f "$R/docs/tasks/$B/plan.md" --arg d "$R" '{session_id:"s",hook_event_name:"PreToolUse",tool_name:"Edit",tool_input:{file_path:$f,old_string:"    1. <шаг>",new_string:"    1. Шаг"},cwd:$d}'; }
cp "$TMP/filling.md" "$R/docs/tasks/$B/plan.md"
out="$(edit_call | (cd "$R" && node "$CHECKS/flow-plan.mjs" written 2>&1))"
report "SC-AK-2179 — последняя правка шаблона с ложным бюджетом — отказ" "$(has "$out" 'up to 5 lines')" названо
cp "$TMP/false.md" "$R/docs/tasks/$B/plan.md"
(cd "$R" && git add -A && git -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -qm plan)
# Окно о плане с ложным заявлением: отказ до доказательств ролей.
WIN='{"questions":[{"question":"Одобряете план RT-1?","header":"План","multiSelect":false,"options":[{"label":"Одобряю план RT-1","description":"Одобряю план RT-1"},{"label":"Не одобряю план RT-1","description":"Не одобряю план RT-1"}]}]}'
out="$(cd "$R" && node --input-type=module -e "
const { planAsk } = await import('$CHECKS/plan-commands.mjs');
const git = (await import('$ASSETS/task-flow/source/git.mjs')).open();
const steps = (await import('$ASSETS/task-flow/source/steps.mjs')).open();
const ctx = { input: { tool_name: 'AskUserQuestion', tool_input: $WIN }, git, steps, expect: $EXPECT, root: '$R', marksDir: '$TMP/marks', tasksDir: 'docs/tasks', holds: () => false, records: () => [], roles: () => ['qa-engineer'] };
console.log(JSON.stringify(planAsk(ctx)));" 2>&1)"
report "SC-AK-2179 — окно о плане с ложным заявлением — отказ" "$(printf '%s' "$out" | jq -r .refuse 2>/dev/null)" true
report "SC-AK-2179 — отказ окна называет заявление" "$(has "$out" 'план не держит своих заявлений')" названо
# Команда: план ветки по коммиту плана — ошибка и выход 1.
out="$(cd "$R" && node "$CHECKS/task-flow-script.mjs" plan-claims "docs/tasks/$B/plan.md" 2>&1; echo "exit $?")"
report "SC-AK-2179 — команда называет заявление" "$(has "$out" 'plan-claims: the decision of the plan gives `src/a.mjs` up to 5 lines')" названо
report "SC-AK-2179 — команда выходит с 1" "$(printf '%s' "$out" | tail -1)" 'exit 1'
out="$(cd "$R" && node "$CHECKS/task-flow-script.mjs" plan-claims --at HEAD "docs/tasks/$B/plan.md" 2>&1)"
report "SC-AK-2179 — --at перед файлом — файл найден" "$(has "$out" 'up to 5 lines')" названо
out="$(cd "$R" && node "$CHECKS/task-flow-script.mjs" plan-claims "docs/tasks/$B/plan.md" --at 2>&1; echo "exit $?")"
report "SC-AK-2179 — --at без значения — отказ разбора" "$(printf '%s' "$out" | tail -1)" 'exit 2'
(cd "$R" && git rm -rq "docs/tasks/$B" && git -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -qm archive)
out="$(cd "$R" && node "$CHECKS/task-flow-script.mjs" plan-claims "docs/tasks/$B/plan.md" --at HEAD~1 2>&1)"
report "SC-AK-2179 — разобранная папка читается с коммита --at" "$(has "$out" 'up to 5 lines')" названо
full 'up to 5 lines' | sed 's/outgoing 2 → 2/outgoing 1 → 2/' >"$TMP/two.md"
report "SC-AK-2179 — отказ записи называет все ошибки" "$(written "$TMP/two.md" | grep -o 'the decision of the plan' | wc -l | tr -d ' ')" 2
cd - >/dev/null || exit 1

# --- SC-AK-2188 — номер после «новые:», уже стоящий заголовком сценария дерева, отказан; ссылка проходит ---
T2="$TMP/taken" && mkdir -p "$T2/docs/specs/x/sub" && cd "$T2" && git init -q -b main
# Номера примеров пятизначные: проверка спек дерева не читает их ссылками на сценарии.
printf '# x\n\n### SC-AK-90007 — занят\n\nтекст SC-AK-90009\n' >docs/specs/x/sub/scenarios.md
git add -A && git -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -qm base
taken_of() { node --input-type=module -e "const { claimsOf } = await import('$CLAIMS'); console.log(claimsOf({ root: '$T2', text: process.argv[1], steps: [] }).filter((f) => f.includes('declares')).length)" "$1" 2>&1; }
report "SC-AK-2188 — новый номер занят заголовком — отказ" "$(taken_of '| Input | новые: SC-AK-90007, SC-AK-90008 |')" 1
report "SC-AK-2188 — занятый номер в диапазоне «новые:» — отказ" "$(taken_of '| Input | Новые: SC-AK-90005…SC-AK-90008 |')" 1
report "SC-AK-2188 — занятый номер ссылкой — проходит" "$(taken_of '| Input | ссылка SC-AK-90007; новые: SC-AK-90008 |')" 0
report "SC-AK-2188 — номер только в тексте сценария не занят" "$(taken_of '| Input | new: SC-AK-90009 |')" 0
cd - >/dev/null || exit 1

# --- SC-AK-2333, SC-AK-2334 — порты вызывающих и номеров читают дерево коммита -----------------------
Q="$TMP/ports"
# Ненастоящие номера пишутся как SC-X@X-N: проверка спек дерева их не читает, `fake` снимает @.
fake() { printf '%s' "$1" | tr -d @; }
mkdir -p "$Q/src" "$Q/tests" "$Q/tools" "$Q/docs/specs/x" "$Q/docs/tasks/T" "$Q/docs/archive"
printf 'export function run() {}\nexport function stop() {}\n' >"$Q/src/a.mjs"
printf "import { run } from './a.mjs';\nrun();\n" >"$Q/src/b.mjs"
printf "import { stop } from './a';\nstop();\n" >"$Q/src/c.ts"
printf 'function run() {}\nrun();\n' >"$Q/src/own.mjs"
printf "import { run } from './a.mjs';\nrun();\n" >"$Q/src/in.mjs"
printf "node -e \"import('../src/a.mjs').then((m) => m.run())\"\n" >"$Q/tests/a.test.sh"
printf "// rt-kit v0.1 · checks/b.mjs\nimport { run } from '../src/a.mjs';\nrun();\n" >"$Q/tools/b.mjs"
printf "import { run } from '../src/a.mjs';\nexport const helper = () => run();\n" >"$Q/tests/helper.mjs"
printf '### SC-X@X-1 — один\n\n### SC-X@X-3 — три\n\n### SC-X@X-9 — девять\n\nСценарий SC-X@X-4 снят. Старый SC-X@X-06.\n' | tr -d @ >"$Q/docs/specs/x/spec.md"
printf 'Снят SC-X@X-5.\n' | tr -d @ >"$Q/docs/archive/rec.md"
printf 'Сценарий SC-X@X-2.\n' | tr -d @ >"$Q/docs/tasks/T/plan.md"
printf 'Снят SC-X@X-2.\n' | tr -d @ >"$Q/docs/tasks/T/progress.md"
(cd "$Q" && git init -q && git add -A && git -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -qm ports)
# Ошибки плана $1 на дереве HEAD временного репозитория.
ported() {
    (cd "$Q" && node --input-type=module -e "
import { readFileSync } from 'node:fs';
const { claimsOf } = await import('$CLAIMS');
const { stepsOfPlan } = await import('$STEPS');
const text = readFileSync('$1', 'utf8');
for (const fault of claimsOf({ root: '$Q', text, sha: 'HEAD', steps: stepsOfPlan(text), expect: $EXPECT })) console.log(fault);
" 2>&1)
}
caller_plan() {
    cat <<EOF
# Plan

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | $1 |

## Task footprint

| What | Where |
| --- | --- |
| Code (правится) | \`src/a.mjs\`, \`src/in.mjs\` |
EOF
}
caller_plan '`src/a.mjs:run` — запуск; `src/a.mjs:stop` — остановка' >"$TMP/callers.md"
out="$(ported "$TMP/callers.md")"
report "SC-AK-2333 — вызывающий вне следа — назван" "$(has "$out" '`src/b.mjs` calls it outside the footprint')" названо
report "SC-AK-2333 — вызывающий в следе — не назван" "$(has "$out" 'src/in.mjs')" 'не названо'
report "SC-AK-2333 — набор тестов и его модуль — не названы" "$(has "$out" 'tests/a.test.sh'),$(has "$out" 'tests/helper.mjs')" 'не названо,не названо'
report "SC-AK-2333 — одноимённая функция без импорта — не названа" "$(has "$out" 'src/own.mjs')" 'не названо'
report "SC-AK-2333 — разложенная копия — не названа" "$(has "$out" 'tools/b.mjs')" 'не названо'
report "SC-AK-2333 — импорт без расширения — назван" "$(has "$out" '`src/c.ts` calls it')" названо
caller_plan '`src/a.mjs:run` (вызовы не меняются); `src/a.mjs:stop` — остановка' >"$TMP/callers.md"
out="$(ported "$TMP/callers.md")"
report "SC-AK-2333 — слова снятия после первого символа — второй назван" "$(has "$out" 'src/b.mjs'),$(has "$out" 'src/c.ts')" 'не названо,названо'
# Двадцать символов двух модулей читаются тремя git grep: номера, импорты и символы, а не двумя на символ.
caller_plan "$(for n in $(seq 1 10); do printf '`src/a.mjs:run%s` — ; `src/own.mjs:stop%s` — ; ' "$n" "$n"; done)" >"$TMP/many.md"
rm -f "$TMP/grep-perf"
GIT_TRACE_PERFORMANCE="$TMP/grep-perf" ported "$TMP/many.md" >/dev/null
# Git Apple пишет в трассу полный путь своего бинарника, git Homebrew — голое имя: счёт берёт оба.
report "SC-AK-2333 — двадцать символов — три вызова git grep" "$(grep -cE 'git command: ([^ ]*/)?git grep' "$TMP/grep-perf")" 3

tr -d @ >"$TMP/numbers.md" <<'EOF'
# Plan

Сценарии SC-X@X-2, SC-X@X-3, SC-X@X-4 и SC-X@X-10; диапазон SC-X@X-7[0-9] и вызов SC-X@X-8(x); снятый SC-X@X-5, SC-X@X-6.

## Stages

### 1. Этап

- **Steps:**
    1. Шаг
       Check: `grep -c 'SC-X@X-0 ' a.md` → >= 1
EOF
out="$(ported "$TMP/numbers.md")"
report "SC-AK-2334 — номер, которого нет, ниже наибольшего — назван" "$(has "$out" "$(fake 'names SC-X@X-2,')")" названо
report "SC-AK-2334 — номер, который есть, — не назван" "$(has "$out" "$(fake 'SC-X@X-3,')")" 'не названо'
report "SC-AK-2334 — номер выше наибольшего — не назван" "$(has "$out" "$(fake 'SC-X@X-10')")" 'не названо'
report "SC-AK-2334 — номер, названный прозой спеки, — не назван" "$(has "$out" "$(fake 'SC-X@X-4')")" 'не названо'
report "SC-AK-2334 — номер в проверке и в выражении — не судится" "$(has "$out" "$(fake 'SC-X@X-0')"),$(has "$out" "$(fake 'SC-X@X-7')"),$(has "$out" "$(fake 'SC-X@X-8')")" 'не названо,не названо,не названо'
report "SC-AK-2334 — номер, названный только архивом, — назван" "$(has "$out" "$(fake 'names SC-X@X-5,')")" названо
report "SC-AK-2334 — номер сравнивается как написан: 06 не доказывает 6" "$(has "$out" "$(fake 'names SC-X@X-6,')")" названо
report "SC-AK-2334 — тексты папки задачи номер не доказывают — три ошибки" "$(count "$out")" 3

# --- SC-AK-2335 — grep -c по нескольким файлам -------------------------------------------------------
grep_case() {
    plan "$GOOD_BUDGET" "$GOOD_COUPLING" "$GOOD_CODE" "\`$2\` → >= 1" >"$P"
    report "SC-AK-2335 — $1" "$(has "$(claims "$P" "$LINES" "$LINKS")" 'counts with `grep -c` over several files')" "$3"
}
grep_case 'два файла — отказ' 'grep -c x a.md b.md' названо
grep_case 'маска — отказ' 'grep -c x docs/*.md' названо
grep_case 'с -r — отказ' 'grep -rc x docs' названо
grep_case 'git grep -c — отказ' 'git grep -c x' названо
grep_case 'внутри bash -c — отказ' 'bash -c "grep -c x a.md b.md"' названо
grep_case 'с | tail -1 — отказ' 'grep -c x a.md b.md | tail -1' названо
grep_case 'cat | grep -c — проход' 'cat a.md b.md | grep -c x' 'не названо'
grep_case 'grep -c -e x a.md — проход' 'grep -c -e x a.md' 'не названо'
grep_case 'перенаправления — один файл, проход' 'grep -c x a.md 2>/dev/null; grep -c x a.md 2> /dev/null >out.txt; grep -c x a.md 2>&1 < /dev/null' 'не названо'
grep_case 'git grep с ревизией и одним файлом — проход' 'git grep -c x HEAD -- a.md' 'не названо'
grep_case 'экранированный пробел в имени — проход' 'grep -c x a\ b.md' 'не названо'
grep_case 'с | awk — проход' "grep -c x a.md b.md | awk -F: '{s+=\$2} END {print s}'" 'не названо'

# --- SC-AK-2336, SC-AK-2337 — предел запуска с главной ветки ------------------------------------------
G=(git -c user.name=t -c user.email=t@t -c commit.gpgsign=false)
COUNTER="$TMP/suite-runs"
# Дерево с главной веткой, чья настройка предела — $2, и веткой задачи, чья — 30 с; план $3 в папке задачи.
limit_tree() {
    local at="$TMP/$1"
    mkdir -p "$at/.claude/rt-kit" "$at/tests" && cd "$at" || exit 1
    git init -q -b main
    printf '{"planRunLimitSeconds": %s}\n' "$2" >.claude/rt-kit/checks.json
    printf 'printf x >>%q\nprintf "  ok   SC-1 один\\n  ok   SC-2 два\\n"\n[ -z "$SUITE_FAILS" ]\n' "$COUNTER" >tests/c.test.sh
    printf '#!/usr/bin/env bash\nsleep 0.7\n' >tests/slow.test.sh
    git add -A && "${G[@]}" commit -qm base && git update-ref refs/remotes/origin/main HEAD
    git checkout -qb RT-1-probe && mkdir -p docs/tasks/RT-1-probe
    printf '{"planRunLimitSeconds": 30}\n' >.claude/rt-kit/checks.json
    printf '%s\n' "$3" >docs/tasks/RT-1-probe/plan.md
    printf '# Grill\n\n> просьба владельца\n' >docs/tasks/RT-1-probe/grill.md
    printf '# Progress\n\n## Steps\n\n- [>] 1.1 Шаг\n\n## Decisions along the way\n\n' >docs/tasks/RT-1-probe/progress.md
    git add -A && "${G[@]}" commit -qm plan
    cd - >/dev/null || exit 1
}
# План: $1 — строки шагов, $2 — набор строки Input; строка стоит после этапов, вне решения.
limit_plan() {
    printf '# План\n\n**Behaviour:** unchanged — probe fixture\n\n## Decision\n\nNo decision: probe fixture\n\n## Stages\n\n### 1. Этап\n\n- **Steps:**\n%s\n' "$1"
    [ -z "$2" ] || printf '\n## Suites\n\n| Input | %s |\n' "$2"
}
step_line() { printf '    %s. Шаг\n       Check: `%s` → >= 1\n' "$1" "$2"; }
limit_of() { (cd "$TMP/$1" && node --input-type=module -e "console.log(String((await import('$CHECKS/plan-commands.mjs')).runLimitMs(process.cwd())))" 2>&1); }

limit_tree half 0.5 "$(limit_plan "$(step_line 1 'sleep 5; echo 1')")"
limit_tree bad '"abc"' "$(limit_plan "$(step_line 1 'echo 1')")"
report "SC-AK-2336 — предел с главной ветки, ветка свой не поднимает" "$(limit_of half)" 500
report "SC-AK-2336 — нечисловой предел — 150 с" "$(limit_of bad)" 150000
now_ms() { node -e 'console.log(String(Date.now()))'; }
start=$(now_ms)
out="$(cd "$TMP/half" && node "$CHECKS/task-flow-script.mjs" plan-run docs/tasks/RT-1-probe/plan.md 2>&1)"
took=$(( $(now_ms) - start ))
report "SC-AK-2336 — проверка дольше предела — timeout раньше её конца" "$(printf '%s' "$out" | grep -cE '^PLAN-RUN-END [0-9a-f]+ 1/1 timeout$'),$([ "$took" -lt 4000 ] && echo быстрее || echo "$took мс")" '1,быстрее'

SUITE_STEP='set -o pipefail; VERBOSE=1 bash tests/c.test.sh 2>&1 | grep -c ok'
limit_tree once 30 "$(limit_plan "$(step_line 1 "$SUITE_STEP")
$(step_line 2 "$SUITE_STEP")
$(step_line 3 "$SUITE_STEP")" '`tests/c.test.sh`')"
: >"$COUNTER"
out="$(cd "$TMP/once" && node "$CHECKS/task-flow-script.mjs" plan-run docs/tasks/RT-1-probe/plan.md 2>&1)"
report "SC-AK-2336 — набор Input, который читают три шага, запущен один раз" "$(wc -c <"$COUNTER" | tr -d ' '),$(printf '%s' "$out" | grep -c '^STEP 1\.[123] green')" '1,3'
# Шаг через сохранённый вывод и тот же шаг целиком дают одну строку итога, упавший набор тоже.
same_line() {
    (cd "$TMP/once" && SUITE_FAILS="$1" node --input-type=module -e "
const { checkRunner } = await import('$CHECKS/plan-run.mjs');
const { runCheck } = await import('$CHECKS/flow-step.mjs');
const runner = checkRunner({ root: process.cwd(), deadline: Date.now() + 30000 });
await runner.suites(['tests/c.test.sh']);
const line = (run) => \`\${run.code} \${run.output.trim()}\`;
const forms = ['', ' || true', ' && echo after', '; echo tail'].map((tail) => \"$SUITE_STEP\" + tail).concat(\"$SUITE_STEP\".replace('VERBOSE=1', 'NO_COLOR=1 VERBOSE=1'), \"bash -c '$SUITE_STEP'\", 'bash -c \"' + \"$SUITE_STEP\" + '\"');
const differ = [];
for (const step of forms) if (line(await runner.step(step)) !== line(runCheck(step, 30000, process.cwd()))) differ.push(step);
runner.dispose();
console.log(differ.length === 0 ? 'одна' : differ.join(' | '));
" 2>&1)
}
report "SC-AK-2336 — шаг через сохранённый вывод и целиком — одна строка" "$(same_line ''),$(same_line 1)" 'одна,одна'



# --- SC-AK-2337 — plan-red под тем же пределом -------------------------------------------------------
red_in() { (cd "$TMP/$1" && RT_FLOW_RECORDS_HOME="$TMP/records" RT_FLOW_TRANSCRIPT="$TMP/x.jsonl" NO_COLOR=1 node "$CHECKS/task-flow-script.mjs" plan-red 2>&1); }
: >"$TMP/x.jsonl"
limit_tree redslow 0.5 "$(limit_plan "$(step_line 1 'sleep 0.7; echo 0')")"
out="$(red_in redslow)"
report "SC-AK-2337 — красный запуск дольше предела — без отметки, назван шаг" "$(has "$out" 'longer than the run limit 0.5 s — the longest is step 1.1')" названо
limit_tree suiteslow 0.5 "$(limit_plan "$(step_line 1 'echo 0')" '`tests/slow.test.sh`')"
out="$(red_in suiteslow)"
report "SC-AK-2337 — набор Input перешагивает предел — без отметки, назван набор" "$(has "$out" 'the longest is suite tests/slow.test.sh')" названо


suite_result "заявления плана"
