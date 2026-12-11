#!/usr/bin/env bash
# Сценарии SC-AK-2322…SC-AK-2332 и SC-AK-2339: отметку одобрения держит текст плана. Ход работы, разбор, новая
# сессия и перебазирование её не снимают; снимает только правка plan.md.
#
# Дерево с главной веткой и веткой задачи строится во временной папке. Отметка судится тем же
# `approvalFault`, что зовут измеритель и проверки шагов.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "отметку держит текст плана"

TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
unset RT_FLOW_ENGINE RT_FLOW_TRANSCRIPT RT_FLOW_TASKS_DIR FORCE_COLOR
# Под nx node красит console.log булевых значений, и сравнение строк ломается.
export NO_COLOR=1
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
report "SC-AK-2326 — ответ отметки не одобряет план задачи — не держит" "$(fault "{ planSha256: '$HT', answer: 'Одобряю план RT-2' }" | grep -c 'approves no plan of the task')" 1
report "SC-AK-2325 — отметка с отпечатком без пути плана — не держит" "$(fault "{ planSha256: '$HT', planPath: undefined }" | grep -c 'names no path of the plan')" 1

# --- SC-AK-2329 — перебазирование ------------------------------------------------------------------------
in_r git checkout -q main && printf 'x\n' >"$R/main.txt" && commit 'chore: главная ушла вперёд'
in_r git update-ref refs/remotes/origin/main HEAD && in_r git checkout -q "$BR" && in_r "${G[@]}" rebase -q main
report "SC-AK-2329 — ветка перебазирована, текст плана тот же — держит" "$([ "$(in_r git rev-parse HEAD)" != "$BASE" ] && fault "$MARK")" holds
printf '[{"branch":"%s","plan":"%s","planPath":"%s/plan.md"}]\n' "$BR" "$BASE" "$F" >"$R/$LEGACY"
report "SC-AK-2329 — старая отметка из списка после перебазирования — держит" "$(fault '{ planPath: undefined }')" holds
rm -f "$R/$LEGACY"
BASE="$(in_r git rev-parse HEAD)"
red() { (cd "$R" && RT_FLOW_RECORDS_HOME="$TMP/records" RT_FLOW_TRANSCRIPT="$TMP/x.jsonl" node "$CHECKS/task-flow-script.mjs" plan-red 2>&1); }
printf '    2. Второй шаг\n' >>"$R/$F/plan.md"
OUT="$(red)"
report "SC-AK-2329 — plan-red при правке на диске — отказ с ходом, проверки не идут" "$(printf '%s' "$OUT" | grep -c 'commit the edit of the plan')/$(printf '%s' "$OUT" | grep -c '^1\.1 ')" 1/0
reset_to "$BASE"
printf 'готово\n' >"$R/out.txt" && commit 'feat: шаг 1.1 сделан'
printf '    2. Второй шаг\n       Check: `cat out.txt 2>/dev/null` → `готово`\n' >>"$R/$F/plan.md" && commit 'docs: план правлен'

# --- SC-AK-2339 — plan-red после закоммиченной правки: дерево начала работы, итоги по отпечатку -----------
report "SC-AK-2339 — plan-red после закоммиченной правки при сделанном шаге — красный на дереве начала работы" "$(red | grep -cE '^1\.[12] red')" 2
APPROVAL="$R/$(in_r git rev-parse --git-common-dir)/rt-kit/approval/$BR.json"
mkdir -p "$(dirname "$APPROVAL")"
red_mark() { printf '{"answer":"Одобряю план RT-1","planSha256":"%s","red":{"1.1":"exit 1, ","1.2":"exit 1, "}}\n' "$1" >"$APPROVAL"; }
red_mark "$(text_hash)"
report "SC-AK-2339 — метка того же текста — итоги прежней метки, проверки не идут" "$(red | grep -c 'red by the mark of this plan text')" 1
red_mark "$HT"
report "SC-AK-2339 — метка прежнего текста — новый текст запускается целиком" "$(red | grep -cE '^1\.[12] red')" 2
rm -f "$APPROVAL"


# --- SC-AK-2330 — читатели плана берут новый текст и прежнее начало работы ---------------------------------
open_git() { echo "const g = (await import('$ASSETS/task-flow/source/git.mjs')).open();"; }
report "SC-AK-2330 — git.lastChangedBy и planOfBranch дают один коммит текста" \
    "$(node_in "$(open_git) const { planOfBranch } = await import('$CHECKS/flow-plan-of.mjs'); const p = planOfBranch(g); console.log(p.sha === g.addedBy('$F/plan.md') && p.text === g.versionAt('$F/plan.md', g.lastChangedBy('$F/plan.md')))")" true
