#!/usr/bin/env bash
# Сценарии профиля дерева: блок `flow` в `.claude/rt-kit.json` и `variants.host`.
#
# Дерево называет базу, форму ветки задачи, работу без эпиков и хост полями конфига, а движок, одобрение
# плана, хуки и проверки читают их сами — без переопределений. Набор делится на группы: первый аргумент
# называет одну, без аргумента идут все. Группа, в которой не прошёл ни один случай, считается красной
# по строке итога: «0 ok».
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

GROUP="${1:-all}"
want() { [ "$GROUP" = all ] || [ "$GROUP" = "$1" ]; }

echo "профиль дерева${1:+: $1}"

WORK="$(mktemp -d)"
cleanup() { rm -rf "$WORK"; }
trap cleanup EXIT

# Значение выражения над модулем профиля: `profile_eval '<js>'`, где `p` — сам модуль.
profile_eval() {
    node --input-type=module -e "import * as p from '$CHECKS/flow-profile.mjs'; console.log(JSON.stringify(await (async () => $1)()));"
}

if want profile; then
    # SC-AK-2071 — без блока профиль по умолчанию
    report 'SC-AK-2071 — без блока: main, key-number-slug, history, эпики, github' \
        "$(profile_eval 'p.profileOf({}, {})')" \
        '{"base":"main","branch":"key-number-slug","taskFolder":"history","epics":true,"host":"github","key":"","states":{},"pipeline":0,"workItemType":"Task","area":"","iteration":"","assignee":""}'

    # SC-AK-2072 — база из поля, SC-AK-2073 — переменная среды сильнее поля
    report 'SC-AK-2072 — база из flow.base' "$(profile_eval 'p.profileOf({ flow: { base: "develop" } }, {}).base')" '"develop"'
    report 'SC-AK-2073 — RT_MAIN_BRANCH сильнее flow.base' \
        "$(profile_eval 'p.profileOf({ flow: { base: "develop" } }, { RT_MAIN_BRANCH: "main-2" }).base')" '"main-2"'

    # SC-AK-2074 — номер и ключ задачи по форме ветки
    report 'SC-AK-2074 — RT-7-fix-menu по умолчанию даёт RT-7' "$(profile_eval 'p.taskKeyOfBranch("RT-7-fix-menu")')" '"RT-7"'
    report 'SC-AK-2074 — fix/RT-7 по умолчанию не задача' "$(profile_eval 'p.taskKeyOfBranch("fix/RT-7")')" 'null'
    report 'SC-AK-2074 — fix/RT-7 в форме type/key-number даёт 7' "$(profile_eval 'p.taskOfBranch("fix/RT-7", "type/key-number")')" '7'
    report 'SC-AK-2074 — hotfix/RT-12 в форме type/key-number' "$(profile_eval 'p.taskKeyOfBranch("hotfix/RT-12", "type/key-number")')" '"RT-12"'
    report 'SC-AK-2074 — release/RT-7 в форме type/key-number даёт RT-7' "$(profile_eval 'p.taskKeyOfBranch("release/RT-7", "type/key-number")')" '"RT-7"'
    report 'SC-AK-2074 — тип вне списка не задача' "$(profile_eval 'p.taskKeyOfBranch("spike/RT-7", "type/key-number")')" 'null'
    report 'SC-AK-2074 — feature/RT-7 и bugfix/RT-7 — ветки задачи' \
        "$(profile_eval '[p.taskKeyOfBranch("feature/RT-7", "type/key-number"), p.taskKeyOfBranch("bugfix/RT-8", "type/key-number")]')" '["RT-7","RT-8"]'
    report 'SC-AK-2072 — база null и база с пробелами' \
        "$(profile_eval '[p.profileOf({ flow: { base: null } }, {}).base, p.profileOf({ flow: { base: " develop " } }, {}).base]')" '["main","develop"]'
    report 'SC-AK-2074 — RT-7-x в форме type/key-number не задача' "$(profile_eval 'p.taskKeyOfBranch("RT-7-x", "type/key-number")')" 'null'
    report 'SC-AK-2074 — release/1.2 не задача' "$(profile_eval 'p.taskKeyOfBranch("release/1.2", "type/key-number")')" 'null'
    report 'SC-AK-2074 — папка задачи fix/RT-7 вложенная' \
        "$(profile_eval 'p.taskFolderOf("docs/tasks", "fix/RT-7", "type/key-number")')" '"docs/tasks/fix/RT-7"'

    # SC-AK-2080 — без эпиков, SC-AK-2076 — хост из variants.host
    report 'SC-AK-2080 — epics: false' "$(profile_eval 'p.profileOf({ flow: { epics: false } }, {}).epics')" 'false'
    report 'SC-AK-2076 — variants.host: azure' "$(profile_eval 'p.profileOf({ variants: { host: "azure" } }, {}).host')" '"azure"'

    # Профиль читается с диска дерева
    mkdir -p "$WORK/disk/.claude"
    printf '%s\n' '{"flow":{"base":"develop","branch":"type/key-number","epics":false},"variants":{"host":"azure"}}' > "$WORK/disk/.claude/rt-kit.json"
    report 'SC-AK-2072 — readProfile читает блок с диска' \
        "$(profile_eval "p.readProfile('$WORK/disk', {})")" \
        '{"base":"develop","branch":"type/key-number","taskFolder":"history","epics":false,"host":"azure","key":"","states":{},"pipeline":0,"workItemType":"Task","area":"","iteration":"","assignee":""}'
    report 'SC-AK-2071 — readProfile без файла даёт умолчания' "$(profile_eval "p.readProfile('$WORK/none', {}).branch")" '"key-number-slug"'
