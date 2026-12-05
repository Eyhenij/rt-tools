#!/usr/bin/env bash
# Сценарии SC-AK-2322…SC-AK-2330: отметку одобрения держит текст плана. Ход работы, разбор, новая
# сессия и перебазирование её не снимают; снимает только правка plan.md.
#
# Дерево с главной веткой и веткой задачи строится во временной папке. Отметка судится тем же
# `approvalFault`, что зовут измеритель и проверки шагов.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "отметку держит текст плана"

TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
unset RT_FLOW_ENGINE RT_FLOW_TRANSCRIPT RT_FLOW_TASKS_DIR
G=(git -c user.name=t -c user.email=t@t -c commit.gpgsign=false)
BR=RT-1-probe
F="docs/tasks/$BR"
R="$TMP/tree"

tree() {
    mkdir -p "$R" && cd "$R" || exit 1
    git init -q -b main
    printf '{}\n' >package.json
    git add -A && "${G[@]}" commit -qm base && git update-ref refs/remotes/origin/main HEAD
    git checkout -qb "$BR" && mkdir -p "$F"
    printf '# План\n\n**Behaviour:** unchanged — probe fixture\n\n## Decision\n\nNo decision: probe fixture\n\n## Stages\n\n### 1. Первый\n\n- **Steps:**\n    1. Первый шаг\n       Check: `cat out.txt 2>/dev/null` → `готово`\n' >"$F/plan.md"
    printf '# Grill\n\n> просьба владельца\n' >"$F/grill.md"
    printf '# Progress\n\n## Steps\n\n- [>] 1.1 Первый шаг\n\n## Decisions along the way\n\n' >"$F/progress.md"
    git add -A && "${G[@]}" commit -qm plan
}
(tree)
in_r() { (cd "$R" && "$@"); }
commit() { in_r git add -A && in_r "${G[@]}" commit -qm "${1:-x}" ${2:+-m "$2"}; }
reset_to() { in_r git reset -q --hard "$1" && in_r git clean -qfd; }
node_in() { (cd "$R" && node --input-type=module -e "$1" 2>&1); }

# Отпечаток текста плана, как его считает движок.
text_hash() { node_in "const g = (await import('$ASSETS/task-flow/source/git.mjs')).open(); console.log((await import('$ASSETS/task-flow/source/plan-text.mjs')).planTextAt(g, '$F')?.hash ?? 'нет');"; }
# Ответ проверки отметки: holds или причина. $1 — поля отметки поверх полной.
fault() {
    node_in "
const { approvalFault } = await import('$ASSETS/task-flow/source/records.mjs');
const mark = { answer: 'Одобряю план RT-1', plan: '$BASE', place: { record: '$TMP/x.jsonl', uuid: 'u' }, planPath: '$F/plan.md', ...$1 };
console.log(approvalFault(mark, 'RT-1') ?? 'holds');
"
}
: >"$TMP/x.jsonl"
BASE="$(in_r git rev-parse HEAD)"
HT="$(text_hash)"
MARK="{ planSha256: '$HT' }"
report "SC-AK-2322 — свежая отметка держит" "$(fault "$MARK")" holds

# --- SC-AK-2322 — ход работы отметку не снимает ----------------------------------------------------
printf -- '- **Check of step 1.1 replaced:** `test -f x` → exit 0\n' >>"$R/$F/progress.md"
report "SC-AK-2322 — строка замены проверки шага — держит" "$(fault "$MARK")" holds
printf -- '- **Превышение бюджета `a.mjs`** — 10 → 12 строк, довод назван. Affected stage of the plan: 1.\n' >>"$R/$F/progress.md"
printf -- '- **Отказ от** второго модуля — довод назван. Affected stage of the plan: 1.\n' >>"$R/$F/progress.md"
report "SC-AK-2322 — «превышение» и «отказ от» в решениях — держит" "$(fault "$MARK")" holds
printf -- '- **Файл добавлен:** `src/b.mjs` — нужен шагу 1.1\n' >>"$R/$F/progress.md"
commit 'docs: ход работы'
report "SC-AK-2322 — строка «Файл добавлен», закоммиченная — держит" "$(fault "$MARK")" holds
in_r "${G[@]}" commit -q --allow-empty -m 'fix: y' -m 'Превышение бюджета `a.mjs`: 10 → 12 строк, причина названа.'
report "SC-AK-2322 — пункт превышения в тексте коммита — держит" "$(fault "$MARK")" holds
reset_to "$BASE"

