#!/usr/bin/env bash
# Сценарии SC-AK-2061, SC-AK-2062 и SC-AK-2042–2044: без команды, без ограничителя и по истёкшему пределу хук агента и
# git запрещает действие и называет выход, а не пропускает его молча. Набор сверяет код выхода,
# форму ответа и текст отказа.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "хуки: непроверенное действие не проходит"

# Пустой ответ `mktemp` оставил бы `cd ""` на месте, и уборка удалила бы текущий каталог.
TMP="$(mktemp -d)" || exit 1
TMP="$(cd "${TMP:?}" && pwd -P)" || exit 1
trap 'rm -rf "${TMP:?}"' EXIT
export TMPDIR="$TMP/"
export NVM_DIR="$TMP/no-nvm"
unset RT_HOOK_INPUT RT_HOOK_PARSED RT_HOOK_TOOL RT_HOOK_CMD RT_HOOK_CWD
JQ="$(command -v jq)"
NODE="$(command -v node)"

# Каталог ссылок на всё из PATH, кроме `node`, `jq` и perl; вид добавляет свои.
BASE="$TMP/base"
mkdir -p "$BASE"
( IFS=:; for dir in $PATH; do dir="$(cd "$dir" 2>/dev/null && pwd)" || continue; for f in "$dir"/*; do n="${f##*/}"
    case "$n" in node | jq | perl) continue ;; esac
    [ -x "$f" ] && [ ! -e "$BASE/$n" ] && ln -s "$f" "$BASE/$n"; done; done )
kind() {
    local bin="$TMP/$1" cmd
    shift
    cp -RP "$BASE" "$bin"
    for cmd in "$@"; do ln -s "$(command -v "$cmd")" "$bin/$cmd"; done
}
kind all node jq perl
kind no-node jq perl
kind no-jq node perl
kind no-perl node jq

# Дерево с диспетчером в `.claude/hooks`: одна ветка на вызов инструмента и на конец хода пишет
# файл $CALLED.
REPO="$TMP/repo"
DISP="$REPO/.claude/hooks"
CALLED="$TMP/called"
mkdir -p "$DISP"
git init -q "$REPO"
git -C "$REPO" -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -q --allow-empty -m base
# $1 — каталог диспетчера; без него — $DISP.
dispatcher_files() { cp "$HOOKS/dispatch.sh" "$HOOKS/hook-input.sh" "$HOOKS/utf8.sh" "$HOOKS/time-limit.sh" "$HOOKS/facts.sh" "$HOOKS/answers.sh" "$HOOKS/deny-tail.sh" "$HOOKS/binary.sh" "${1:-$DISP}/" 2>/dev/null; }
dispatcher_files
printf '#!/usr/bin/env bash\n# rt-hook: PreToolUse .*\n# rt-hook: Stop\n# rt-hook: SubagentStop\n# rt-hook: UserPromptSubmit\ntouch "%s"\n' "$CALLED" >"$DISP/aa_mark.sh"

input_of() {
    case "$1" in
        PreToolUse) printf '{"session_id":"s","hook_event_name":"PreToolUse","tool_name":"Bash","tool_input":{"command":"%s"},"cwd":"%s"}' "${2:-ls}" "$REPO" ;;
        *) printf '{"session_id":"s","hook_event_name":"%s","cwd":"%s","stop_hook_active":%s}' "$1" "$REPO" "${2:-false}" ;;
    esac
}
# $1 — каталог PATH, $2 — событие, $3 — второй довод ввода. Печатает вывод; код — в $TMP/code.
said() {
    rm -f "$CALLED"
    input_of "$2" "${3:-}" | (cd "$REPO" && PATH="$TMP/$1" CLAUDE_PROJECT_DIR="$REPO" bash "$DISP/dispatch.sh" "$2" 2>"$TMP/err")
    echo "${PIPESTATUS[1]}" >"$TMP/code"
}
code() { cat "$TMP/code"; }
called() { [ -e "$CALLED" ] && echo звана || echo не-звана; }
# Текст отказа из ответа приложению: запрет вызова или конец хода. Разбирает свой jq набора.
reason() { printf '%s' "$1" | "$JQ" -r '(.hookSpecificOutput // {} | select(.permissionDecision == "deny") | .permissionDecisionReason), (select(.decision == "block") | .reason)' 2>/dev/null; }
verdict() { printf '%s' "$1" | "$JQ" -r 'if .decision then .decision else .hookSpecificOutput.permissionDecision end' 2>/dev/null; }

