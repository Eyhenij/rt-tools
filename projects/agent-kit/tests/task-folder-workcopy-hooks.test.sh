#!/usr/bin/env bash
# Сценарии хуков для папки задачи только в рабочей копии: проверка хода работы, начало сессии,
# проверки сдачи и отправки. Образцы дерева берутся из `task-folder-workcopy.test.sh` группой
# `helpers`. Первый аргумент называет группу, без аргумента идут все.
HOOKS_GROUP="${1:-all}"
# shellcheck disable=SC1091
. "$(dirname "${BASH_SOURCE[0]}")/task-folder-workcopy.test.sh" helpers
hooks_want() { [ "$HOOKS_GROUP" = all ] || [ "$HOOKS_GROUP" = "$1" ]; }

echo "хуки папки задачи в рабочей копии${1:+: $1}"

CODE_PATH=libs/site/x/ui/src/lib/a.component.ts
# Решение хука на правку кода в дереве: `deny`, `ask` или `pass`, когда хук промолчал.
code_edit_in() {
    mkdir -p "$1/$(dirname "$CODE_PATH")"
    edit_in "$1/$CODE_PATH" "$1" | CLAUDE_PROJECT_DIR="$1" "$HOOKS/task-flow-guard.sh" 2>/dev/null \
        | jq -r '.hookSpecificOutput.permissionDecision // "pass"' 2>/dev/null | grep . || echo pass
}
session_start_in() { printf '{}' | CLAUDE_PROJECT_DIR="$1" "$HOOKS/task-context-load.sh" 2>/dev/null | jq -r '.hookSpecificOutput.additionalContext // ""'; }

if hooks_want course; then
    # SC-AK-2128 — проверка хода работы не просит коммита папки
    REPO="$(approved_tree hooks-course)"
    printf '%s\n' '' '## Where we stand' '' '- **State:** `этап-идёт`' >> "$REPO/$BRANCH_DIR/progress.md"
    report 'SC-AK-2128 — папки нет в индексе' "$(git -C "$REPO" ls-files docs | wc -l | tr -d ' ')" '0'
    report 'SC-AK-2128 — правка кода при папке на диске проходит' "$(code_edit_in "$REPO")" 'pass'
    report 'SC-AK-2128 — ни один отказ не называет git add папки' \
        "$(edit_in "$REPO/$CODE_PATH" "$REPO" | CLAUDE_PROJECT_DIR="$REPO" "$HOOKS/task-flow-guard.sh" 2>/dev/null | grep -c 'git add')" '0'
    cp "$REPO/$BRANCH_DIR/progress.md" "$WORK/progress.keep"
    sed 's/`этап-идёт`/`задача-взята`/' "$WORK/progress.keep" > "$REPO/$BRANCH_DIR/progress.md"
    report 'SC-AK-2128 — та же правка в состоянии без кода отказана' "$(code_edit_in "$REPO")" 'deny'
    cp "$WORK/progress.keep" "$REPO/$BRANCH_DIR/progress.md"

    # SC-AK-2133 — правка кода после разбора папки проходит
    flow_in "$REPO" step 1.1 > /dev/null
    rm -rf "${REPO:?}/$BRANCH_DIR"
    report 'SC-AK-2133 — папка разобрана: правка кода проходит' "$(code_edit_in "$REPO")" 'pass'

    # SC-AK-2130 — начало сессии читает разобранную папку и папку, которой не было
    report 'SC-AK-2130 — все шаги зелёные: работа закрывается' "$(session_start_in "$REPO" | grep -c '^WORK IS CLOSING')" '1'
    REPO="$(tree_of hooks-none "$WORKCOPY" RT-7-probe)"
    report 'SC-AK-2130 — без отметки одобрения: работа мимо правила' "$(session_start_in "$REPO" | grep -c '^WORK WITHOUT A TASK FOLDER')" '1'

    # SC-AK-2134 — папка потеряна посреди этапов: начало сессии называет restore
    REPO="$(approved_tree hooks-lost 3)"
    flow_in "$REPO" step 1.1 > /dev/null
    rm -rf "${REPO:?}/$BRANCH_DIR"
    OUT="$(session_start_in "$REPO")"
    report 'SC-AK-2134 — начало сессии: папка потеряна' "$(grep -c '^THE TASK FOLDER IS LOST' <<< "$OUT")" '1'
    report 'SC-AK-2134 — начало сессии называет restore' "$(grep -c 'task-flow-script.mjs restore' <<< "$OUT")" '1'