# --- SC-AK-2323 — разбор отметку не снимает --------------------------------------------------------
printf 'правка\n' >>"$R/$F/grill.md"
report "SC-AK-2323 — разбор правлен на диске — держит" "$(fault "$MARK")" holds
commit 'docs: разбор'
report "SC-AK-2323 — правка разбора закоммичена — держит" "$(fault "$MARK")" holds
rm -f "$R/$F/grill.md"
report "SC-AK-2323 — разбор в истории есть, на диске нет — держит" "$(fault "$MARK")" holds
reset_to "$BASE"
printf '# Grill\n\nдругой\n' >"$R/$F/grill.md"
report "SC-AK-2323 — разбор на диске не тот, что в истории — держит" "$(fault "$MARK")" holds
reset_to "$BASE"

# --- SC-AK-2324 — снимает только правка plan.md ------------------------------------------------------
printf '    2. Второй шаг\n' >>"$R/$F/plan.md"
report "SC-AK-2324 — plan.md правлен на диске без коммита — не держит, ход назван" "$(fault "$MARK" | grep -c 'commit the edit of the plan')" 1
reset_to "$BASE" && node -e 'const f=process.argv[1],fs=require("fs");fs.writeFileSync(f,fs.readFileSync(f,"utf8").replace("Первый шаг\n","Первый шаг  \r\n"))' "$R/$F/plan.md"
report "SC-AK-2324 — в plan.md только пробелы в конце строки — держит" "$(fault "$MARK")" holds
reset_to "$BASE" && printf '    2. Второй шаг\n' >>"$R/$F/plan.md" && commit 'docs: план правлен'
report "SC-AK-2324 — правка plan.md закоммичена — не держит" "$(fault "$MARK" | grep -c 'plan text changed')" 1
report "SC-AK-2324 — новая отметка на новый текст — держит" "$(fault "{ planSha256: '$(text_hash)' }")" holds
reset_to "$BASE"
printf '    2. Второй шаг\n' >>"$R/$F/plan.md" && commit 'docs: план v2'
V2="{ planSha256: '$(text_hash)' }"
in_r "${G[@]}" revert --no-edit HEAD >/dev/null 2>&1
report "SC-AK-2324 — одобрен v2, plan.md возвращён к неодобренному v1 — не держит" "$(fault "$V2" | grep -c 'plan text changed')" 1
reset_to "$BASE"
mkdir -p "$R/$F/sub" && printf '    2. Второй шаг\n' >>"$R/$F/plan.md"
report "SC-AK-2324 — правка на диске видна и из подкаталога" "$(R="$R/$F/sub" fault "$MARK" | grep -c 'commit the edit of the plan')" 1
reset_to "$BASE" && rm -f "$R/$F/plan.md"
report "SC-AK-2324 — plan.md удалён посреди работы, папка стоит — не держит" "$(fault "$MARK" | grep -c 'commit the edit of the plan')" 1
reset_to "$BASE"
mkdir -p "$R/docs/archive" && printf 'запись\n' >"$R/docs/archive/RT-1.md"
in_r git rm -rq "$F" && commit 'docs: папка разобрана'
report "SC-AK-2324 — папка задачи разобрана — держит" "$(fault "$MARK")" holds
reset_to "$BASE"

# --- SC-AK-2325 — отметки прошлой редакции -------------------------------------------------------------
OLD="{ planSha256: 'a0534696', grillSha256: 'e678b9b2' }"
report "SC-AK-2325 — старая отметка с отпечатком действующего плана тех дней, текст тот же — держит" "$(fault "$OLD")" holds
LEGACY="$(in_r git rev-parse --git-common-dir)/rt-kit/approval-legacy.json"
mkdir -p "$R/$(dirname "$LEGACY")"
printf '[{"branch":"%s","plan":"%s","planPath":"%s/plan.md"}]\n' "$BR" "$BASE" "$F" >"$R/$LEGACY"
printf -- '- **Check of step 1.1 replaced:** `test -f x` → exit 0\n' >>"$R/$F/progress.md" && commit 'docs: замена'
report "SC-AK-2325 — старая отметка из списка после строки замены — держит" "$(fault '{ planPath: undefined }')" holds
printf '[]\n' >"$R/$LEGACY"
report "SC-AK-2325 — старой отметки нет в списке — не держит" "$(fault '{ planPath: undefined }' | grep -c 'not in the legacy list')" 1
rm -f "$R/$LEGACY"
reset_to "$BASE"

