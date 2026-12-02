#!/usr/bin/env bash
# Перемер перед PR по истории разобранной папки: ход работы на минуту замера и замена проверки,
# записанная вместе с отметкой. Вынесен из `task-flow-script-steps.test.sh`: тот не помещается в предел
# длины. Набор запускается сам, и его же подключает набор движка `task-flow-script.test.sh`.
if [ "${BASH_SOURCE[0]}" = "$0" ]; then
    . "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
    echo "сценарий task flow: перемер по истории папки"
    TESTS="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
    TF_DIR="$(mktemp -d)"
    TF_ALONE=1
fi
TF_G=(git -c user.name=t -c user.email=t@example.test -c commit.gpgsign=false)

# SC-AK-1739 — проверка читает ход работы: перемер разобранной папки даёт его таким, каким он был при замере
(
    cd "$TF_DIR" || exit 1
    git -c init.defaultBranch=main init -q live-repo
    cd live-repo || exit 1
    printf 'start\n' > start.txt
    git add start.txt && "${TF_G[@]}" commit -q -m start
    git update-ref refs/remotes/origin/main HEAD
    git checkout -q -b RT-4-live
    mkdir -p docs/tasks/RT-4-live
    cat > docs/tasks/RT-4-live/plan.md <<'PLAN'
# Plan

## Stages

### 1. Первый

- **Steps:**
    1. Найти шаг впереди
       Check: `grep -c '^- \[ \]' docs/tasks/RT-4-live/progress.md` → = 1
    2. Второй
       Check: `true` → exit 0
- **Readiness sign:** шаги измерены
PLAN
    printf '# Ход работы\n\n## Шаги\n\n- [>] 1.1 Найти шаг впереди\n- [ ] 1.2 Второй\n' > docs/tasks/RT-4-live/progress.md
    git add -A && "${TF_G[@]}" commit -q -m plan
    node "$TESTS/../assets/checks/task-flow-script.mjs" step 1.1 >/dev/null 2>&1
    node "$TESTS/../assets/checks/task-flow-script.mjs" step 1.2 >/dev/null 2>&1
    git add -A && "${TF_G[@]}" commit -q -m progress
    git rm -q -r docs/tasks/RT-4-live && "${TF_G[@]}" commit -q -m "folder taken apart"
)
got="$(cd "$TF_DIR/live-repo" && RT_FLOW_STEP_LIMIT_MS=5000 node "$TESTS/../assets/checks/task-flow-script.mjs" step --done --pr 2>&1; printf 'code=%s' "$?")"
report "pr: SC-AK-1739 — шаг, читающий ход работы, совпал на ходе работы своего замера" "$(printf '%s' "$got" | grep -cE '^1\.1 .*· совпало|matched 2')" 2