report "SC-AK-2330 — planTextAt: начало работы прежнее, текст — последней правки" \
    "$(node_in "$(open_git) const a = (await import('$ASSETS/task-flow/source/plan-text.mjs')).planTextAt(g, '$F'); console.log(a.base === '$BASE', a.sha === '$(in_r git rev-parse HEAD)', /Второй шаг/.test(a.text), a.edited)")" 'true true true false'
in_r git rm -rq "$F" && mkdir -p "$R/docs/archive" && printf 'запись\n' >"$R/docs/archive/RT-1.md" && commit 'docs: папка разобрана'
report "SC-AK-2330 — после разбора папки текст плана — последней правки" \
    "$(node_in "$(open_git) console.log(/Второй шаг/.test((await import('$ASSETS/task-flow/source/plan-text.mjs')).planTextAt(g, '$F').text))")" true

# --- SC-AK-2330 — измерители выходов 5, 6 и 8 читают текст последней правки -----------------------------
MEAS="$(cd "$TMP" && A="$ASSETS" node --input-type=module 2>&1 <<'JS'
const A = process.env.A;
const { gitDouble, treeDouble, marksDouble, recordsDouble, placed } = await import(`${A}/../tests/flow-doubles.mjs`);
const { buildModel } = await import(`${A}/checks/flow-model.mjs`);
const steps = (await import(`${A}/task-flow/source/steps.mjs`)).open();
const [plan, progress, footprint] = await Promise.all(['plan', 'progress', 'footprint'].map((m) => import(`${A}/task-flow/measure/${m}.mjs`)));
const model = buildModel(`${A}/task-flow/flow.js`);
const B = 'RT-1-x', F = `docs/tasks/${B}`;
const { of: folderOf } = await import(`${A}/task-flow/source/folder.mjs`);
const over = (git, tree) => ({ git, tree, folder: folderOf(git, tree) });
const run = (cap, spec) => String(cap({ ...over(gitDouble({ branch: B, ...spec }), treeDouble(spec.tree)), marks: marksDouble({ branch: B, ...spec }), records: recordsDouble(spec.answers, spec.approval), steps, design: { decisions: (t) => t } })({ words: model.words, expect: model.expect }));
const P = (path, two, form) => `# План\n\n**Task:** RT-1 · **Branch:** ${B}\n**Behaviour:** unchanged — правка правил\n\n## След задачи\n\n| Что | Где |\n| --- | --- |\n| Rules (правится) | \`${path}\` |\n\n## Этапы\n\n### 1. Первый\n\n- **Шаги:**\n    1. Сделать раз\n       Проверка: \`echo 1\` → \`1\`\n    2. ${two}\n       Проверка: \`true\` → ${form}\n`;
const c = (more = {}) => [{ sha: 'p', files: { [`${F}/plan.md`]: P('docs/rules/a.md', 'Сделать два', 'примерно ноль') } }, { sha: 'q', files: { [`${F}/plan.md`]: P('docs/rules/c.md', 'Сделать 2', 'exit 0'), ...more } }];
const design = await import(`${A}/task-flow/measure/design.mjs`);
const { open: openDesign } = await import(`${A}/task-flow/source/design.mjs`);
const D = (place) => `# План\n\n## Решение\n\n| Часть | Что выбрано |\n| --- | --- |\n| Модули | \`a/b.mjs:${place}\` — читает |\n\n## Task footprint\n\n| What | Where |\n| --- | --- |\n| Code (правится) | \`a/b.mjs\` |\n`;
const designed = gitDouble({ branch: B, commits: [{ sha: 'p', files: { [`${F}/plan.md`]: D('one') } }, { sha: 'q', files: { [`${F}/plan.md`]: D('two'), 'a/b.mjs': 'export function two() {\n}\n' } }] });
console.log([
    design.held({ git: designed, folder: designed.taskFolder, design: openDesign(), coupling: { from: () => ({ answered: false, problems: [], now: new Map() }) } })(),
    run(plan.approved, { commits: c(), approval: placed('Одобряю план RT-1', 'p') }),
    run(progress.mirrors, { commits: c({ [`${F}/progress.md`]: '# Ход\n\n## Шаги\n\n- [>] 1.1 Сделать раз\n- [ ] 1.2 Сделать 2\n' }) }),
    run(footprint.touched, { commits: [...c(), { sha: 'z', files: { 'docs/rules/c.md': 'новое' } }] }),
].join(' '));
JS
)"
report "SC-AK-2330 — выход 8 и выходы 5, 6 судят решение, формы, шаги и след последней правки плана" "$MEAS" 'true true true true'