missing_text() {
    printf 'the hooks judged nothing: not found in PATH — %s. The owner installs it in their own terminal (node: nvm install; jq and perl: the package manager of the machine). If it is installed already, the owner adds its directory to PATH — the full value under "env" of .claude/settings.local.json — and restarts the session. PATH seen: %s' "$1" "$2"
}
node_text() {
    printf 'the hooks judged nothing: node 20 or newer is needed; PATH gives no node, and %s/versions/node holds none that serves it and runs. The owner installs node 20 in their own terminal: nvm install 20. Or the owner adds the directory of such a node to PATH — the full value under "env" of .claude/settings.local.json — and restarts the session. PATH seen: %s' "$NVM_DIR" "$1"
}
LIMITER_TEXT='the hooks judged nothing: the file time-limit.sh next to the dispatcher is missing, does not load or is of another version. The owner restores it in their own terminal: removes the file or takes it back from git, then agent-kit sync. During a merge one of two commands passes here, alone in the call: git checkout --ours -- .claude/hooks, or git merge --abort.'
# Два хода из отказа дописывает общий хвост — у запрета вызова и конца хода.
TAIL="$(. "$HOOKS/deny-tail.sh"; rt_deny_tail '')"

# --- SC-AK-2061 — без node, jq или perl вызов инструмента и конец хода запрещены -------------------
for cmd in node jq perl; do
    for event in PreToolUse Stop SubagentStop; do
        out="$(said "no-$cmd" "$event")"
        want="$([ "$event" = PreToolUse ] && echo deny || echo block)"
        report "SC-AK-2061 — без $cmd: $event — код, форма и ветки не званы" "$(code) $(verdict "$out") $(called)" "0 $want не-звана"
        said_text="$(missing_text "$cmd" "$TMP/no-$cmd")"
        [ "$cmd" = node ] && said_text="$(node_text "$TMP/no-$cmd")"
        report "SC-AK-2061 — без $cmd: $event — текст отказа" "$(reason "$out")" "BLOCKED: $said_text $TAIL"
    done
done
for event in PreToolUse Stop UserPromptSubmit; do
    out="$(said all "$event")"
    report "SC-AK-2061 — все команды на месте: $event зовёт ветку без отказа" "$(code) $(called) $(printf '%s' "$out" | grep -c 'judged nothing')" '0 звана 0'
done
for event in UserPromptSubmit SessionStart PostToolUse; do
    out="$(said no-jq "$event")"
    report "SC-AK-2061 — без jq: $event получает сообщение, а не отказ" "$(code) $out" "0 NOT JUDGED: $(missing_text jq "$TMP/no-jq")"
done
rm -f "$REPO/.git/rt-kit/turn-exit.log"
out="$(said no-jq Stop true)"
report "SC-AK-2061 — повторная остановка отпускается" "$(code) [$out]" '0 []'
report "SC-AK-2061 — отпущенная остановка записана в журнал" "$(grep -c 'движок упал: the repeated stop is released' "$REPO/.git/rt-kit/turn-exit.log" 2>/dev/null)" 1
rm -f "$REPO/.git/rt-kit/turn-exit.read"
printf '2026-01-01T00:00:00Z\tдвижок упал: probe\n' >"$REPO/.git/rt-kit/turn-exit.log"
said no-jq UserPromptSubmit >/dev/null
out="$(said all UserPromptSubmit)"
report "SC-AK-2061 — ввод без команды не съедает строку о сбое движка" "$(printf '%s' "$out" | grep -c 'движок упал: probe')" 1
rm -f "$REPO/.git/rt-kit/turn-exit.log" "$REPO/.git/rt-kit/turn-exit.read"
ODD="$TMP/odd \"q\\b"
mkdir -p "$ODD"
rm -f "$CALLED"
out="$(input_of PreToolUse | (cd "$REPO" && PATH="$ODD:$TMP/no-node" CLAUDE_PROJECT_DIR="$REPO" bash "$DISP/dispatch.sh" PreToolUse 2>/dev/null))"
report "SC-AK-2061 — кавычка и обратная черта в PATH: ответ разбирается и несёт PATH" "$(reason "$out")" "BLOCKED: $(node_text "$ODD:$TMP/no-node") $TAIL"