# SC-AK-1794 — замена проверки, записанная вместе с отметкой, читается перемером; снятая замена не возвращается
tf_wr_run() { # $1 — каталог; $2 и $3 — ход работы двух коммитов после плана; 1.1 по плану не совпадает
    local dir="$TF_DIR/$1" step="node $TESTS/../assets/checks/task-flow-script.mjs"
    (
        git -c init.defaultBranch=main init -q "$dir" && cd "$dir" || exit 1
        printf 'start\n' > start.txt
        git add start.txt && "${TF_G[@]}" commit -q -m start
        git update-ref refs/remotes/origin/main HEAD
        git checkout -q -b RT-5-wr
        mkdir -p docs/tasks/RT-5-wr
        printf '# Plan\n\n## Stages\n\n### 1. Первый\n\n- **Steps:**\n    1. Шаг\n       Check: `echo 5` → = 1\n- **Readiness sign:** шаг измерен\n' > docs/tasks/RT-5-wr/plan.md
        printf '# Ход работы\n\n## Шаги\n\n- [>] 1.1 Шаг\n' > docs/tasks/RT-5-wr/progress.md
        git add -A && "${TF_G[@]}" commit -q -m plan
        printf '%s' "$2" > docs/tasks/RT-5-wr/progress.md
        git add -A && "${TF_G[@]}" commit -q -m progress
        if [ -n "$3" ]; then printf '%s' "$3" > docs/tasks/RT-5-wr/progress.md && git add -A && "${TF_G[@]}" commit -q -m "replacement taken away"; fi
        git rm -q -r docs/tasks/RT-5-wr && "${TF_G[@]}" commit -q -m "folder taken apart"
    )
    (cd "$dir" && RT_FLOW_STEP_LIMIT_MS=5000 $step step --done --pr 2>&1; printf 'code=%s' "$?")
}
WR_HEAD='# Ход работы\n\n## Шаги\n\n- [x] 1.1 Шаг\n\n## Decisions along the way\n\n'
WR_ONE='- **Check of step 1.1 replaced:** `echo 1` → = 1\n'
got="$(tf_wr_run wr-one "$(printf "$WR_HEAD$WR_ONE")")"
report "pr: SC-AK-1794 — замена и отметка в одном коммите — шаг совпал" "$(printf '%s' "$got" | tr '\n' ' ' | grep -c 'matched 1 code=0')" 1
got="$(tf_wr_run wr-gone "$(printf "$WR_HEAD$WR_ONE")" "$(printf "$WR_HEAD")")"
report "pr: SC-AK-1794 — снятая замена не возвращается — шаг не совпал" "$(printf '%s' "$got" | tr '\n' ' ' | grep -c 'matched 0 code=1')" 1
got="$(tf_wr_run wr-two "$(printf "$WR_HEAD- **Check of step 1.1 replaced:** \`echo 7\` → = 1\n$WR_ONE")")"
report "pr: SC-AK-1794 — две замены одного шага — берётся поздняя" "$(printf '%s' "$got" | tr '\n' ' ' | grep -c 'matched 1 code=0')" 1
WR_OPEN="$(printf '# Ход работы\n\n## Шаги\n\n- [>] 1.1 Шаг\n\n## Decisions along the way\n\n')"
got="$(tf_wr_run wr-early-gone "$(printf '%s%s' "$WR_OPEN" "$(printf -- "$WR_ONE")")" "$(printf "$WR_HEAD")")"
report "pr: SC-AK-1794 — замена ранней версии, снятая к отметке, не возвращается" "$(printf '%s' "$got" | tr '\n' ' ' | grep -c 'matched 0 code=1')" 1
got="$(tf_wr_run wr-early-later "$(printf '%s- **Check of step 1.1 replaced:** `echo 7` → = 1\n' "$WR_OPEN")" "$(printf "$WR_HEAD$WR_ONE")")"
report "pr: SC-AK-1794 — замена ранней версии заменена поздней другого коммита" "$(printf '%s' "$got" | tr '\n' ' ' | grep -c 'matched 1 code=0')" 1