fi

if want defaults; then
    # Два дерева: без блока и с блоком другого вида. Умолчания читаются в своей оболочке.
    mkdir -p "$WORK/plain/.claude" "$WORK/other/.claude"
    printf '%s\n' '{}' > "$WORK/plain/.claude/rt-kit.json"
    printf '%s\n' '{"flow":{"base":"develop","branch":"type/key-number","epics":false}}' > "$WORK/other/.claude/rt-kit.json"
    in_tree() { (unset RT_MAIN_BRANCH; export CLAUDE_PROJECT_DIR="$WORK/$1"; . "$DEFAULTS/project.sh"; eval "$2"); }

    report 'SC-AK-2071 — без блока RT_MAIN_BRANCH = main' "$(in_tree plain 'printf %s "$RT_MAIN_BRANCH"')" 'main'
    report 'SC-AK-2072 — с блоком RT_MAIN_BRANCH = flow.base' "$(in_tree other 'printf %s "$RT_MAIN_BRANCH"')" 'develop'
    report 'SC-AK-2073 — переменная среды сильнее flow.base' \
        "$( (export RT_MAIN_BRANCH=main-2 CLAUDE_PROJECT_DIR="$WORK/other"; . "$DEFAULTS/project.sh"; printf %s "$RT_MAIN_BRANCH") )" 'main-2'
    report 'SC-AK-2080 — rt_flow_field читает false как значение' "$(in_tree other 'rt_flow_field epics true')" 'false'
    report 'SC-AK-2071 — без блока RT-7-fix-menu — ветка задачи' "$(in_tree plain 'rt_task_branch_ok RT-7-fix-menu && echo да || echo нет')" 'да'
    report 'SC-AK-2071 — без блока номер RT-7-fix-menu' "$(in_tree plain 'rt_task_branch_number RT-7-fix-menu')" '7'
    report 'SC-AK-2074 — fix/RT-7 — ветка задачи формы type/key-number' "$(in_tree other 'rt_task_branch_ok fix/RT-7 && echo да || echo нет')" 'да'
    report 'SC-AK-2074 — номер fix/RT-7' "$(in_tree other 'rt_task_branch_number fix/RT-7')" '7'
    report 'SC-AK-2074 — RT-7-fix-menu в форме type/key-number не задача' "$(in_tree other 'rt_task_branch_ok RT-7-fix-menu && echo да || echo нет')" 'нет'
    report 'SC-AK-2074 — release/RT-7 — ветка задачи с номером' \
        "$(in_tree other 'rt_task_branch_ok release/RT-7 && echo да || echo нет; rt_task_branch_number release/RT-7')" 'да
7'
    report 'SC-AK-2074 — spike/RT-7 не задача и номера не даёт' \
        "$(in_tree other 'rt_task_branch_ok spike/RT-7 && echo да || echo нет; rt_task_branch_number spike/RT-7')" 'нет'
    report 'SC-AK-2074 — feature/RT-7 — ветка задачи с номером' \
        "$(in_tree other 'rt_task_branch_ok feature/RT-7 && rt_task_branch_number feature/RT-7')" '7'
    mkdir -p "$WORK/nulls/.claude"
    printf '%s\n' '{"flow":{"base":null,"branch":" type/key-number "}}' > "$WORK/nulls/.claude/rt-kit.json"
    report 'SC-AK-2072 — в оболочке null — нет поля, пробелы не часть значения' \
        "$(in_tree nulls 'printf "%s|%s" "$RT_MAIN_BRANCH" "$(rt_flow_field branch x)"')" 'main|type/key-number'

    # Гард хода работы: вложенная папка собирается из шаблона, каталог типа целиком не снимается.
    guard_says() {
        node --input-type=module -e "
            import { judgeCall } from '$CHECKS/flow-guard.mjs';
            const ctx = { tasksDir: 'docs/tasks', branch: 'fix/RT-7', branchForm: 'type/key-number', taskFolder: 'docs/tasks/fix/RT-7',
                marksDir: '.git/rt-kit', plansDir: 'docs/plans', overridePath: 'o', protectedPaths: [], key: 'RT', read: () => null };
            console.log(judgeCall({ tool: 'Bash', command: process.argv[1] }, ctx) === null ? 'пропущен' : 'отказан');" "$1"
    }
    report 'SC-AK-2074 — mkdir родителя и cp шаблона в fix/RT-7 пропущены' \
        "$(guard_says 'mkdir -p docs/tasks/fix && cp -r docs/tasks/_template docs/tasks/fix/RT-7')" 'пропущен'
    report 'SC-AK-2074 — rm -r docs/tasks/fix отказан' "$(guard_says 'rm -r docs/tasks/fix')" 'отказан'
    report 'SC-AK-2074 — rm -r папки своей ветки пропущен' "$(guard_says 'rm -r docs/tasks/fix/RT-7')" 'пропущен'

    # Ход, который называет task-flow-guard.sh, сначала делает родителя
    report 'SC-AK-2074 — ход гарда для fix/RT-7 делает родителя' \
        "$(grep -c 'mkdir -p \${tasks_dir}/\${branch%/\*}' "$HOOKS/task-flow-guard.sh")" '1'