fi

PR_CREATE='gh pr create --title "[RT-7] Сделано" --body x'
# Решение и причина хука на команду в дереве: «решение|причина».
hook_says() {
    local out
    out="$(input_cmd "$3" Bash "$2" | CLAUDE_PROJECT_DIR="$2" "$HOOKS/$1" 2>&1)"
    printf '%s|%s' "$(printf '%s' "$out" | jq -r '.hookSpecificOutput.permissionDecision // empty' 2>/dev/null | grep . || { [ -n "$out" ] && echo deny || echo pass; })" \
        "$(printf '%s' "$out" | jq -r '.hookSpecificOutput.permissionDecisionReason // empty' 2>/dev/null | grep . || printf '%s' "$out")"
}
said_has() { grep -c -- "$2" <<< "${1#*|}"; }
# Профиль пакета и помощники отметок и проверки перед отправкой в дереве.
kit_in() { (cd "$1" && CLAUDE_PROJECT_DIR="$1" bash -c ". '$ASSETS/defaults/project.sh'; . '$HOOKS/metric-marks.sh'; . '$HOOKS/git-guard-push-marks.sh'; . '$HOOKS/git-guard-push-ready.sh'; $2" 2>/dev/null); }

if hooks_want delivery; then
    # SC-AK-2129 — PR ждёт снятия папки с диска, а не записи архива
    REPO="$(tree_of del-disk "$WORKCOPY" RT-7-probe)"
    folder_on_disk "$REPO" RT-7-probe
    for call in "$PR_CREATE" 'gh pr ready 5' 'gh pr merge 5 --merge'; do
        OUT="$(hook_says git-guard-delivery.sh "$REPO" "$call")"
        report "SC-AK-2129 — папка на диске: «${call%% --*}» отказан" "${OUT%%|*}" 'deny'
        report "SC-AK-2129 — «${call%% --*}» называет снятие папки с диска" "$(said_has "$OUT" 'rm -rf docs/tasks/RT-7-probe')" '1'
        report "SC-AK-2129 — «${call%% --*}» не называет ни архива, ни коммита папки" \
            "$(said_has "$OUT" 'docs/archive\|git add\|commit it by the last commit')" '0'
    done
    rm -rf "${REPO:?}/docs/tasks"
    report 'SC-AK-2129 — папка снята, записи архива нет: ни одно условие о папке не отказывает' \
        "$(said_has "$(hook_says git-guard-delivery.sh "$REPO" "$PR_CREATE")" 'task folder\|docs/archive')" '0'

    # SC-AK-2137 — ветка, где коммит добавил папку, отказана перед отправкой и при PR
    REPO="$(tree_of del-added "$WORKCOPY" RT-7-probe)"
    folder_on_disk "$REPO" RT-7-probe
    (cd "$REPO" && "${G[@]}" add docs && "${G[@]}" commit -qm 'docs: папка' && "${G[@]}" rm -rq docs/tasks && "${G[@]}" commit -qm 'docs: снята')
    ADDED="$(git -C "$REPO" log --format=%h -1 HEAD~1)"
    report 'SC-AK-2137 — проверка перед отправкой называет выброс коммита' \
        "$(kit_in "$REPO" 'rt_push_ready_unmet origin/main' | grep -c "git rebase --onto $ADDED^ $ADDED")" '1'
    OUT="$(hook_says git-guard-delivery.sh "$REPO" "$PR_CREATE")"
    report 'SC-AK-2137 — PR отказан' "${OUT%%|*}" 'deny'
    report 'SC-AK-2137 — PR называет выброс коммита, добавившего папку' "$(said_has "$OUT" "git rebase --onto $ADDED^ $ADDED")" '1'

    # SC-AK-2141 — строка черновика читается из замороженной копии
    REPO="$(approval_tree del-draft)"
    sed -i.keep 's#^\*\*Behaviour:\*\* unchanged — проба$#&\n**Draft:** `docs/specs/x/proposed/y/`#' "$REPO/$BRANCH_DIR/plan.md" && rm -f "$REPO/$BRANCH_DIR/plan.md.keep"
    mkdir -p "$REPO/docs/specs/x/proposed/y" && printf '# y\n' > "$REPO/docs/specs/x/proposed/y/spec.md"
    (cd "$REPO" && "${G[@]}" add docs/specs && "${G[@]}" commit -qm 'docs: черновик')
    said "$REPO" yes 2099-01-01T00:00:00Z
    flow_in "$REPO" plan-red > /dev/null
    report 'SC-AK-2141 — строка черновика в замороженном плане' "$(grep -c '^\*\*Draft:\*\*' "$REPO/.git/rt-kit/approval/RT-7-probe/plan.md")" '1'
    rm -rf "${REPO:?}/docs/tasks"
    OUT="$(hook_says git-guard-delivery.sh "$REPO" "$PR_CREATE --base main")"
    report 'SC-AK-2141 — PR в главную при невлитом черновике отказан' "${OUT%%|*}" 'deny'
    report 'SC-AK-2141 — отказ называет невлитую договорённость' "$(said_has "$OUT" 'unmerged agreement «docs/specs/x/proposed/y/»')" '1'

    # SC-AK-2136 — очистка игнорируемых файлов не достаёт до папки
    REPO="$(tree_of del-clean "$WORKCOPY" RT-7-probe)"
    folder_on_disk "$REPO" RT-7-probe
    printf 'docs/tasks/\n' >> "$REPO/.git/info/exclude"
    for call in 'git clean -xdf' 'git clean -dxf' 'git clean -fdX'; do
        OUT="$(hook_says git-guard-discard.sh "$REPO" "$call")"
        report "SC-AK-2136 — папка в игноре: «$call» отказан" "${OUT%%|*}" 'deny'
        report "SC-AK-2136 — «$call» называет папки и исключение -e" "$(said_has "$OUT" '«docs/tasks».*-e docs/tasks')" '1'
        report "SC-AK-2136 — «$call» не называет ни коммита, ни stash" "$(grep -ci 'commit\|stash' <<< "${OUT#*|}")" '0'
    done
    report 'SC-AK-2136 — папка в игноре: «git clean -fd» не отказан' "$(hook_says git-guard-discard.sh "$REPO" 'git clean -fd')" 'pass|'
    sed -i.keep '/^docs\/tasks\/$/d' "$REPO/.git/info/exclude" && rm -f "$REPO/.git/info/exclude.keep"
    OUT="$(hook_says git-guard-discard.sh "$REPO" 'git clean -fd')"
    report 'SC-AK-2136 — папка вне индекса: «git clean -fd» отказан' "${OUT%%|*}" 'deny'
    report 'SC-AK-2136 — отказ тот же: папки и исключение -e' "$(said_has "$OUT" '«docs/tasks».*-e docs/tasks')" '1'
    report 'SC-AK-2136 — «git clean -fd -e docs/tasks» не отказан' "$(hook_says git-guard-discard.sh "$REPO" 'git clean -fd -e docs/tasks')" 'pass|'
    (cd "$REPO" && git clean -fdq -e docs/tasks)
    report 'SC-AK-2136 — папка осталась после очистки с исключением' "$([ -f "$REPO/$BRANCH_DIR/plan.md" ] && echo yes)" 'yes'

    # SC-AK-2138 — отметки набора не считают папки задач
    REPO="$(tree_of del-marks "$WORKCOPY" RT-7-probe)"
    mkdir -p "$REPO/docs/tasks/_template" && printf '# шаблон\n' > "$REPO/docs/tasks/_template/plan.md"
    (cd "$REPO" && "${G[@]}" add docs && "${G[@]}" commit -qm 'docs: шаблон папки')
    folder_on_disk "$REPO" RT-7-probe
    folder_on_disk "$REPO" RT-9-aside
    mkdir -p "$REPO/docs/tasks/_draft-probe" && printf '# разбор\n' > "$REPO/docs/tasks/_draft-probe/grill.md"
    SIGN="$(kit_in "$REPO" 'rt_tree_sign .')"
    report 'SC-AK-2138 — копия с папками задач чистая' "$(kit_in "$REPO" 'rt_push_mark_clean && echo clean')" 'clean'
    kit_in "$REPO" 'rt_push_mark_put true origin/main "$(rt_push_mark_key true origin/main)"'
    printf 'правка\n' >> "$REPO/$BRANCH_DIR/progress.md"
    printf 'правка\n' >> "$REPO/docs/tasks/RT-9-aside/plan.md"
    report 'SC-AK-2138 — правка прогресса и второй папки: отметка в силе' "$(kit_in "$REPO" 'rt_push_mark_has true origin/main && echo held')" 'held'
    report 'SC-AK-2138 — признак копии не сменился' "$(kit_in "$REPO" 'rt_tree_sign .')" "$SIGN"
    printf 'правка\n' >> "$REPO/docs/tasks/_template/plan.md"
    report 'SC-AK-2138 — правка шаблона папки: копия нечистая' "$(kit_in "$REPO" 'rt_push_mark_clean || echo unclean')" 'unclean'
    git -C "$REPO" checkout -q -- docs/tasks/_template
    for cmd in next-session night; do
        block="$(awk '/^```bash$/{b=1;s="";next} /^```$/{if(b&&s~/git status --short/)print s;b=0;next} b{s=s $0 "\n"}' "$ASSETS/commands/$cmd.md" | grep -A1 'git status --short')"
        for sh in bash zsh; do
            command -v "$sh" > /dev/null || continue
            report "SC-AK-2138 — команда $cmd ($sh) не останавливается на папках задач" "$(cd "$REPO" && "$sh" -c "$block" | grep -c .)" '0'
        done
    done
fi

if hooks_want audit; then
    # SC-AK-2132 — аудит очереди молчит о папке вне индекса и вне ветки
    REPO="$(tree_of audit "$WORKCOPY" RT-7-probe)"
    mkdir -p "$REPO/tools" "$REPO/.claude/rt-kit"
    cp "$ASSETS/checks/rt-kit-checks.config.mjs" "$ASSETS/checks/board-folders.mjs" "$REPO/tools/"
    for f in "$ASSETS"/checks/board*.github.mjs; do b="${f##*/}"; cp "$f" "$REPO/tools/${b%.github.mjs}.mjs"; done
    printf '{"tasksDir":"docs/tasks","plansDir":"docs/plans","board":{"taskKey":"RT"}}\n' > "$REPO/.claude/rt-kit/checks.json"
    commit_in "$REPO" работа
    folder_on_disk "$REPO" RT-7-probe
    # Строки аудита о папках: обе проверки, что читают местный репозиторий.
    audit_lines() {
        (cd "$1" && node --input-type=module -e "
            import { checkBranchFolders, checkUntrackedFolders } from '$1/tools/board-folders.mjs';
            const lines = [];
            checkBranchFolders((l) => lines.push(l), 'main');
            checkUntrackedFolders((l) => lines.push(l));
            console.log(lines.filter((l) => l.includes('RT-7-probe')).length);" 2>&1)
    }
    report 'SC-AK-2132 — папка вне индекса и вне ветки: аудит молчит о ней' "$(audit_lines "$REPO")" '0'
    printf '{}\n' > "$REPO/.claude/rt-kit.json"
    report 'SC-AK-2132 — то же дерево с папкой в истории: аудит называет ветку и папку' "$(audit_lines "$REPO")" '2'
fi

if hooks_want sample; then
    # SC-AK-2075, SC-AK-2145 — образец дерева проходит от разбора до PR без коммита папки и без записи
    # в файлы исключений. Пакет ставится копией собранного пакета вне дерева, как у потребителя.
    REPO="$(approval_tree sample)"
    printf '{"variants":{"host":"github"},"flow":{"taskFolder":"workcopy"}}\n' > "$REPO/.claude/rt-kit.json"
    printf '%s\n' '' '## Questions and answers' '' '- Да.' >> "$REPO/$BRANCH_DIR/grill.md"
    print_of() { if [ -f "$1" ]; then shasum "$1" | cut -d' ' -f1; else echo missing; fi; }
    prints() { printf '%s %s' "$(print_of "$REPO/.gitignore")" "$(print_of "$REPO/.git/info/exclude")"; }
    BEFORE="$(prints)"
    TREE_TOP="$(cd "$ASSETS/../../.." && pwd)"
    if [ -f "$TREE_TOP/dist/agent-kit/bin/agent-kit.js" ]; then
        cp -R "$TREE_TOP/dist/agent-kit" "$WORK/package"
        (cd "$REPO" && node "$WORK/package/bin/agent-kit.js" sync > "$WORK/sync.out" 2>&1)
        report 'SC-AK-2145 — пакет поставлен в дерево' "$?" '0'
    else
        report 'SC-AK-2145 — пакет собран: pnpm exec nx build @rt-tools/agent-kit' нет да
    fi
    walk_in() { (cd "$REPO" && RT_FLOW_RECORDS_HOME="$WORK/records" RT_FLOW_TRANSCRIPT="$(records_of "$REPO")/session.jsonl" node "$ENGINE" walk "$ASSETS" 2>&1 | tail -1); }
    report 'SC-AK-2075 — разбор, договорённость, задача взята по папке на диске' "$(walk_in)" '111000000'
    said "$REPO" yes 2099-01-01T00:00:00Z
    flow_in "$REPO" plan-red > /dev/null
    printf '%s\n' '# Progress' '' '## Where we stand' '' '- **State:** `этап-идёт`' '' '## Steps' '' '- [>] 1.1 Проба сделана' \
        > "$REPO/$BRANCH_DIR/progress.md"
    report 'SC-AK-2075 — план одобрен, ход работы повторяет план' "$(walk_in)" '111110000'
    printf 'done\n' > "$REPO/result.txt"
    report 'SC-AK-2075 — шаг измерен движком' "$(flow_in "$REPO" step 1.1 | grep -c 'совпало$')" '1'
    report 'SC-AK-2075 — правка кода в этапе проходит' "$(code_edit_in "$REPO")" 'pass'
    commit_in "$REPO" работа
    report 'SC-AK-2075 — этапы кончились, след задет' "$(walk_in)" '111111100'
    rm -rf "${REPO:?}/$BRANCH_DIR"
    report 'SC-AK-2075 — папка снята с диска, PR с проверяющим: сценарий пройден' "$(walk_in)" '111111111'
    report 'SC-AK-2075 — ни один коммит не задел папку' "$(git -C "$REPO" log --all --format=%H -- docs/tasks | grep -c .)" '0'
    OUT="$(hook_says git-guard-delivery.sh "$REPO" "$PR_CREATE")"
    report 'SC-AK-2075 — открытие PR не называет коммита папки и записи архива' \
        "$(said_has "$OUT" 'git add docs/tasks\|commit it by the last commit\|docs/archive\|task folder')" '0'
    report 'SC-AK-2145 — файлы исключений те же, что до установки пакета' "$(prints)" "$BEFORE"
fi

suite_result "хуки папки задачи в рабочей копии${1:+: $1}"