# --- SC-AK-2062 — node, стоящий только в nvm по .nvmrc, служит диспетчеру ---------------------------
mkdir -p "$TMP/nvm/versions/node/v99.0.0/bin"
ln -s "$NODE" "$TMP/nvm/versions/node/v99.0.0/bin/node"
printf '99.0.0\n' >"$REPO/.nvmrc"
export NVM_DIR="$TMP/nvm"
for bin in no-node no-jq; do
    out="$(said "$bin" PreToolUse)"
    if [ "$bin" = no-node ]; then
        report "SC-AK-2062 — node только в nvm: ветка звана без отказа" "$(code) $(called) [$out]" '0 звана []'
    else
        report "SC-AK-2062 — без jq корень берётся из CLAUDE_PROJECT_DIR: названа только jq" "$(reason "$out" | grep -c 'not found in PATH — jq\.')" 1
    fi
done
# Вызов может стоять в подкаталоге, вне дерева или в чужом репозитории: пин читается у корня сессии,
# хуков и копии вызова. Диспетчер в $APART стоит в дереве без git и пина, и корни различаются.
APART="$TMP/hooks-tree/.claude/hooks"
mkdir -p "$REPO/sub" "$TMP/outside" "$APART" "$TMP/nvm/versions/node/v11.0.0/bin"
ln -s "$NODE" "$TMP/nvm/versions/node/v11.0.0/bin/node"
dispatcher_files "$APART"
printf '#!/usr/bin/env bash\n# rt-hook: PreToolUse .*\ncommand -v node >"%s"\n' "$CALLED" >"$APART/aa_mark.sh"
# $1 — каталог вызова, $2 — CLAUDE_PROJECT_DIR, $3 — каталог диспетчера.
said_from() {
    rm -f "$CALLED"
    printf '{"session_id":"s","hook_event_name":"PreToolUse","tool_name":"Bash","tool_input":{"command":"cd .."},"cwd":"%s"}' "$1" |
        (cd "$1" && PATH="$TMP/no-node" CLAUDE_PROJECT_DIR="$2" bash "$3/dispatch.sh" PreToolUse 2>/dev/null)
}
seen_node() { cat "$CALLED" 2>/dev/null || echo не-звана; }
PINNED="$TMP/nvm/versions/node/v99.0.0/bin/node"
out="$(said_from "$REPO/sub" '' "$APART")"
report "SC-AK-2062 — вызов из подкаталога без корня сессии: пин берётся у копии вызова" "$(seen_node) [$out]" "$PINNED []"
out="$(said_from "$TMP/outside" "$REPO" "$APART")"
report "SC-AK-2062 — вызов вне дерева, корень сессии назван: пин берётся у сессии" "$(seen_node) [$out]" "$PINNED []"
out="$(said_from "$TMP/outside" '' "$DISP")"
report "SC-AK-2062 — вызов вне дерева без корня сессии: пин берётся у дерева хуков" "$(called) [$out]" 'звана []'
git init -q "$TMP/other"
printf '11.0.0\n' >"$TMP/other/.nvmrc"
out="$(said_from "$TMP/other" "$REPO" "$APART")"
report "SC-AK-2062 — вызов в чужом репозитории со своим пином: пин берётся у сессии" "$(seen_node) [$out]" "$PINNED []"
# A pin in markers reads as no pin, and a node of nvm would serve the floor: these cases have none.
export NVM_DIR="$TMP/no-nvm"
printf '<<<<<<< HEAD\n99.0.0\n' >"$REPO/.nvmrc"
out="$(said no-node PreToolUse 'git merge --abort')"
report "SC-AK-2062 — пин в маркерах без слияния: отмена запрещена" "$(verdict "$out")" deny
git -C "$REPO" rev-parse HEAD >"$REPO/.git/MERGE_HEAD"
out="$(said no-node PreToolUse 'git merge --abort')"
report "SC-AK-2062 — пин в маркерах при слиянии: отмена слияния проходит" "$(code) [$out]" '0 []'
out="$(said no-node PreToolUse ls)"
report "SC-AK-2062 — пин в маркерах при слиянии: прочий вызов запрещён" "$(verdict "$out") $(called)" 'deny не-звана'
out="$(said no-perl PreToolUse 'git merge --abort')"
report "SC-AK-2062 — без perl при слиянии: отмена слияния проходит" "$(code) [$out]" '0 []'
out="$(said no-jq PreToolUse 'git merge --abort')"
report "SC-AK-2062 — без jq при слиянии: команда не читается, отмена запрещена" "$(verdict "$out") $(called)" 'deny не-звана'
rm -f "$REPO/.git/MERGE_HEAD"
export NVM_DIR="$TMP/no-nvm"
rm -f "$REPO/.nvmrc"