fi

TF_G=(git -c user.name=t -c user.email=t@example.test -c commit.gpgsign=false)
SOURCE="$ASSETS/task-flow/source"
MEASURE="$ASSETS/task-flow/measure"

# Дерево другого вида: база develop, ветка fix/RT-7, без эпиков. На базе один коммит, на ветке — свой.
other_repo() {
    local repo="$WORK/repo-$1"
    git -c init.defaultBranch=develop init -q "$repo"
    (
        cd "$repo" || exit 1
        mkdir -p .claude docs/plans
        printf '%s\n' "$2" > .claude/rt-kit.json
        printf '%s\n' '# План эпика' '' '**Эпик:** RT-7 · **Ветка эпика:** `RT-7-epic`' > docs/plans/stale.md
        "${TF_G[@]}" add -A && "${TF_G[@]}" commit -q -m base
        git update-ref refs/remotes/origin/develop HEAD
        git checkout -q -b fix/RT-7
        printf 'x\n' > work.txt && "${TF_G[@]}" add -A && "${TF_G[@]}" commit -q -m work
    )
    printf '%s' "$repo"
}

# Значение выражения над открытым источником `git` и мерами в каталоге дерева.
in_repo() {
    (cd "$1" && node --input-type=module -e "
        import * as gitSource from '$SOURCE/git.mjs';
        import * as epic from '$MEASURE/epic.mjs';
        import * as epicOf from '$MEASURE/epic-of.mjs';
        const git = gitSource.open();
        const host = { issue: () => ({ open: true, status: 'in-progress', epic: 7 }), pulls: () => [], recalled: () => false, remember: () => {}, remoteBranch: () => false };
        const tree = { list: () => ['stale.md'], read: () => '**Эпик:** RT-7 · **Ветка эпика:** \`RT-7-epic\`', copyEpic: () => 7 };
        console.log(JSON.stringify(await (async () => $2)()));")
}

if want base; then
    REPO="$(other_repo other '{"flow":{"base":"develop","branch":"type/key-number","epics":false}}')"
    report 'SC-AK-2072 — коммиты ветки считаются от origin/develop' "$(in_repo "$REPO" 'git.commits().length')" '1'
    report 'SC-AK-2074 — номер задачи ветки fix/RT-7' "$(in_repo "$REPO" 'git.taskOf(git.branch())')" '7'
    report 'SC-AK-2074 — ключ задачи ветки fix/RT-7' "$(in_repo "$REPO" 'git.taskKeyOf(git.branch())')" '"RT-7"'
    report 'SC-AK-2080 — без эпиков состояние эпика выполнено' "$(in_repo "$REPO" 'epic.declared({ git, host, tree })()')" 'true'
    report 'SC-AK-2080 — без эпиков эпика работы нет, хоть карточка его и называет' "$(in_repo "$REPO" 'epicOf.epicOfWork({ git, host, tree })')" 'null'

    PLAIN="$(other_repo plain '{}')"
    report 'SC-AK-2071 — без блока база main: origin/main нет, коммитов не видно' "$(in_repo "$PLAIN" 'git.profile().base')" '"main"'
    report 'SC-AK-2071 — без блока fix/RT-7 не задача' "$(in_repo "$PLAIN" 'git.taskOf(git.branch())')" 'null'
    report 'SC-AK-2071 — без блока эпик работы читается из плана' "$(in_repo "$PLAIN" 'epicOf.epicOfWork({ git, host, tree }) !== null')" 'true'
fi

if want approval; then
    REPO="$(other_repo approval '{"flow":{"base":"develop","branch":"type/key-number","epics":false}}')"
    # Ключ, который получают одобрение, plan-red и вердикт хода, и то, засчитано ли по нему одобрение
    approve() {
        (cd "$REPO" && node --input-type=module -e "
            import { approvalOf } from '$SOURCE/owner.mjs';
            import * as gitSource from '$SOURCE/git.mjs';
            const key = gitSource.open().taskKeyOf('fix/RT-7') ?? 'fix/RT-7';
            const e = { type: 'user', toolUseResult: { answers: { 'Одобряешь план RT-7?': process.argv[1] } }, message: { content: [] } };
            console.log(approvalOf(e, key) ? 'засчитано' : 'нет');" "$1")
    }
    report 'SC-AK-2074 — «Одобряю план RT-7» засчитан ветке fix/RT-7' "$(approve 'Одобряю план RT-7')" 'засчитано'
    report 'SC-AK-2074 — «Переделай» не засчитан ветке fix/RT-7' "$(approve 'Переделай')" 'нет'

    # Контекст гарда хода работы: ключ, форма и папка ветки
    cat > "$WORK/guard-context.mjs" <<'JS'
const { guardContext } = await import(process.argv[2]);
const settings = { tasksDir: 'docs/tasks', plansDir: 'docs/plans', key: 'XX', overridePath: 'o', protectedPaths: [] };
const c = guardContext({ root: process.cwd(), model: { states: [], words: {} }, marks: {}, owner: {}, measure: () => 0, settings });
console.log([c.key, c.branchForm, c.taskFolder].join(' '));
JS
    report 'SC-AK-2074 — гард знает папку и ключ ветки fix/RT-7' \
        "$(cd "$REPO" && node "$WORK/guard-context.mjs" "$CHECKS/flow-guard-run.mjs")" \
        'RT type/key-number docs/tasks/fix/RT-7'

    # Счёт записей, прогноз и вызовы ролей узнают обе формы
    report 'SC-AK-2074 — счёт записей: задача fix/RT-7' \
        "$(node --input-type=module -e "import { taskOf } from '$CHECKS/record-count.mjs'; console.log([taskOf('fix/RT-7'), taskOf('RT-7-x'), taskOf('main'), taskOf('spike/RT-7')].join(' '));")" 'RT-7 RT-7 main spike/RT-7'

    # Вызовы ролей: вердикт роли пишет ключ задачи ветки в наблюдения дерева
    verdict_task() {
        local tree="$WORK/roles-$1"
        git -c init.defaultBranch=main init -q "$tree"
        git -C "$tree" checkout -q -b "$2"
        mkdir -p "$tree/.claude/rt-kit" "$tree/.claude/agents"
        printf -- '---\nname: goal-critic\n---\n\n<!-- rt-kit v0.43.0 · agents/goal-critic.md · abc -->\n' > "$tree/.claude/agents/goal-critic.md"
        (cd "$tree" && printf '{"hook_event_name":"SubagentStop","session_id":"s","agent_type":"goal-critic","last_assistant_message":"Цель достигнута."}' \
            | CLAUDE_PROJECT_DIR="$tree" bash "$HOOKS/role-calls.sh" > /dev/null 2>&1)
        cat "$tree"/.claude/rt-kit/observations/*.jsonl 2>/dev/null | jq -r 'select(.ev == "role-verdict") | "task=" + .task' | head -1
    }
    report 'SC-AK-2074 — вызовы ролей: ключ ветки fix/RT-7' "$(verdict_task fix fix/RT-7)" 'task=RT-7'
    report 'SC-AK-2074 — вызовы ролей: ключ ветки release/RT-7' "$(verdict_task release release/RT-7)" 'task=RT-7'
    report 'SC-AK-2074 — вызовы ролей: spike/RT-7 не задача' "$(verdict_task spike spike/RT-7)" 'task=none'

    # Прогноз и разбор действий узнают ветку fix/RT-7
    report 'SC-AK-2074 — прогноз: fix/RT-7, release/RT-7 и RT-7-x — ветки задачи, spike/RT-7 и main — нет' \
        "$(node --input-type=module -e "import { isTaskBranch } from '$CHECKS/flow-forecast.mjs'; console.log(['fix/RT-7', 'release/RT-7', 'RT-7-x', 'spike/RT-7', 'main'].map(isTaskBranch).join(' '));")" \
        'true true true false false'
    report 'SC-AK-2074 — разбор действий: ветка fix/RT-7 от origin — ветка задачи' \
        "$(CALL='{"tool_name":"Bash","tool_input":{"command":"git checkout -b fix/RT-7 origin/develop"}}' node --input-type=module -e "import { actionsOf } from '$CHECKS/action-of.mjs'; const call = JSON.parse(process.env.CALL); console.log(actionsOf(call).includes('branch_create_local') ? 'местная' : 'задачи');" 2>&1)" 'задачи'
    report 'SC-AK-2074 — разбор действий: ветка fix/AB-1 не помечена неверным именем' \
        "$(CALL='{"tool_name":"Bash","tool_input":{"command":"git checkout -b fix/AB-1 origin/develop"}}' node --input-type=module -e "import { actionsOf } from '$CHECKS/action-of.mjs'; const call = JSON.parse(process.env.CALL); console.log(actionsOf(call).includes('branch_create_bad_name') ? 'неверное' : 'верное');" 2>&1)" 'верное'
    report 'SC-AK-2074 — разбор действий: RT-7-Fix по-прежнему неверное имя' \
        "$(CALL='{"tool_name":"Bash","tool_input":{"command":"git checkout -b RT-7-Fix origin/main"}}' node --input-type=module -e "import { actionsOf } from '$CHECKS/action-of.mjs'; const call = JSON.parse(process.env.CALL); console.log(actionsOf(call).includes('branch_create_bad_name') ? 'неверное' : 'верное');" 2>&1)" 'неверное'

    # Три копии списка типов ветки: модуль профиля, умолчания оболочки и вызовы ролей
    TYPES_JS="$(sed -nE "s/^export const BRANCH_TYPES = \[(.*)\];$/\1/p" "$CHECKS/flow-profile.mjs" | tr -d "' " | tr ',' '|')"
    TYPES_SH="$(sed -nE "s/^RT_BRANCH_TYPES='(.*)'$/\1/p" "$DEFAULTS/branch.sh")"
    TYPES_ROLES="$(sed -nE 's/.*s#\^\(([a-z|]+)\)\/.*/\1/p' "$HOOKS/role-calls.sh")"
    report 'SC-AK-2074 — список типов ветки один во всех трёх копиях' \
        "$([ -n "$TYPES_JS" ] && [ "$TYPES_JS" = "$TYPES_SH" ] && [ "$TYPES_JS" = "$TYPES_ROLES" ] && echo совпадают || echo "js=$TYPES_JS sh=$TYPES_SH roles=$TYPES_ROLES")" 'совпадают'
fi

if want azure; then
    # Подставной клиент `az`: пишет свои аргументы в журнал и отвечает по ним, как Azure DevOps
    mkdir -p "$WORK/bin"
    cat > "$WORK/bin/az" <<'SH'
#!/usr/bin/env bash
printf '%s\n' "$*" >> "$AZ_LOG"
case "$*" in
    *'work-item show --id 404'*) echo 'TF401232: Work item 404 does not exist' >&2; exit 1 ;;
    *'work-item show --id 11'*) echo '{"id":11,"fields":{"System.State":"Review approved","System.WorkItemType":"Bug"}}' ;;
    *'work-item show --id 12'*) echo '{"id":12,"fields":{"System.State":"Parked","System.WorkItemType":"Bug"}}' ;;
    *'work-item show --id 13'*) echo '{"id":13,"fields":{"System.State":"Closed","System.WorkItemType":"Bug"}}' ;;
    # Состояния типа читаются версией 6.0: с `6.0-preview.1` клиент 2.62.0 отказывает до запроса
    *'devops invoke'*'--api-version 6.0 '*'type=Bug'*) echo '{"value":[{"name":"New","category":"Proposed"},{"name":"Active","category":"InProgress"},{"name":"Review approved","category":"Resolved"},{"name":"Closed","category":"Completed"},{"name":"Parked","category":"Custom"}]}' ;;
    *'devops invoke'*) echo 'The requested REST API version of 5.0 is out of range for this server' >&2; exit 1 ;;
    *'pr list'*'--source-branch fix/AB-1'*) echo '[{"pullRequestId":5,"status":"active","sourceRefName":"refs/heads/fix/AB-1","targetRefName":"refs/heads/develop","lastMergeSourceCommit":{"commitId":"abc"},"reviewers":[{"uniqueName":"r@example.test"}],"creationDate":"2026-12-01T00:00:00Z"}]' ;;
    *'pr list'*'--status completed'*) echo '[{"pullRequestId":4,"status":"completed","sourceRefName":"refs/heads/fix/AB-0","targetRefName":"refs/heads/develop","lastMergeSourceCommit":{"commitId":"def"},"closedDate":"2026-11-30T00:00:00Z"}]' ;;
    *'pr list'*'--status active'*) echo '[]' ;;
    *'pipelines runs list'*) echo '[{"id":9,"status":"completed","result":"failed","sourceVersion":"other"}]' ;;
    *) echo "az: unexpected $*" >&2; exit 2 ;;
