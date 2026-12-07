#!/usr/bin/env bash
# Сценарии SC-AK-2154…SC-AK-2169, SC-AK-2173, SC-AK-2180…SC-AK-2182, SC-AK-2406…SC-AK-2409: файлы ветки у одобренного плана. Каждый файл ветки вне служебных каталогов
# назван следом или строкой Modules плана коммита плана; ветка без плана с кодом отказана; ветка эпика
# принимает код только слиянием задачи в рамках её плана; `qa-engineer` сверяет дифф с планом.
#
# Деревья строятся во временной папке. Метку одобрения и путь ревью подставляет контекст вызова: их
# источники — записи сессии и команда дерева — проверены своими наборами.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "план и ветка"

TMP="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
export TMPDIR="$TMP/"
G=(git -c user.name=t -c user.email=t@t -c commit.gpgsign=false)
DRIFT="$CHECKS/plan-drift.mjs"

# План задачи: след называет `src/a.mjs` и копию из пакета, каталог `lib/` и маска ничего не называют.
plan_text() {
    cat <<EOF
# Plan

**Task:** $1 · **Branch:** $2
${3:-}

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | \`src/b.mjs:run\` — запуск |
| Budget | \`src/a.mjs\` up to 4 lines; new code files: 0; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Code (правится) | \`src/a.mjs\`, \`projects/agent-kit/assets/hooks/x.sh\`, \`lib/\`, \`src/*.js\`, \`b.mjs\`${FOOT:-} |
EOF
}

# Дерево: главная с базовыми файлами, ветка задачи с коммитом плана.
tree() {
    mkdir -p "$1/src" "$1/lib" && cd "$1" || exit 1
    git init -q -b main
    printf 'a\n' >src/a.mjs && printf 'b\n' >src/b.mjs && printf 'old\n' >src/old.mjs && printf 'd\n' >lib/d.mjs
    git add -A && "${G[@]}" commit -qm base && git update-ref refs/remotes/origin/main HEAD
    git checkout -qb "$2" && mkdir -p "docs/tasks/$2"
    plan_text "${2%%-[a-z]*}" "$2" "${3:-}" >"docs/tasks/$2/plan.md"
    printf '# Progress\n\n## Decisions along the way\n' >"docs/tasks/$2/progress.md"
    git add -A && "${G[@]}" commit -qm plan
}
# Вердикт команды: $1 — дерево, $2 — метка держится, $3 — путь полный, дальше — аргументы команды.
drift() {
    local root="$1" holds="$2" full="$3"
    shift 3
    (cd "$root" && node --input-type=module -e "
const { runDriftCommand } = await import('$DRIFT');
const out = runDriftCommand('plan-drift-call', process.argv.slice(1), { root: process.cwd(), holds: () => $holds, pathFull: () => $full, records: () => [] });
console.log(out.lines.join('\n'));" -- "$@" 2>&1)
}
field() { printf '%s' "$1" | tail -1 | jq -r "$2" 2>/dev/null || echo 'не JSON'; }
names() { printf '%s' "$1" | tail -1 | jq -r '.text // ""' 2>/dev/null | grep -qF -- "$2" && echo названо || echo 'не названо'; }
commit_all() { git add -A && "${G[@]}" commit -qm "$1"; }

# --- SC-AK-2154 — файл, названный планом, проходит ---------------------------------------------------
R="$TMP/t1"
(tree "$R" RT-1-probe)
(cd "$R" && printf 'a2\n' >src/a.mjs && printf 'b2\n' >src/b.mjs && commit_all code)
out="$(drift "$R" true false)"
report "SC-AK-2154 — след и Modules называют файлы — проход" "$(field "$out" .refuse)" false

# --- SC-AK-2155 — файл вне плана отказан по имени ----------------------------------------------------
(cd "$R" && printf 'c\n' >src/c.mjs && printf 'd2\n' >lib/d.mjs && printf 'j\n' >src/j.js && commit_all more)
out="$(drift "$R" true false)"
report "SC-AK-2155 — файл вне плана — отказ" "$(field "$out" .refuse)" true
report "SC-AK-2155 — отказ называет файл" "$(names "$out" src/c.mjs)" названо
report "SC-AK-2155 — каталог следа файла не называет" "$(names "$out" lib/d.mjs)" названо
report "SC-AK-2155 — маска следа файла не называет" "$(names "$out" src/j.js)" названо

# --- SC-AK-2413 — отказ печатает форму, которую читает план; при держащей отметке окна не шлёт -----------
form="$(printf '%s' "$out" | tail -1 | jq -r .text | sed -n 's/.*«\(- \*\*Файл добавлен:\*\* `<путь>` — <причина>\)».*/\1/p')"
report "SC-AK-2413 — отказ о файле вне плана печатает форму строки" "$(printf '%s' "$form" | grep -c 'Файл добавлен')" 1
report "SC-AK-2413 — при держащей отметке отказ не шлёт к окну" "$(names "$out" 'plan-window')" 'не названо'
(cd "$R" && for f in src/c.mjs lib/d.mjs src/j.js; do printf '%s\n' "$form" | sed "s#<путь>#$f#; s#<причина>#помощник разбора#" >>docs/tasks/RT-1-probe/progress.md; done && commit_all added)
out="$(drift "$R" true false)"
report "SC-AK-2413 — строка в напечатанной форме снимает отказ" "$(field "$out" .refuse)" false

# --- SC-AK-2182 — файл корня назван планом по имени ---------------------------------------------------
R="$TMP/t20"
(FOOT=', `package.json`, `.npmrc`, `delivery`' tree "$R" RT-20-root)
(cd "$R" && printf '{}\n' >package.json && printf 'x\n' >.npmrc && printf 'b2\n' >src/b.mjs && commit_all root)
out="$(drift "$R" true false)"
report "SC-AK-2182 — package.json и .npmrc названы следом — проход" "$(field "$out" .refuse)" false
(cd "$R" && printf 'd\n' >delivery && printf 'n\n' >index.ts && mkdir -p sub && printf 'p\n' >sub/package.json && commit_all bare)
out="$(drift "$R" true false)"
report "SC-AK-2182 — голое слово без расширения файла не называет" "$(names "$out" delivery)" названо
report "SC-AK-2182 — имя корня не называет вложенный файл" "$(names "$out" sub/package.json)" названо
R="$TMP/t21"
(tree "$R" RT-21-root)
(cd "$R" && printf '{}\n' >package.json && commit_all root)
out="$(drift "$R" true false)"
report "SC-AK-2182 — файл корня без имени в плане — отказ" "$(names "$out" 'файлы вне плана: package.json')" названо

# --- SC-AK-2156 — удалённый, неотслеживаемый и переименованный файл -----------------------------------
R="$TMP/t2"
(tree "$R" RT-2-probe)
(cd "$R" && git rm -q src/old.mjs && git mv src/a.mjs src/z.mjs && commit_all moves && mkdir -p tmp && printf 'u\n' >tmp/u.mjs)
out="$(drift "$R" true false)"
report "SC-AK-2156 — удалённый файл назван" "$(names "$out" src/old.mjs)" названо
report "SC-AK-2156 — новое имя переименования названо" "$(names "$out" src/z.mjs)" названо

# --- SC-AK-2415 — файл вне истории не файл ветки; добавленный в индекс и отслеживаемый названы -----------
report "SC-AK-2415 — неотслеживаемый файл вне плана не назван" "$(names "$out" tmp/u.mjs)" 'не названо'
(cd "$R" && printf 'i\n' >tmp/i.mjs && git add tmp/i.mjs && printf 'b2\n' >src/b.mjs)
out="$(drift "$R" true false)"
report "SC-AK-2415 — добавленный в индекс без коммита назван" "$(names "$out" tmp/i.mjs)" названо
report "SC-AK-2415 — правка отслеживаемого без коммита судится по плану" "$(names "$out" src/b.mjs)" 'не названо'
R="$TMP/t2u"
(tree "$R" RT-22-probe)
(cd "$R" && mkdir -p tmp && printf 'u\n' >tmp/draft.mjs)
out="$(drift "$R" true false)"
report "SC-AK-2415 — черновик вне истории ветку не держит" "$(field "$out" .refuse)" false

# --- SC-AK-2157 — копия из пакета названа своим ресурсом ---------------------------------------------
R="$TMP/t3"
(tree "$R" RT-3-probe)
(cd "$R" && mkdir -p projects/agent-kit/assets/hooks .claude/hooks &&
    printf '#!/usr/bin/env bash\n' >projects/agent-kit/assets/hooks/x.sh &&
    printf '#!/usr/bin/env bash\n# rt-kit v0.1.0 · hooks/x.sh · abc\n' >.claude/hooks/x.sh &&
    printf '#!/usr/bin/env bash\n# rt-kit v0.1.0 · hooks/y.sh · abc\n' >.claude/hooks/y.sh && commit_all copies)
out="$(drift "$R" true false)"
report "SC-AK-2157 — копия названного ресурса проходит" "$(names "$out" .claude/hooks/x.sh)" 'не названо'
report "SC-AK-2157 — копия неназванного ресурса отказана" "$(names "$out" .claude/hooks/y.sh)" названо

# --- SC-AK-2158 — служебные каталоги проходят --------------------------------------------------------
R="$TMP/t4"
(tree "$R" RT-4-probe)
(cd "$R" && mkdir -p docs/archive docs/plans .claude/rt-kit/postmortems &&
    printf 'r\n' >docs/archive/r.md && printf 'p\n' >docs/plans/p.md && printf 'x\n' >.claude/rt-kit/proposals.md &&
    printf 'm\n' >.claude/rt-kit/postmortems/m.md && printf 'n\n' >>docs/tasks/RT-4-probe/progress.md && commit_all docs)
out="$(drift "$R" true false)"
report "SC-AK-2158 — служебные каталоги — проход" "$(field "$out" .refuse)" false

# --- SC-AK-2159 — ветка без плана с кодом отказана ---------------------------------------------------
R="$TMP/t5"
(tree "$R" RT-5-probe)
for b in RT-6-noplan fix-noplan; do
    (cd "$R" && git checkout -q main && git checkout -qb "$b" && printf 'c\n' >src/c.mjs && commit_all "$b")
    out="$(drift "$R" true false)"
    report "SC-AK-2159 — $b без плана — отказ" "$(names "$out" 'план не одобрен')" названо
done
(cd "$R" && git checkout -q main && printf 'c\n' >src/c.mjs && commit_all main)
out="$(drift "$R" true false)"
report "SC-AK-2159 — главная не судится" "$(field "$out" .refuse)" false
(cd "$R" && git checkout -qb fix-texts && mkdir -p docs/specs && printf 'r\n' >README.md && printf 's\n' >docs/specs/x.md && commit_all texts)
out="$(drift "$R" true false)"
report "SC-AK-2159 — без плана правка одних текстов — отказ" "$(names "$out" README.md)/$(names "$out" docs/specs/x.md)" "названо/названо"

# --- SC-AK-2160 — метка не держится ------------------------------------------------------------------
R="$TMP/t6"
(tree "$R" RT-7-probe)
(cd "$R" && printf 'a2\n' >src/a.mjs && commit_all code)
out="$(drift "$R" false false)"
report "SC-AK-2160 — метка не держится — отказ" "$(names "$out" 'план изменён после одобрения: роли пути читают')" названо
report "SC-AK-2413 — метка не держится — отказ называет окно и plan-ask-guard с его ходом" \
    "$(names "$out" 'plan-window')/$(names "$out" 'plan-ask-guard пропускает окно только после этих чтений')" 'названо/названо'
R="$TMP/t6b"
(tree "$R" RT-17-probe)
(cd "$R" && printf 'r\n' >README.md && commit_all readme)
out="$(drift "$R" false false)"
report "SC-AK-2160 — правка одного .md при метке, что не держится, — отказ" "$(names "$out" 'план изменён после одобрения')" названо

# --- SC-AK-2161 — лёгкий план с диффом полного пути --------------------------------------------------
R="$TMP/t7"
(tree "$R" RT-8-probe '**Path:** лёгкий')
(cd "$R" && printf 'a2\n' >src/a.mjs && commit_all code)
out="$(drift "$R" true true)"
report "SC-AK-2161 — лёгкий план, дифф полного пути — отказ" "$(names "$out" 'лёгкий план, дифф полного пути')" названо
report "SC-AK-2416 — первым ходом названа правка plan.md на полный путь" \
    "$(printf '%s' "$out" | tail -1 | jq -r .text | grep -c 'полного пути: сначала правка plan.md на полный путь и её коммит, затем роли')" 1
out="$(drift "$R" true false)"
report "SC-AK-2161 — лёгкий план, лёгкий дифф — проход" "$(field "$out" .refuse)" false

# --- SC-AK-2162 — файл сверх бюджета -----------------------------------------------------------------
R="$TMP/t8"
(tree "$R" RT-9-probe)
(cd "$R" && printf '1\n2\n3\n4\n5\n6\n' >src/a.mjs && commit_all grow)
out="$(drift "$R" true false)"
report "SC-AK-2162 — рост сверх Budget — отказ" "$(names "$out" 'src/a.mjs: 6 строк, бюджет 4')" названо
(cd "$R" && printf '\n- **Превышение бюджета `src/a.mjs`:** 6 строк вместо 4, файл несёт шесть случаев.\n' >>docs/tasks/RT-9-probe/progress.md && commit_all overrun)
out="$(drift "$R" true false)"
report "SC-AK-2162 — пункт превышения поднимает бюджет — проход" "$(field "$out" .refuse)" false
R="$TMP/t8b"
(tree "$R" RT-19-probe)
(cd "$R" && sed -i.bak 's/`src\/a.mjs` up to 4 lines/`src\/a.mjs` plus 2/' docs/tasks/RT-19-probe/plan.md && rm docs/tasks/RT-19-probe/plan.md.bak &&
    git add -A && "${G[@]}" commit -q --amend --no-edit && printf '1\n2\n3\n' >src/a.mjs && commit_all grow)
out="$(drift "$R" true false)"
report "SC-AK-2162 — рост ровно на plus N — проход" "$(field "$out" .refuse)" false
(cd "$R" && printf '1\n2\n3\n4\n' >src/a.mjs && commit_all more)
out="$(drift "$R" true false)"
report "SC-AK-2162 — рост сверх plus N — отказ" "$(names "$out" 'src/a.mjs: 4 строк, бюджет 3')" названо

# --- SC-AK-2163 — строка «Файл добавлен» расширяет след, отметка держится ------------------------------
R="$TMP/t9"
(tree "$R" RT-10-probe)
(cd "$R" && printf 'c\n' >src/c.mjs && commit_all code)
HP="$(cd "$R" && node --input-type=module -e "const g = (await import('$ASSETS/task-flow/source/git.mjs')).open(); console.log((await import('$ASSETS/task-flow/source/plan-text.mjs')).planTextAt(g, 'docs/tasks/RT-10-probe')?.hash)")"
before="$(cd "$R" && node --input-type=module -e "const { planHash, effectivePlan } = await import('$ASSETS/task-flow/source/plan-text.mjs'); const fs = await import('node:fs'); console.log(planHash(effectivePlan(fs.readFileSync('docs/tasks/RT-10-probe/plan.md','utf8'), fs.readFileSync('docs/tasks/RT-10-probe/progress.md','utf8'))))")"
(cd "$R" && printf -- '- **Файл добавлен:** src/c.mjs — нужен для разбора\n' >>docs/tasks/RT-10-probe/progress.md)
after="$(cd "$R" && node --input-type=module -e "const { planHash, effectivePlan } = await import('$ASSETS/task-flow/source/plan-text.mjs'); const fs = await import('node:fs'); console.log(planHash(effectivePlan(fs.readFileSync('docs/tasks/RT-10-probe/plan.md','utf8'), fs.readFileSync('docs/tasks/RT-10-probe/progress.md','utf8'))))")"
report "SC-AK-2163 — строка «Файл добавлен» входит в действующий план" "$([ "$before" != "$after" ] && echo сменился || echo тот же)" сменился
out="$(drift "$R" true false)"
report "SC-AK-2163 — добавленный файл назван планом" "$(field "$out" .refuse)" false
# Отметка на отпечаток plan.md, снятый до строки: проверка отметки движка после строки.
: >"$TMP/x.jsonl"
held="$(cd "$R" && node --input-type=module -e "
const { approvalFault } = await import('$ASSETS/task-flow/source/records.mjs');
const mark = { answer: 'Одобряю план RT-10', place: { record: '$TMP/x.jsonl', uuid: 'u' }, planPath: 'docs/tasks/RT-10-probe/plan.md', planSha256: '$HP' };
console.log(approvalFault(mark, 'RT-10') === null)" 2>&1)"
report "SC-AK-2163 — после строки отметка держится, plan-drift-call не отказывает" "$held,$(field "$(drift "$R" "$held" false)" .refuse)" true,false

# --- SC-AK-2164 — слияние базы и правка внутри слияния -----------------------------------------------
R="$TMP/t10"
(tree "$R" RT-11-probe)
(cd "$R" && printf 'a-branch\n' >src/a.mjs && commit_all side &&
    git checkout -q main && printf 'm\n' >src/m.mjs && printf 'a-main\n' >src/a.mjs && commit_all main-side &&
    git update-ref refs/remotes/origin/main HEAD && git checkout -q RT-11-probe &&
    { "${G[@]}" merge -q --no-edit main >/dev/null 2>&1 || true; } && printf 'a-both\n' >src/a.mjs && git add -A && "${G[@]}" commit -qm merge-base --no-edit)
out="$(drift "$R" true false)"
report "SC-AK-2164 — файл влитой базы не судится" "$(names "$out" src/m.mjs)" 'не названо'
report "SC-AK-2164 — разрешение конфликта в файле обеих сторон — проход" "$(field "$out" .refuse)" false
(cd "$R" && git checkout -q main && printf 'm2\n' >src/m.mjs && commit_all main2 && git update-ref refs/remotes/origin/main HEAD &&
    git checkout -q RT-11-probe && "${G[@]}" merge -q --no-commit main >/dev/null 2>&1; printf 'e\n' >src/e.mjs && git add -A && "${G[@]}" commit -qm evil --no-edit)
out="$(drift "$R" true false)"
report "SC-AK-2164 — правка третьего файла внутри слияния — отказ" "$(names "$out" src/e.mjs)" названо

# --- SC-AK-2165 — ветка эпика: задачи до хука — история, после — по своим планам ----------------------
R="$TMP/t11"
(
    mkdir -p "$R/src" && cd "$R" && git init -q -b main && printf 'a\n' >src/a.mjs && commit_all base && git update-ref refs/remotes/origin/main HEAD
    git checkout -qb RT-20-epic && mkdir -p docs/plans && printf '# Эпик\n\n**Ветка эпика:** `RT-20-epic`\n' >docs/plans/e.md && commit_all epic
    task() { # $1 — ветка задачи, $2 — что назвать в следе, дальше — файлы правки
        local b="$1" named="$2"
        shift 2
        git checkout -q RT-20-epic && git checkout -qb "$b" && mkdir -p "docs/tasks/$b"
        plan_text "${b%%-[a-z]*}" "$b" | sed "s#\`src/a.mjs\`, #\`$named\`, #" >"docs/tasks/$b/plan.md" && commit_all plan
        for f in "$@"; do mkdir -p "$(dirname "$f")" && printf '%s\n' "$b" >"$f"; done
        commit_all code && git checkout -q RT-20-epic && "${G[@]}" merge -q --no-ff --no-edit "$b" -m "Merge branch '$b' into RT-20-epic"
    }
    task RT-21-old src/o.mjs src/o.mjs src/x.mjs
    task RT-22-hook .claude/hooks/plan-drift-stop.sh .claude/hooks/plan-drift-stop.sh
    task RT-23-late src/late.mjs src/late.mjs src/late-out.mjs
    # Задача добавила файл строкой хода работы и разобрала папку до слияния.
    git checkout -q RT-20-epic && git checkout -qb RT-24-added && mkdir -p docs/tasks/RT-24-added
    plan_text RT-24 RT-24-added | sed "s#\`src/a.mjs\`, #\`src/late.mjs\`, #" >docs/tasks/RT-24-added/plan.md && commit_all plan
    printf '# Progress\n\n## Decisions along the way\n\n- **Файл добавлен:** `src/extra.mjs` — нужен для случая\n' >docs/tasks/RT-24-added/progress.md
    printf 'e\n' >src/extra.mjs && commit_all code && git rm -rq docs/tasks/RT-24-added && commit_all archive
    git checkout -q RT-20-epic && "${G[@]}" merge -q --no-ff --no-edit RT-24-added -m "Merge branch 'RT-24-added' into RT-20-epic"
    printf 'own\n' >src/own.mjs && commit_all own
)
out="$(drift "$R" true false)"
report "SC-AK-2165 — задача до хука — история" "$(names "$out" RT-21)" 'не названо'
report "SC-AK-2165 — слияние, принёсшее хук, судится по плану задачи" "$(names "$out" RT-22)" 'не названо'
report "SC-AK-2165 — задача после хука вне плана — отказ с ключом" "$(names "$out" 'RT-23: src/late-out.mjs')" названо
report "SC-AK-2165 — файл по строке «Файл добавлен» хода работы задачи — проход" "$(names "$out" RT-24)" 'не названо'
report "SC-AK-2165 — собственный коммит с кодом — отказ" "$(names "$out" 'код эпика приходит слиянием задачи')" названо

# --- SC-AK-2180 — слияние кнопкой: задача по ключу в тексте слияния ----------------------------------
R="$TMP/t11b"
(
    mkdir -p "$R/src" && cd "$R" && git init -q -b main && printf 'a\n' >src/a.mjs && commit_all base && git update-ref refs/remotes/origin/main HEAD
    git checkout -qb RT-30-epic && mkdir -p docs/plans && printf '# Эпик\n\n**Ветка эпика:** `RT-30-epic`\n' >docs/plans/e.md && commit_all epic
    button() { # $1 — ветка задачи, $2 — текст слияния, $3 — что назвать в следе, дальше — файлы правки
        local b="$1" text="$2" named="$3"
        shift 3
        git checkout -q RT-30-epic && git checkout -qb "$b" && mkdir -p "docs/tasks/$b"
        plan_text "${b%%-[a-z]*}" "$b" | sed "s#\`src/a.mjs\`, #\`$named\`, #" >"docs/tasks/$b/plan.md" && commit_all plan
        for f in "$@"; do mkdir -p "$(dirname "$f")" && printf '%s\n' "$b" >"$f"; done
        commit_all code && git checkout -q RT-30-epic && "${G[@]}" merge -q --no-ff --no-edit "$b" -m "$text"
    }
    button RT-31-hook "Merge branch 'RT-31-hook' into RT-30-epic" .claude/hooks/plan-drift-stop.sh .claude/hooks/plan-drift-stop.sh
    button RT-32-inside "[RT-32] Задача в плане (#9)" src/in.mjs src/in.mjs
)
out="$(drift "$R" true false)"
report "SC-AK-2180 — слияние кнопкой в плане задачи — проход" "$(field "$out" .refuse)" false
(cd "$R" && git checkout -q RT-30-epic && git checkout -qb RT-33-outside && mkdir -p docs/tasks/RT-33-outside &&
    plan_text RT-33 RT-33-outside | sed "s#\`src/a.mjs\`, #\`src/ok.mjs\`, #" >docs/tasks/RT-33-outside/plan.md && commit_all plan &&
    printf 'x\n' >src/out.mjs && commit_all code && git checkout -q RT-30-epic && "${G[@]}" merge -q --no-ff --no-edit RT-33-outside -m "[RT-33] Задача мимо плана (#10)")
out="$(drift "$R" true false)"
report "SC-AK-2180 — слияние кнопкой мимо плана — отказ с ключом" "$(names "$out" 'RT-33: src/out.mjs')" названо
(cd "$R" && git checkout -q RT-30-epic && git checkout -qb RT-34-nokey && printf 'y\n' >src/nokey.mjs && commit_all code &&
    git checkout -q RT-30-epic && "${G[@]}" merge -q --no-ff --no-edit RT-34-nokey -m "Слияние без ключа (#11)")
out="$(drift "$R" true false)"
(cd "$R" && git checkout -q RT-30-epic && git checkout -qb RT-35-utf && mkdir -p docs/tasks/RT-35-utf &&
    plan_text RT-35 RT-35-utf | sed "s#\`src/a.mjs\`, #\`src/utf.mjs\`, #" >docs/tasks/RT-35-utf/plan.md && commit_all plan &&
    printf 'u\n' >src/utf.mjs && commit_all code && git checkout -q RT-30-epic && "${G[@]}" merge -q --no-ff --no-edit RT-35-utf -m "Fix UTF-8 handling (RT-35) (#12)")
utf="$(cd "$R" && git rev-parse --short=9 HEAD)"
report "SC-AK-2180 — чужое слово вида UTF-8 перед ключом — задача найдена" "$(names "$(drift "$R" true false)" "слияние $utf")" 'не названо'
report "SC-AK-2180 — слияние без ключа — отказ, как раньше" "$(names "$out" 'не называет задачу с планом')" названо

# Ветка эпика $2 в дереве $1 с хуком, влитым задачей $3: дальше её слияния судятся.
hooked_epic() {
    mkdir -p "$1/src" && cd "$1" && git init -q -b main && printf 'a\n' >src/a.mjs && commit_all base && git update-ref refs/remotes/origin/main HEAD
    git checkout -qb "$2" && mkdir -p docs/plans .claude/hooks "docs/tasks/$3" && printf '# Эпик\n\n**Ветка эпика:** `%s`\n' "$2" >docs/plans/e.md && commit_all epic
    git checkout -qb "$3" && plan_text "${3%%-[a-z]*}" "$3" | sed "s#\`src/a.mjs\`, #\`.claude/hooks/plan-drift-stop.sh\`, #" >"docs/tasks/$3/plan.md" && commit_all plan
    printf 'h\n' >.claude/hooks/plan-drift-stop.sh && commit_all code && git checkout -q "$2" && "${G[@]}" merge -q --no-ff --no-edit "$3" -m "[${3%%-[a-z]*}] Хук (#19)"
}
# Ветка задачи $1 от вершины $2, след называет $3, дальше — файлы правки.
side() {
    local b="$1" from="$2" named="$3"
    shift 3
    git checkout -q -b "$b" "$from" && mkdir -p "docs/tasks/$b"
    plan_text "${b%%-[a-z]*}" "$b" | sed "s#\`src/a.mjs\`, #\`$named\`, #" >"docs/tasks/$b/plan.md" && commit_all plan
    for f in "$@"; do printf '%s\n' "$b" >"$f"; done
    commit_all code
}

# --- SC-AK-2406 — влитая задача судится по последней версии плана, папка снята до слияния -----------
R="$TMP/t41"
(
    hooked_epic "$R" RT-60-epic RT-62-hook
    git checkout -qb RT-61-late && mkdir -p docs/tasks/RT-61-late
    plan_text RT-61 RT-61-late | sed "s#\`src/a.mjs\`, #\`src/p.mjs\`, \`src/r.mjs\`, #" >docs/tasks/RT-61-late/plan.md && commit_all plan
    plan_text RT-61 RT-61-late | sed "s#\`src/a.mjs\`, #\`src/p.mjs\`, \`src/q.mjs\`, #" >docs/tasks/RT-61-late/plan.md && commit_all plan2
    printf 'p\n' >src/p.mjs && printf 'q\n' >src/q.mjs && printf 'r\n' >src/r.mjs && printf 's\n' >src/s.mjs && commit_all code && git rm -rq docs/tasks/RT-61-late && commit_all archive
    git checkout -q RT-60-epic && "${G[@]}" merge -q --no-ff --no-edit RT-61-late -m "[RT-61] Поздний план (#30)"
)
out="$(drift "$R" true false)"
report "SC-AK-2406 — файл, добавленный правкой следа, не вне плана" "$(names "$out" src/q.mjs)" 'не названо'
report "SC-AK-2406 — файл только первой версии плана — вне плана" "$(names "$out" 'RT-61: src/r.mjs')" названо
report "SC-AK-2406 — файл вне обеих версий плана — вне плана, как прежде" "$(names "$out" src/s.mjs)" названо

# --- SC-AK-2407 — ветка задачи от слияния main, которого нет в ветке эпика на сервере ----------------
R="$TMP/t40"
(
    hooked_epic "$R" RT-50-epic RT-56-hook && git update-ref refs/remotes/origin/RT-50-epic HEAD
    git checkout -q main && printf 'm\n' >src/m.mjs && commit_all main2 && git update-ref refs/remotes/origin/main HEAD
    git checkout -q RT-50-epic && "${G[@]}" merge -q --no-ff --no-edit main -m "Merge main into RT-50-epic"
    side RT-51-fix RT-50-epic src/fix.mjs src/fix.mjs
)
report "SC-AK-2407 — файлы main и эпика не судятся планом задачи — проход" "$(field "$(drift "$R" true false)" .refuse)" false
(cd "$R" && side RT-52-bad RT-50-epic src/ok.mjs src/ok.mjs src/bad.mjs)
report "SC-AK-2407 — свой файл вне плана — отказ" "$(names "$(drift "$R" true false)" src/bad.mjs)" названо
(cd "$R" && git checkout -q -b RT-53-base origin/RT-50-epic && { "${G[@]}" merge -q --no-commit main >/dev/null 2>&1 || true; } &&
    printf 'e\n' >src/evil.mjs && git add -A && "${G[@]}" commit -qm evil-merge --no-edit && side RT-53-evil RT-53-base src/ev.mjs src/ev.mjs)
report "SC-AK-2407 — правка внутри слияния main — отказ" "$(names "$(drift "$R" true false)" src/evil.mjs)" названо
(cd "$R" && git checkout -q -b RT-55-feat origin/RT-50-epic && printf 'o\n' >src/other.mjs && commit_all feat &&
    git checkout -q -b RT-55-base origin/RT-50-epic && "${G[@]}" merge -q --no-ff --no-edit RT-55-feat -m "Merge RT-55-feat" &&
    side RT-55-other RT-55-base src/o5.mjs src/o5.mjs)
report "SC-AK-2407 — слияние ветки, которой нет в main, — не слияние main, её файл вне плана" "$(names "$(drift "$R" true false)" src/other.mjs)" названо

# --- SC-AK-2408 — слияние кнопкой ветки задачи, несущей слияние main --------------------------------
(cd "$R" && git checkout -q -B RT-50-epic origin/RT-50-epic &&
    for b in RT-51-fix RT-52-bad RT-53-evil; do "${G[@]}" merge -q --no-ff --no-edit "$b" -m "[${b%%-[a-z]*}] Задача (#20)" || exit 1; done &&
    git update-ref refs/remotes/origin/RT-50-epic HEAD)
out="$(drift "$R" true false)"
report "SC-AK-2408 — файлы main в слиянии кнопкой не вне плана задачи" "$(names "$out" src/m.mjs)" 'не названо'
report "SC-AK-2408 — задача в плане — проход" "$(names "$out" RT-51)" 'не названо'
report "SC-AK-2408 — свой файл вне плана — отказ с ключом" "$(names "$out" 'RT-52: src/bad.mjs')" названо
report "SC-AK-2408 — правка внутри слияния main — отказ" "$(names "$out" src/evil.mjs)" названо

# --- SC-AK-2409 — main прямо в ветку задачи поверх своего коммита — не слияние main ------------------
(cd "$R" && git checkout -q main && printf 'm3\n' >src/m3.mjs && commit_all main3 && git update-ref refs/remotes/origin/main HEAD &&
    side RT-54-sneak RT-50-epic src/ok4.mjs src/ok4.mjs src/sneak.mjs && "${G[@]}" merge -q --no-edit main >/dev/null)
report "SC-AK-2409 — свой файл под слиянием main на ветке задачи — отказ" "$(names "$(drift "$R" true false)" src/sneak.mjs)" названо
(cd "$R" && git checkout -q RT-50-epic && "${G[@]}" merge -q --no-ff --no-edit RT-54-sneak -m "[RT-54] Задача (#24)" &&
    git update-ref refs/remotes/origin/RT-50-epic HEAD)
report "SC-AK-2409 — после кнопки, ветка эпика на сервере на слиянии — отказ с ключом" "$(names "$(drift "$R" true false)" 'src/sneak.mjs')" названо

# --- SC-AK-2166 — ветка на сервере впереди проверки --------------------------------------------------
R="$TMP/t12"
(tree "$R" RT-12-probe)
(cd "$R" && printf 'c\n' >src/c.mjs && commit_all ahead && git update-ref refs/remotes/origin/RT-12-probe HEAD && git reset -q --hard HEAD~1)
out="$(drift "$R" true false)"
report "SC-AK-2166 — ветка на сервере впереди — отказ" "$(names "$out" 'ветка ушла мимо проверки')" названо

# --- SC-AK-2167 — ключ --branch судит названную ветку без выписки -------------------------------------
R="$TMP/t13"
(tree "$R" RT-13-probe)
(cd "$R" && git checkout -q main && git checkout -qb RT-14-other && mkdir -p docs/tasks/RT-14-other &&
    plan_text RT-14 RT-14-other >docs/tasks/RT-14-other/plan.md && commit_all plan && printf 'c\n' >src/c.mjs && commit_all code && git checkout -q RT-13-probe)
out="$(drift "$R" true false --branch RT-14-other)"
report "SC-AK-2167 — названная ветка судится по своему плану" "$(names "$out" src/c.mjs)" названо
report "SC-AK-2167 — выписка не сменилась" "$(cd "$R" && git branch --show-current)" RT-13-probe

# Отправка с записью `qa-engineer`: $1 — дерево, $2 — ответ роли (match, drift или none — роли нет),
# $3 — приставка перед командой чтения. Роль читает все части и кончает ответ строкой вердикта.
push_with() {
    (cd "$1" && node --input-type=module -e "
const { runDriftCommand } = await import('$DRIFT');
const ctx = { root: process.cwd(), holds: () => true, pathFull: () => false };
const first = runDriftCommand('plan-diff-read', [], ctx).lines;
const [, diff, hash, part] = first[0].split(' ');
const k = Number(part.split('/')[1]);
const calls = [];
for (let n = 1; n <= k; n += 1) calls.push({ command: '$3node tools/task-flow-script.mjs plan-diff-read --part ' + n, output: runDriftCommand('plan-diff-read', ['--part', String(n)], ctx).lines.join('\n') });
const records = '$2' === 'none' ? [] : [{ agentType: 'qa-engineer', finished: true, calls, answer: '${4-Сверено.\nCause removed: probe fixture — the run\n}PLAN-DIFF ' + diff + ' ' + hash + ' $2' }];
const out = runDriftCommand('plan-drift-call', ['--push'], { ...ctx, records: () => records });
console.log(out.code + ' ' + out.lines.join(' | '));" 2>&1)
}

# --- SC-AK-2168 — итог без сверки ролью отказан при отправке ---------------------------------------
R="$TMP/t14"
(tree "$R" RT-15-probe)
(cd "$R" && printf 'a2\n' >src/a.mjs && commit_all code)
read_out="$(cd "$R" && node --input-type=module -e "
const { runDriftCommand } = await import('$DRIFT');
const out = runDriftCommand('plan-diff-read', [], { root: process.cwd() });
console.log(out.lines.join('\n'));")"
report "SC-AK-2168 — чтение начинается строкой с отпечатками и частью" "$(printf '%s\n' "$read_out" | head -1 | grep -cE '^DIFF-SHA256 [0-9a-f]{64} [0-9a-f]{64} 1/1$')" 1
report "SC-AK-2168 — чтение несёт план и дифф" "$(printf '%s\n' "$read_out" | grep -cE '^=== DIFF ===$|^\+a2$')" 2
report "SC-AK-2168 — чтение кончается строкой конца" "$(printf '%s\n' "$read_out" | tail -1 | grep -cE '^DIFF-END [0-9a-f]{64} [0-9a-f]{64} 1/1$')" 1
report "SC-AK-2168 — роли нет — отказ отправки" "$(push_with "$R" none '' | grep -c '^1 .*роль не сверила итог с планом')" 1
report "SC-AK-2168 — роль сверила и нашла совпадение — проход" "$(push_with "$R" match '' | cut -c1)" 0
report "SC-AK-2168 — команда с приставкой не засчитана" "$(push_with "$R" match 'cd . && ' | grep -c 'роль не сверила итог')" 1
RC="$TMP/t14c" && (tree "$RC" RT-16-probe '**Cause:** the probe broke — #1') && (cd "$RC" && printf 'a2\n' >src/a.mjs && commit_all code)
report "SC-AK-2272 — план с причиной, ответ без «Cause removed:» — отказ отправки" "$(push_with "$RC" match '' 'Сверено.\n' | grep -c '^1 .*не сказала, как снята причина')" 1
report "SC-AK-2272 — план с причиной, ответ называет снятую причину — проход" "$(push_with "$RC" match '' | cut -c1)" 0
(cd "$R" && printf 'a3\n' >src/a.mjs && commit_all later)
stale="$(cd "$R" && node --input-type=module -e "
const { runDriftCommand } = await import('$DRIFT');
const zero = '0'.repeat(64);
const rec = [{ agentType: 'qa-engineer', finished: true, calls: [], answer: 'PLAN-DIFF ' + zero + ' ' + zero + ' match' }];
console.log(runDriftCommand('plan-drift-call', ['--push'], { root: process.cwd(), holds: () => true, pathFull: () => false, records: () => rec }).code.toString());")"
report "SC-AK-2168 — сверка старого итога не засчитана" "$stale" 1

# --- SC-AK-2169 — роль нашла правку мимо плана — отказ -----------------------------------------------
report "SC-AK-2169 — ответ drift — отказ отправки" "$(push_with "$R" drift '' | grep -c '^1 .*роль нашла правку мимо плана')" 1

# --- SC-AK-2173 — хук конца хода и строка набора перед отправкой ------------------------------------
# Хук зовёт движок дерева: обёртка подставляет контекст без метки и записей, как набор выше.
R="$TMP/t15"
(tree "$R" RT-16-probe)
mkdir -p "$TMP/eng" && cat >"$TMP/eng/engine.mjs" <<EOF
const { runDriftCommand } = await import('$DRIFT');
const out = runDriftCommand(process.argv[2], process.argv.slice(3), { root: process.cwd(), holds: () => true, pathFull: () => false, records: () => [] });
if (out.lines.length > 0) console.log(out.lines.join('\n'));
process.exit(out.code);
EOF
stop_hook() { jq -n --arg d "$R" '{session_id:"s",hook_event_name:"Stop",cwd:$d,stop_hook_active:false}' | CLAUDE_PROJECT_DIR="$R" RT_FLOW_ENGINE="$TMP/eng/engine.mjs" bash "$HOOKS/plan-drift-stop.sh" 2>/dev/null; }
(cd "$R" && printf 'a2\n' >src/a.mjs && commit_all code)
report "SC-AK-2173 — ход в плане — хук молчит" "$(stop_hook)" ''
(cd "$R" && printf 'c\n' >src/c.mjs && commit_all more)
report "SC-AK-2173 — файл вне плана — конец хода отказан с именем" "$(stop_hook | jq -r '.decision + " " + (.reason | contains("src/c.mjs") | tostring)')" 'block true'
printf 'throw new Error("broken");\n' >"$TMP/eng/broken.mjs"

# --- SC-AK-2414 — повтор остановки отпущен и записан в журнал, первая остановка и отправка отказаны -------
again_hook() { jq -n --arg d "$R" '{session_id:"s",hook_event_name:"Stop",cwd:$d,stop_hook_active:true}' | CLAUDE_PROJECT_DIR="$R" RT_FLOW_ENGINE="$TMP/eng/engine.mjs" bash "$HOOKS/plan-drift-stop.sh" 2>/dev/null; }
report "SC-AK-2414 — повтор остановки отпущен" "$(again_hook)" ''
report "SC-AK-2414 — отпущенный повтор записан в журнал с именем файла" "$(grep -c 'plan-drift-stop: the repeated stop is released.*src/c.mjs' "$R/.git/rt-kit/turn-exit.log" 2>/dev/null)" 1
report "SC-AK-2414 — первая остановка по-прежнему отказана" "$(stop_hook | jq -r .decision)" block
report "SC-AK-2414 — отправка по-прежнему отказана" "$(cd "$R" && node "$TMP/eng/engine.mjs" plan-drift-call --push >/dev/null 2>&1; echo $?)" 1
(cd "$R" && printf 'e\n' >src/e.mjs && commit_all other)
report "SC-AK-2414 — повтор после остановки соседним хуком: свой новый отказ дан, не отпущен" "$(again_hook | jq -r '.decision + " " + (.reason | contains("src/e.mjs") | tostring)')" 'block true'
report "SC-AK-2414 — повтор того же нового отказа отпущен" "$(again_hook)" ''
other_session() { jq -n --arg d "$R" '{session_id:"t",hook_event_name:"Stop",cwd:$d,stop_hook_active:true}' | CLAUDE_PROJECT_DIR="$R" RT_FLOW_ENGINE="$TMP/eng/engine.mjs" bash "$HOOKS/plan-drift-stop.sh" 2>/dev/null; }
(cd "$R" && git rm -q src/c.mjs src/e.mjs && commit_all clean)
report "SC-AK-2414 — чистый ответ стирает последний отказ сессии" "$(stop_hook)/$(test -e "$R/.git/rt-kit/plan-drift-stop/s.last" && echo есть || echo нет)" '/нет'
(cd "$R" && printf 'c\n' >src/c.mjs && printf 'e\n' >src/e.mjs && commit_all back)
report "SC-AK-2414 — тот же отказ после чистого ответа дан заново, не отпущен" "$(again_hook | jq -r .decision)" block
report "SC-AK-2414 — отказ другой сессии того же хранилища повтор не отпускает" "$(other_session | jq -r .decision)/$(ls "$R/.git/rt-kit/plan-drift-stop" | tr '\n' ' ')" 'block/s.last t.last '
report "SC-AK-2173 — сломанный движок — конец хода отказан" "$(jq -n --arg d "$R" '{session_id:"s",hook_event_name:"Stop",cwd:$d}' | CLAUDE_PROJECT_DIR="$R" RT_FLOW_ENGINE="$TMP/eng/broken.mjs" bash "$HOOKS/plan-drift-stop.sh" 2>/dev/null | jq -r '.reason | contains("gave no verdict")')" true
report "SC-AK-2173 — набор перед отправкой зовёт plan-drift-call --push" \
    "$(mkdir -p "$TMP/pr/tools" && : >"$TMP/pr/tools/plan-drift.mjs" && : >"$TMP/pr/tools/task-flow-script.mjs" && CLAUDE_PROJECT_DIR="$TMP/pr" RT_CHECKS_DIR=tools bash -c ". '$ASSETS/defaults/push.sh'; rt_runner() { echo pnpm; }; rt_push_checks_default" 2>/dev/null | grep -c 'plan-drift-call --push')" 1

# The rerun of a step before the PR puts back the progress as it stood at the mark of the step: its
# decisions are a part of the committed ones, and the plan is the one the owner approved.
rerun_hash() { node --input-type=module -e "const { planHash, effectivePlan } = await import('$ASSETS/task-flow/source/plan-text.mjs'); console.log(planHash(effectivePlan('# P\n', process.argv[1], [], process.argv[2])))" "$1" "$2"; }
older=$'## Decisions\n\n- **Превышение a.** x\n'
last=$'## Decisions\n\n- **Превышение a.** x\n- **Файл добавлен:** `src/b.mjs` — y\n'
report "SC-AK-2181 — перемер шага на старом ходе работы видит решения последней версии" "$(rerun_hash "$older" "$last")" "$(rerun_hash "$last" "$last")"
newer=$'## Decisions\n\n- **Превышение a.** x\n- **Превышение b.** z\n'
report "SC-AK-2181 — новое решение рабочей копии входит в план" "$( [ "$(rerun_hash "$newer" "$older")" = "$(rerun_hash "$newer" "$newer")" ] && echo yes)" yes

# --- SC-AK-2328 — «план изменён после одобрения» — только после правки plan.md ------------------------------
# Метку судит настоящая проверка отметки: отпечаток текста плана в общей папке git.
real_drift() {
    (cd "$1" && node --input-type=module -e "
const { readFileSync } = await import('node:fs');
const { approvalFault } = await import('$ASSETS/task-flow/source/records.mjs');
const { runDriftCommand } = await import('$DRIFT');
const holds = (b) => approvalFault(JSON.parse(readFileSync('.git/rt-kit/approval/' + b + '.json', 'utf8')), b.split('-').slice(0, 2).join('-')) === null;
console.log(runDriftCommand('plan-drift-call', [], { root: process.cwd(), holds, pathFull: () => false, records: () => [] }).lines.join('\n'));" 2>&1)
}
R="$TMP/t28"
(tree "$R" RT-28-probe)
(cd "$R" && mkdir -p .git/rt-kit/approval && node --input-type=module -e "
const g = (await import('$ASSETS/task-flow/source/git.mjs')).open();
const at = (await import('$ASSETS/task-flow/source/plan-text.mjs')).planTextAt(g, 'docs/tasks/RT-28-probe');
console.log(JSON.stringify({ answer: 'Одобряю план RT-28', plan: at.base, place: { record: 'x.jsonl', uuid: 'u' }, planSha256: at.hash, planPath: 'docs/tasks/RT-28-probe/plan.md' }));" >.git/rt-kit/approval/RT-28-probe.json)
(cd "$R" && printf -- '- **Check of step 1.1 replaced:** `test -f x` → exit 0\n- **Превышение** бюджета `src/a.mjs` — довод назван.\n' >>docs/tasks/RT-28-probe/progress.md && printf 'a2\n' >src/a.mjs && commit_all code)
out="$(real_drift "$R")"
report "SC-AK-2328 — строки пересмотра в progress — «план изменён» не пишется" "$(names "$out" 'план изменён после одобрения')" 'не названо'
(cd "$R" && printf '\nправка плана\n' >>docs/tasks/RT-28-probe/plan.md && commit_all 'docs: план правлен')
out="$(real_drift "$R")"
report "SC-AK-2328 — правка plan.md — «план изменён после одобрения»" "$(names "$out" 'план изменён после одобрения')" названо

suite_result "план и ветка"