# --- SC-AK-2042 — без ограничителя действие запрещено, выходы из слияния проходят ------------------
broken() {
    case "$1" in
        missing) rm -f "$DISP/time-limit.sh" ;;
        unparsed) printf '<<<<<<< HEAD\n' >"$DISP/time-limit.sh" ;;
        old) printf 'rt_limited() { shift; "$@"; }\n' >"$DISP/time-limit.sh" ;;
        tail) { cat "$HOOKS/time-limit.sh"; printf '<<<<<<< HEAD\n'; } >"$DISP/time-limit.sh" ;;
        # Файл проходит `bash -n` и несёт все функции, а загрузка кончается кодом 127.
        stray) { cat "$HOOKS/time-limit.sh"; printf '=======\n'; } >"$DISP/time-limit.sh" ;;
    esac
}
for state in missing unparsed old tail stray; do
    broken "$state"
    for event in PreToolUse Stop; do
        out="$(said all "$event")"
        report "SC-AK-2042 — ограничитель $state: $event запрещён кодом 2" "$(code) $(called)" '2 не-звана'
        report "SC-AK-2042 — ограничитель $state: $event — текст отказа" "$(cat "$TMP/err" | tail -1)" "BLOCKED: $LIMITER_TEXT $TAIL"
    done
    out="$(said all UserPromptSubmit)"
    report "SC-AK-2042 — ограничитель $state: ввод владельца получает сообщение" "$(code) $out" "0 NOT JUDGED: $LIMITER_TEXT"
    out="$(said all Stop true)"
    report "SC-AK-2042 — ограничитель $state: повторная остановка отпускается" "$(code) [$out]" '0 []'
    git -C "$REPO" rev-parse HEAD >"$REPO/.git/MERGE_HEAD"
    out="$(said all PreToolUse 'git merge --abort')"
    report "SC-AK-2042 — ограничитель $state при слиянии: отмена слияния проходит" "$(code) [$out]" '0 []'
    rm -f "$REPO/.git/MERGE_HEAD"
    dispatcher_files
done

