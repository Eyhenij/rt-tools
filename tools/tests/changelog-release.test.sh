#!/usr/bin/env bash
# The scenarios of the release journal by task: one line per merged task, not one per commit.
#
# Covers SC-AK-2282…SC-AK-2284 of the spec `docs/specs/agent-kit/checks/release-journal`.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "the release journal by task"

WORK="$(mktemp -d)"
cleanup() { rm -rf "$WORK" "$WORK.gh"; }
trap cleanup EXIT

export GIT_AUTHOR_NAME=probe GIT_AUTHOR_EMAIL=probe@example.invalid GIT_COMMITTER_NAME=probe GIT_COMMITTER_EMAIL=probe@example.invalid
g() { git -C "$WORK" -c commit.gpgsign=false -c init.defaultBranch=main "$@" >/dev/null 2>&1; }

# The host answers for PR 13 and refuses any other number.
cat > "$WORK.gh" <<'EOF'
#!/usr/bin/env bash
[ "$3" = 13 ] && { echo '[RT-103] Третья с хоста'; exit 0; }
echo 'HTTP 403: Resource not accessible by integration' >&2
exit 1
EOF
chmod +x "$WORK.gh"
export RT_CHANGELOG_GH="$WORK.gh"

g init
g remote add origin https://github.com/o/probe.git
mkdir -p "$WORK/projects/probe/src" "$WORK/projects/probe/tests" "$WORK/projects/probe/rules-graph" "$WORK/projects/probe/.storybook" "$WORK/docs/plans"
printf '{ "name": "@rt-tools/probe", "version": "1.1.0" }\n' > "$WORK/projects/probe/package.json"
printf '# Эпик\n\n**Эпик:** RT-900 · **Ветка эпика:** `RT-900-epic`\n' > "$WORK/docs/plans/epic.md"
g add -A && g commit -m 'chore: начало'
g tag rt-probe@1.0.0

# A task branch: its commits, then a merge into main with the given message.
edit() { echo "$2" >> "$WORK/projects/probe/$1"; g add -A && g commit -m "$3"; }
task() {
    local branch="$1" message="$2"
    shift 2
    g checkout -b "$branch" main
    while [ $# -gt 0 ]; do edit "$1" "$2" "$3"; shift 3; done
    g checkout main && g merge --no-ff "$branch" -m "$message"
}

task RT-101-a '[RT-101] Первая задача (#11)' src/a.js 1 'feat: первая (RT-101)' src/a.js 2 'fix: правка круга (RT-101)'
task RT-102-b "$(printf 'Merge pull request #12 from o/RT-102-b\n\n[RT-102] Вторая из тела')" src/b.js 1 'feat: вторая (RT-102)'
task RT-103-c 'Merge pull request #13 from o/RT-103-c' src/c.js 1 'feat: третья (RT-103)'
task RT-104-d '[RT-104] Четвёртая (#14)' src/d.js 1 'feat: четвёртая (RT-104)'
task RT-104-e '[RT-104] Четвёртая, вторая PR (#15)' src/d.js 2 'fix: четвёртая ещё (RT-104)'
# A branch that merged main into itself: a commit outside any task PR comes with it.
g checkout -b RT-106-f main && edit src/f.js 1 'feat: шестая (RT-106)'
g checkout main && edit src/e.js 1 'fix: прямой коммит (RT-105)'
g checkout RT-106-f && g merge --no-ff main -m "Merge branch 'main' into RT-106-f"
g checkout main && g merge --no-ff RT-106-f -m '[RT-106] Шестая (#16)'
task RT-900-epic '[RT-900] Эпик (#17)' src/epic.js 1 'feat: свой коммит эпика (RT-900)'
task RT-107-g '[RT-107] Только тесты (#18)' tests/x.test.sh 1 'test: набор (RT-107)' graph.json 1 'chore: граф (RT-107)' \
    rules-graph/REPORT.md 1 'chore: отчёт графа правил (RT-107)' .storybook/main.ts 1 'chore: витрина (RT-107)' \
    tsconfig.spec.json 1 'chore: настройки тестов (RT-107)'
# Build settings change what a consumer gets: a task that touched only them still gives a line.
task RT-110-j '[RT-110] Цель сборки (#20)' tsconfig.lib.json 1 'build: цель сборки (RT-110)'
task RT-108-h '[RT-108] Ломка (#19)' src/h.js 1 'feat!: ломающая (RT-108)'
TIP="$(git -C "$WORK" rev-parse HEAD)"
task RT-109-i 'Merge pull request #99 from o/RT-109-i' src/i.js 1 'feat: девятая (RT-109)'

OUT="$(cd "$WORK" && node "$TOOLS/changelog-release.mjs" --print --to "$TIP" projects/probe 2>&1)"
line() { printf '%s\n' "$OUT" | grep -c "^- \*\*$1\*\*" || true; }

report "SC-AK-2282 — тема [RT-N] <заголовок> (#M) — строка с заголовком" \
    "$(printf '%s\n' "$OUT" | grep -c '^- \*\*RT-101\*\* Первая задача (\[#11\](https://github.com/o/probe/pull/11))$')" 1
report "SC-AK-2282 — Merge pull request — заголовок из первой строки тела" \
    "$(printf '%s\n' "$OUT" | grep -c '^- \*\*RT-102\*\* Вторая из тела (')" 1
report "SC-AK-2282 — пустое тело — заголовок с хоста" "$(printf '%s\n' "$OUT" | grep -c '^- \*\*RT-103\*\* Третья с хоста (')" 1
report "SC-AK-2282 — две PR одного ключа — одна строка с двумя номерами" \
    "$(line RT-104) $(printf '%s\n' "$OUT" | grep -c '\[#14\].*\[#15\]')" '1 1'
report "SC-AK-2283 — ветка с влитой главной — строка по своим, коммит вне PR — нет" "$(line RT-106) $(line RT-105)" '1 0'
report "SC-AK-2283 — эпик с собственным коммитом в пакет — строки нет" "$(line RT-900)" 0
report "SC-AK-2283 — тесты, графы и витрина — строки нет, настройки сборки — строка" "$(line RT-107) $(line RT-110)" '0 1'
report "SC-AK-2284 — ломающая правка — знак ⚠" "$(printf '%s\n' "$OUT" | grep -c '^- \*\*RT-108\*\* ⚠ Ломка (')" 1
report "SC-AK-2284 — заголовок раздела читают метрика и деление журнала" \
    "$(printf '%s\n' "$OUT" | head -1 | grep -cE '^#{1,2} \[1\.1\.0\]\(https://github.com/o/probe/compare/rt-probe%401\.0\.0\.\.\.rt-probe%401\.1\.0\) \([0-9-]{10}\)$')" 1

# The host refuses the title of PR 99: the release stops and the journal stays as it was.
printf '# old\n' > "$WORK/projects/probe/CHANGELOG.md"
(cd "$WORK" && node "$TOOLS/changelog-release.mjs" projects/probe >/dev/null 2>&1)
CODE=$?
report "SC-AK-2284 — хост не ответил — отказ, журнал не тронут" "$CODE $(cat "$WORK/projects/probe/CHANGELOG.md")" '1 # old'

suite_result "the release journal by task"
[ "$FAILED" -eq 0 ]
