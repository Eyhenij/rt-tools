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

suite_result "папка задачи в рабочей копии${1:+: $1}"