# --- SC-AK-2332 — строка замены, написанная до правки плана, новый текст не перекрывает -------------------
ST="$TMP/stale"
(
    git -c init.defaultBranch=main init -q "$ST" && cd "$ST" || exit 1
    "${G[@]}" commit -q --allow-empty -m start && git update-ref refs/remotes/origin/main HEAD
    git checkout -q -b RT-6-stale && mkdir -p docs/tasks/RT-6-stale
    printf '# Plan\n\n## Stages\n\n### 1. Первый\n\n- **Steps:**\n    1. Сказать\n       Check: `echo раз` → `раз`\n    2. Прочесть\n       Check: `cat absent.txt 2>/dev/null` → `нет`\n' >docs/tasks/RT-6-stale/plan.md
    printf '# Progress\n\n## Steps\n\n- [>] 1.1 Сказать\n- [ ] 1.2 Прочесть\n\n## Decisions\n\n- **Check of step 1.1 replaced:** `echo три` → `три`\n' >docs/tasks/RT-6-stale/progress.md
    git add -A && "${G[@]}" commit -q -m plan
    sed -i.bak 's/раз/два/g' docs/tasks/RT-6-stale/plan.md && rm -f docs/tasks/RT-6-stale/plan.md.bak
    git add -A && "${G[@]}" commit -q -m edit
)
step_of() { (cd "$ST" && node "$CHECKS/task-flow-script.mjs" step "${1:-1.1}" 2>&1); }
in_st() { (cd "$ST" && node --input-type=module -e "$(open_git) $1" 2>&1); }
report "SC-AK-2332 — после закоммиченной правки плана прежняя строка замены не действует" "$(step_of)" 'ожидалось `два` · получено два · совпало'
report "SC-AK-2332 — этап не мерит заново сделанный шаг, которому прежняя строка не в счёт" "$(step_of 1 | tail -1)" 'stage 1: measured 1, matched 0, left open 0'
report "SC-AK-2332 — действующий план без прежней строки замены" \
    "$(in_st "console.log(/echo три/.test((await import('$ASSETS/task-flow/source/plan-text.mjs')).planOf(g, 'docs/tasks/RT-6-stale').text))")" false
cp "$ST/docs/tasks/RT-6-stale/plan.md" "$TMP/plan.keep" && sed -i.bak 's/$/  /' "$ST/docs/tasks/RT-6-stale/plan.md"
report "SC-AK-2323 — пробелы в конце строк plan.md — не правка для проверки шагов" \
    "$(in_st "const s = await import('$CHECKS/flow-plan-of.mjs'); console.log(s.changedSincePlan(g, s.planOfBranch(g)).length)")" 0
cp "$TMP/plan.keep" "$ST/docs/tasks/RT-6-stale/plan.md" && rm -f "$ST/docs/tasks/RT-6-stale/plan.md.bak"
printf -- '- **Check of step 1.1 replaced:** `echo три` → `три`\n' >>"$ST/docs/tasks/RT-6-stale/progress.md"
report "SC-AK-2332 — та же строка, написанная заново после правки, действует" "$(step_of)" 'ожидалось `три` · получено три · совпало'
printf -- '- **Check of step 1.1 replaced:** `echo четыре` → `четыре`\n' >>"$ST/docs/tasks/RT-6-stale/progress.md"
report "SC-AK-2332 — строка замены после правки плана действует" "$(step_of)" 'ожидалось `четыре` · получено четыре · совпало'

