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

echo "папка задачи в рабочей копии${1:+: $1}"

WORK="$(mktemp -d)"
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
    repo="$(tree_of "$1" "$WORKCOPY" RT-7-probe)"
    f="$repo/$BRANCH_DIR"
    mkdir -p "$f"
    printf '%s\n' '# Разбор' '' '## The owner request' '' '> Сделай пробу.' '' '**Behaviour:** unchanged — проба' > "$f/grill.md"
    printf '%s\n' '# Plan' '' '**Task:** RT-7 · **Branch:** RT-7-probe' '**Behaviour:** unchanged — проба' '' \
        '## Decision' '' 'No decision: проба, символов не добавляется.' '' '## Task footprint' '' \
        '| What | Where |' '| --- | --- |' '| Code (правится) | `README.md` |' '' '## Stages' '' '### 1. Проба' '' '- **Steps:**' \
        '    1. Проба сделана' "       Check: \`sh $BRANCH_DIR/check.sh\` → /^done\$/" > "$f/plan.md"
    printf 'cat result.txt 2>/dev/null || echo notyet\n' > "$f/check.sh"
    printf '%s' "$repo"
}
records_of() { printf '%s' "$WORK/records/$(cd "$1" && pwd -P | sed 's#[/.]#-#g')"; }
# Запись сессии: вызовы ролей, если второй довод `yes`, и ответ владельца со временем третьего довода.
said() {
    local rec
    rec="$(records_of "$1")"
    mkdir -p "$rec"
    {
        if [ "$2" = yes ]; then
            printf '%s\n' '{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Agent","input":{"subagent_type":"product-strategist"}}]}}' \
                '{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Agent","input":{"subagent_type":"goal-critic"}}]}}'
        fi
        printf '{"type":"user","uuid":"u-1","timestamp":"%s","toolUseResult":{"answers":{"Одобряешь план RT-7?":"Одобряю план RT-7"}},"message":{"content":[]}}\n' "$3"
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
    said "$REPO" no 2099-01-01T00:00:00Z
    OUT="$(flow_in "$REPO" plan-red)"
    report 'SC-AK-2144 — ответ без ролей: отметки нет' "$(mark_of "$REPO" .answer || echo none)" 'none'
    report 'SC-AK-2144 — ответ без ролей: замороженной копии нет' "$([ -d "$REPO/.git/rt-kit/approval/RT-7-probe" ] && echo yes || echo no)" 'no'
    report 'SC-AK-2144 — отказ называет роли' "$(grep -c 'the calls of product-strategist and goal-critic' <<< "$OUT")" '1'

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
    report 'SC-AK-2122 — правка плана на диске: одобрение держится' "$(approved_in "$REPO")" 'true'
    report 'SC-AK-2122 — правка плана на диске: читается замороженный план' \
        "$(folder_in "$REPO" 'folder.plan("RT-7-probe").includes("правка после")')" 'false'

    # SC-AK-2139 — новое одобрение держит прежнюю голову, пока она предок
    commit_in "$REPO" two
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
    report 'SC-AK-2124 — отказ называет запись плана после ответа' "$(grep -c 'the last write of the plan file' <<< "$OUT")" '1'
    said "$REPO" no 2099-01-01T00:00:00Z
    report 'SC-AK-2124 — ответ после записи плана: отметка есть' "$(flow_in "$REPO" plan-red | grep -c 'the approval mark is written')" '1'
fi

# Одобренный план в дереве вида `workcopy`: plan-red, ход работы на диске, работа шага сделана.
approved_tree() {
    local repo
    repo="$(approval_tree "$1")"
    said "$repo" yes 2099-01-01T00:00:00Z
    flow_in "$repo" plan-red > /dev/null
    printf '%s\n' '# Progress' '' '## Steps' '' '- [>] 1.1 Проба сделана' > "$repo/$BRANCH_DIR/progress.md"
    printf 'done\n' > "$repo/result.txt"
    printf '%s' "$repo"
}

if want steps; then
    # SC-AK-2123 — шаг отказан, пока замороженный файл расходится с копией
    REPO="$(approved_tree steps-frozen)"
    cp "$REPO/$BRANCH_DIR/grill.md" "$WORK/grill.keep"
    printf 'правка\n' >> "$REPO/$BRANCH_DIR/grill.md"
    OUT="$(flow_in "$REPO" step 1.1)"
    report 'SC-AK-2123 — правка разбора на диске: шаг отказан' "$(grep -c 'совпало' <<< "$OUT")" '0'
    report 'SC-AK-2123 — отказ называет разбор и замороженную копию' \
        "$(grep -c "differs from the frozen copy: $BRANCH_DIR/grill.md" <<< "$OUT")" '1'
    cp "$WORK/grill.keep" "$REPO/$BRANCH_DIR/grill.md"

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
    sed 's/RT-7/AB-1/g' "$(records_of "$REPO")/session.jsonl" > "$WORK/session.ab" && mv "$WORK/session.ab" "$(records_of "$REPO")/session.jsonl"
    report 'SC-AK-2142 — план ветки feat/AB-1 одобрен' "$(flow_in "$REPO" plan-red | grep -c 'the approval mark is written')" '1'
    printf '%s\n' '# Progress' '' '## Steps' '' '- [>] 1.1 Проба сделана' > "$F/progress.md"
    printf 'done\n' > "$REPO/result.txt"
    OUT="$(flow_in "$REPO" step 1)"
    report 'SC-AK-2142 — этап не называет папку разобранной' "$(grep -c 'taken apart' <<< "$OUT")" '0'
    report 'SC-AK-2142 — этап меряет шаг замороженного плана' "$(grep -c 'совпало$' <<< "$OUT")" '1'
    report 'SC-AK-2142 — в истории ветки нет пути папки' "$(git -C "$REPO" log --format=%H -- docs | wc -l | tr -d ' ')" '0'
fi

suite_result "папка задачи в рабочей копии${1:+: $1}"
