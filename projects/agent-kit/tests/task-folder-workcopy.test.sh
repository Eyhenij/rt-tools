#!/usr/bin/env bash
# Сценарии папки задачи только в рабочей копии: `flow.taskFolder: "workcopy"` в `.claude/rt-kit.json`.
#
# Папка задачи такого дерева не коммитится и не уходит на сервер, а движок, одобрение плана и
# проверки читают её с диска. Дерево с папкой в истории, с полем `history` или без поля, работает как
# раньше. Набор делится на группы: первый аргумент называет одну, без аргумента идут все. Группа, в
# которой не прошёл ни один случай, красная по строке итога: «0 ok».
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

GROUP="${1:-all}"
want() { [ "$GROUP" = all ] || [ "$GROUP" = "$1" ]; }

# Группа `helpers` только определяет образцы дерева: её подключает набор хуков.
[ "$GROUP" = helpers ] || echo "папка задачи в рабочей копии${1:+: $1}"

# Под nx стоит FORCE_COLOR, и число или true, напечатанные node, приходят в кодах цвета: сравнение их
# с ожиданием расходится. Набор читает вывод без цвета.
unset FORCE_COLOR
export NO_COLOR=1
# Настоящий путь: поставленный движок запускается только по пути без символических ссылок.
WORK="$(cd "$(mktemp -d)" && pwd -P)"
cleanup() { rm -rf "$WORK"; }
trap cleanup EXIT

SOURCE_DIR="$ASSETS/task-flow/source"
G=(git -c user.name=probe -c user.email=probe@example.com -c commit.gpgsign=false)

# Дерево с полем профиля: главная ветка с коммитом, ветка задачи от неё, `origin/main` на базе.
# Доводы: имя каталога, текст `.claude/rt-kit.json` и имя ветки.
tree_of() {
    local repo="$WORK/$1"
    git -c init.defaultBranch=main init -q "$repo"
    (
        cd "$repo" || exit 1
        mkdir -p .claude
        printf '%s\n' "$2" > .claude/rt-kit.json
        printf '{"name":"probe"}\n' > package.json
        "${G[@]}" add -A && "${G[@]}" commit -q -m 'chore: старт'
        git update-ref refs/remotes/origin/main HEAD
        git checkout -q -b "$3"
    )
    printf '%s' "$repo"
}