# SC-AK-2080, SC-AK-2081 — шаг меряется на записи хода, которую видела его проверка; стоящая папка цела.
# Проверка каждого шага ищет свою строку текущей: на отмеченном ходе работы она не совпадает.
TF_ENGINE="$TESTS/../assets/checks/task-flow-script.mjs"
TF_SEEN_PROGRESS='# Ход работы\n\n## Шаги\n\n- [>] 1.1 Первый видит себя\n- [ ] 1.2 Второй видит себя\n\n## Decisions along the way\n\n- начало\n'
tf_seen_repo() { # $1 — каталог; $2 — пауза проверок в секундах
    (
        git -c init.defaultBranch=main init -q "$TF_DIR/$1" && cd "$TF_DIR/$1" || exit 1
        printf 'start\n' > start.txt
        git add start.txt && "${TF_G[@]}" commit -q -m start
        git update-ref refs/remotes/origin/main HEAD
        git checkout -q -b RT-7-seen
        mkdir -p docs/tasks/RT-7-seen
        cat > docs/tasks/RT-7-seen/plan.md <<PLAN
# Plan

## Stages

### 1. Первый

- **Steps:**
    1. Первый видит себя
       Check: \`sleep $2; grep -c '^- \[>\] 1.1' docs/tasks/RT-7-seen/progress.md\` → = 1
    2. Второй видит себя
       Check: \`sleep $2; grep -c '^- \[>\] 1.2' docs/tasks/RT-7-seen/progress.md\` → = 1
- **Readiness sign:** шаги измерены
PLAN
        printf "$TF_SEEN_PROGRESS" > docs/tasks/RT-7-seen/progress.md
        git add -A && "${TF_G[@]}" commit -q -m plan
    )
}
tf_seen() { (cd "$TF_DIR/$1" && RT_FLOW_STEP_LIMIT_MS=9000 node "$TF_ENGINE" "${@:2}" 2>&1; printf ' code=%s' "$?") | tr '\n' ' '; }
tf_seen_text() { cat "$TF_DIR/$1/docs/tasks/RT-7-seen/progress.md" 2>/dev/null; }
tf_seen_mark() { cat "$TF_DIR/$1/.git/rt-kit/steps/RT-7-seen/$2.json" 2>/dev/null; }
tf_seen_status() { (cd "$TF_DIR/$1" && git status --porcelain --untracked-files=no | wc -l | tr -d ' '); }
tf_seen_wait() { # $1 — каталог; $2 — образец текста хода работы, который держит прогон
    local i
    for i in $(seq 1 80); do
        grep -q "$2" "$TF_DIR/$1/docs/tasks/RT-7-seen/progress.md" 2>/dev/null && test -e "$TF_DIR/$1/.git/rt-kit-restored.json" && return 0
        sleep 0.1
    done
}

tf_seen_repo seen-a 0
tf_seen seen-a step 1.1 >/dev/null
tf_seen seen-a step 1.2 >/dev/null
before="$(tf_seen_text seen-a)"
report "pr: SC-AK-2080 — отметка хранит запись хода, которую видела проверка" "$(tf_seen_mark seen-a 1.1 | grep -c '"seen"')" 1
report "pr: SC-AK-2080 — строки не закоммичены — step --done совпал" "$(tf_seen seen-a step --done | grep -cE 'matched 2 +code=0')" 1
report "pr: SC-AK-2081 — step --done оставил ход работы прежним" "$([ "$before" = "$(tf_seen_text seen-a)" ] && echo тот же || echo другой)" 'тот же'
(cd "$TF_DIR/seen-a" && printf -- '- правка после отметки\n' >> docs/tasks/RT-7-seen/progress.md && git add -A && "${TF_G[@]}" commit -q -m progress)
report "pr: SC-AK-2080 — правка решений после отметки одним коммитом — совпал" "$(tf_seen seen-a step --done | grep -cE 'matched 2 +code=0')" 1
report "pr: SC-AK-2081 — чистый ход работы — отслеживаемые файлы чисты" "$(tf_seen_status seen-a)" 0
(cd "$TF_DIR/seen-a" && git rm -q -r docs/tasks/RT-7-seen && "${TF_G[@]}" commit -q -m "folder taken apart")
report "pr: SC-AK-2080 — после разбора папки перемер совпал" "$(tf_seen seen-a step --done --pr | grep -cE 'matched 2 +code=0')" 1

tf_seen_repo seen-b 0
tf_seen seen-b step 1 >/dev/null
(cd "$TF_DIR/seen-b" && git add -A && "${TF_G[@]}" commit -q -m progress)
report "pr: SC-AK-2080 — отмечено командой этапа — step --done совпал" "$(tf_seen seen-b step --done | grep -cE 'matched 1 +code=0')" 1
report "pr: SC-AK-2080 — повторный step N.M на стоящей папке совпал" "$(tf_seen seen-b step 1.1 | grep -cE '· совпало +code=0')" 1
report "pr: SC-AK-2080 — после повторного step N.M перемер совпал, ход работы чист" "$(tf_seen seen-b step --done | grep -cE 'matched 1 +code=0')|$(tf_seen_status seen-b)" '1|0'
(cd "$TF_DIR/seen-b" && git rm -q -r docs/tasks/RT-7-seen && "${TF_G[@]}" commit -q -m "folder taken apart")
report "pr: SC-AK-2080 — отмечено командой этапа — перемер после разбора совпал" "$(tf_seen seen-b step --done --pr | grep -cE 'matched 1 +code=0')" 1

tf_seen_repo seen-c 0
(
    cd "$TF_DIR/seen-c" && mkdir -p .git/rt-kit/steps/RT-7-seen
    printf "$TF_SEEN_PROGRESS" | sed 's/\[>\] 1.1/[x] 1.1/' > docs/tasks/RT-7-seen/progress.md
    printf '{"matched":true}\n' > .git/rt-kit/steps/RT-7-seen/1.1.json
)
report "pr: SC-AK-2080 — отметка без записи хода меряется как прежде" "$(tf_seen seen-c step --done | grep -cE 'matched 0 +code=1')" 1
report "pr: SC-AK-2080 — несовпавший шаг без записи хода потерял отметку" "$(tf_seen_mark seen-c 1.1 | grep -c .)" 0
node -e 'process.stdout.write(JSON.stringify({ matched: true, seen: "# Ход работы\n\n## Шаги\n\n- [x] 1.1 Первый видит себя\n" }))' > "$TF_DIR/seen-c/.git/rt-kit/steps/RT-7-seen/1.1.json"
tf_seen seen-c step --done >/dev/null
report "pr: SC-AK-2080 — несовпадение хранит запись хода в отметке" "$(tf_seen_mark seen-c 1.1 | tr -d ' \n' | grep -cE '"matched":false.*"seen"|"seen".*"matched":false')" 1

# Прогон убит на второй группе: следующий старт движка возвращает ход работы стоящей папки и убирает разобранную
tf_seen_repo seen-e 2
tf_seen seen-e step 1.1 >/dev/null
tf_seen seen-e step 1.2 >/dev/null
before="$(tf_seen_text seen-e)"
(cd "$TF_DIR/seen-e" && exec node "$TF_ENGINE" step --done >/dev/null 2>&1) &
pid=$!
tf_seen_wait seen-e '^- \[>\] 1.2'
kill -9 "$pid" 2>/dev/null
wait "$pid" 2>/dev/null
tf_seen seen-e states >/dev/null
report "pr: SC-AK-2081 — убитый замер стоящей папки — ход работы вернулся" "$([ "$before" = "$(tf_seen_text seen-e)" ] && echo тот же || echo другой)" 'тот же'
report "pr: SC-AK-2081 — запись прогона снята" "$(test -e "$TF_DIR/seen-e/.git/rt-kit-restored.json" && echo есть || echo нет)" 'нет'
(cd "$TF_DIR/seen-e" && git add -A && "${TF_G[@]}" commit -q -m progress && git rm -q -r docs/tasks/RT-7-seen && "${TF_G[@]}" commit -q -m "folder taken apart")
(cd "$TF_DIR/seen-e" && exec node "$TF_ENGINE" step --done --pr >/dev/null 2>&1) &
pid=$!
tf_seen_wait seen-e '^- \[>\] 1.2'
kill -9 "$pid" 2>/dev/null
wait "$pid" 2>/dev/null
tf_seen seen-e states >/dev/null
report "pr: SC-AK-2081 — убит на второй группе разобранной папки — папка убрана" "$(test -e "$TF_DIR/seen-e/docs/tasks/RT-7-seen" && echo есть || echo нет)|$(tf_seen_status seen-e)" 'нет|0'

# Замер стоящей папки убит, папку разобрали до следующего старта: движок стартует, запись снята
tf_seen_repo seen-d 2
tf_seen seen-d step 1.1 >/dev/null
tf_seen seen-d step 1.2 >/dev/null
(cd "$TF_DIR/seen-d" && git add -A && "${TF_G[@]}" commit -q -m progress)
tf_seen_kill() { # $1 — каталог: замер стоящей папки убит, пока вторая группа держит ход работы, папку убрали
    (cd "$TF_DIR/$1" && exec node "$TF_ENGINE" step --done >/dev/null 2>&1) &
    local pid=$!
    tf_seen_wait "$1" '^- \[>\] 1.2'
    kill -9 "$pid" 2>/dev/null
    wait "$pid" 2>/dev/null
    rm -rf "$TF_DIR/$1/docs/tasks/RT-7-seen"
}
tf_seen_kill seen-d
report "pr: SC-AK-2081 — убит, папку разобрали — движок стартует, запись снята" \
    "$(tf_seen seen-d states | grep -c ' code=0$')|$(test -e "$TF_DIR/seen-d/.git/rt-kit-restored.json" && echo есть || echo нет)" '1|нет'
(
    cd "$TF_DIR/seen-d" && mkdir -p docs/tasks/RT-7-seen || exit 1
    for f in plan.md progress.md; do git show "HEAD:docs/tasks/RT-7-seen/$f" > "docs/tasks/RT-7-seen/$f"; done
    printf -- '- не закоммичено\n' >> docs/tasks/RT-7-seen/progress.md
)
dirty="$(tf_seen_text seen-d)"
tf_seen_kill seen-d
report "pr: SC-AK-2081 — убит с незакоммиченным ходом работы, папку убрали — текст в копии" \
    "$(tf_seen seen-d states | grep -c 'carry over by hand')|$([ "$dirty" = "$(cat "$TF_DIR"/seen-d/.git/rt-kit-saved-progress-*.md)" ] && echo тот же || echo другой)" '1|тот же'

# Замер убит, ход работы поправили до следующего старта: правка остаётся, копия названа, шаги отказаны до сверки
tf_seen_repo seen-i 2
tf_seen seen-i step 1.1 >/dev/null
tf_seen seen-i step 1.2 >/dev/null
before="$(tf_seen_text seen-i)"
(cd "$TF_DIR/seen-i" && exec node "$TF_ENGINE" step --done >/dev/null 2>&1) &
pid=$!
tf_seen_wait seen-i '^- \[>\] 1.2'
kill -9 "$pid" 2>/dev/null
wait "$pid" 2>/dev/null
printf 'правка после обрыва\n' > "$TF_DIR/seen-i/docs/tasks/RT-7-seen/progress.md"
(cd "$TF_DIR/seen-i" && node "$TF_ENGINE" states >/dev/null 2>&1)
report "pr: SC-AK-2081 — правка после обрыва — каждый старт называет копию" "$(tf_seen seen-i states | grep -c 'carry over by hand')" 1
report "pr: SC-AK-2081 — правка после обрыва — ход работы вернулся, правка в копии" \
    "$([ "$before" = "$(tf_seen_text seen-i)" ] && echo тот же || echo другой)|$(cat "$TF_DIR"/seen-i/.git/rt-kit-saved-progress-*.md)" 'тот же|правка после обрыва'
report "pr: SC-AK-2081 — правка после обрыва — step --done и step N.M отказаны с копией" \
    "$(tf_seen seen-i step --done | grep -c 'compare the two.* code=1$')|$(tf_seen seen-i step 1.1 | grep -c 'compare the two.* code=1$')" '1|1'
(cd "$TF_DIR/seen-i" && git add -A && "${TF_G[@]}" commit -q -m progress && git rm -q -r docs/tasks/RT-7-seen && "${TF_G[@]}" commit -q -m "folder taken apart")
report "pr: SC-AK-2081 — копия лежит, папку разобрали — перемер перед PR отказан, копия названа" \
    "$(tf_seen seen-i step --done --pr | grep -c 'compare the two.* code=1$')|$(tf_seen seen-i states | grep -c 'carry over by hand')" '1|1'
rm -f "$TF_DIR"/seen-i/.git/rt-kit-saved-progress-*.md
tf_seen seen-i states >/dev/null
report "pr: SC-AK-2081 — копия убрана — запись снята" "$(test -e "$TF_DIR/seen-i/.git/rt-kit-restored.json" && echo есть || echo нет)" 'нет'

# Запись прогона мёртвого процесса, а файл равен сохранённому тексту: запись снята, файл тот же
tf_seen_repo seen-f 0
(
    cd "$TF_DIR/seen-f" || exit 1
    node -e 'const fs = require("fs"); const [root, path] = process.argv.slice(1); fs.writeFileSync(".git/rt-kit-restored.json", JSON.stringify({ pid: 999999, root, folder: "docs/tasks/RT-7-seen", saved: { path, text: fs.readFileSync(path, "utf8") }, files: {} }))' "$(git rev-parse --show-toplevel)" docs/tasks/RT-7-seen/progress.md
)
tf_seen seen-f states >/dev/null
report "pr: SC-AK-2081 — файл равен сохранённому — запись снята, файл тот же" \
    "$(test -e "$TF_DIR/seen-f/.git/rt-kit-restored.json" && echo есть || echo нет)|$(tf_seen_status seen-f)" 'нет|0'

# Ход работы правят, пока его держит прогон: правка остаётся, отказ называет сохранённый текст; step <N> отказан
tf_seen_repo seen-g 2
tf_seen seen-g step 1.1 >/dev/null
tf_seen seen-g step 1.2 >/dev/null
before="$(tf_seen_text seen-g)"
out="$TF_DIR/seen-g.out"
(cd "$TF_DIR/seen-g" && node "$TF_ENGINE" step --done > "$out" 2>&1; echo "code=$?" >> "$out") &
pid=$!
tf_seen_wait seen-g '^- \[>\] 1.2'
held="$(cat "$TF_DIR/seen-g/.git/rt-kit-restored.json")"
report "pr: SC-AK-2081 — step <N> и step <N.M> при живом прогоне отказаны" "$(tf_seen seen-g step 1 | grep -c 'held by the live run')|$(tf_seen seen-g step 1.1 | grep -c 'by the live run')" '1|1'
report "pr: SC-AK-2081 — второй step --done отказан, запись живого прогона цела" \
    "$(tf_seen seen-g step --done | grep -c 'by the live run')|$([ "$held" = "$(cat "$TF_DIR/seen-g/.git/rt-kit-restored.json")" ] && echo цела || echo другая)" '1|цела'
printf 'правка во время прогона\n' > "$TF_DIR/seen-g/docs/tasks/RT-7-seen/progress.md"
wait "$pid" 2>/dev/null
report "pr: SC-AK-2081 — правка во время прогона — ход работы вернулся" "$([ "$before" = "$(tf_seen_text seen-g)" ] && echo тот же || echo другой)" 'тот же'
report "pr: SC-AK-2081 — отказ называет копию с правкой и код 1" "$(grep -cE 'is in the copy.*rt-kit-saved-progress-[0-9]+\.md|^code=1' "$out")" 2
report "pr: SC-AK-2081 — в копии правка, сделанная во время прогона" "$(cat "$TF_DIR"/seen-g/.git/rt-kit-saved-progress-*.md)" 'правка во время прогона'
report "pr: SC-AK-2081 — отказ не велит удалить папку" "$(grep -ciE 'remove|rm -' "$out")" 0

# Группы по очереди дольше бюджета: первый проход меряет все, перемер совпал
tf_seen_repo seen-h 2
tf_seen seen-h step 1.1 >/dev/null
tf_seen seen-h step 1.2 >/dev/null
got="$(cd "$TF_DIR/seen-h" && RT_FLOW_RERUN_BUDGET_MS=1500 node "$TF_ENGINE" step --done 2>&1; printf ' code=%s' "$?")"
report "pr: SC-AK-2081 — группы дольше бюджета — первый проход меряет все" "$(printf '%s' "$got" | tr '\n' ' ' | grep -cE 'matched 2 +code=0')" 1
before="$(tf_seen_text seen-h)"
report "pr: SC-AK-2080 — зелёный этап повторно — step N совпал на записи хода, ход работы тот же" \
    "$(tf_seen seen-h step 1 | grep -cE 'matched 2, left open 0 +code=0')|$([ "$before" = "$(tf_seen_text seen-h)" ] && echo тот же || echo другой)" '1|тот же'

# Этап не весь зелёный: сделанный шаг с несовпавшей отметкой меряется на записи хода, которую она хранит
tf_seen_repo seen-j 0
tf_seen seen-j step 1.1 >/dev/null
tf_seen seen-j step 1.2 >/dev/null
node -e 'const fs = require("fs"); const p = process.argv[1]; fs.writeFileSync(p, JSON.stringify({ ...JSON.parse(fs.readFileSync(p, "utf8")), matched: false }))' "$TF_DIR/seen-j/.git/rt-kit/steps/RT-7-seen/1.2.json"
report "pr: SC-AK-2080 — этап не весь зелёный — step N совпал на записи хода отметки" "$(tf_seen seen-j step 1 | grep -cE 'measured 1, matched 1, left open 0 +code=0')" 1
report "pr: SC-AK-2080 — этап не весь зелёный — отметка хранит запись хода, перемер совпал" \
    "$(tf_seen_mark seen-j 1.2 | tr -d ' \n' | grep -cE '"matched":true.*"seen"|"seen".*"matched":true')|$(tf_seen seen-j step --done | grep -cE 'matched 2 +code=0')" '1|1'

if [ -n "${TF_ALONE:-}" ]; then
    rm -rf "$TF_DIR"
    suite_result "сценарий task flow: перемер по истории папки"
fi