# --- SC-AK-2043 — по истёкшему пределу действие запрещено, отказ называет переменную ---------------
limit_text() {
    printf '%s ran past its limit of %s s, so it judged nothing. Retry the action. If it runs past the limit again, the owner raises %s under "env" of .claude/settings.local.json in their own editor and restarts the session. A value far above the default is cut. The limits of the checks of one event add up: past the timeout of its entry in .claude/settings.json the app ends the hooks with no answer, so that number is raised too.' "$1" "$2" "$3"
}
# Копия хуков с поддельными движками рядом: `HANG` называет вызов, который виснет.
PKG="$TMP/pkg"
mkdir -p "$PKG/checks"
cp -R "$HOOKS" "$PKG/hooks"
printf "if (process.env.HANG !== 'written') setTimeout(() => {}, 20000);\n" >"$PKG/checks/task-flow-script.mjs"
printf "setTimeout(() => {}, 20000);\n" >"$PKG/checks/flow-plan.mjs"
HANG="$PKG/checks/flow-plan.mjs"
# Запись сессии: фоновая задача пишет файл, Monitor смотрит его, в ходе стоит находка совести.
REC="$TMP/rec.jsonl"
{
    "$JQ" -cn --arg l "$TMP/set.log" '{type:"assistant",message:{content:[{type:"tool_use",id:"tb1",name:"Bash",input:{command:("bash set.sh > "+$l),run_in_background:true}}]}}'
    "$JQ" -cn --arg o "$TMP/set.log" '{type:"user",toolUseResult:{backgroundTaskId:"b1"},message:{content:[{type:"tool_result",tool_use_id:"tb1",content:("Command running in background with ID: b1. Output is being written to: "+$o)}]}}'
    "$JQ" -cn '{type:"user",message:{content:[{type:"text",text:"продолжай"}]}}'
    "$JQ" -cn --arg t 'СОВЕСТЬ: повтор
РАЗБОР: 2026-08-18-ready-work-left-in-drafts.md' '{type:"user",message:{content:[{type:"tool_result",content:$t}]}}'
} >"$REC"
# $1 — событие, $2 — инструмент, $3 — довод инструмента (команда или путь), $4 — stop_hook_active.
call_input() {
    "$JQ" -cn --arg e "$1" --arg t "${2:-}" --arg a "${3:-}" --argjson s "${4:-false}" --arg p "$REC" --arg w "$REPO" \
        '{session_id:"s",hook_event_name:$e,tool_name:$t,tool_input:{command:$a,file_path:$a},transcript_path:$p,cwd:$w,stop_hook_active:$s,prompt:"стоп"}'
}
# $1 — хук, дальше — переменные; ввод — со стандартного входа. Код хука — в $TMP/code: отказ,
# напечатанный с кодом не 0 и не 2, приложение не читает как запрет.
hung() {
    local hook="$1"
    shift
    rm -rf "$TMP/claude-stop-call"
    (cd "$REPO" && env CLAUDE_PROJECT_DIR="$REPO" RT_FLOW_ENGINE="$HANG" "$@" bash "$PKG/hooks/$hook" 2>/dev/null)
    echo "$?" >"$TMP/code"
}
out="$(call_input PreToolUse Monitor "tail -f $TMP/set.log" | hung monitor-stream-guard.sh RT_MONITOR_CALL_LIMIT=1)"
report "SC-AK-2043 — монитор: запрет вызова кодом 0" "$(code) $(verdict "$out")" '0 deny'
report "SC-AK-2043 — монитор: текст отказа" "$(reason "$out")" "BLOCKED: $(limit_text monitor-stream-guard.sh 1 RT_MONITOR_CALL_LIMIT)"
out="$(call_input PreToolUse Bash ls | hung owner-stop-call-guard.sh RT_STOP_CALL_LIMIT=1)"
report "SC-AK-2043 — остановка владельца: вызов инструмента запрещён кодом 0" "$(code) $(reason "$out")" "0 BLOCKED: $(limit_text owner-stop-call-guard.sh 1 RT_STOP_CALL_LIMIT)"
out="$(call_input UserPromptSubmit | hung owner-stop-call-guard.sh RT_STOP_CALL_LIMIT=1)"
report "SC-AK-2043 — остановка владельца: ввод получает сообщение" "$(code) $out" "0 NOT JUDGED: $(limit_text owner-stop-call-guard.sh 1 RT_STOP_CALL_LIMIT)"
for call in guard written; do
    out="$(call_input PreToolUse Edit "$REPO/docs/tasks/x/plan.md" | (cd "$REPO" && env CLAUDE_PROJECT_DIR="$REPO" HANG="$call" RT_FLOW_GUARD_LIMIT=1 bash "$PKG/hooks/flow-step-guard.sh" 2>/dev/null; echo "$?" >"$TMP/code"))"
    report "SC-AK-2043 — проверка шагов, вызов $call: запрет с переменной кодом 0" "$(code) $(reason "$out")" "0 BLOCKED: $(limit_text flow-step-guard.sh 1 RT_FLOW_GUARD_LIMIT)"
