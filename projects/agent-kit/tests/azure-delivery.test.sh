#!/usr/bin/env bash
# Сценарии сдачи на Azure DevOps: профиль дерева, очередь работ на Azure Boards, заведение задачи,
# запуски CI, раскладка и тексты, образец дерева Azure.
#
# Набор делится на группы: первый аргумент называет одну, без аргумента идут все. Группа, в которой
# не прошёл ни один случай, красная по строке итога: «0 ok». Сценарии раскладки читают собранный
# пакет: перед набором идёт сборка пакета.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

GROUP="${1:-all}"
want() { [ "$GROUP" = all ] || [ "$GROUP" = "$1" ]; }

echo "сдача на Azure DevOps${1:+: $1}"

unset FORCE_COLOR
export NO_COLOR=1
WORK="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$WORK"' EXIT

. "$(dirname "${BASH_SOURCE[0]}")/lib-azure.sh"

if want profile; then
    report 'SC-AK-2169 — GitLab отказан проверкой профиля и назван с github и azure' \
        "$(names "$(cfg '{"variants":{"host":"gitlab"}}')" 'variants.host' github azure)" yes
    report 'SC-AK-2169 — файлы варианта GitLab на месте, init его предлагает' \
        "$(grep -c '"gitlab"' "$ASSETS/variants.json" | awk '{print ($1 > 0)}')" 1

    AZ='"variants":{"host":"azure"}'
    for pair in 'states|{"review":"For review"}' 'states|{"in-review":3}' 'pipeline|"ci"' 'pipeline|0' 'area|5' 'key|"rt"' 'key|"R2"'; do
        field="${pair%%|*}" value="${pair#*|}"
        json="{$AZ,\"flow\":{\"epics\":false,\"$field\":$value}}"
        report "SC-AK-2185 — неверное flow.$field ($value) отказывает и называет поле" \
            "$(names "$(cfg "$json")" "flow.$field")" yes
    done
    # Текст собран заранее: bash 3.2 раскрывает фигурные скобки внутри вложенной подстановки.
    json="{$AZ,\"flow\":{\"epics\":false,\"key\":\"RT\",\"states\":{\"in-review\":\"For review\"},\"pipeline\":5,\"workItemType\":\"Bug\",\"area\":\"Shop\",\"iteration\":\"Shop\\\\Sprint 1\",\"assignee\":\"dev@example.test\"}}"
    report 'SC-AK-2185 — верные поля Azure раскладку не держат' "$(cfg "$json")" ok
    for pair in 'states|{"in-review":"For review"}' 'pipeline|5' 'workItemType|"Bug"' 'area|"Shop"' 'iteration|"Shop"' 'assignee|"dev@example.test"' 'key|"RT"'; do
        field="${pair%%|*}" value="${pair#*|}"
        json="{\"flow\":{\"$field\":$value}}"
        report "SC-AK-2206 — flow.$field на дереве GitHub отказан как поле только Azure" \
            "$(names "$(cfg "$json")" "flow.$field" Azure)" yes
    done

    # Ветка типа `release`: профиль, хуки и движок читают задачу RT-7 и папку `docs/tasks/release/RT-7`.
    T="$WORK/release"
    mkdir -p "$T/.claude" && printf '{"flow":{"branch":"type/key-number"}}\n' > "$T/.claude/rt-kit.json"
    report 'SC-AK-2164 — профиль читает задачу ветки release/RT-7' \
        "$(node --input-type=module -e "import * as p from '$CHECKS/flow-profile.mjs'; console.log(p.taskKeyOfBranch('release/RT-7', 'type/key-number'), p.taskFolderOf('docs/tasks', 'release/RT-7', 'type/key-number'))")" \
        'RT-7 docs/tasks/release/RT-7'
    report 'SC-AK-2164 — хуки читают номер ветки release/RT-7' \
        "$(cd "$T" && CLAUDE_PROJECT_DIR="$T" bash -c ". '$DEFAULTS/project.sh'; . '$DEFAULTS/branch.sh'; rt_task_branch_ok release/RT-7 && rt_task_branch_number release/RT-7")" 7
    report 'SC-AK-2164 — список типов хуков ролей знает release' "$(grep -c 'release' "$ASSETS/hooks/role-calls.sh" | awk '{print ($1 > 0)}')" 1

    # Ключ задачи: `flow.key`, иначе `board.taskKey` блока очереди.
    K="$WORK/key"
    mkdir -p "$K/.claude/rt-kit" && printf '{"board":{"taskKey":"RT"}}\n' > "$K/.claude/rt-kit/checks.json"
    key_of() { node --input-type=module -e "import { readProfile } from '$CHECKS/flow-profile.mjs'; console.log(readProfile(process.argv[1]).key)" "$K"; }
    printf '{"variants":{"host":"azure"},"flow":{"epics":false}}\n' > "$K/.claude/rt-kit.json"
    report 'SC-AK-2222 — без flow.key ключ берётся из board.taskKey' "$(key_of)" RT
    printf '{"variants":{"host":"azure"},"flow":{"epics":false,"key":"AB"}}\n' > "$K/.claude/rt-kit.json"
    report 'SC-AK-2222 — flow.key выигрывает у board.taskKey' "$(key_of)" AB

    # Состояния типа читаются с версией 6.0; отказ клиента назван.
    fake_az
    az_rule '6.0-preview.1' FAIL
    az_rule 'workItemTypeStates --api-version 6.0' '{"value":[{"name":"Active","category":"InProgress"}]}'
    az_rule 'work-item show --id 1' '{"id":1,"fields":{"System.State":"Active","System.WorkItemType":"Bug"}}'
    card() {
        PATH="$WORK/sbin:$PATH" node --input-type=module -e "
            import { reads } from '$SOURCE/host-azure.mjs';
            try { console.log(JSON.stringify(reads(() => 'https://dev.azure.com/acme/Shop/_git/shop').issue(1).status)); }
            catch (error) { console.log('отказ: ' + error.message); }"
    }
    report 'SC-AK-2163 — состояние читается с версией 6.0 и ложится в колонку' "$(card)" '"in-progress"'
    report 'SC-AK-2163 — чтение состояний названо с --api-version 6.0' "$(grep -c -- '--api-version 6.0$\|--api-version 6.0 ' "$WORK/az.calls" | awk '{print ($1 > 0)}')" 1
    : > "$WORK/az.rules"
    az_rule 'workItemTypeStates' FAIL
    az_rule 'work-item show --id 1' '{"id":1,"fields":{"System.State":"Active","System.WorkItemType":"Bug"}}'
    report 'SC-AK-2163 — отказ клиента на чтении состояний назван' "$(card | grep -c 'az')" 1