# Правка одного шага не трогает замену другого; замена в коммите правки плана написана для нового текста.
S2="$TMP/stale2"
P2=docs/tasks/RT-6-two
(
    git -c init.defaultBranch=main init -q "$S2" && cd "$S2" || exit 1
    "${G[@]}" commit -q --allow-empty -m start && git update-ref refs/remotes/origin/main HEAD
    git checkout -q -b RT-6-two && mkdir -p "$P2"
    printf '# Plan\n\n## Stages\n\n### 1. Первый\n\n- **Steps:**\n    1. Сказать\n       Check: `echo раз` → `раз`\n    2. Прочесть\n       Check: `cat two.txt 2>/dev/null` → `два`\n' >"$P2/plan.md"
    printf '# Progress\n\n## Steps\n\n- [>] 1.1 Сказать\n- [ ] 1.2 Прочесть\n\n## Decisions\n\n' >"$P2/progress.md"
    git add -A && "${G[@]}" commit -q -m plan
    printf -- '- **Check of step 1.2 replaced:** `echo два` → `два`\n' >>"$P2/progress.md" && git add -A && "${G[@]}" commit -q -m replace
    sed -i.bak 's/echo раз` → `раз/echo три` → `три/' "$P2/plan.md" && rm -f "$P2/plan.md.bak" && git add -A && "${G[@]}" commit -q -m edit
)
step2() { (cd "$S2" && node "$CHECKS/task-flow-script.mjs" step "$1" 2>&1); }
report "SC-AK-2332 — правка проверки 1.1 не снимает замену 1.2" "$(step2 1.2)" 'ожидалось `два` · получено два · совпало'
(
    cd "$S2" && sed -i.bak 's/echo три` → `три/cat new.txt 2>\/dev\/null` → `ещё/' "$P2/plan.md" && rm -f "$P2/plan.md.bak"
    printf -- '- **Check of step 1.1 replaced:** `echo ещё` → `ещё`\n' >>"$P2/progress.md" && git add -A && "${G[@]}" commit -q -m edit2
)
report "SC-AK-2332 — замена в одном коммите с правкой плана действует" "$(step2 1.1)" 'ожидалось `ещё` · получено ещё · совпало'
(
    cd "$S2" && printf -- '- **Check of step 1.1 replaced:** `echo ещё` → `ещё`\n' >>"$P2/progress.md" && git add -A && "${G[@]}" commit -q -m dup
    sed -i.bak 's/new.txt 2>\/dev\/null` → `ещё/new.txt 2>\/dev\/null` → `пять/' "$P2/plan.md" && rm -f "$P2/plan.md.bak" && git add -A && "${G[@]}" commit -q -m expected
)
report "SC-AK-2332 — правка только ожидаемого снимает обе копии прежней строки" "$(step2 1.1 | grep -c 'ожидалось `пять`.*не совпало')" 1
(cd "$S2" && sed -i.bak 's/two.txt/second.txt/' "$P2/plan.md" && rm -f "$P2/plan.md.bak" && git add -A && "${G[@]}" commit -q -m other)
report "SC-AK-2332 — следующая правка другого шага не возвращает прежнюю строку" "$(step2 1.1 | grep -c 'ожидалось `пять`.*не совпало')" 1


# --- SC-AK-2331 — шаг судит plan.md по тексту плана, разбор растёт ----------------------------------------
W="$TMP/work"
WB=RT-7-work
WF="docs/tasks/$WB"
(
    git -c init.defaultBranch=main init -q "$W" && cd "$W" || exit 1
    "${G[@]}" commit -q --allow-empty -m start && git update-ref refs/remotes/origin/main HEAD
    git checkout -q -b "$WB" && mkdir -p "$WF"
    printf '# Plan\n\n## Stages\n\n### 1. Первый\n\n- **Steps:**\n    1. Сказать\n       Check: `echo раз` → `раз`\n' >"$WF/plan.md"
    printf '# Grill\n\n> просьба\n' >"$WF/grill.md"
    printf '# Progress\n\n## Steps\n\n- [>] 1.1 Сказать\n' >"$WF/progress.md"
    git add -A && "${G[@]}" commit -q -m plan
)
wstep() { (cd "$W" && node "$CHECKS/task-flow-script.mjs" step 1.1 2>&1); }
printf 'новое\n' >>"$W/$WF/grill.md"
report "SC-AK-2331 — разбор правлен на диске — шаг не отказан" "$(wstep | grep -c 'differs from')" 0
(cd "$W" && git add -A && "${G[@]}" commit -q -m grill)
report "SC-AK-2331 — правка разбора закоммичена — шаг не отказан" "$(wstep | grep -c 'differs from')" 0
cp "$W/$WF/plan.md" "$TMP/work-plan.keep" && printf 'x\n' >>"$W/$WF/plan.md"
report "SC-AK-2331 — plan.md правлен без коммита — шаг отказан, назван plan.md" "$(wstep | grep -c "differs from the commit of the plan: $WF/plan.md")" 1
rm -f "$W/$WF/plan.md"
report "SC-AK-2331 — plan.md удалён без коммита — шаг отказан" "$(wstep | grep -c "differs from the commit of the plan: $WF/plan.md")" 1
sed 's/раз/два/g' "$TMP/work-plan.keep" >"$W/$WF/plan.md" && (cd "$W" && git add -A && "${G[@]}" commit -q -m edit)
report "SC-AK-2331 — правка plan.md закоммичена — шаг мерит новую проверку" "$(wstep | grep -c 'ожидалось `два` · получено два · совпало')" 1

suite_result "отметку держит текст плана"