done
out="$(call_input Stop | hung conscience-guard.sh RT_CONSCIENCE_LIMIT=1)"
report "SC-AK-2043 — совесть: конец хода запрещён с переменной кодом 0" "$(code) $(reason "$out")" "0 BLOCKED: $(limit_text conscience-guard.sh 1 RT_CONSCIENCE_LIMIT)"
TURN_VARS='RT_FLOW_VERDICT_LIMIT and, for a value above 90, RT_HOOK_LIMIT_TURN_EXIT_GUARD'
out="$(call_input Stop | hung turn-exit-guard.sh RT_FLOW_VERDICT_LIMIT=1)"
report "SC-AK-2043 — ход работы: конец хода запрещён с обеими переменными кодом 0" "$(code) $(reason "$out")" "0 BLOCKED: $(limit_text turn-exit-guard.sh 1 "$TURN_VARS")"
rm -f "$REPO/.git/rt-kit/turn-exit.log"
out="$(call_input Stop '' '' true | hung turn-exit-guard.sh RT_FLOW_VERDICT_LIMIT=1)"
report "SC-AK-2043 — ход работы: повторная остановка по пределу отпускается" "[$out] $(grep -c 'движок упал: the repeated stop is released' "$REPO/.git/rt-kit/turn-exit.log" 2>/dev/null)" '[] 1'

dispatcher_files
rm -f "$DISP/aa_mark.sh"
printf '#!/usr/bin/env bash\n# rt-hook: PreToolUse .*\n# rt-hook: Stop\n# rt-hook-timeout: 30\nsleep 20\n' >"$DISP/zz-hang_branch.sh"
export RT_HOOK_LIMIT_ZZ_HANG_BRANCH=1
DISPATCH_TEXT="BLOCKED: $(limit_text zz-hang_branch.sh 1 RT_HOOK_LIMIT_ZZ_HANG_BRANCH)"
for event in PreToolUse Stop; do
    out="$(said all "$event")"
    report "SC-AK-2043 — ветка диспетчера, $event: код 0 и отказ с переменной файла" "$(code) $(reason "$out")" "0 $DISPATCH_TEXT"
done
out="$(said all Stop true)"
report "SC-AK-2043 — ветка диспетчера: повторная остановка по пределу отпускается" "$(code) [$out]" '0 []'
unset RT_HOOK_LIMIT_ZZ_HANG_BRANCH
rm -f "$DISP/zz-hang_branch.sh"

# Предел из переменной: целое положительное, не выше того, что оставляет предел события.
limit_of() { RT_TEST_LIMIT="$2" bash -c '. "$1"; rt_limit_of "$2" RT_TEST_LIMIT 10' _ "$HOOKS/time-limit.sh" "$1"; }
report "SC-AK-2043 — переменная предела: годная, пустая, ноль, не число, с нулём впереди" \
    "$(limit_of PreToolUse 3) $(limit_of PreToolUse '') $(limit_of PreToolUse 0) $(limit_of PreToolUse x1) $(limit_of PreToolUse 08)" '3 10 10 10 8'
report "SC-AK-2043 — переменная предела выше потолка обрезается" "$(limit_of PreToolUse 100000) $(limit_of UserPromptSubmit 100000)" '550 25'