# Значение выражения над источником папки в каталоге дерева: `folder` — открытый источник.
folder_in() {
    (cd "$1" && node --input-type=module -e "
        import * as folderSource from '$SOURCE_DIR/folder.mjs';
        const folder = folderSource.open();
        console.log(JSON.stringify(await (async () => $2)()));")
}

# Папка задачи на диске: замысел и ход работы в состоянии, где правится код.
folder_on_disk() {
    local dir="$1/docs/tasks/$2"
    mkdir -p "$dir"
    printf '# Замысел\n\n**Поведение:** не меняется — проба.\n' > "$dir/plan.md"
    printf '# Ход работы\n\n## Где стоим\n\n- **Состояние:** `этап-идёт`\n' > "$dir/progress.md"
}

edit_in() {
    jq -n --arg f "$1" --arg d "$2" '{session_id:"tests",tool_name:"Edit",tool_input:{file_path:$f},cwd:$d}'
}

if want source; then
    # SC-AK-2120 — дерево с папкой в истории не меняется: с полем `history` и без поля
    for kind in history plain; do
        if [ "$kind" = history ]; then config='{"flow":{"taskFolder":"history"}}'; else config='{}'; fi
        REPO="$(tree_of "src-$kind" "$config" RT-7-probe)"
        folder_on_disk "$REPO" RT-7-probe
        mkdir -p "$REPO/libs/site/x/ui/src/lib"
        CODE="$REPO/libs/site/x/ui/src/lib/a.component.ts"
        export CLAUDE_PROJECT_DIR="$REPO"
        report "SC-AK-2120 — $kind: источник читает папку из истории" "$(folder_in "$REPO" 'folder.kind()')" '"history"'
        report "SC-AK-2120 — $kind: папка на диске без коммита — задача не взята" \
            "$(folder_in "$REPO" 'folder.taken("RT-7-probe")')" 'false'
        expect_decision "SC-AK-2120 — $kind: правка кода при папке без коммита отказана" task-flow-guard.sh \
            "$(edit_in "$CODE" "$REPO")" deny
        expect_reason "SC-AK-2120 — $kind: отказ называет коммит папки" task-flow-guard.sh \
            "$(edit_in "$CODE" "$REPO")" "git add docs/tasks/RT-7-probe && git commit"

        # Ветка закоммитила папку и потом сняла её без записи архива: PR отказан за архив.
        (cd "$REPO" && "${G[@]}" add docs/tasks && "${G[@]}" commit -q -m 'docs: папка задачи' \
            && "${G[@]}" rm -q -r docs/tasks/RT-7-probe && "${G[@]}" commit -q -m 'docs: папка снесена')
        report "SC-AK-2120 — $kind: закоммиченная папка — задача взята" \
            "$(folder_in "$REPO" 'folder.taken("RT-7-probe")')" 'true'
        report "SC-AK-2120 — $kind: снос без записи архива — папка не разобрана" \
            "$(folder_in "$REPO" 'folder.archived("RT-7-probe")')" 'null'
        expect_decision "SC-AK-2120 — $kind: PR без записи архива отказан" git-guard-delivery.sh \
            "$(input_cmd 'gh pr create --title "[RT-7] Сделано" --body x' Bash "$REPO")" deny
        expect_reason "SC-AK-2120 — $kind: отказ называет каталог архива" git-guard-delivery.sh \
            "$(input_cmd 'gh pr create --title "[RT-7] Сделано" --body x' Bash "$REPO")" 'docs/archive'
        unset CLAUDE_PROJECT_DIR
    done
fi

ENGINE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/task-folder-workcopy-engine.mjs"
WORKCOPY='{"flow":{"taskFolder":"workcopy"}}'
# Случай движка в свежем дереве с папкой в рабочей копии: имя случая — довод половины на node.
engine_case() {
    local repo
    repo="$(tree_of "engine-$1" "$WORKCOPY" RT-7-probe)"
    (cd "$repo" && node "$ENGINE" "$1" "$ASSETS" 2>&1 | tail -1)
}

if want engine; then
    report 'SC-AK-2121 — задача взята по папке на диске и остаётся взятой без неё; в индексе папки нет' \
        "$(engine_case taken)" 'true true true'
    report 'SC-AK-2125 — след считает только коммиты после головы одобрения' "$(engine_case footprint)" 'false true'
    report 'SC-AK-2126 — разбор, договорённость, ход работы и план держатся без папки' \
        "$(engine_case outlive)" 'true true true true true'
    report 'SC-AK-2127 — папка разобрана удалением, работа сдана без записи архива' \
        "$(engine_case archived)" 'false true true false'
fi

CHECKS="$ASSETS/checks"
BRANCH_DIR=docs/tasks/RT-7-probe
# Дерево вида `workcopy` с разбором, планом и скриптом проверки на диске: проверка шага красная.
approval_tree() {
    local repo f
    local branch="${APPROVAL_BRANCH:-RT-7-probe}"
    repo="$(tree_of "$1" "${APPROVAL_CONFIG:-$WORKCOPY}" "$branch")"
    f="$repo/docs/tasks/$branch"
    mkdir -p "$f"
    printf '%s\n' '# Разбор' '' '## The owner request' '' '> Сделай пробу.' '' '**Behaviour:** unchanged — проба' > "$f/grill.md"
    printf '%s\n' '# Plan' '' "**Task:** RT-7 · **Branch:** $branch" '**Behaviour:** unchanged — проба' '' \
        '## Decision' '' 'No decision: проба, символов не добавляется.' '' '## Task footprint' '' \
        '| What | Where |' '| --- | --- |' '| Code (правится) | `README.md` |' '' '## Stages' '' '### 1. Проба' '' '- **Steps:**' \
        '    1. Проба сделана' "       Check: \`sh docs/tasks/$branch/check.sh\` → /^done\$/" > "$f/plan.md"
    # Второй довод — число шагов этапа: шаги после первого меряются тем же скриптом.
    local n
    for ((n = 2; n <= ${2:-1}; n++)); do
        printf '%s\n' "    $n. Проба $n сделана" "       Check: \`sh docs/tasks/$branch/check.sh\` → /^done\$/" >> "$f/plan.md"
    done
    printf 'cat result.txt 2>/dev/null || echo notyet\n' > "$f/check.sh"
    printf '%s' "$repo"
}
records_of() { printf '%s' "$WORK/records/$(cd "$1" && pwd -P | sed 's#[/.]#-#g')"; }
# Запись сессии: вызовы ролей, если второй довод `yes`, окно точной формы о плане на диске и ответ владельца
# со временем третьего довода.
said() {
    local rec
    rec="$(records_of "$1")"
    mkdir -p "$rec"
    {
        if [ "$2" = yes ]; then
            printf '%s\n' '{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Agent","input":{"subagent_type":"product-strategist"}}]}}' \
                '{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Agent","input":{"subagent_type":"goal-critic"}}]}}'
        fi
        jq -c --arg at "$3" '{type:"assistant",message:{content:[{type:"tool_use",id:"w-1",name:"AskUserQuestion",input:.}]}},
            {type:"user",uuid:"u-1",timestamp:$at,toolUseResult:{answers:{(.questions[0].question):.questions[0].options[0].label}},
            message:{content:[{type:"tool_result",tool_use_id:"w-1",content:"answered"}]}}' <<< "$(flow_in "$1" plan-window)"
    } > "$rec/session.jsonl"
}
flow_in() {
    local repo="$1"
    shift
    (cd "$repo" && RT_FLOW_RECORDS_HOME="$WORK/records" RT_FLOW_TRANSCRIPT="$(records_of "$repo")/session.jsonl" \
        node "$CHECKS/task-flow-script.mjs" "$@" 2>&1)
}
# Мера одобрения плана в дереве: true или false.
approved_in() {
    (cd "$1" && RT_FLOW_RECORDS_HOME="$WORK/records" node --input-type=module -e "
        import { approved } from '$ASSETS/task-flow/measure/plan.mjs';
        import * as git from '$SOURCE_DIR/git.mjs';
        import * as marks from '$SOURCE_DIR/marks.mjs';
        import * as steps from '$SOURCE_DIR/steps.mjs';
        import * as records from '$SOURCE_DIR/records.mjs';
        import * as folder from '$SOURCE_DIR/folder.mjs';
        const sources = { git: git.open(), marks: marks.open(), steps: steps.open(), records: records.open(), folder: folder.open() };
        console.log(approved(sources)({ expect: { regex: { pattern: '^/(.*)/\$' } } }));")
}
mark_of() { jq -r "$2" "$1/.git/rt-kit/approval/RT-7-probe.json" 2>/dev/null; }
commit_in() { (cd "$1" && printf '%s\n' "$2" >> README.md && "${G[@]}" add README.md && "${G[@]}" commit -qm "feat: $2"); }

if want approval; then
    # SC-AK-2144 — ответ без вызова ролей не одобряет план
    REPO="$(approval_tree appr-roles)"
    (cd "$REPO" && git checkout -q main && mkdir -p .claude/agents && touch .claude/agents/{product-strategist,goal-critic}.md \
        && "${G[@]}" add .claude && "${G[@]}" commit -qm 'chore: роли' && git update-ref refs/remotes/origin/main HEAD && git checkout -q -B RT-7-probe)
    said "$REPO" no 2099-01-01T00:00:00Z
    OUT="$(flow_in "$REPO" plan-red)"
    report 'SC-AK-2144 — ответ без ролей: отметки нет' "$(mark_of "$REPO" .answer || echo none)" 'none'
    report 'SC-AK-2144 — ответ без ролей: замороженной копии нет' "$([ -d "$REPO/.git/rt-kit/approval/RT-7-probe" ] && echo yes || echo no)" 'no'
    report 'SC-AK-2144 — отказ называет роли' "$(grep -c 'product-strategist — no canonical reading.*goal-critic — no canonical reading' <<< "$OUT")" '1'

    # SC-AK-2122 — план одобрен по отпечаткам, проверки на голове одобрения со скриптом на месте
    REPO="$(approval_tree appr-prints)"
    commit_in "$REPO" one
    HEAD_X="$(git -C "$REPO" rev-parse HEAD)"
    printf '{"name":"probe","dirty":true}\n' > "$REPO/package.json"
    said "$REPO" yes 2099-01-01T00:00:00Z
    OUT="$(flow_in "$REPO" plan-red)"
    git -C "$REPO" checkout -q -- package.json
    report 'SC-AK-2122 — отметка одобрения записана' "$(grep -c 'the approval mark is written' <<< "$OUT")" '1'
    report 'SC-AK-2122 — проверки во временной копии головы одобрения' "$(grep -c 'in a temporary worktree' <<< "$OUT")" '1'
    report 'SC-AK-2122 — скрипт папки на месте в той копии' "$(grep -c '^1\.1 red · exit 0, notyet$' <<< "$OUT")" '1'
    report 'SC-AK-2122 — отметка называет голову одобрения' "$(mark_of "$REPO" .head)" "$HEAD_X"
    report 'SC-AK-2122 — отметка называет отпечаток каждого файла' "$(mark_of "$REPO" '.files | keys | join(" ")')" 'check.sh grill.md plan.md'
    report 'SC-AK-2122 — замороженная копия в rt-kit/approval/<ветка>/' \
        "$(ls "$REPO/.git/rt-kit/approval/RT-7-probe" 2>/dev/null | tr '\n' ' ')" 'check.sh grill.md plan.md '
    report 'SC-AK-2122 — коммита папки нет' "$(git -C "$REPO" log --format=%H -- docs | wc -l | tr -d ' ')" '0'
    printf 'правка после одобрения\n' >> "$REPO/$BRANCH_DIR/plan.md"
    report 'SC-AK-2122 — правка плана на диске снимает одобрение' "$(approved_in "$REPO")" 'false'
    report 'SC-AK-2122 — правка плана на диске: шаги читают замороженный план' \
        "$(folder_in "$REPO" 'folder.plan("RT-7-probe").includes("правка после")')" 'false'

    # SC-AK-2139 — новое одобрение держит прежнюю голову, пока она предок
    commit_in "$REPO" two
    said "$REPO" yes 2099-01-01T00:00:00Z
    OUT="$(flow_in "$REPO" plan-red)"
    report 'SC-AK-2139 — новое одобрение записано' "$(grep -c 'the approval mark is written' <<< "$OUT")" '1'
    report 'SC-AK-2139 — новая отметка держит прежнюю голову одобрения' "$(mark_of "$REPO" .head)" "$HEAD_X"
    report 'SC-AK-2139 — замороженный план — новый' "$(folder_in "$REPO" 'folder.plan("RT-7-probe").includes("правка после")')" 'true'
    FROZEN_SH="$REPO/.git/rt-kit/approval/RT-7-probe/check.sh"
    cp "$FROZEN_SH" "$WORK/check.keep" && printf 'echo done\n' > "$FROZEN_SH"
    report 'SC-AK-2139 — копия расходится с отпечатками: одобрения нет' "$(approved_in "$REPO")" 'false'
    cp "$WORK/check.keep" "$FROZEN_SH"
    report 'SC-AK-2139 — копия совпала: одобрение есть' "$(approved_in "$REPO")" 'true'
    (cd "$REPO" && git reset -q --hard origin/main)
    commit_in "$REPO" three
    report 'SC-AK-2139 — rebase убрал голову одобрения: одобрения нет' "$(approved_in "$REPO")" 'false'

    # SC-AK-2124 — роли сняты командой дерева: ответ раньше последней записи плана не одобряет
    REPO="$(approval_tree appr-time)"
    mkdir -p "$REPO/.claude/rt-kit" && printf '{"planRolesCommand":"echo none; true"}\n' > "$REPO/.claude/rt-kit/checks.json"
    said "$REPO" no 2020-01-01T00:00:00Z
    OUT="$(flow_in "$REPO" plan-red)"
    report 'SC-AK-2124 — ответ раньше записи плана: отметки нет' "$(mark_of "$REPO" .answer || echo none)" 'none'
    report 'SC-AK-2124 — ответа после записи плана нет — отметки ждут окна' "$(grep -c 'no approval mark yet' <<< "$OUT")" '1'
    said "$REPO" no 2099-01-01T00:00:00Z
    report 'SC-AK-2124 — ответ после записи плана: отметка есть' "$(flow_in "$REPO" plan-red | grep -c 'the approval mark is written')" '1'
fi

# Одобренный план в дереве вида `workcopy`: plan-red, ход работы на диске, работа шага сделана.
approved_tree() {
    local repo
    repo="$(approval_tree "$1" "${2:-1}")"
    said "$repo" yes 2099-01-01T00:00:00Z
    flow_in "$repo" plan-red > /dev/null
    {
        printf '%s\n' '# Progress' '' '## Steps' '' '- [>] 1.1 Проба сделана'
        for ((n = 2; n <= ${2:-1}; n++)); do printf '%s\n' "- [ ] 1.$n Проба $n сделана"; done
    } > "$repo/$BRANCH_DIR/progress.md"
    printf 'done\n' > "$repo/result.txt"
    printf '%s' "$repo"
}

if want steps; then
    # SC-AK-2123 — шаг отказан, пока замороженный файл расходится с копией; разбор растёт свободно
    REPO="$(approved_tree steps-frozen)"
    cp "$REPO/$BRANCH_DIR/grill.md" "$WORK/grill.keep"
    cp "$REPO/$BRANCH_DIR/check.sh" "$WORK/check.keep"
    printf '# правка\n' >> "$REPO/$BRANCH_DIR/check.sh"
    printf 'правка\n' >> "$REPO/$BRANCH_DIR/grill.md"
    OUT="$(flow_in "$REPO" step 1.1)"
    report 'SC-AK-2123 — правка скрипта проверки на диске: шаг отказан' "$(grep -c 'совпало' <<< "$OUT")" '0'
    report 'SC-AK-2123 — отказ называет скрипт и замороженную копию' \
        "$(grep -c "differs from the frozen copy: $BRANCH_DIR/check.sh" <<< "$OUT")" '1'
    cp "$WORK/check.keep" "$REPO/$BRANCH_DIR/check.sh"

    # SC-AK-2122 — после правки плана на диске шаг меряет только одобренный план
    cp "$REPO/$BRANCH_DIR/plan.md" "$WORK/plan.keep"
    printf 'правка после одобрения\n' >> "$REPO/$BRANCH_DIR/plan.md"
    report 'SC-AK-2122 — план правлен после одобрения: шаг отказан до нового одобрения' \
        "$(flow_in "$REPO" step 1.1 | grep -c "differs from the frozen copy: $BRANCH_DIR/plan.md")" '1'
    cp "$WORK/plan.keep" "$REPO/$BRANCH_DIR/plan.md"
    OUT="$(flow_in "$REPO" step 1.1)"
    report 'SC-AK-2122 — план совпал с копией: шаг совпал' "$(grep -c 'совпало$' <<< "$OUT")" '1'
    report 'SC-AK-2122 — отметка шага несёт проверку замороженного плана' \
        "$(jq -r .check "$REPO/.git/rt-kit/steps/RT-7-probe/1.1.json" 2>/dev/null)" "sh $BRANCH_DIR/check.sh"
    report 'SC-AK-2122 — ход работы отмечен движком' "$(grep -c '^- \[x\] 1.1' "$REPO/$BRANCH_DIR/progress.md")" '1'

    # SC-AK-2142 — команда этапа меряет без плана в HEAD, ветка вида `<type>/<KEY>-<n>`
    REPO="$(tree_of steps-stage '{"flow":{"taskFolder":"workcopy","branch":"type/key-number"}}' feat/AB-1)"
    F="$REPO/docs/tasks/feat/AB-1"
    mkdir -p "$F"
    cp "$WORK/grill.keep" "$F/grill.md"
    sed -e 's/RT-7/AB-1/; s/RT-7-probe/feat\/AB-1/g' -e "s#$BRANCH_DIR#docs/tasks/feat/AB-1#" "$WORK/plan.keep" > "$F/plan.md"
    printf 'cat result.txt 2>/dev/null || echo notyet\n' > "$F/check.sh"
    said "$REPO" yes 2099-01-01T00:00:00Z
    report 'SC-AK-2142 — план ветки feat/AB-1 одобрен' "$(flow_in "$REPO" plan-red | grep -c 'the approval mark is written')" '1'
    printf '%s\n' '# Progress' '' '## Steps' '' '- [>] 1.1 Проба сделана' > "$F/progress.md"
    printf 'done\n' > "$REPO/result.txt"
    OUT="$(flow_in "$REPO" step 1)"
    report 'SC-AK-2142 — этап не называет папку разобранной' "$(grep -c 'taken apart' <<< "$OUT")" '0'
    report 'SC-AK-2142 — этап меряет шаг замороженного плана' "$(grep -c 'совпало$' <<< "$OUT")" '1'
    report 'SC-AK-2142 — в истории ветки нет пути папки' "$(git -C "$REPO" log --format=%H -- docs | wc -l | tr -d ' ')" '0'
fi

# Меры хода работы в дереве: «mirrors done».
progress_in() {
    (cd "$1" && node --input-type=module -e "
        import { mirrors, done } from '$ASSETS/task-flow/measure/progress.mjs';
        import * as git from '$SOURCE_DIR/git.mjs';
        import * as marks from '$SOURCE_DIR/marks.mjs';
        import * as steps from '$SOURCE_DIR/steps.mjs';
        import * as folder from '$SOURCE_DIR/folder.mjs';
        const p = { git: git.open(), marks: marks.open(), steps: steps.open(), folder: folder.open() };
        console.log(mirrors(p)({}), done(p)({}));")
}
guard_in() { flow_in "$1" guard <<< "$(input_cmd "$2" Bash "$1")"; }

if want rerun; then
    # SC-AK-2134 — папка потеряна посреди этапов
    REPO="$(approved_tree rerun-lost 3)"
    flow_in "$REPO" step 1.1 > /dev/null
    rm -rf "${REPO:?}/$BRANCH_DIR"
    report 'SC-AK-2134 — без папки работа стоит на этапах' "$(progress_in "$REPO")" 'true false'
    report 'SC-AK-2134 — вердикт ждёт шаг 1.2 потерянной папки' "$(cd "$REPO" && node --input-type=module -e "
        import { stageStep } from '$CHECKS/flow-verdict.mjs';
        import * as git from '$SOURCE_DIR/git.mjs';
        import * as marks from '$SOURCE_DIR/marks.mjs';
        const s = stageStep(git.open(), marks.open(), '$BRANCH_DIR', 'RT-7-probe', null);
        console.log(s?.number, s?.lost);")" '1.2 true'
    report 'SC-AK-2134 — step на потерянной папке называет restore' "$(flow_in "$REPO" step 1.2 | grep -c 'restore')" '1'
    report 'SC-AK-2134 — step не называет отката коммита' "$(flow_in "$REPO" step 1.2 | grep -c 'git revert')" '0'
    report 'SC-AK-2134 — копия оболочкой отказана и называет restore' \
        "$(guard_in "$REPO" "cp -r .git/rt-kit/approval/RT-7-probe $BRANCH_DIR" | grep -c 'restore')" '1'
    report 'SC-AK-2134 — вызов restore проверка пропускает' \
        "$(guard_in "$REPO" "node $CHECKS/task-flow-script.mjs restore" | wc -w | tr -d ' ')" '0'
    OUT="$(flow_in "$REPO" restore)"
    report 'SC-AK-2134 — restore вернул папку из замороженной копии' \
        "$(cmp -s "$REPO/$BRANCH_DIR/check.sh" "$REPO/.git/rt-kit/approval/RT-7-probe/check.sh" && cmp -s "$REPO/$BRANCH_DIR/plan.md" "$REPO/.git/rt-kit/approval/RT-7-probe/plan.md" && echo same)" 'same'
    report 'SC-AK-2134 — ход работы по зелёным отметкам' \
        "$(grep -E '^- \[[ x>]\] 1\.[0-9]' "$REPO/$BRANCH_DIR/progress.md" | cut -c1-9 | tr '\n' '|')" '- [x] 1.1|- [>] 1.2|- [ ] 1.3|'
    report 'SC-AK-2134 — после restore этап меряется снова' "$(progress_in "$REPO")" 'true false'
    report 'SC-AK-2134 — restore на стоящей папке отказан' "$(flow_in "$REPO" restore | grep -c 'stands on disk')" '1'

    # SC-AK-2131 — повтор перед PR читает замороженную копию
    REPO="$(approved_tree rerun-pr)"
    flow_in "$REPO" step 1.1 > /dev/null
    rm -rf "${REPO:?}/$BRANCH_DIR"
    OUT="$(flow_in "$REPO" step --done --pr)"
    report 'SC-AK-2131 — повтор перед PR: шаг совпал по скрипту копии' "$(grep -c 'steps re-measured 1, matched 1' <<< "$OUT")" '1'
    report 'SC-AK-2131 — после повтора скрипта на диске нет' "$([ -e "$REPO/$BRANCH_DIR" ] && echo есть || echo нет)" 'нет'
    report 'SC-AK-2131 — запись прогона снята' "$([ -e "$REPO/.git/rt-kit-restored.json" ] && echo есть || echo нет)" 'нет'

    # SC-AK-2135 — повтор держит замену проверки
    REPO="$(approved_tree rerun-replaced)"
    rm -f "$REPO/result.txt"
    printf '\n## Decisions along the way\n\n- **Проверка шага 1.1 заменена:** `echo done` → /^done$/\n' >> "$REPO/$BRANCH_DIR/progress.md"
    flow_in "$REPO" step 1.1 > /dev/null
    report 'SC-AK-2135 — отметка шага по замене' "$(jq -r .check "$REPO/.git/rt-kit/steps/RT-7-probe/1.1.json" 2>/dev/null)" 'echo done'
    rm -rf "${REPO:?}/$BRANCH_DIR"
    report 'SC-AK-2135 — повтор меряет шаг заменой' "$(flow_in "$REPO" step --done --pr | grep -c 'steps re-measured 1, matched 1')" '1'

    # SC-AK-2135 — оборванный прогон: снят только свой файл
    mkdir -p "$REPO/$BRANCH_DIR"
    cp "$REPO/.git/rt-kit/approval/RT-7-probe/check.sh" "$REPO/$BRANCH_DIR/check.sh"
    printf 'заметка\n' > "$REPO/$BRANCH_DIR/note.txt"
    ROOT="$(git -C "$REPO" rev-parse --show-toplevel)"
    SUM="$(shasum -a 256 "$REPO/$BRANCH_DIR/check.sh" | cut -d' ' -f1)"
    jq -n --arg root "$ROOT" --arg f "$BRANCH_DIR" --arg s "$SUM" \
        '{pid: 999999, root: $root, folder: $f, frozen: true, files: {($f + "/check.sh"): [$s]}}' > "$REPO/.git/rt-kit-restored.json"
    flow_in "$REPO" states > /dev/null
    report 'SC-AK-2135 — обрыв: свой скрипт снят' "$([ -e "$REPO/$BRANCH_DIR/check.sh" ] && echo есть || echo нет)" 'нет'
    report 'SC-AK-2135 — обрыв: файл человека остался' "$([ -e "$REPO/$BRANCH_DIR/note.txt" ] && echo есть || echo нет)" 'есть'
    report 'SC-AK-2135 — папка с файлом человека не разобрана' "$(folder_in "$REPO" 'folder.gone("RT-7-probe")')" 'false'
    rm -rf "${REPO:?}/$BRANCH_DIR"
    report 'SC-AK-2135 — пустая папка разобрана' "$(folder_in "$REPO" 'folder.gone("RT-7-probe")')" 'true'
fi

# Дерево вида `workcopy` с разложенной проверкой связей: `a.mjs` импортирует `b.mjs` в main.
coupling_tree() {
    local repo
    repo="$(tree_of "$1" "$WORKCOPY" RT-7-probe)"
    (
        cd "$repo" || exit 1
        git checkout -q main
        mkdir -p tools/task-flow/source libs .claude/rt-kit
        cp "$CHECKS"/check-coupling.mjs "$CHECKS"/coupling-*.mjs "$CHECKS/rt-kit-checks.config.mjs" tools/
        cp "$SOURCE_DIR/frozen.mjs" "$SOURCE_DIR/marks.mjs" tools/task-flow/source/
        printf '{"sourceRoots":["libs"],"barrelFiles":["index.ts"],"board":{"taskKey":"RT"},"tasksDir":"docs/tasks"}\n' > .claude/rt-kit/checks.json
        printf "import './b.mjs';\n" > libs/a.mjs
        printf 'export const b = 1;\n' > libs/b.mjs
        printf 'export const c = 1;\n' > libs/c.mjs
        printf 'export const e = 1;\n' > libs/e.mjs
        "${G[@]}" add -A && "${G[@]}" commit -qm 'chore: связи'
        git update-ref refs/remotes/origin/main HEAD
        git checkout -q -B RT-7-probe
        mkdir -p "$BRANCH_DIR" docs/tasks/RT-8-other
        printf '# Plan\n\n## Decision\n\n| Part | What is chosen |\n| --- | --- |\n| Coupling | `libs/a.mjs` outgoing 1 → 2 |\n' > "$BRANCH_DIR/plan.md"
        printf '# Plan\n\nчужая задача\n' > docs/tasks/RT-8-other/plan.md
    )
    printf '%s' "$repo"
}
# Одобрение папки на диске у текущей головы, как его пишет plan-red: копия и отметка с головой.
approve_here() {
    (cd "$1" && node --input-type=module -e "
        import * as frozen from '$SOURCE_DIR/frozen.mjs';
        import * as marks from '$SOURCE_DIR/marks.mjs';
        import { execFileSync } from 'node:child_process';
        const head = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
        const files = frozen.freeze(marks.marksDir(), 'RT-7-probe', '$BRANCH_DIR');
        marks.open().writeApproval('RT-7-probe', { answer: 'Одобряю', branch: 'RT-7-probe', head, files, place: {} });")
}
coupling_code() { (cd "$1" && node tools/check-coupling.mjs --base=origin/main > "$WORK/coupling.out" 2>&1; echo $?); }

if want coupling; then
    # SC-AK-2140 — проверка связей читает одобренный план из замороженной копии
    REPO="$(coupling_tree coupling-named)"
    approve_here "$REPO"
    (cd "$REPO" && printf "import './b.mjs';\nimport './c.mjs';\n" > libs/a.mjs && "${G[@]}" commit -qam 'feat: a читает c')
    rm -rf "${REPO:?}/$BRANCH_DIR"
    report 'SC-AK-2140 — рост, названный замороженным планом, проходит' "$(coupling_code "$REPO")" '0'
    report 'SC-AK-2140 — движок не находит расхождений с решением плана' "$(cd "$REPO" && node --input-type=module -e "
        import { gaps } from '$ASSETS/task-flow/measure/design.mjs';
        import * as git from '$SOURCE_DIR/git.mjs';
        import * as design from '$SOURCE_DIR/design.mjs';
        import * as coupling from '$SOURCE_DIR/coupling.mjs';
        import * as folder from '$SOURCE_DIR/folder.mjs';
        const s = { git: git.open(), design: design.open(), coupling: coupling.open(), folder: folder.open() };
        console.log(s.design.rows(s.folder.plan('RT-7-probe')).state, gaps(s)().length);")" 'table 0'
    (cd "$REPO" && printf "import './c.mjs';\n" > libs/e.mjs && "${G[@]}" commit -qam 'feat: e читает c')
    report 'SC-AK-2140 — рост, не названный планом, отказан' "$(coupling_code "$REPO")" '1'
    report 'SC-AK-2140 — отказ называет рост' "$(grep -q 'libs/e.mjs.*0 → 1' "$WORK/coupling.out" && echo есть)" 'есть'

    REPO="$(coupling_tree coupling-head)"
    (cd "$REPO" && printf "import './b.mjs';\nimport './c.mjs';\n" > libs/a.mjs && "${G[@]}" commit -qam 'feat: a читает c до плана')
    printf '# Plan\n\nсвязи не растут\n' > "$REPO/$BRANCH_DIR/plan.md"
    approve_here "$REPO"
    report 'SC-AK-2140 — код головы одобрения стоит до плана' "$(coupling_code "$REPO")" '0'

    # SC-AK-2143 — прогноз читает план из копии и момент разбора из отметки
    REPO="$(approved_tree coupling-forecast)"
    flow_in "$REPO" step 1.1 > /dev/null
    rm -rf "${REPO:?}/$BRANCH_DIR"
    report 'SC-AK-2143 — мера разбора папки выполнена' "$(folder_in "$REPO" 'folder.archived("RT-7-probe") !== null')" 'true'
    report 'SC-AK-2143 — прогноз: план из копии, момент разбора из отметки' "$(cd "$REPO" && node --input-type=module -e "
        import { historyOf } from '$CHECKS/flow-forecast.mjs';
        const h = historyOf(process.cwd(), 'docs/tasks');
        console.log(h.plan('RT-7-probe')?.includes('Проба сделана'), Number.isFinite(h.removedAt('RT-7-probe')));")" 'true true'
    OUT="$(cd "$REPO" && RT_FLOW_RECORDS="$WORK/records" node "$CHECKS/task-flow-script.mjs" forecast --days 30 2>&1; echo "exit $?")"
    report 'SC-AK-2143 — прогноз отвечает и его вывод не пуст' "$(tail -1 <<< "$OUT")|$(($(wc -l <<< "$OUT") > 1))" 'exit 0|1'
fi

if want action; then
    # Действие состояния `разбор-кончился` в двух формах: движок дерева печатает свою
    act_of() { (cd "$1" && node "$CHECKS/task-flow-script.mjs" states | grep 'разбор-кончился'); }
    OUT="$(act_of "$(tree_of act-work "$WORKCOPY" RT-7-probe)")"
    report 'папка в рабочей копии: действие — снять папку с диска' "$(grep -c 'remove the folder from disk' <<< "$OUT")|$(grep -c 'last commit' <<< "$OUT")" '1|0'
    OUT="$(act_of "$(tree_of act-hist '{}' RT-7-probe)")"
    report 'папка в истории: действие — последний коммит' "$(grep -c 'last commit' <<< "$OUT")|$(grep -c 'from disk' <<< "$OUT")" '1|0'
    for view in rules/task-flow.md defaults/turn-map.md task-flow/flow.md; do
        report "$view печатает действие в двух формах" \
            "$(grep 'разбор-кончился' "$ASSETS/$view" | grep -c 'last commit; a `workcopy` tree: remove the folder from disk')" '1'
    done
fi

if want texts; then
    # Каждый абзац текстов из списка спеки, где сказано, что папка, план, соглашение, ход работы или
    # передача коммитятся, называет вариант дерева вида `workcopy` в том же абзаце.
    TEXTS='rules/task-flow-plan.md rules/task-flow-handover.md rules/turn-conduct.md rules/task-flow.md
        patterns/task-flow-archive.md patterns/task-flow-close.md patterns/autonomous-work-run.md patterns/task-flow-start.md
        patterns/code-design-choose.md patterns/git-workflow-pr-body.github.md pitfalls/task-flow.md pitfalls/task-flow.2.md
        pitfalls/task-flow-archive.md pitfalls/task-flow-close.md pitfalls/task-flow-close.2.md pitfalls/task-flow-handoff.md
        pitfalls/task-flow-start.md pitfalls/task-flow-resume.md pitfalls/git-workflow.azure.md pitfalls/git-workflow.2.azure.md
        pitfalls/git-workflow-pr-body.github.md samples/tasks/_template/plan.md samples/tasks/_template/grill.md
        samples/tasks/_template/progress.md docs/GLOSSARY.md hooks/turn-entry-load.sh hooks/handoff-write.sh defaults/project.sh ../CONFIG.md
        pitfalls/git-workflow.2.github.md pitfalls/git-workflow.2.gitlab.md pitfalls/git-workflow-commit.github.md
        patterns/queue-audit-read.github.md'
    # shellcheck disable=SC2086
    OUT="$(cd "$ASSETS" && node -e '
        const { readFileSync } = require("node:fs");
        const SAYS = /(task folder|the folder|plan|agreement|progress|handover)\b[^.]{0,120}\b(commit(ted|s)?|into the branch|by the last commit)\b|\b(committed|commits|taken apart by)\b[^.]{0,80}\b(task folder|the folder|plan|agreement|progress)\b|\bit is committed\b|git add [^\n]*tasks\/|takes? the (task )?folder apart/i;
        const NAMES = /workcopy|working copy only|folder in the working copy/i;
        let read = 0, bad = 0;
        for (const f of process.argv.slice(1)) {
            const paras = readFileSync(f, "utf8").split(/\n\s*\n/);
            read += paras.filter((p) => SAYS.test(p)).length;
            for (const p of paras.filter((p) => SAYS.test(p) && !NAMES.test(p))) { bad += 1; console.error(`${f}: ${p.slice(0, 120)}`); }
        }
        console.log(`${read > 20 ? "read" : "few"} ${bad}`);' $TEXTS 2>&1)"
    report 'тексты о коммите папки называют вариант дерева вида workcopy' "$(tail -1 <<< "$OUT")" 'read 0'
    report 'CONFIG.md: workcopy работает, шаблон папки в истории' \
        "$(grep -c 'папка задачи не коммитится' "$ASSETS/../CONFIG.md")|$(grep -c '`_template` остаётся в истории' "$ASSETS/../CONFIG.md")" '1|1'
fi

[ "$GROUP" = helpers ] && return 0
suite_result "папка задачи в рабочей копии${1:+: $1}"