esac
SH
    chmod +x "$WORK/bin/az"
    export AZ_LOG="$WORK/az.log"

    REPO="$(other_repo azure '{"variants":{"host":"azure"},"flow":{"base":"develop","branch":"type/key-number","epics":false}}')"
    git -C "$REPO" remote add origin https://acme@dev.azure.com/acme/Shop%20Web/_git/shop-web
    # Значение выражения над открытым источником хоста в каталоге дерева
    on_host() {
        (cd "$1" && PATH="$WORK/bin:$PATH" node --input-type=module -e "
            import * as hostSource from '$SOURCE/host.mjs';
            const host = hostSource.open();
            try { console.log(JSON.stringify(await (async () => $2)())); } catch (error) { console.log('отказ: ' + error.message); }")
    }
    report 'SC-AK-2076 — карточка в состоянии категории Resolved стоит в колонке review' \
        "$(on_host "$REPO" '[host.issue(11).open, host.issue(11).status, host.issue(11).epic].join(" ")')" '"true review "'
    report 'SC-AK-2076 — категория Completed закрывает карточку' "$(on_host "$REPO" 'host.issue(13).status')" '"closed"'
    report 'SC-AK-2076 — состояние без колонки отказывает вслух' \
        "$(on_host "$REPO" 'host.issue(12)' | grep -c 'source.host: state: the work item state «Parked» has the category «Custom»')" '1'
    report 'SC-AK-2076 — нет такой карточки — null' "$(on_host "$REPO" 'host.issue(404)')" 'null'
    report 'SC-AK-2076 — PR ветки: номер, статус, база, голова, ревьюер' \
        "$(on_host "$REPO" 'host.pulls("fix/AB-1").map((p) => [p.number, p.state, p.base, p.head, p.headRefOid, p.reviewers[0]].join(" "))')" '["5 OPEN develop fix/AB-1 abc r@example.test"]'
    report 'SC-AK-2076 — влитые PR со временем слияния' \
        "$(on_host "$REPO" 'host.mergedPulls().map((p) => [p.number, p.state, p.head, p.mergedAt].join(" "))')" '["4 MERGED fix/AB-0 2026-11-30T00:00:00Z"]'
    report 'SC-AK-2076 — открытых нет, запуски чужой головы не берутся' "$(on_host "$REPO" '[host.openPulls().length, host.runs("abc").length]')" '[0,0]'
    report 'SC-AK-2076 — запрос называет организацию, проект и репозиторий из origin' \
        "$(grep -c -- "--org https://dev.azure.com/acme --project Shop Web --repository shop-web" "$AZ_LOG")" '3'
    : > "$AZ_LOG"
    on_host "$REPO" '(host.reset(), [host.issue(11).status, host.issue(13).status])' > /dev/null
    report 'SC-AK-2076 — категории типа читаются один раз за открытие' "$(grep -c 'devops invoke' "$AZ_LOG")" '1'
    # Адреса origin: каждый даёт организацию, проект и репозиторий одной строкой, чужой — null
    remote_of() {
        node --input-type=module -e "import { remoteOf } from '$SOURCE/host-azure.mjs';
            const r = remoteOf(process.argv[1]); console.log(r ? [r.org, r.project, r.repo].join(' ') : 'null');" "$1"
    }
    report 'SC-AK-2076 — адрес visualstudio.com тоже Azure' \
        "$(remote_of https://acme.visualstudio.com/DefaultCollection/Shop/_git/web)" 'https://dev.azure.com/acme Shop web'
    report 'SC-AK-2076 — ssh-адрес dev.azure.com' "$(remote_of git@ssh.dev.azure.com:v3/acme/Shop/shop)" 'https://dev.azure.com/acme Shop shop'
    report 'SC-AK-2076 — ssh-адрес visualstudio.com' "$(remote_of acme@vs-ssh.visualstudio.com:v3/acme/Shop/web)" 'https://dev.azure.com/acme Shop web'
    report 'SC-AK-2076 — старый адрес без проекта: проект по имени репозитория' \
        "$(remote_of https://acme.visualstudio.com/DefaultCollection/_git/web)" 'https://dev.azure.com/acme web web'
    report 'SC-AK-2076 — битая кодировка в имени не роняет разбор' "$(remote_of https://dev.azure.com/acme/Shop/_git/we%ZZb)" 'https://dev.azure.com/acme Shop we%ZZb'
    report 'SC-AK-2076 — GitHub — не Azure' "$(remote_of https://github.com/acme/shop.git)" 'null'
    report 'SC-AK-2076 — старый адрес dev.azure.com без проекта' "$(remote_of https://acme@dev.azure.com/acme/_git/web)" 'https://dev.azure.com/acme web web'
    report 'SC-AK-2076 — ssh в виде URL' "$(remote_of ssh://git@ssh.dev.azure.com/v3/acme/Shop/web)" 'https://dev.azure.com/acme Shop web'
    report 'SC-AK-2076 — адрес _git/_optimized называет тот же репозиторий' \
        "$(remote_of https://dev.azure.com/acme/Shop/_git/_optimized/web)" 'https://dev.azure.com/acme Shop web'

    # Отказ настроек не повторяется: карточку в состоянии без колонки спрашивают один раз
    : > "$AZ_LOG"
    on_host "$REPO" '(host.reset(), host.issue(12))' > /dev/null
    report 'SC-AK-2076 — отказ настроек хоста не повторяется' "$(grep -c 'work-item show --id 12' "$AZ_LOG")" '1'

    # Отказ настроек хоста движок называет строкой hosting, а не одним «unknown»
    mkdir -p "$REPO/docs/tasks/fix/AB-1"
    printf '# Grill\n\n## The owner request\n\n> Форма\n\n## Questions and answers\n\n**Что?**\nФорма.\n\n**Behaviour:** unchanged — образец\n' \
        > "$REPO/docs/tasks/fix/AB-1/grill.md"
    (cd "$REPO" && git checkout -q -b fix/AB-1 && "${TF_G[@]}" add -A && "${TF_G[@]}" commit -qm grill)
    measure_says() {
        (cd "$REPO" && rm -f .git/rt-kit/cache/answers.json && git remote set-url origin "$1" \
            && PATH="$WORK/bin:$PATH" node "$CHECKS/task-flow-script.mjs" measure 2>&1 | grep '^hosting:')
    }
    report 'SC-AK-2076 — origin не на Azure: замер называет причину' \
        "$(measure_says https://github.com/acme/shop.git)" 'hosting: source.host: origin: the profile names azure, and origin is not an Azure DevOps repository'
    git -C "$REPO" remote set-url origin https://acme@dev.azure.com/acme/Shop%20Web/_git/shop-web

    GITHUB="$(other_repo github '{"flow":{"base":"develop"}}')"
    git -C "$GITHUB" remote add origin https://dev.azure.com/acme/Shop/_git/shop-web
    : > "$AZ_LOG"
    on_host "$GITHUB" 'host.issue(11)' > /dev/null
    report 'SC-AK-2076 — без host: azure клиент az не зовётся' "$(wc -l < "$AZ_LOG" | tr -d ' ')" '0'
fi

if want hooks; then
    # Дерево для хуков: проверки назначения и таблица эпика в `tools/`, копии назначен эпик 1870
    hook_tree() {
        local tree="$WORK/hooks-$1"
        mkdir -p "$tree/tools" "$tree/.claude/rt-kit"
        git -C "$tree" init -q
        cp "$CHECKS/rt-kit-checks.config.mjs" "$CHECKS/tree-assignment.mjs" "$tree/tools/"
        printf 'process.stdout.write("")\n' > "$tree/tools/epic-table.mjs"
        printf '%s\n' "$2" > "$tree/.claude/rt-kit.json"
        printf '{"board":{"taskKey":"RT"},"assignmentsFile":".claude/rt-kit/assignments.md"}\n' > "$tree/.claude/rt-kit/checks.json"
        printf 'rt-tools\n' > "$tree/.claude/rt-kit/tree-name"
        printf '%s\n' '| Рабочая копия | Эпик | План работ | Назначено |' '| --- | --- | --- | --- |' \
            '| rt-tools | 1870 | docs/plans/one-kit.md | 2026-09-17 |' > "$tree/.claude/rt-kit/assignments.md"
        printf '%s' "$tree"
    }
    WITH="$(hook_tree epics '{"layout":{"checks":"tools"}}')"
    WITHOUT="$(hook_tree no-epics '{"layout":{"checks":"tools"},"flow":{"base":"develop","branch":"type/key-number","epics":false}}')"

    # Код ответа «эпик кончился»: 0 — кончился, 1 — эпика нет или прочесть нельзя
    over_in() { (cd "$1" && . "$HOOKS/epic-over.sh" && rt_epic_unfinished > /dev/null; printf '%s' "$?"); }
    report 'SC-AK-2080 — с эпиками пустая таблица значит «эпик кончился»' "$(over_in "$WITH")" '0'
    report 'SC-AK-2080 — без эпиков эпику нечем кончиться' "$(over_in "$WITHOUT")" '1'

    # Решение гарда назначения на взятие работы под чужим эпиком
    assignment_in() {
        local out
        out="$(cd "$1" && printf '{"tool_name":"Bash","tool_input":{"command":"npm run task:new -- --epic-of 2208 --title t --slug s"}}' \
            | "$HOOKS/tree-assignment-guard.sh" 2>/dev/null)"
        [ -z "$out" ] && printf 'PASS' || printf '%s' "$out" | jq -r '.hookSpecificOutput.permissionDecision // "deny"'
    }
    report 'SC-AK-2080 — с эпиками задача под чужим эпиком отбита' "$(assignment_in "$WITH")" 'deny'
    report 'SC-AK-2080 — без эпиков гард назначения молчит' "$(assignment_in "$WITHOUT")" 'PASS'

    # Условия эпика в гарде поставки: та же строка подключения, что в самом гарде
    epic_conditions_in() {
        (
            export CLAUDE_PROJECT_DIR="$1"
            rt_hooks_dir="$HOOKS"
            . "$ASSETS/defaults/project.sh" 2> /dev/null
            eval "$(grep -A1 '^\[ "$(rt_flow_field epics true 2>/dev/null)" = false \]' "$HOOKS/git-guard-delivery.sh")"
            for fn in rt_epic_base rt_epic_pull_base rt_epic_own_pull rt_assignment_unmet; do
                command -v "$fn" > /dev/null 2>&1 && printf '%s ' "$fn"
            done
        )
    }
    report 'SC-AK-2080 — с эпиками гард поставки судит базу и PR эпика' \
        "$(epic_conditions_in "$WITH")" 'rt_epic_base rt_epic_pull_base rt_epic_own_pull rt_assignment_unmet '
    report 'SC-AK-2080 — без эпиков условий эпика в гарде поставки нет' "$(epic_conditions_in "$WITHOUT")" ''

    # Запись передачи и проверка готовности считают от базы профиля
    REPO="$(other_repo hooks '{"flow":{"base":"develop","branch":"type/key-number","epics":false}}')"
    mkdir -p "$REPO/docs/tasks/fix/RT-7"
    printf '# Прогресс\n' > "$REPO/docs/tasks/fix/RT-7/progress.md"
    (cd "$REPO" && printf '{"session_id":"s","cwd":"%s","trigger":"auto"}' "$REPO" \
        | CLAUDE_PROJECT_DIR="$REPO" bash "$HOOKS/handoff-write.sh" > /dev/null 2>&1)
    report 'SC-AK-2072 — передача считает коммиты от origin/develop' \
        "$(sed -n '/^### Commits over the main branch/,/^Written by a hook/p' "$REPO/docs/tasks/fix/RT-7/progress.md" | grep -c ' work$')" '1'
    # Готовность судить не по чему, когда базы профиля в копии нет: причина называет её
    git -C "$REPO" update-ref -d refs/remotes/origin/develop
    report 'SC-AK-2072 — проверка готовности ищет базу профиля origin/develop' \
        "$(cd "$REPO" && node "$CHECKS/flow-ready.mjs" 2>&1 | grep -c 'the copy has no origin/develop')" '1'
fi

if want scenario; then
    # Движок пакета на дереве другого вида от разбора до сдачи: база develop, ветка fix/AB-1, без эпиков,
    # Azure DevOps через подставной `az`. Ни одного переопределения: дерево несёт только свой конфиг.
    T="$WORK/scenario"
    git init -q --bare "$WORK/scenario-origin.git"
    git -c init.defaultBranch=develop init -q "$T"
    mkdir -p "$T/.claude" "$WORK/sbin" "$WORK/records"
    printf '%s\n' '{"variants":{"host":"azure"},"flow":{"base":"develop","branch":"type/key-number","epics":false}}' > "$T/.claude/rt-kit.json"
    printf '# Sample\n' > "$T/README.md"
    (cd "$T" && "${TF_G[@]}" add -A && "${TF_G[@]}" commit -qm base \
        && git remote add origin "$WORK/scenario-origin.git" && git push -q origin develop && git fetch -q origin \
        && git checkout -qb fix/AB-1)
    cat > "$WORK/sbin/az" <<'SH'
#!/usr/bin/env bash
case "$*" in
    *'work-item show --id 1 '*) printf '{"id":1,"fields":{"System.State":"%s","System.WorkItemType":"Bug"}}\n' "${AZ_STATE:-Active}" ;;
    *'devops invoke'*) echo '{"value":[{"name":"New","category":"Proposed"},{"name":"Active","category":"InProgress"},{"name":"Review approved","category":"Resolved"}]}' ;;
    *'pr list'*) echo "${AZ_PRS:-[]}" ;;
    *) exit 2 ;;