fi

if want helper; then
    TREE="$(az_tree)"
    fake_az
    process 'New:Proposed' 'Active:InProgress' 'For review:Resolved' 'Closed:Completed'
    item 7 Active 'Карточка без номера' owner@example.test
    az_rule 'pr list --org https://dev.azure.com/acme --project Shop --repository shop --source-branch fix/RT-7 --status active' \
        '[{"pullRequestId":12,"status":"active","isDraft":false,"createdBy":{"uniqueName":"owner@example.test"},"reviewers":[{"uniqueName":"lead@example.test"}],"mergeStatus":"succeeded","sourceRefName":"refs/heads/fix/RT-7","targetRefName":"refs/heads/develop"}]'
    az_rule 'pr list --org https://dev.azure.com/acme --project Shop --repository shop --source-branch fix/RT-7 --status all' \
        '[{"pullRequestId":12,"status":"active"}]'
    az_rule 'pr work-item list --id 12' '[{"id":7}]'
    az_rule 'pr show --id 12' '{"pullRequestId":12,"status":"active","isDraft":false,"createdBy":{"uniqueName":"owner@example.test"},"reviewers":[{"uniqueName":"lead@example.test"}],"mergeStatus":"succeeded","sourceRefName":"refs/heads/fix/RT-7","targetRefName":"refs/heads/develop"}'
    report 'SC-AK-2149 — task: задача открыта и стоит в работе' "$(field '[.exists, .open, .status, .assigned]' task 7)" '[true,true,"in-progress",true]'
    report 'SC-AK-2149 — pr <n>: номер, черновик, база, рецензенты, задачи' \
        "$(field '[.number, .draft, .branch, .base, .reviewers, .workItems]' pr 12)" '[12,false,"fix/RT-7","develop",["lead@example.test"],[7]]'
    report 'SC-AK-2149 — pr <ветка> находит активный PR ветки' "$(field '.number' pr fix/RT-7)" 12
    report 'SC-AK-2149 — merged: у ветки есть активный PR, влитого нет' "$(field '.merged' merged fix/RT-7)" null

    # Запуск на голове PR: красный запуск политики PR несёт голову в pr.sourceSha, а в sourceVersion —
    # коммит слияния; второй идёт; у третьего запуска нет; ветка четвёртого зелёная по sourceVersion.
    for n in 21 22 23 24; do
        az_rule "pr show --id $n" "{\"pullRequestId\":$n,\"status\":\"active\",\"isDraft\":false,\"sourceRefName\":\"refs/heads/fix/RT-7\",\"targetRefName\":\"refs/heads/develop\",\"lastMergeSourceCommit\":{\"commitId\":\"h$n\"}}"
        az_rule "pr work-item list --id $n" '[]'
    done
    az_rule 'pipelines runs list' '[{"id":1,"status":"completed","result":"failed","sourceVersion":"m21","triggerInfo":{"pr.sourceSha":"h21"}},{"id":2,"status":"inProgress","sourceVersion":"h22"},{"id":4,"status":"completed","result":"succeeded","sourceVersion":"h24"}]'
    report 'SC-AK-2235 — pr <n>: run на голове по pr.sourceSha и sourceVersion' \
        "$(field '.run' pr 21) $(field '.run' pr 22) $(field '.run' pr 23) $(field '.run' pr 24)" '"failure" "running" "none" "success"'
    # Хук слияния зовёт настоящий помощник очереди образца: красный запуск отказывает и называет az.
    mkdir -p "$TREE/tools/task-flow/source"
    cp "$CHECKS/board.azure.mjs" "$TREE/tools/board.mjs"
    cp "$CHECKS/flow-profile.mjs" "$TREE/tools/"
    cp "$SOURCE/host-azure.mjs" "$TREE/tools/task-flow/source/"
    out="$(cd "$TREE" && jq -n --arg c 'az repos pr update --id 21 --status completed' --arg d "$TREE" '{session_id:"t",tool_name:"Bash",tool_input:{command:$c},cwd:$d}' \
        | CLAUDE_PROJECT_DIR="$TREE" PATH="$WORK/sbin:$PATH" "$ASSETS/hooks/git-guard-delivery.sh" 2>/dev/null)"
    report 'SC-AK-2235 — слияние при красном запуске отказано и называет az pipelines runs, не gh' \
        "$(printf '%s' "$out" | jq -r '.hookSpecificOutput.permissionDecision // "allow"') $(names "$out" 'az pipelines runs') $(printf '%s' "$out" | grep -c 'gh run')" 'deny yes 0'
    # Перезапуск политики — новый запуск на той же голове: судит последний запуск конвейера.
    az_rule 'pr show --id 25' '{"pullRequestId":25,"status":"active","isDraft":false,"sourceRefName":"refs/heads/fix/RT-7","targetRefName":"refs/heads/develop","lastMergeSourceCommit":{"commitId":"h25"}}'
    az_rule 'pr work-item list --id 25' '[]'
    sed -i.bak 's/"sourceVersion":"h24"}\]/"sourceVersion":"h24"},{"id":51,"status":"completed","result":"failed","sourceVersion":"h25","definition":{"id":5}},{"id":52,"status":"completed","result":"succeeded","sourceVersion":"h25","definition":{"id":5}}]/' "$WORK/az.rules"
    report 'SC-AK-2235 — зелёный перезапуск после красного снимает failure' "$(field '.run' pr 25)" '"success"'
    # Без прав на конвейеры чтение запусков отказано, а PR доходит до проверок без требования к запуску.
    sed -i.bak 's/^pipelines runs list\t.*$/pipelines runs list\tFAIL:TF400813: The user is not authorized to access this resource./' "$WORK/az.rules"
    report 'SC-AK-2235 — отказ чтения запусков не прячет PR' "$(field '[.exists, .number, .run]' pr 21)" '[true,21,"none"]'
    : > "$WORK/az.rules"
    az_rule 'work-item show' 'FAIL:Failed to establish a new connection: [Errno 8] nodename nor servname provided, or not known'
    az_rule 'repos pr' 'FAIL:Failed to establish a new connection: [Errno 8] nodename nor servname provided, or not known'
    report 'SC-AK-2149 — без сети каждое чтение печатает {"offline":true}' \
        "$(board task 7 | head -1) $(board pr 12 | head -1) $(board merged fix/RT-7 | head -1) $(board conflicts | head -1)" \
        '{"offline":true} {"offline":true} {"offline":true} {"offline":true}'

    : > "$WORK/az.rules"
    process 'New:Proposed' 'Active:InProgress' 'For review:Resolved' 'Closed:Completed'
    item 7 Active
    az_rule 'work-item update --id 7' '{"id":7}'
    out="$(board move 7 in-review)"
    report 'SC-AK-2150 — in-review пишет For review' "$(grep -c -- '--state For review' "$WORK/az.calls")" 1
    report 'SC-AK-2150 — помощник печатает ход из работы в ревью' "$(printf '%s' "$out" | head -1)" '#7: in-progress → review (For review)'
    : > "$WORK/az.calls"
    out="$(board move 7 review)"
    report 'SC-AK-2150 — чужое слово отказано и названы четыре слова' \
        "$(names "$out" backlog in-progress in-review done) $(updates)" 'yes 0'
    : > "$WORK/az.rules"
    process 'New:Proposed' 'Active:InProgress' 'Closed:Completed'
    item 7 Active
    az_rule 'work-item show --id 8' 'FAIL:TF401232: Work item 8 does not exist, or you do not have permissions to read it.'
    out="$(board move 7 in-review)"
    report 'SC-AK-2150 — процесс без Resolved: отказ называет in-review и Resolved' "$(names "$out" in-review Resolved) $(updates)" 'yes 0'
    out="$(board move 8 in-review)"
    report 'SC-AK-2150 — нет карточки 8: отказ называет 8' "$(names "$out" ' 8 ') $(updates)" 'yes 0'

    : > "$WORK/az.rules"
    process 'New:Proposed' 'Active:InProgress' 'Resolved:Resolved' 'For review:Resolved' 'Review approved:Resolved' 'Closed:Completed'
    item 7 Active
    az_rule 'work-item update --id 7' '{"id":7}'
    TREE="$(az_tree '"states":{"in-review":"For review"}')"
    board move 7 in-review >/dev/null
    report 'SC-AK-2173 — flow.states называет For review' "$(grep -c -- '--state For review' "$WORK/az.calls")" 1
    : > "$WORK/az.calls"
    TREE="$(az_tree)"
    board move 7 in-review >/dev/null
    report 'SC-AK-2173 — без flow.states первое состояние Resolved по порядку' "$(grep -c -- '--state Resolved ' "$WORK/az.calls")" 1
    : > "$WORK/az.calls"
    TREE="$(az_tree '"states":{"in-review":"Closed"}')"
    out="$(board move 7 in-review)"
    report 'SC-AK-2173 — Closed для in-review отказан с категорией' "$(names "$out" Closed Completed in-review) $(updates)" 'yes 0'

    TREE="$(az_tree)"
    : > "$WORK/az.rules"
    process 'New:Proposed' 'Active:InProgress' 'Closed:Completed'
    item 7 Active 'Чистая правка без номера'
    report 'SC-AK-2186 — задача без номера в заголовке и без области: numbered и onBoard' "$(field '[.numbered, .onBoard]' task 7)" '[true,true]'

    item 9 Active 'Девятая' owner@example.test
    report 'SC-AK-2203 — карточка без System.AssignedTo не назначена, с ним назначена' \
        "$(field '.assigned' task 7) $(field '.assignees' task 9)" 'false ["owner@example.test"]'
    # Ярус задачи хука сдачи на ответе помощника: подсказка назначения на Azure — команда `az`.
    hint() {
        (cd "$TREE" && CLAUDE_PROJECT_DIR="$TREE" bash -c "
            unmet() { printf '%s\n' \"\$3\"; }
            rt_needs() { return 0; }
            rt_delivery_task_state() { PATH='$WORK/sbin:$PATH' node '$CHECKS/board.azure.mjs' task \"\$1\"; }
            . '$DEFAULTS/project.sh'
            task_new='npm run task:new' board_check='npm run check:board' task_move='npm run task:move' task_bot=''
            . '$HOOKS/git-guard-delivery-task.sh'
            check_task $1 'the branch'")
    }
    out="$(hint 7)"
    report 'SC-AK-2203 — отказ по 7 называет az boards work-item update --id 7 --assigned-to, не check:board' \
        "$(names "$out" 'az boards work-item update --id 7 --assigned-to') $(printf '%s' "$out" | grep -c 'check:board')" 'yes 0'
    report 'SC-AK-2203 — по 9 отказа за исполнителя нет' "$(hint 9 | grep -c 'assignee')" 0

    : > "$WORK/az.rules"
    az_rule 'pr show --id 12' '{"pullRequestId":12,"status":"active","createdBy":{"uniqueName":"owner@example.test"},"reviewers":[{"uniqueName":"owner@example.test"}],"sourceRefName":"refs/heads/fix/RT-7","targetRefName":"refs/heads/develop"}'
    az_rule 'pr show --id 13' '{"pullRequestId":13,"status":"active","createdBy":{"uniqueName":"owner@example.test"},"reviewers":[],"sourceRefName":"refs/heads/fix/RT-8","targetRefName":"refs/heads/develop"}'
    az_rule 'pr work-item list' '[]'
    report 'SC-AK-2207 — PR 12 с автором-рецензентом рассмотрен, PR 13 без рецензента нет' \
        "$(field '.reviewed' pr 12) $(field '.reviewed' pr 13)" 'true false'

    : > "$WORK/az.rules"
    az_rule 'pr list --org https://dev.azure.com/acme --project Shop --repository shop --status active' \
        '[{"pullRequestId":21,"status":"active","mergeStatus":"conflicts","sourceRefName":"refs/heads/fix/RT-7"},{"pullRequestId":22,"status":"active","mergeStatus":"conflicts","sourceRefName":"refs/heads/spike-x"},{"pullRequestId":24,"status":"active","mergeStatus":"succeeded","sourceRefName":"refs/heads/fix/RT-9"}]'
    report 'SC-AK-2208 — conflicts называет только PR ветки задачи' "$(field '.conflicting' conflicts)" '[{"number":21,"branch":"fix/RT-7"}]'
    report 'SC-AK-2208 — conflicts читает только активные PR' "$(grep -c -- '--status active' "$WORK/az.calls")" "$(grep -c 'pr list' "$WORK/az.calls")"

    : > "$WORK/az.rules"
    process 'New:Proposed' 'Active:InProgress' 'Review approved:Resolved' 'Closed:Completed'
    item 7 'Review approved'
    item 8 Closed
    report 'SC-AK-2223 — 7 в Review approved открыта в колонке review, 8 в Closed закрыта' \
        "$(field '[.open, .status]' task 7) $(field '[.open, .status]' task 8)" '[true,"review"] [false,"closed"]'
    az_rule 'source-branch fix/RT-7 --status all' '[{"pullRequestId":12,"status":"active","isDraft":false,"sourceRefName":"refs/heads/fix/RT-7","targetRefName":"refs/heads/develop","lastMergeSourceCommit":{"commitId":"abc"}}]'
    handed() {
        (cd "$TREE" && PATH="$WORK/sbin:$PATH" node --input-type=module -e "
            import { reads } from '$SOURCE/host-azure.mjs';
            import { handed } from '$ASSETS/task-flow/measure/pr.mjs';
            const r = reads(() => 'https://dev.azure.com/acme/Shop/_git/shop');
            const host = { ...r, kind: () => 'azure', remoteContains: () => true };
            const git = { branch: () => 'fix/RT-7', taskOf: () => 7 };
            console.log(r.issue(7).status, handed({ git, host, folder: {} })());")
    }
    report 'SC-AK-2223 — движок видит 7 в review, и работа ветки отдана' "$(handed)" 'review true'
    # Завершённый PR без ветки на сервере остаётся сданной работой, брошенный — нет.
    : > "$WORK/az.rules"
    process 'New:Proposed' 'Active:InProgress' 'Review approved:Resolved' 'Closed:Completed'
    item 7 Closed
    az_rule 'source-branch fix/RT-7 --status all' '[{"pullRequestId":12,"status":"completed","isDraft":false,"sourceRefName":"refs/heads/fix/RT-7","targetRefName":"refs/heads/develop","lastMergeSourceCommit":{"commitId":"abc"}}]'
    report 'SC-AK-2236 — завершённый PR остаётся сданным' "$(handed | cut -d' ' -f2)" true
    : > "$WORK/az.rules"
    process 'New:Proposed' 'Active:InProgress' 'Review approved:Resolved' 'Closed:Completed'
    item 7 Closed
    az_rule 'source-branch fix/RT-7 --status all' '[{"pullRequestId":12,"status":"abandoned","isDraft":false,"sourceRefName":"refs/heads/fix/RT-7","targetRefName":"refs/heads/develop","lastMergeSourceCommit":{"commitId":"abc"}}]'
    report 'SC-AK-2236 — брошенный PR не сдан' "$(handed | cut -d' ' -f2)" false
fi

if want create; then
    TREE="$(az_tree '"area":"Shop","iteration":"Shop\\Sprint 1","assignee":"dev@example.test"')"
    fake_az
    process 'New:Proposed' 'Active:InProgress' 'Resolved:Resolved' 'Closed:Completed'
    az_rule 'work-item create' '{"id":7}'
    item 7 New 'x' dev@example.test
    # Вывод команды заведения: строки stdout, затем «err:» и stderr, затем код.
    create() {
        (cd "$TREE" && PATH="$WORK/sbin:$PATH" node "$CHECKS/task-new.azure.mjs" "$@" 2>"$WORK/create.err"; echo "code $?"; sed 's/^/err: /' "$WORK/create.err")
    }
    out="$(create --kind fix --title 'x' --slug x)"
    call="$(grep 'work-item create' "$WORK/az.calls")"
    report 'SC-AK-2167 — команда печатает только строку ветки' "$(printf '%s' "$out" | grep -v '^code\|^err' )" 'fix/RT-7'
    report 'SC-AK-2167 — заводится Task в состоянии backlog с областью, итерацией и исполнителем' \
        "$(names "$call" '--type Task' 'System.State=New' '--area Shop' '--iteration Shop\Sprint 1' '--assigned-to dev@example.test')" yes
    report 'SC-AK-2167 — тело без строки эпика' "$(printf '%s' "$call" | grep -ci 'epic\|эпик')" 0
    report 'SC-AK-2167 — помощник подтвердил карточку' "$(grep -c 'work-item show --id 7' "$WORK/az.calls")" 1

    : > "$WORK/az.rules"
    : > "$WORK/az.calls"
    process 'New:Proposed' 'Active:InProgress' 'Closed:Completed'
    az_rule 'work-item create' '{"id":7}'
    az_rule 'work-item show --id 7' 'FAIL:TF401232: Work item 7 does not exist, or you do not have permissions to read it.'
    out="$(create --kind fix --title 'x')"
    report 'SC-AK-2167 — карточку не нашёл помощник: отказ называет 7 и запрещает завести снова' \
        "$(names "$out" 'code 1' ' 7 ' 'Do not create the task again') $(printf '%s' "$out" | grep -c '^fix/RT-7$')" 'yes 0'

    : > "$WORK/az.calls"
    out="$(create --title 'x')"
    report 'SC-AK-2204 — без --kind отказ до вызова az и список типов' \
        "$(names "$out" 'code 1' --kind fix feature release) $(grep -c . "$WORK/az.calls")" 'yes 0'
    out="$(create --kind feature-x --title 'x')"
    report 'SC-AK-2204 — --kind feature-x отказан до вызова az' \
        "$(names "$out" 'code 1' feature-x hotfix) $(grep -c . "$WORK/az.calls")" 'yes 0'

    : > "$WORK/az.rules"
    : > "$WORK/az.calls"
    process 'New:Proposed' 'Active:InProgress' 'Closed:Completed'
    az_rule 'work-item create' 'FAIL:ERROR: TF401320: Rule Error for field Area Path.\nThe value is not in the list of supported values.'
    out="$(create --kind fix --title 'x')"
    report 'SC-AK-2205 — отказ az напечатан обеими строками, строки ветки нет' \
        "$(names "$out" 'code 1' 'TF401320: Rule Error for field Area Path.' 'The value is not in the list of supported values.') $(printf '%s' "$out" | grep -c '^fix/')" 'yes 0'
    report 'SC-AK-2205 — карточка не заводится второй раз и не читается' \
        "$(grep -c 'work-item create' "$WORK/az.calls") $(grep -c 'work-item show' "$WORK/az.calls")" '1 0'
fi

if want ci; then
    fake_az
    HEAD_SHA=abc1234def5678
    # Удержание хода по CI над чтениями Azure: PR ветки fix/RT-7, запуски — ответ подставного `az`.
    # Доводы: flow.pipeline, события сессии JSON, сдвиг «сейчас» от конца запуска в секундах.
    cat > "$WORK/ci.mjs" <<JS
import { reads } from '$SOURCE/host-azure.mjs';
import { hold } from '$ASSETS/task-flow/measure/ci.mjs';
import { ciHoldReason } from '$CHECKS/flow-verdict.mjs';
const [pipeline, events, shift] = [Number(process.argv[2]), JSON.parse(process.argv[3] || '[]'), Number(process.argv[4] || 60)];
const END = Date.parse('2026-12-04T10:00:00Z');
const PR = { number: 12, head: 'fix/RT-7', headRefOid: '$HEAD_SHA', base: 'develop', createdAt: END };
const r = reads(() => 'https://dev.azure.com/acme/Shop/_git/shop', pipeline);
const host = { ...r, kind: () => 'azure', openPulls: () => [PR], issue: () => null };
const git = { branch: () => PR.head, taskOf: () => 7, profile: () => ({ base: 'develop', epics: false }) };
const tree = { copyEpic: () => null, list: () => [], read: () => null };
const got = hold({ git, host, tree, session: { events: () => events, now: () => END + shift * 1000 } })({});
const reason = got ? ciHoldReason(got) : '';
console.log(got ? got.kind + ' ' + (got.run?.id ?? '-') : 'none', /\bgh\b/.test(reason) ? 'gh' : 'no-gh', reason.replace(/\n/g, ' '));
JS
    ci_hold() { PATH="$WORK/sbin:$PATH" node "$WORK/ci.mjs" "$@" 2>&1; }
    END_AT=$(node -e "console.log(Date.parse('2026-12-04T10:00:00Z'))")
    run_json() { printf '{"id":%s,"status":"%s","result":"%s","sourceVersion":"%s","finishTime":"2026-12-04T10:00:00Z","definition":{"id":%s}}' "$1" "$2" "$3" "${4:-$HEAD_SHA}" "${5:-5}"; }
    runs() { : > "$WORK/az.rules"; az_rule 'pipelines runs list' "[$(IFS=,; echo "$*")]"; }
    call() { printf '{"kind":"call","name":"Bash","input":{"command":"%s"},"blocked":false,"at":%s,"branch":"fix/RT-7"}' "$1" "$((END_AT + 30000))"; }

    runs "$(run_json 41 inProgress '')" "$(run_json 40 completed failed older0000000)"
    out="$(ci_hold 0)"
    report 'SC-AK-2161 — идущий запуск головы держит ход, ход — цикл az pipelines runs show без gh' \
        "$(printf '%s' "$out" | cut -d' ' -f1-3) $(names "$out" 'az pipelines runs show --id 41')" 'running 41 no-gh yes'
    # Готовый цикл ожидания из хода при отказе `az` (нет входа) кончается кодом 1, а не ждёт вечно.
    watch_cmd="$(printf '%s' "$out" | sed -n 's/.*watch it in the background: `\([^`]*\)`.*/\1/p')"
    az_rule 'pipelines runs show' 'FAIL:Please run az login to setup account.'
    (PATH="$WORK/sbin:$PATH" perl -e 'alarm 20; exec @ARGV' bash -c "$watch_cmd" >/dev/null 2>&1); code=$?
    report 'SC-AK-2237 — цикл ожидания кончается кодом 1 на отказе az' "$code" 1
    runs "$(run_json 41 postponed '')"
    report 'SC-AK-2161 — postponed на голове тоже держит' "$(ci_hold 0 | cut -d' ' -f1-2)" 'running 41'
    report 'SC-AK-2161 — красный запуск старого коммита не держит' "$(runs "$(run_json 40 completed failed older0000000)"; ci_hold 0 | cut -d' ' -f1)" none

    for result in failed partiallySucceeded canceled; do
        runs "$(run_json 42 completed "$result")"
        out="$(ci_hold 0)"
        report "SC-AK-2162 — $result держит до чтения, ход — чтение через az" \
            "$(printf '%s' "$out" | cut -d' ' -f1-3) $(names "$out" 'az pipelines runs show --id 42')" 'red 42 no-gh yes'
        report "SC-AK-2162 — $result: после az pipelines runs show --id 42 не держит" \
            "$(ci_hold 0 "[$(call 'az pipelines runs show --id 42')]" | cut -d' ' -f1)" none
    done
    runs "$(run_json 42 completed succeeded)"
    report 'SC-AK-2162 — succeeded не держит' "$(ci_hold 0 | cut -d' ' -f1)" none

    : > "$WORK/az.rules"
    az_rule 'pipelines runs list --org https://dev.azure.com/acme --project Shop --top 100 --pipeline-ids 2' "[$(run_json 44 completed succeeded "$HEAD_SHA" 2)]"
    az_rule 'pipelines runs list' "[$(run_json 43 completed failed "$HEAD_SHA" 5),$(run_json 44 completed succeeded "$HEAD_SHA" 2)]"
    report 'SC-AK-2184 — без flow.pipeline красный запуск конвейера 5 держит' "$(ci_hold 0 | cut -d' ' -f1-2)" 'red 43'
    report 'SC-AK-2184 — с flow.pipeline 2 не держит' "$(ci_hold 2 | cut -d' ' -f1)" none

    runs "$(run_json 41 inProgress '')"
    watch='{"kind":"background","id":"b1","command":"until [ \"$(az pipelines runs show --id 41 --query status -o tsv)\" = completed ]; do sleep 30; done","output":"/tmp/b1.output"}'
    report 'SC-AK-2218 — фоновый цикл az pipelines runs show --id 41 снимает удержание 41' "$(ci_hold 0 "[$watch]" | cut -d' ' -f1)" none
    runs "$(run_json 42 completed failed)"
    report 'SC-AK-2218 — чтение лога devops invoke с 42 снимает удержание 42' \
        "$(ci_hold 0 "[$(call 'az devops invoke --area build --resource logs --route-parameters project=Shop buildId=42')]" | cut -d' ' -f1)" none
    report 'SC-AK-2218 — az pipelines runs list без номера не снимает' \
        "$(ci_hold 0 "[$(call 'az pipelines runs list --top 5')]" | cut -d' ' -f1-2)" 'red 42'

    runs
    report 'SC-AK-2219 — без flow.pipeline голова без запуска не держит' "$(ci_hold 0 '[]' 10 | cut -d' ' -f1)" none
    report 'SC-AK-2224 — с flow.pipeline 2 свежая голова держит' "$(ci_hold 2 '[]' 10 | cut -d' ' -f1)" fresh
    runs "$(run_json 45 inProgress '' "$HEAD_SHA" 2)"
    report 'SC-AK-2224 — затем идущий запуск конвейера 2 держит' "$(ci_hold 2 '[]' 10 | cut -d' ' -f1-2)" 'running 45'
fi

if want nogh; then
    TREE="$(az_tree)"
    GH_TREE="$WORK/gh-tree"
    mkdir -p "$GH_TREE/.claude" && git -C "$GH_TREE" init -q 2>/dev/null && printf '{}\n' > "$GH_TREE/.claude/rt-kit.json"
    # Подставной `gh` пишет каждый вызов: в дереве Azure запись должна остаться пустой.
    mkdir -p "$WORK/sbin"
    printf '#!/usr/bin/env bash\nprintf "%%s\\n" "$*" >> "%s/gh.calls"\necho "[]"\n' "$WORK" > "$WORK/sbin/gh" && chmod +x "$WORK/sbin/gh"
    : > "$WORK/gh.calls"
    # Умолчания профиля в дереве: выражение оболочки над ними.
    in_profile() { (cd "$1" && CLAUDE_PROJECT_DIR="$1" PATH="$WORK/sbin:$PATH" bash -c ". '$DEFAULTS/project.sh'; $2" 2>&1); }

    report 'SC-AK-2166 — начало сессии без прогона main молчит' \
        "$(cd "$TREE" && printf '{"hook_event_name":"SessionStart"}' | CLAUDE_PROJECT_DIR="$TREE" bash "$HOOKS/main-run-context.sh" 2>&1 | grep -c .)" 0
    report 'SC-AK-2166 — отказ о карточке на Azure называет az, не проверку очереди' \
        "$(in_profile "$TREE" 'printf %s "$RT_BOARD_CHECK_CMD"')" 'az boards work-item show --id <number>'

    report 'SC-AK-2172 — тело PR для обхода не спрашивается у gh' "$(in_profile "$TREE" 'rt_report_body_default 12; echo $?')" 1
    report 'SC-AK-2172 — исходы PR для метрик: «некого спросить»' "$(in_profile "$TREE" 'rt_pull_outcomes_default 2026-12-01; echo $?')" 3
    report 'SC-AK-2172 — слияния для метрик: «некого спросить»' "$(in_profile "$TREE" 'rt_merge_facts_default 2026-12-01; echo $?')" 3
    report 'SC-AK-2172 — запись gh пуста' "$(grep -c . "$WORK/gh.calls")" 0
    report 'SC-AK-2172 — на дереве GitHub исходы спрашивают gh' \
        "$(in_profile "$GH_TREE" 'rt_pull_outcomes_default 2026-12-01 >/dev/null; echo $?') $(grep -c 'pr list' "$WORK/gh.calls")" '0 1'

    report 'SC-AK-2213 — клиент хостинга дерева Azure — az' "$(in_profile "$TREE" 'printf %s "$RT_HOST_CLI"')" az
    report 'SC-AK-2213 — на дереве GitHub — gh' "$(in_profile "$GH_TREE" 'printf %s "$RT_HOST_CLI"')" gh
    report 'SC-AK-2213 — заданный деревом клиент не меняется' "$(RT_HOST_CLI=glab in_profile "$TREE" 'printf %s "$RT_HOST_CLI"')" glab
fi

if want layout; then
    DIST_BIN="$TREE_ROOT/dist/agent-kit/bin/agent-kit.js"
    L="$WORK/layout"
    mkdir -p "$L/.claude" && git -C "$L" init -q 2>/dev/null
    printf '{"variants":{"host":"azure"},"flow":{"epics":false,"branch":"type/key-number"},"skip":[]}\n' > "$L/.claude/rt-kit.json"
    out="$(cd "$L" && node "$DIST_BIN" sync 2>&1)"; code=$?
    report 'SC-AK-2165 — раскладка дерева Azure с пустым skip идёт без отказа' "$code $(printf '%s' "$out" | grep -c 'нет вида\|требует')" '0 0'
    silent="$(jq -r '.host.options[] | select(.value == "azure") | .silent[]' "$ASSETS/variants.json" | sed -n 's#^checks/##p')"
    laid=0; for name in $silent; do [ -e "$L/tools/$name.mjs" ] && laid=$((laid + 1)); done
    report 'SC-AK-2165 — ни один ресурс, молчащий на Azure, не разложен' "$laid" 0
    report 'SC-AK-2165 — формы Azure легли под общими именами' \
        "$(grep -l 'Azure DevOps' "$L/tools/board.mjs" "$L/tools/task-new.mjs" 2>/dev/null | grep -c .) $(grep -q 'Closes AB#' "$L/.claude/skills/git-workflow-pr-body/SKILL.md" 2>/dev/null && echo 1)" '2 1'
    report 'SC-AK-2165 — модуль папок задач разложен один раз' "$(find "$L/tools" -name 'board-task-dirs*' | grep -c .)" 1

    # Вложенная папка fix/RT-7: шаг отмечен сделанным без своей проверки, каталог типа fix — не папка.
    N="$WORK/nested"
    mkdir -p "$N/tools" "$N/.claude/rt-kit" "$N/docs/tasks/fix/RT-7"
    git -C "$N" init -q 2>/dev/null
    cp "$CHECKS/rt-kit-checks.config.mjs" "$CHECKS/check-work-steps.mjs" "$CHECKS/work-steps-lib.mjs" "$CHECKS/board-task-dirs.mjs" "$N/tools/"
    printf '{"tasksDir":"docs/tasks","board":{"taskKey":"RT"}}\n' > "$N/.claude/rt-kit/checks.json"
    printf '# Plan\n\n## Stages\n\n### 1. Первый\n\n- **Steps:**\n    1. поставить ярус\n    2. завести пробы\n- **Readiness sign:** ярус\n- **Verified by:** `true`\n' > "$N/docs/tasks/fix/RT-7/plan.md"
    printf '# Progress\n\n## Steps\n\n- [x] 1.1 поставить ярус\n- [x] 1.2 завести пробы\n- [>] 1.3 лишний шаг\n' > "$N/docs/tasks/fix/RT-7/progress.md"
    out="$(cd "$N" && node tools/check-work-steps.mjs 2>&1)"
    report 'SC-AK-2170 — расхождение шагов fix/RT-7 названо' "$(printf '%s' "$out" | grep -c '^  fix/RT-7: ')" "$(printf '%s' "$out" | grep -c '^  ')"
    report 'SC-AK-2170 — fix/RT-7 найдена и отказана, fix не судится как папка' \
        "$(cd "$N" && node tools/check-work-steps.mjs >/dev/null 2>&1; echo $?) $(printf '%s' "$out" | grep -c '^  fix/RT-7: ' | awk '{print ($1 > 0)}') $(printf '%s' "$out" | grep -c '^  fix: ')" '1 1 0'
    report 'SC-AK-2170 — очередь читает папку RT-7, каталог fix — нет' \
        "$(cd "$N" && node --input-type=module -e "import { taskDirs } from './tools/board-task-dirs.mjs'; console.log(JSON.stringify(taskDirs()))")" '["fix/RT-7"]'
fi

if want texts; then
    X="$WORK/texts"
    mkdir -p "$X/.claude" && git -C "$X" init -q 2>/dev/null
    printf '{"variants":{"host":"azure"},"flow":{"epics":false,"branch":"type/key-number","key":"RT"}}\n' > "$X/.claude/rt-kit.json"
    (cd "$X" && node "$TREE_ROOT/dist/agent-kit/bin/agent-kit.js" sync >/dev/null 2>&1)
    skill() { cat "$X/.claude/skills/$1/SKILL.md" 2>/dev/null; }
    has() { printf '%s' "$1" | grep -qF -- "$2" && echo yes || echo no; }

    body="$(skill git-workflow-pr-body)"
    report 'SC-AK-2160 — образец тела называет Closes AB#<id> и <id> как номер ветки' \
        "$(has "$body" 'Closes AB#<id>') $(has "$body" '`<id>` is the number of the branch')" 'yes yes'
    pr="$(skill git-workflow-pr)"
    report 'SC-AK-2192 — образец PR называет [<Category>] и --work-items, без [<номер>]' \
        "$(has "$pr" '[<Category>] <текст>') $(has "$pr" '--work-items') $(has "$pr" '[<номер>]')" 'yes yes no'
    hosting="$(skill git-workflow-hosting)"
    report 'SC-AK-2193 — правило хостинга называет базу flow.base, эпик — только с эпиками' \
        "$(has "$hosting" '`flow.base`') $(has "$hosting" 'only in a tree with epics') $(has "$hosting" '<ветка эпика>')" 'yes yes no'
    # Команда `npm run task:move` раскладкой в package.json дерева не пишется: правило называет помощник.
    report 'SC-AK-2238 — правило хостинга называет движение карточки командой и инструментом MCP' \
        "$(has "$hosting" 'node tools/board.mjs move <номер> <слово>') $(has "$hosting" 'wit_work_item_write') $(has "$hosting" 'npm run task:move')" 'yes yes no'
    report 'SC-AK-2238 — тексты Azure не велят npm run task:move' "$(grep -l 'task:move' "$ASSETS"/*/*.azure.md 2>/dev/null | grep -c .)" 0
    queue="$(skill git-workflow-queue)"
    report 'SC-AK-2194 — правило очереди: эпиков нет, отставание читается через az' \
        "$(has "$queue" 'has no epics') $(has "$queue" 'az boards work-item show') $(has "$queue" 'found by the queue audit, not by eye')" 'yes yes no'
fi

if want sample; then
    # Образец дерева Azure: только конфиг, раскладка пакета, база develop, ветка fix/AB-1, без эпиков,
    # папка задачи в рабочей копии; Azure DevOps — подставной `az`, `gh` пишет каждый вызов.
    S="$WORK/sample"
    mkdir -p "$S/.claude"
    git -C "$S" init -q -b develop 2>/dev/null
    printf '{"variants":{"host":"azure"},"flow":{"base":"develop","branch":"type/key-number","epics":false,"taskFolder":"workcopy","key":"AB"}}\n' > "$S/.claude/rt-kit.json"
    own="$(cd "$S" && git status --porcelain | grep -c .)"
    (cd "$S" && node "$TREE_ROOT/dist/agent-kit/bin/agent-kit.js" sync >/dev/null 2>&1)
    sg() { git -C "$S" -c user.email=t@example.test -c user.name=t -c commit.gpgsign=false "$@"; }
    sg add -A && sg commit -qm layout && sg remote add origin https://dev.azure.com/acme/Shop/_git/shop
    sg update-ref refs/remotes/origin/develop HEAD
    sg checkout -qb fix/AB-1 && printf 'x\n' > "$S/a.txt" && sg add a.txt && sg commit -qm 'fix: a'
    sg update-ref refs/remotes/origin/fix/AB-1 HEAD
    HEAD_OF_S="$(sg rev-parse HEAD)"

    fake_az
    mkdir -p "$WORK/sbin"
    printf '#!/usr/bin/env bash\nprintf "%%s\\n" "$*" >> "%s/gh.calls"\nexit 1\n' "$WORK" > "$WORK/sbin/gh" && chmod +x "$WORK/sbin/gh"
    : > "$WORK/gh.calls"
    process 'New:Proposed' 'Active:InProgress' 'Resolved:Resolved' 'Closed:Completed'
    item 1 Active 'Письмо уходит' dev@example.test
    az_rule 'work-item update --id 1' '{"id":1}'
    az_rule 'pipelines runs list' "[{\"id\":51,\"status\":\"completed\",\"result\":\"succeeded\",\"sourceVersion\":\"$HEAD_OF_S\",\"finishTime\":\"2026-12-04T10:00:00Z\"}]"
    az_rule 'repos pr list' '[]'
    in_s() { (cd "$S" && CLAUDE_PROJECT_DIR="$S" PATH="$WORK/sbin:$PATH" "$@"); }
    open_call="az repos pr create --source-branch fix/AB-1 --target-branch develop --title '[Fix] Письмо уходит' --description 'Closes AB#1' --work-items 1"
    decision="$(jq -n --arg c "$open_call" --arg d "$S" '{session_id:"s",hook_event_name:"PreToolUse",tool_name:"Bash",tool_input:{command:$c},cwd:$d}' \
        | in_s bash .claude/hooks/git-guard-delivery.sh 2>/dev/null | jq -r '.hookSpecificOutput.permissionDecision // "PASS"' 2>/dev/null)"
    report 'SC-AK-2171 — в образце нет своих файлов, кроме конфига' "$own" 1
    report 'SC-AK-2171 — открытие с --work-items 1 и без рецензента пропущено' "${decision:-PASS}" PASS
    # Пара пропуску: тот же хук в том же образце отказывает чужой карточке — он работал, а не упал.
    foreign="$(jq -n --arg c "${open_call% 1}2" --arg d "$S" '{session_id:"s",hook_event_name:"PreToolUse",tool_name:"Bash",tool_input:{command:$c},cwd:$d}' \
        | in_s bash .claude/hooks/git-guard-delivery.sh 2>/dev/null | jq -r '.hookSpecificOutput.permissionDecision // "PASS"' 2>/dev/null)"
    report 'SC-AK-2171 — открытие с чужой карточкой 2 в том же образце отказано' "${foreign:-PASS}" deny
    in_s node tools/board.mjs move 1 in-review >/dev/null 2>&1
    report 'SC-AK-2171 — карточка 1 ушла в состояние Resolved' "$(grep -c 'work-item update --id 1 --state Resolved' "$WORK/az.calls")" 1
    runs_read="$(in_s node --input-type=module -e "import { open } from './tools/task-flow/source/host.mjs'; const h = open(); console.log(h.kind(), h.runs('$HEAD_OF_S').map((r) => r.conclusion).join(','));" 2>&1)"
    report 'SC-AK-2171 — движок читает запуски головы через az' "$runs_read $(grep -c 'pipelines runs list' "$WORK/az.calls")" 'azure success 1'
    report 'SC-AK-2171 — gh не позван ни разу' "$(grep -c . "$WORK/gh.calls")" 0

    # Свой PR в конфликте: движение карточки в работу помощником, через az и через MCP отказано.
    cp "$WORK/az.rules" "$WORK/az.rules.keep"
    { printf '%s\t%s\n' '--status active --top 200' '[{"pullRequestId":9,"status":"active","mergeStatus":"conflicts","sourceRefName":"refs/heads/fix/AB-1","targetRefName":"refs/heads/develop"}]'; cat "$WORK/az.rules.keep"; } > "$WORK/az.rules"
    move_decision() { hook_decision "$S" "$@"; }
    report 'SC-AK-2239 — движение в работу при своём конфликте отказано во всех трёх формах' \
        "$(move_decision Bash '{"command":"node tools/board.mjs move 1 in-progress"}') $(move_decision Bash '{"command":"az boards work-item update --id 1 --state Active"}') $(move_decision mcp__ado__wit_work_item_write '{"action":"update","id":1,"updates":[{"op":"add","path":"/fields/System.State","value":"Active"}]}')" \
        'deny+conflict deny+conflict deny+conflict'
    report 'SC-AK-2239 — движение в ревью при конфликте не взятие работы' \
        "$(move_decision Bash '{"command":"az boards work-item update --id 1 --state Resolved"}')" PASS
    cp "$WORK/az.rules.keep" "$WORK/az.rules"
fi

suite_result "сдача на Azure DevOps${1:+: $1}"
