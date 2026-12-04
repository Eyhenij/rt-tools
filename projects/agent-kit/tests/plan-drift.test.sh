#!/usr/bin/env bash
# Сценарии SC-AK-2154…SC-AK-2169: файлы ветки у одобренного плана. Каждый файл ветки вне служебных каталогов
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
| Code (правится) | \`src/a.mjs\`, \`projects/agent-kit/assets/hooks/x.sh\`, \`lib/\`, \`src/*.js\`, \`b.mjs\` |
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

# --- SC-AK-2156 — удалённый, неотслеживаемый и переименованный файл -----------------------------------
R="$TMP/t2"
(tree "$R" RT-2-probe)
(cd "$R" && git rm -q src/old.mjs && git mv src/a.mjs src/z.mjs && commit_all moves && mkdir -p tmp && printf 'u\n' >tmp/u.mjs)
out="$(drift "$R" true false)"
report "SC-AK-2156 — удалённый файл назван" "$(names "$out" src/old.mjs)" названо
report "SC-AK-2156 — неотслеживаемый файл назван" "$(names "$out" tmp/u.mjs)" названо
report "SC-AK-2156 — новое имя переименования названо" "$(names "$out" src/z.mjs)" названо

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

# --- SC-AK-2160 — метка не держится ------------------------------------------------------------------
R="$TMP/t6"
(tree "$R" RT-7-probe)
(cd "$R" && printf 'a2\n' >src/a.mjs && commit_all code)
out="$(drift "$R" false false)"
report "SC-AK-2160 — метка не держится — отказ" "$(names "$out" 'план изменён после одобрения: роли и окно')" названо

# --- SC-AK-2161 — лёгкий план с диффом полного пути --------------------------------------------------
R="$TMP/t7"
(tree "$R" RT-8-probe '**Path:** лёгкий')
(cd "$R" && printf 'a2\n' >src/a.mjs && commit_all code)
out="$(drift "$R" true true)"
report "SC-AK-2161 — лёгкий план, дифф полного пути — отказ" "$(names "$out" 'роли и окно')" названо
out="$(drift "$R" true false)"
report "SC-AK-2161 — лёгкий план, лёгкий дифф — проход" "$(field "$out" .refuse)" false

# --- SC-AK-2162 — файл сверх бюджета -----------------------------------------------------------------
R="$TMP/t8"
(tree "$R" RT-9-probe)
(cd "$R" && printf '1\n2\n3\n4\n5\n6\n' >src/a.mjs && commit_all grow)
out="$(drift "$R" true false)"
report "SC-AK-2162 — рост сверх Budget — отказ" "$(names "$out" 'src/a.mjs: 6 строк, бюджет 4')" названо

# --- SC-AK-2163 — строка «Файл добавлен» расширяет след и меняет отпечаток ----------------------------
R="$TMP/t9"
(tree "$R" RT-10-probe)
(cd "$R" && printf 'c\n' >src/c.mjs && commit_all code)
before="$(cd "$R" && node --input-type=module -e "const { planHash, effectivePlan } = await import('$ASSETS/task-flow/source/plan-text.mjs'); const fs = await import('node:fs'); console.log(planHash(effectivePlan(fs.readFileSync('docs/tasks/RT-10-probe/plan.md','utf8'), fs.readFileSync('docs/tasks/RT-10-probe/progress.md','utf8'))))")"
(cd "$R" && printf -- '- **Файл добавлен:** src/c.mjs — нужен для разбора\n' >>docs/tasks/RT-10-probe/progress.md)
after="$(cd "$R" && node --input-type=module -e "const { planHash, effectivePlan } = await import('$ASSETS/task-flow/source/plan-text.mjs'); const fs = await import('node:fs'); console.log(planHash(effectivePlan(fs.readFileSync('docs/tasks/RT-10-probe/plan.md','utf8'), fs.readFileSync('docs/tasks/RT-10-probe/progress.md','utf8'))))")"
report "SC-AK-2163 — строка «Файл добавлен» меняет отпечаток" "$([ "$before" != "$after" ] && echo сменился || echo тот же)" сменился
out="$(drift "$R" true false)"
report "SC-AK-2163 — добавленный файл назван планом" "$(field "$out" .refuse)" false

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
    printf 'own\n' >src/own.mjs && commit_all own
)
out="$(drift "$R" true false)"
report "SC-AK-2165 — задача до хука — история" "$(names "$out" RT-21)" 'не названо'
report "SC-AK-2165 — слияние, принёсшее хук, судится по плану задачи" "$(names "$out" RT-22)" 'не названо'
report "SC-AK-2165 — задача после хука вне плана — отказ с ключом" "$(names "$out" 'RT-23: src/late-out.mjs')" названо
report "SC-AK-2165 — собственный коммит с кодом — отказ" "$(names "$out" 'код эпика приходит слиянием задачи')" названо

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

suite_result "план и ветка"