# --- SC-AK-2044 — git-хуки судят на узле из .nvmrc и отказывают без node, jq и facts.sh ------------
GIT_TREE="$TMP/git-tree"
GIT_HOOKS="$GIT_TREE/.claude/hooks"
git init -q "$GIT_TREE"
git_t() { git -C "$GIT_TREE" -c user.name=t -c user.email=t@t -c commit.gpgsign=false "$@"; }
mkdir -p "$GIT_HOOKS" "$GIT_TREE/.claude/rt-kit" "$GIT_TREE/node_modules/.bin" "$TMP/git-nvm/versions/node/v99.0.0/bin"
ln -s "$NODE" "$TMP/git-nvm/versions/node/v99.0.0/bin/node"
printf '99.0.0\n' >"$GIT_TREE/.nvmrc"
printf "rt_push_checks() { printf '%%s\\\\n' false; }\n" >"$GIT_TREE/.claude/rt-kit/project.sh"
# Проверка сообщения — сценарий на node, как настоящая: принимает только сообщение с «feat: ».
printf '%s\n' '#!/usr/bin/env node' \
    'if (!require("fs").readFileSync(process.argv[3], "utf8").startsWith("feat: ")) { console.error("type may not be empty"); process.exit(1); }' \
    >"$GIT_TREE/node_modules/.bin/commitlint"
chmod +x "$GIT_TREE/node_modules/.bin/commitlint"
printf 'wip\n' >"$TMP/bad-msg"
printf 'feat: x\n' >"$TMP/good-msg"
git_t commit -q --allow-empty -m base
git_files() {
    cp "$HOOKS/pre-push.sh" "$HOOKS/commit-msg.sh" "$HOOKS/push-set.sh" "$HOOKS/facts.sh" "$HOOKS/utf8.sh" \
        "$HOOKS/decide.sh" "$HOOKS/deny-tail.sh" "$HOOKS/guard-note.sh" "$GIT_HOOKS/"
}
git_files
tip="$(git_t rev-parse HEAD)"
zero=0000000000000000000000000000000000000000
other=1111111111111111111111111111111111111111
# $1 — каталог PATH, $2 — каталог nvm, $3 — файл хука, дальше доводы. Ввод — строки ссылок.
git_hook() {
    local bin="$1" nvm="$2" file="$3"
    shift 3
    (cd "$GIT_TREE" && PATH="$TMP/$bin" NVM_DIR="$TMP/$nvm" CI='' RT_DECIDE_CMD="${DECIDER:-$ASSETS/checks/decide.mjs}" \
        CLAUDE_PROJECT_DIR="$GIT_TREE" bash "$file" "$@" 2>&1)
}
refs() { printf 'refs/heads/%s %s refs/heads/%s %s\n' "$1" "$2" "$1" "$zero"; }
push_hook() { refs "$1" "$2" | git_hook "$3" "$4" "${5:-.claude/hooks/pre-push.sh}"; }
# Ответ «<код отказа или passed> <число строк с искомым>».
judged() { local c="$1"; printf '%s %s' "$([ "$c" -eq 0 ] && echo passed || echo refused)" "$(printf '%s' "$2" | grep -cF -- "$3")"; }

out="$(push_hook alien "$other" no-node git-nvm)"
report "SC-AK-2044 — node только в nvm: чужая ветка отбита" "$(judged $? "$out" 'a commit the working copy does not stand on')" 'refused 1'
out="$(push_hook work "$tip" no-node git-nvm)"
report "SC-AK-2044 — node только в nvm: красный набор отбит" "$(judged $? "$out" 'red checks: 1')" 'refused 1'
out="$(git_hook no-node git-nvm .claude/hooks/commit-msg.sh "$TMP/bad-msg")"
report "SC-AK-2044 — node только в nvm: плохое сообщение отбито" "$(judged $? "$out" 'type may not be empty')" 'refused 1'
out="$(git_hook no-node git-nvm .claude/hooks/commit-msg.sh "$TMP/good-msg")"
report "SC-AK-2044 — node только в nvm: годное сообщение проходит" "$(judged $? "$out" 'refused')" 'passed 0'

