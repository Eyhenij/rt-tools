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
    # SC-AK-2628 — проверка хода работы не просит коммита папки
    REPO="$(approved_tree hooks-course)"
    printf '%s\n' '' '## Where we stand' '' '- **State:** `этап-идёт`' >> "$REPO/$BRANCH_DIR/progress.md"
    report 'SC-AK-2628 — папки нет в индексе' "$(git -C "$REPO" ls-files docs | wc -l | tr -d ' ')" '0'
    report 'SC-AK-2628 — правка кода при папке на диске проходит' "$(code_edit_in "$REPO")" 'pass'
    report 'SC-AK-2628 — ни один отказ не называет git add папки' \
        "$(edit_in "$REPO/$CODE_PATH" "$REPO" | CLAUDE_PROJECT_DIR="$REPO" "$HOOKS/task-flow-guard.sh" 2>/dev/null | grep -c 'git add')" '0'
    cp "$REPO/$BRANCH_DIR/progress.md" "$WORK/progress.keep"
    sed 's/`этап-идёт`/`задача-взята`/' "$WORK/progress.keep" > "$REPO/$BRANCH_DIR/progress.md"
    report 'SC-AK-2628 — та же правка в состоянии без кода отказана' "$(code_edit_in "$REPO")" 'deny'
    cp "$WORK/progress.keep" "$REPO/$BRANCH_DIR/progress.md"

    # SC-AK-2633 — правка кода после разбора папки проходит
    flow_in "$REPO" step 1.1 > /dev/null
    rm -rf "${REPO:?}/$BRANCH_DIR"
    report 'SC-AK-2633 — папка разобрана: правка кода проходит' "$(code_edit_in "$REPO")" 'pass'

    # SC-AK-2630 — начало сессии читает разобранную папку и папку, которой не было
    report 'SC-AK-2630 — все шаги зелёные: работа закрывается' "$(session_start_in "$REPO" | grep -c '^WORK IS CLOSING')" '1'
    REPO="$(tree_of hooks-none "$WORKCOPY" RT-7-probe)"
    report 'SC-AK-2630 — без отметки одобрения: работа мимо правила' "$(session_start_in "$REPO" | grep -c '^WORK WITHOUT A TASK FOLDER')" '1'

    # SC-AK-2634 — папка потеряна посреди этапов: начало сессии называет restore
    REPO="$(approved_tree hooks-lost 3)"
    flow_in "$REPO" step 1.1 > /dev/null
    rm -rf "${REPO:?}/$BRANCH_DIR"
    OUT="$(session_start_in "$REPO")"
    report 'SC-AK-2634 — начало сессии: папка потеряна' "$(grep -c '^THE TASK FOLDER IS LOST' <<< "$OUT")" '1'
    report 'SC-AK-2634 — начало сессии называет restore' "$(grep -c 'task-flow-script.mjs restore' <<< "$OUT")" '1'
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
    # SC-AK-2629 — PR ждёт снятия папки с диска, а не записи архива
    REPO="$(tree_of del-disk "$WORKCOPY" RT-7-probe)"
    folder_on_disk "$REPO" RT-7-probe
    for call in "$PR_CREATE" 'gh pr ready 5' 'gh pr merge 5 --merge'; do
        OUT="$(hook_says git-guard-delivery.sh "$REPO" "$call")"
        report "SC-AK-2629 — папка на диске: «${call%% --*}» отказан" "${OUT%%|*}" 'deny'
        report "SC-AK-2629 — «${call%% --*}» называет снятие папки с диска" "$(said_has "$OUT" 'rm -rf docs/tasks/RT-7-probe')" '1'
        report "SC-AK-2629 — «${call%% --*}» не называет ни архива, ни коммита папки" \
            "$(said_has "$OUT" 'docs/archive\|git add\|commit it by the last commit')" '0'
    done
    rm -rf "${REPO:?}/docs/tasks"
    report 'SC-AK-2629 — папка снята, записи архива нет: ни одно условие о папке не отказывает' \
        "$(said_has "$(hook_says git-guard-delivery.sh "$REPO" "$PR_CREATE")" 'task folder\|docs/archive')" '0'

    # SC-AK-2637 — ветка, где коммит добавил папку, отказана перед отправкой и при PR
    REPO="$(tree_of del-added "$WORKCOPY" RT-7-probe)"
    folder_on_disk "$REPO" RT-7-probe
    (cd "$REPO" && "${G[@]}" add docs && "${G[@]}" commit -qm 'docs: папка' && "${G[@]}" rm -rq docs/tasks && "${G[@]}" commit -qm 'docs: снята')
    ADDED="$(git -C "$REPO" log --format=%h -1 HEAD~1)"
    report 'SC-AK-2637 — проверка перед отправкой называет выброс коммита' \
        "$(kit_in "$REPO" 'rt_push_ready_unmet origin/main' | grep -c "git rebase --onto $ADDED^ $ADDED")" '1'
    OUT="$(hook_says git-guard-delivery.sh "$REPO" "$PR_CREATE")"
    report 'SC-AK-2637 — PR отказан' "${OUT%%|*}" 'deny'
    report 'SC-AK-2637 — PR называет выброс коммита, добавившего папку' "$(said_has "$OUT" "git rebase --onto $ADDED^ $ADDED")" '1'

    # SC-AK-2641 — строка черновика читается из замороженной копии
    REPO="$(approval_tree del-draft)"
    sed -i.keep 's#^\*\*Behaviour:\*\* unchanged — проба$#&\n**Draft:** `docs/specs/x/proposed/y/`#' "$REPO/$BRANCH_DIR/plan.md" && rm -f "$REPO/$BRANCH_DIR/plan.md.keep"
    mkdir -p "$REPO/docs/specs/x/proposed/y" && printf '# y\n' > "$REPO/docs/specs/x/proposed/y/spec.md"
    (cd "$REPO" && "${G[@]}" add docs/specs && "${G[@]}" commit -qm 'docs: черновик')
    said "$REPO" yes 2099-01-01T00:00:00Z
    flow_in "$REPO" plan-red > /dev/null
    report 'SC-AK-2641 — строка черновика в замороженном плане' "$(grep -c '^\*\*Draft:\*\*' "$REPO/.git/rt-kit/approval/RT-7-probe/plan.md")" '1'
    rm -rf "${REPO:?}/docs/tasks"
    OUT="$(hook_says git-guard-delivery.sh "$REPO" "$PR_CREATE --base main")"
    report 'SC-AK-2641 — PR в главную при невлитом черновике отказан' "${OUT%%|*}" 'deny'
    report 'SC-AK-2641 — отказ называет невлитую договорённость' "$(said_has "$OUT" 'unmerged agreement «docs/specs/x/proposed/y/»')" '1'

    # SC-AK-2636 — очистка игнорируемых файлов не достаёт до папки
    REPO="$(tree_of del-clean "$WORKCOPY" RT-7-probe)"
    folder_on_disk "$REPO" RT-7-probe
    printf 'docs/tasks/\n' >> "$REPO/.git/info/exclude"
    for call in 'git clean -xdf' 'git clean -dxf' 'git clean -fdX'; do
        OUT="$(hook_says git-guard-discard.sh "$REPO" "$call")"
        report "SC-AK-2636 — папка в игноре: «$call» отказан" "${OUT%%|*}" 'deny'
        report "SC-AK-2636 — «$call» называет папки и исключение -e" "$(said_has "$OUT" '«docs/tasks».*-e docs/tasks')" '1'
        report "SC-AK-2636 — «$call» не называет ни коммита, ни stash" "$(grep -ci 'commit\|stash' <<< "${OUT#*|}")" '0'
    done
    report 'SC-AK-2636 — папка в игноре: «git clean -fd» не отказан' "$(hook_says git-guard-discard.sh "$REPO" 'git clean -fd')" 'pass|'
    sed -i.keep '/^docs\/tasks\/$/d' "$REPO/.git/info/exclude" && rm -f "$REPO/.git/info/exclude.keep"
    OUT="$(hook_says git-guard-discard.sh "$REPO" 'git clean -fd')"
    report 'SC-AK-2636 — папка вне индекса: «git clean -fd» отказан' "${OUT%%|*}" 'deny'
    report 'SC-AK-2636 — отказ тот же: папки и исключение -e' "$(said_has "$OUT" '«docs/tasks».*-e docs/tasks')" '1'
    report 'SC-AK-2636 — «git clean -fd -e docs/tasks» не отказан' "$(hook_says git-guard-discard.sh "$REPO" 'git clean -fd -e docs/tasks')" 'pass|'
    (cd "$REPO" && git clean -fdq -e docs/tasks)
    report 'SC-AK-2636 — папка осталась после очистки с исключением' "$([ -f "$REPO/$BRANCH_DIR/plan.md" ] && echo yes)" 'yes'
    report 'SC-AK-2636 — исключение в кавычках не отказано' "$(hook_says git-guard-discard.sh "$REPO" "git clean -fd -e 'docs/tasks'")" 'pass|'
    # Очистка, названная путями вне папок, их не задевает: ход, который называет отказ под -X, проходит.
    mkdir -p "$REPO/src"
    report 'SC-AK-2636 — «git clean -fd src» не отказан' "$(hook_says git-guard-discard.sh "$REPO" 'git clean -fd src')" 'pass|'
    printf 'docs/tasks/\nbuild/\n' >> "$REPO/.git/info/exclude"
    mkdir -p "$REPO/build" && printf 'x\n' > "$REPO/build/out.txt"
    report 'SC-AK-2636 — «git clean -fdX build» не отказан' "$(hook_says git-guard-discard.sh "$REPO" 'git clean -fdX build')" 'pass|'
    OUT="$(hook_says git-guard-discard.sh "$REPO" 'git clean -fdX 2>/dev/null')"
    report 'SC-AK-2636 — перенаправление не путь: «git clean -fdX 2>/dev/null» отказан' "${OUT%%|*}" 'deny'
    sed -i.keep '/^docs\/tasks\/$/d; /^build\/$/d' "$REPO/.git/info/exclude" && rm -f "$REPO/.git/info/exclude.keep"
    # Другая правка рядом с папкой: отказ называет обе и не предлагает коммита и stash.
    printf 'a\n' > "$REPO/src/a.txt"
    OUT="$(hook_says git-guard-discard.sh "$REPO" 'git clean -fd')"
    report 'SC-AK-2636 — грязное дерево: отказ называет папки, исключение и другую правку' \
        "${OUT%%|*} $(said_has "$OUT" '-e docs/tasks') $(said_has "$OUT" 'src/a.txt')" 'deny 1 1'
    report 'SC-AK-2636 — грязное дерево: ни коммита, ни stash' "$(grep -ci 'commit\|stash' <<< "${OUT#*|}")" '0'
    rm -rf "${REPO:?}/src"
    # Пути, которых не прочесть из текста вызова, судятся по всей копии.
    for call in 'git clean -fd > /tmp/clean.log' 'git clean -fd 2> /dev/null' 'git clean -fd "$PWD"' \
        'cd docs && git clean -fd tasks' 'git clean -fd ~/x'; do
        OUT="$(hook_says git-guard-discard.sh "$REPO" "$call")"
        report "SC-AK-2636 — «$call» отказан" "${OUT%%|*}" 'deny'
    done
    # Список других файлов называет только то, что очистка сотрёт.
    cp "$REPO/package.json" "$WORK/package.keep" && printf '\n' >> "$REPO/package.json"
    mkdir -p "$REPO/src" && printf 'a\n' > "$REPO/src/a.txt"
    OUT="$(hook_says git-guard-discard.sh "$REPO" 'git clean -fd docs')"
    report 'SC-AK-2636 — «git clean -fd docs»: отказ без файлов вне своих путей' \
        "${OUT%%|*} $(said_has "$OUT" 'src/a.txt\|package.json')" 'deny 0'
    rm -rf "${REPO:?}/src" && cp "$WORK/package.keep" "$REPO/package.json"
    # Отслеживаемый шаблон под каталогом задач защищён, как в дереве с папкой в истории.
    (cd "$REPO" && mkdir -p docs/tasks/_template && printf '# шаблон\n' > docs/tasks/_template/plan.md \
        && "${G[@]}" add docs/tasks/_template && "${G[@]}" commit -qm 'docs: шаблон' && printf 'правка\n' >> docs/tasks/_template/plan.md)
    OUT="$(hook_says git-guard-discard.sh "$REPO" 'git clean -fd -e docs/tasks')"
    report 'SC-AK-2636 — правка шаблона: «git clean -fd -e docs/tasks» отказан' "${OUT%%|*}" 'deny'

    # SC-AK-2638 — отметки набора не считают папки задач
    REPO="$(tree_of del-marks "$WORKCOPY" RT-7-probe)"
    mkdir -p "$REPO/docs/tasks/_template" && printf '# шаблон\n' > "$REPO/docs/tasks/_template/plan.md"
    (cd "$REPO" && "${G[@]}" add docs && "${G[@]}" commit -qm 'docs: шаблон папки')
    folder_on_disk "$REPO" RT-7-probe
    folder_on_disk "$REPO" RT-9-aside
    mkdir -p "$REPO/docs/tasks/_draft-probe" && printf '# разбор\n' > "$REPO/docs/tasks/_draft-probe/grill.md"
    SIGN="$(kit_in "$REPO" 'rt_tree_sign .')"
    report 'SC-AK-2638 — копия с папками задач чистая' "$(kit_in "$REPO" 'rt_push_mark_clean && echo clean')" 'clean'
    kit_in "$REPO" 'rt_push_mark_put true origin/main "$(rt_push_mark_key true origin/main)"'
    printf 'правка\n' >> "$REPO/$BRANCH_DIR/progress.md"
    printf 'правка\n' >> "$REPO/docs/tasks/RT-9-aside/plan.md"
    report 'SC-AK-2638 — правка прогресса и второй папки: отметка в силе' "$(kit_in "$REPO" 'rt_push_mark_has true origin/main && echo held')" 'held'
    report 'SC-AK-2638 — признак копии не сменился' "$(kit_in "$REPO" 'rt_tree_sign .')" "$SIGN"
    printf 'правка\n' >> "$REPO/docs/tasks/_template/plan.md"
    report 'SC-AK-2638 — правка шаблона папки: копия нечистая' "$(kit_in "$REPO" 'rt_push_mark_clean || echo unclean')" 'unclean'
    git -C "$REPO" checkout -q -- docs/tasks/_template
    for cmd in next-session night; do
        block="$(awk '/^```bash$/{b=1;s="";next} /^```$/{if(b&&s~/git status --short/)print s;b=0;next} b{s=s $0 "\n"}' "$ASSETS/commands/$cmd.md" | grep -A1 'git status --short')"
        for sh in bash zsh; do
            command -v "$sh" > /dev/null || continue
            report "SC-AK-2638 — команда $cmd ($sh) не останавливается на папках задач" "$(cd "$REPO" && "$sh" -c "$block" | grep -c .)" '0'
        done
    done
fi

if hooks_want audit; then
    # SC-AK-2632 — аудит очереди молчит о папке вне индекса и вне ветки
    REPO="$(tree_of audit "$WORKCOPY" RT-7-probe)"
    mkdir -p "$REPO/tools" "$REPO/.claude/rt-kit"
    cp "$ASSETS/checks/rt-kit-checks.config.mjs" "$ASSETS/checks/board-folders.mjs" "$ASSETS/checks/board-task-dirs.mjs" "$REPO/tools/"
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
    report 'SC-AK-2632 — папка вне индекса и вне ветки: аудит молчит о ней' "$(audit_lines "$REPO")" '0'
    printf '{}\n' > "$REPO/.claude/rt-kit.json"
    report 'SC-AK-2632 — то же дерево с папкой в истории: аудит называет ветку и папку' "$(audit_lines "$REPO")" '2'
fi

if hooks_want lost; then
    # SC-AK-2148 — проверка перед отправкой судит папку на диске и после её снятия
    REPO="$(approved_tree lost-ready 3)"
    report 'SC-AK-2148 — папка на диске, шаги открыты: проверка перед отправкой их называет' \
        "$(kit_in "$REPO" 'rt_push_ready_unmet origin/main' | grep -c 'the plan has open steps: 1.1, 1.2, 1.3')" '1'
    for n in 1.1 1.2 1.3; do flow_in "$REPO" step "$n" > /dev/null; done
    commit_in "$REPO" работа
    rm -rf "${REPO:?}/$BRANCH_DIR"
    report 'SC-AK-2148 — папка снята при зелёных шагах: проверка перед отправкой молчит' \
        "$(kit_in "$REPO" 'rt_push_ready_unmet origin/main' | grep -c .)" '0'

    # SC-AK-2634 — папка, снятая до последнего шага, потеряна, а не разобрана
    REPO="$(approved_tree lost-early 3)"
    flow_in "$REPO" step 1.1 > /dev/null
    rm -f "$REPO/result.txt"
    rm -rf "${REPO:?}/$BRANCH_DIR"
    report 'SC-AK-2634 — потерянная папка: правка кода отказана' "$(code_edit_in "$REPO")" 'deny'
    report 'SC-AK-2634 — потерянная папка: проверка перед отправкой называет restore' \
        "$(kit_in "$REPO" 'rt_push_ready_unmet origin/main' | grep -c 'task-flow-script.mjs restore')" '1'
    # Отметки другого плана той же ветки не делают папку разобранной.
    MARKS="$(git -C "$REPO" rev-parse --path-format=absolute --git-common-dir)/rt-kit/steps/RT-7-probe"
    printf '{"matched": true}\n' > "$MARKS/9.1.json"
    printf '{"matched": true}\n' > "$MARKS/9.2.json"
    report 'SC-AK-2634 — чужие отметки: начало сессии называет папку потерянной, 1 из 3' \
        "$(session_start_in "$REPO" | grep -c '^THE TASK FOLDER IS LOST.* 1 of 3 steps')" '1'
    OUT="$(hook_says git-guard-delivery.sh "$REPO" "$PR_CREATE")"
    report 'SC-AK-2634 — потерянная папка: PR отказан повтором шагов' \
        "${OUT%%|*} $(said_has "$OUT" 'measured once more before the PR')" 'deny 1'
fi

# SC-AK-2075, SC-AK-2145 — образец дерева проходит от разбора до PR без коммита папки и без записи
# в файлы исключений. Пакет ставится копией собранного пакета вне дерева, как у потребителя, и хуки,
# проверки и движок идут из поставленных копий. Доводы: имя, ветка задачи, конфиг дерева.
sample_run() {
    local name="$1"
    REPO="$(APPROVAL_BRANCH="$2" APPROVAL_CONFIG="$3" approval_tree "sample-$name")"
    BRANCH_DIR="docs/tasks/$2"
    printf '%s\n' '' '## Questions and answers' '' '- Да.' >> "$REPO/$BRANCH_DIR/grill.md"
    # Строки о каталоге задач в `.gitignore` и отпечаток `info/exclude`: свои строки о бинарнике пакет пишет.
    prints() { printf '%s %s' "$(grep -s tasks "$REPO/.gitignore" | wc -l | tr -d ' ')" "$(shasum "$REPO/.git/info/exclude" | cut -d' ' -f1)"; }
    local before keep_hooks="$HOOKS" keep_checks="$CHECKS" tree_top
    before="$(prints)"
    tree_top="$(cd "$ASSETS/../../.." && pwd)"
    if [ ! -f "$tree_top/dist/agent-kit/bin/agent-kit.js" ]; then
        report "SC-AK-2145 — $name: пакет собран: pnpm exec nx build @rt-tools/agent-kit" нет да
        return
    fi
    rm -rf "$WORK/package-$name" && cp -R "$tree_top/dist/agent-kit" "$WORK/package-$name"
    (cd "$REPO" && node "$WORK/package-$name/bin/agent-kit.js" sync > "$WORK/sync-$name.out" 2>&1)
    report "SC-AK-2145 — $name: пакет поставлен в дерево" "$?" '0'
    HOOKS="$REPO/.claude/hooks" CHECKS="$REPO/tools"
    report "SC-AK-2145 — $name: хуки и движок поставлены" \
        "$([ -x "$HOOKS/task-flow-guard.sh" ] && [ -f "$CHECKS/task-flow-script.mjs" ] && echo yes)" 'yes'
    # Поставленные хуки не молчат: до одобрения правка кода отказана, PR при папке на диске отказан.
    report "SC-AK-2075 — $name: правка кода до одобрения отказана" "$(code_edit_in "$REPO")" 'deny'
    OUT="$(hook_says git-guard-delivery.sh "$REPO" "$PR_CREATE")"
    report "SC-AK-2075 — $name: PR при папке на диске отказан и называет снятие папки" \
        "${OUT%%|*} $(said_has "$OUT" "rm -rf $BRANCH_DIR")" 'deny 1'
    walk_in() { (cd "$REPO" && RT_FLOW_RECORDS_HOME="$WORK/records" RT_FLOW_TRANSCRIPT="$(records_of "$REPO")/session.jsonl" node "$ENGINE" walk "$CHECKS" 2>&1 | tail -1); }
    report "SC-AK-2075 — $name: разбор, договорённость, задача взята по папке на диске" "$(walk_in)" '111000000'
    said "$REPO" yes 2099-01-01T00:00:00Z
    flow_in "$REPO" plan-red > /dev/null
    printf '%s\n' '# Progress' '' '## Where we stand' '' '- **State:** `этап-идёт`' '' '## Steps' '' '- [>] 1.1 Проба сделана' \
        > "$REPO/$BRANCH_DIR/progress.md"
    report "SC-AK-2075 — $name: план одобрен, ход работы повторяет план" "$(walk_in)" '111110000'
    printf 'done\n' > "$REPO/result.txt"
    report "SC-AK-2075 — $name: шаг измерен движком" "$(flow_in "$REPO" step 1.1 | grep -c 'совпало$')" '1'
    report "SC-AK-2075 — $name: правка кода в этапе проходит" "$(code_edit_in "$REPO")" 'pass'
    commit_in "$REPO" работа
    report "SC-AK-2075 — $name: этапы кончились, след задет" "$(walk_in)" '111111100'
    rm -rf "${REPO:?}/$BRANCH_DIR"
    report "SC-AK-2075 — $name: папка снята с диска, PR с проверяющим: сценарий пройден" "$(walk_in)" '111111111'
    report "SC-AK-2075 — $name: ни один коммит не задел папку" "$(git -C "$REPO" log --all --format=%H -- docs/tasks | grep -c .)" '0'
    # Хост отвечает подставными функциями профиля: задача открыта и в работе, PR ещё нет.
    mkdir -p "$REPO/.claude/rt-kit"
    printf '%s\n' "rt_task_state() { printf '%s' '{\"exists\":true,\"open\":true,\"onBoard\":true,\"assigned\":true,\"numbered\":true,\"status\":\"In progress\"}'; }" \
        'rt_pull_state() { return 1; }' 'rt_conflicting_pulls() { return 0; }' 'rt_pull_merged() { :; }' 'rt_report_body() { :; }' \
        >> "$REPO/.claude/rt-kit/project.sh"
    OUT="$(hook_says git-guard-delivery.sh "$REPO" "$PR_CREATE")"
    report "SC-AK-2075 — $name: PR открывается, отказ не называет коммита папки и записи архива" \
        "${OUT%%|*} $(said_has "$OUT" 'git add docs/tasks\|commit it by the last commit\|docs/archive\|task folder')" 'pass 0'
    report "SC-AK-2145 — $name: о папке задачи файлы исключений молчат, как до установки пакета" "$(prints)" "$before"
    HOOKS="$keep_hooks" CHECKS="$keep_checks" BRANCH_DIR=docs/tasks/RT-7-probe
}

if hooks_want sample; then
    sample_run epic RT-7-probe '{"variants":{"host":"github"},"flow":{"taskFolder":"workcopy"}}'
    # Вид дерева без эпиков с веткой «вид/ключ-номер»: папка лежит вложенной под видом ветки.
    sample_run plain feat/RT-7 '{"variants":{"host":"github"},"flow":{"taskFolder":"workcopy","epics":false,"branch":"type/key-number"}}'
fi

suite_result "хуки папки задачи в рабочей копии${1:+: $1}"