# --- SC-AK-2326 — запись сессии сверяется при записи отметки, не при каждом чтении ----------------------
GONE="{ planSha256: '$HT', place: { record: '$TMP/gone.jsonl', uuid: 'u' } }"
report "SC-AK-2326 — запись сессии удалена — держит" "$(fault "$GONE")" holds
printf '{"type":"user","uuid":"other"}\n' >"$TMP/x.jsonl"
report "SC-AK-2326 — запись сжата, ответа в ней нет — держит" "$(fault "$MARK")" holds
NOPLACE="{ planSha256: '$HT', place: undefined }"
report "SC-AK-2326 — отметка без места ответа — не держит" "$(fault "$NOPLACE" | grep -c 'names no place')" 1

# --- SC-AK-2329 — перебазирование и plan-red ------------------------------------------------------------
red() { (cd "$R" && RT_FLOW_RECORDS_HOME="$TMP/records" RT_FLOW_TRANSCRIPT="$TMP/x.jsonl" node "$CHECKS/task-flow-script.mjs" plan-red 2>&1); }
in_r git checkout -q main && printf 'x\n' >"$R/main.txt" && commit 'chore: главная ушла вперёд'
in_r git update-ref refs/remotes/origin/main HEAD && in_r git checkout -q "$BR" && in_r git rebase -q main
report "SC-AK-2329 — ветка перебазирована, текст плана тот же — держит" "$([ "$(in_r git rev-parse HEAD)" != "$BASE" ] && fault "$MARK")" holds
printf '[{"branch":"%s","plan":"%s","planPath":"%s/plan.md"}]\n' "$BR" "$BASE" "$F" >"$R/$LEGACY"
report "SC-AK-2329 — старая отметка из списка после перебазирования — держит" "$(fault '{ planPath: undefined }')" holds
rm -f "$R/$LEGACY"
BASE="$(in_r git rev-parse HEAD)"
printf '    2. Второй шаг\n' >>"$R/$F/plan.md"
OUT="$(red)"
report "SC-AK-2329 — plan-red при правке на диске — отказ с ходом, проверки не идут" "$(printf '%s' "$OUT" | grep -c 'commit the edit of the plan')/$(printf '%s' "$OUT" | grep -c '^1\.1 ')" 1/0
reset_to "$BASE"
printf 'готово\n' >"$R/out.txt" && commit 'feat: шаг 1.1 сделан'
printf '    2. Второй шаг\n       Check: `cat out.txt 2>/dev/null` → `готово`\n' >>"$R/$F/plan.md" && commit 'docs: план правлен'
report "SC-AK-2329 — plan-red после закоммиченной правки при сделанном шаге — красный на дереве начала работы" "$(red | grep -cE '^1\.[12] red')" 2

# --- SC-AK-2330 — читатели плана берут новый текст и прежнее начало работы ---------------------------------
open_git() { echo "const g = (await import('$ASSETS/task-flow/source/git.mjs')).open();"; }
report "SC-AK-2330 — git.lastChangedBy и planOfBranch дают один коммит текста" \
    "$(node_in "$(open_git) const { planOfBranch } = await import('$CHECKS/flow-step.mjs'); const p = planOfBranch(g); console.log(p.sha === g.addedBy('$F/plan.md') && p.text === g.versionAt('$F/plan.md', g.lastChangedBy('$F/plan.md')))")" true
report "SC-AK-2330 — planTextAt: начало работы прежнее, текст — последней правки" \
    "$(node_in "$(open_git) const a = (await import('$ASSETS/task-flow/source/plan-text.mjs')).planTextAt(g, '$F'); console.log(a.base === '$BASE', a.sha === '$(in_r git rev-parse HEAD)', /Второй шаг/.test(a.text), a.edited)")" 'true true true false'
in_r git rm -rq "$F" && mkdir -p "$R/docs/archive" && printf 'запись\n' >"$R/docs/archive/RT-1.md" && commit 'docs: папка разобрана'
report "SC-AK-2330 — после разбора папки текст плана — последней правки" \
    "$(node_in "$(open_git) console.log(/Второй шаг/.test((await import('$ASSETS/task-flow/source/plan-text.mjs')).planTextAt(g, '$F').text))")" true

suite_result "отметку держит текст плана"