# Старый node в PATH при узле из .nvmrc: судит узел из .nvmrc, а не тот, что нашёлся первым.
kind old-node jq perl
printf '#!/bin/sh\necho v1.0.0\nexit 1\n' >"$TMP/old-node/node"
chmod +x "$TMP/old-node/node"
out="$(git_hook old-node git-nvm .claude/hooks/commit-msg.sh "$TMP/good-msg")"
report "SC-AK-2044 — старый node в PATH: годное сообщение проходит" "$(judged $? "$out" 'refused')" 'passed 0'
out="$(git_hook old-node git-nvm .claude/hooks/commit-msg.sh "$TMP/bad-msg")"
report "SC-AK-2044 — старый node в PATH: плохое сообщение отбито" "$(judged $? "$out" 'type may not be empty')" 'refused 1'
out="$(push_hook alien "$other" old-node git-nvm)"
report "SC-AK-2044 — старый node в PATH: чужая ветка отбита по таблице" "$(judged $? "$out" 'a commit the working copy does not stand on')" 'refused 1'

rm -f "$GIT_TREE/.nvmrc"
# Строка отказа целиком: что названо, что ставить и чего хук не сделал.
needs_text() { printf 'not found in PATH or running no code: %s — install it (node: nvm install; jq: the package manager of the machine), or add its directory to PATH of the client that runs git; PATH seen: %s' "$1" "$TMP/no-$1"; }
for cmd in node jq; do
    out="$(push_hook work "$tip" "no-$cmd" git-nvm)"
    report "SC-AK-2044 — без $cmd: пуш отбит строкой целиком" "$? $out" "1 pre-push: refused — $(needs_text "$cmd"). No step of the set ran."
    out="$(git_hook "no-$cmd" git-nvm .claude/hooks/commit-msg.sh "$TMP/good-msg")"
    report "SC-AK-2044 — без $cmd: коммит отбит строкой целиком" "$? $out" "1 commit-msg: refused — $(needs_text "$cmd"). The message was not judged."
done

rm -f "$GIT_HOOKS/facts.sh"
FACTS_TEXT='refused — no file facts.sh of this version next to the hook or in .claude/hooks: put the files of the package back by agent-kit sync.'
out="$(push_hook work "$tip" all git-nvm)"
report "SC-AK-2044 — без facts.sh пуш отбит строкой целиком" "$? $out" "1 pre-push: $FACTS_TEXT No step of the set ran."
out="$(git_hook all git-nvm .claude/hooks/commit-msg.sh "$TMP/good-msg")"
report "SC-AK-2044 — без facts.sh коммит отбит строкой целиком" "$? $out" "1 commit-msg: $FACTS_TEXT The message was not judged."
git_files

cp "$GIT_HOOKS/commit-msg.sh" "$GIT_TREE/.git/hooks/commit-msg"
cp "$GIT_HOOKS/pre-push.sh" "$GIT_TREE/.git/hooks/pre-push"
out="$(git_hook all git-nvm .git/hooks/commit-msg "$TMP/good-msg")"
report "SC-AK-2044 — копия в каталоге git: годное сообщение проходит" "$(judged $? "$out" 'refused')" 'passed 0'
out="$(git_hook all git-nvm .git/hooks/commit-msg "$TMP/bad-msg")"
report "SC-AK-2044 — копия в каталоге git: плохое сообщение отбито" "$(judged $? "$out" 'type may not be empty')" 'refused 1'
out="$(push_hook alien "$other" all git-nvm .git/hooks/pre-push)"
report "SC-AK-2044 — копия в каталоге git: чужая ветка отбита" "$(judged $? "$out" 'a commit the working copy does not stand on')" 'refused 1'

# Решателя нет: отказ остаётся отказом, строку печатает сам хук.
DECIDER="$TMP/no-decider.mjs"
out="$(push_hook alien "$other" all git-nvm)"
report "SC-AK-2044 — без решателя чужая ветка отбита" "$(judged $? "$out" 'pre-push: refused — the push sends a commit')" 'refused 1'
out="$(push_hook work "$tip" all git-nvm)"
report "SC-AK-2044 — без решателя красный набор отбит" "$(judged $? "$out" 'pre-push: refused — red checks: 1')" 'refused 1'
out="$(git_hook all git-nvm .claude/hooks/commit-msg.sh "$TMP/bad-msg")"
report "SC-AK-2044 — без решателя плохое сообщение отбито" "$(judged $? "$out" 'commit-msg: refused — the message breaks')" 'refused 1'
unset DECIDER

suite_result "хуки: непроверенное действие не проходит"