esac
SH
    chmod +x "$WORK/sbin/az"
    REC="$WORK/records/$(cd "$T" && pwd -P | sed 's#[/.]#-#g')"
    mkdir -p "$REC"
    # Движок в дереве: origin на время замера смотрит на Azure DevOps, ответы хоста не кэшируются
    engine() {
        (cd "$T" && rm -f .git/rt-kit/cache/answers.json && git remote set-url origin https://dev.azure.com/acme/Shop/_git/shop \
            && PATH="$WORK/sbin:$PATH" RT_FLOW_RECORDS_HOME="$WORK/records" RT_FLOW_TRANSCRIPT="$REC/session.jsonl" \
                node "$CHECKS/task-flow-script.mjs" "$@" 2>&1
            git remote set-url origin "$WORK/scenario-origin.git")
    }
    state() { engine measure | sed -n 's/^state: \([^ ]*\).*/\1/p'; }
    commit() { (cd "$T" && "${TF_G[@]}" add -A && "${TF_G[@]}" commit -qm "$1"); }
    F="$T/docs/tasks/fix/AB-1"

    report 'SC-AK-2079 — без разбора: просьба не разобрана' "$(state)" 'просьба-не-разобрана'
    mkdir -p "$F"
    printf '%s\n' '# Grill' '' '## The owner request' '' '> Форма профиля не сохраняется' '' '## Questions and answers' '' \
        '**Что считать готовым?**' 'Форма сохраняется.' > "$F/grill.md"
    report 'SC-AK-2079 — разбор записан, эпик не нужен: ждёт соглашения' "$(state)" 'разбор-закрыт'
    printf '\n%s\n' '**Behaviour:** unchanged — образец набора, кода приложения нет' >> "$F/grill.md"
    commit 'AB-1: разбор'
    report 'SC-AK-2079 — карточка Azure в New не берёт задачу' "$(AZ_STATE=New state)" 'договорённость-записана'
    report 'SC-AK-2079 — карточка Azure в Active берёт задачу' "$(state)" 'задача-взята'

    printf '%s\n' '# Plan' '' '**Task:** AB-1 · **Branch:** fix/AB-1' '**Behaviour:** unchanged — образец набора, кода приложения нет' '' \
        '## Decision' '' 'No decision: одна строка текста, символов не добавляется.' '' '## Task footprint' '' \
        '| What | Where |' '| --- | --- |' '| Code (правится) | `README.md` |' '' '## Stages' '' '### 1. Форма' '' '- **Steps:**' \
        '    1. Форма сохраняется' '       Check: `grep -c saved README.md` → `1`' > "$F/plan.md"
    commit 'AB-1: план'
    # Окно точной формы о плане ветки и выбранное в нём одобрение; файлов ролей у образца нет.
    jq -c '{type:"assistant",message:{content:[{type:"tool_use",id:"w-1",name:"AskUserQuestion",input:.}]}},
        {type:"user",uuid:"u-1",timestamp:"2099-01-01T00:00:00Z",message:{content:[{type:"tool_result",tool_use_id:"w-1",content:"answered"}]},
        toolUseResult:{answers:{"Одобряете план AB-1?":"Одобряю план AB-1"}}}' <<< "$(engine plan-window)" > "$REC/session.jsonl"
    report 'SC-AK-2079 — plan-red ставит метку одобрения ветке fix/AB-1' "$(engine plan-red | grep -c 'the approval mark is written')" '1'
    report 'SC-AK-2079 — план одобрен' "$(state)" 'замысел-записан'

    printf '%s\n' '# Progress' '' '## Steps' '' '- [>] 1.1 Форма сохраняется' > "$F/progress.md"
    commit 'AB-1: прогресс'
    printf 'Form is saved.\n' >> "$T/README.md"
    commit 'AB-1: форма'
    report 'SC-AK-2079 — шаг 1.1 отмечен движком' "$(engine step 1.1 | grep -c 'совпало\|matched')" '1'
    commit 'AB-1: шаг 1.1'
    report 'SC-AK-2079 — этапы кончились, след плана тронут' "$(state)" 'разбор-кончился'

    mkdir -p "$T/docs/archive"
    printf '# AB-1\n' > "$T/docs/archive/2026-12-02-AB-1.md"
    (cd "$T" && git rm -rq docs/tasks/fix/AB-1)
    commit 'AB-1: папка разобрана'
    (cd "$T" && git push -q origin fix/AB-1 && git fetch -q origin)
    report 'SC-AK-2079 — папка разобрана, PR ещё нет' "$(state)" 'папка-разобрана'
    report 'SC-AK-2079 — без PR ход не отпущен' "$(engine verdict | grep -c '"block"')" '1'
    SHA="$(git -C "$T" rev-parse HEAD)"
    export AZ_PRS="[{\"pullRequestId\":31,\"status\":\"active\",\"sourceRefName\":\"refs/heads/fix/AB-1\",\"targetRefName\":\"refs/heads/develop\",\"lastMergeSourceCommit\":{\"commitId\":\"$SHA\"},\"reviewers\":[{\"uniqueName\":\"lead@example.test\"}],\"creationDate\":\"2026-12-02T10:00:00Z\"}]"
    report 'SC-AK-2079 — PR на Azure в develop с ревьюером: работа отдана' "$(AZ_STATE='Review approved' state)" 'работа-отдана'
    report 'SC-AK-2079 — сценарий кончился без эпика' "$(AZ_STATE='Review approved' engine verdict | head -1)" '{"release":"the end of the scenario"}'
    unset AZ_PRS
fi

suite_result "профиль дерева${1:+: $1}"
