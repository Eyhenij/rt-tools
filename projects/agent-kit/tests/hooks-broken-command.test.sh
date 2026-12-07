#!/usr/bin/env bash
# Сценарии SC-AK-2063, SC-AK-2064 и SC-AK-2049–2051: команда, которая стоит и не исполняет код, `node`, не подходящий пину
# дерева или старее 20 без пина, и пин старее 18 запрещают действие. Из отказа по `node` проходит
# одна команда установки. Набор сверяет ответ, названное в отказе и то, какой `node` получает ветка.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "хуки: негодная команда и node не по пину запрещают действие"

# Пустой ответ `mktemp` оставил бы `cd ""` на месте, и уборка удалила бы текущий каталог.
TMP="$(mktemp -d)" || exit 1
TMP="$(cd "${TMP:?}" && pwd -P)" || exit 1
trap 'rm -rf "${TMP:?}"' EXIT
export TMPDIR="$TMP/"
export NVM_DIR="$TMP/no-nvm"
unset RT_HOOK_INPUT RT_HOOK_PARSED RT_HOOK_TOOL RT_HOOK_CMD RT_HOOK_CWD
JQ="$(command -v jq)"

# Каталог ссылок на всё из PATH, кроме `node`, `jq` и perl.
BASE="$TMP/base"
mkdir -p "$BASE"
( IFS=:; for dir in $PATH; do dir="$(cd "$dir" 2>/dev/null && pwd)" || continue; for f in "$dir"/*; do n="${f##*/}"
    case "$n" in node | jq | perl) continue ;; esac
    [ -x "$f" ] && [ ! -e "$BASE/$n" ] && ln -s "$f" "$BASE/$n"; done; done )
# PATH $1: настоящие команды, а $2 заменена сценарием с телом $3; без тела её нет вовсе.
kind() {
    local bin="$TMP/$1" cmd
    cp -RP "$BASE" "$bin"
    for cmd in node jq perl; do [ "$cmd" = "$2" ] || ln -s "$(command -v "$cmd")" "$bin/$cmd"; done
    [ -z "${3:-}" ] && return 0
    printf '#!/bin/sh\n%s\n' "$3" >"$bin/$2"
    chmod +x "$bin/$2"
}
# Тело `node` версии $1, который отвечает на проверочный запуск.
node_body() { printf '[ "$1" = -e ] && echo "rt %s" && exit 0\necho v%s' "$1" "$1"; }
# `node` версии $2 под nvm $1; третий довод — тело вместо исправного.
nvm_node() {
    local bin="$1/versions/node/v$2/bin"
    mkdir -p "$bin"
    printf '#!/bin/sh\n%s\n' "${3:-$(node_body "$2")}" >"$bin/node"
    chmod +x "$bin/node"
}
# Непустой `nvm.sh` под nvm $1. Как настоящий: без ключа и версии по умолчанию кончается кодом 3.
nvm_sh() { mkdir -p "$1" && printf '[ "${1:-}" = --no-use ] || return 3\nnvm() { echo "nvm $*"; }\n' >"$1/nvm.sh"; }
kind all none
kind no-node node
kind node22 node "$(node_body 22.1.0)"
kind node20 node "$(node_body 20.0.0)"
kind node14 node "$(node_body 14.0.0)"

# Дерево с диспетчером: ветка пишет в $CALLED путь `node`, который она получила.
REPO="$TMP/repo"
DISP="$REPO/.claude/hooks"
CALLED="$TMP/called"
mkdir -p "$DISP"
git init -q "$REPO"
git -C "$REPO" -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -q --allow-empty -m base
dispatcher_files() { cp "$HOOKS/dispatch.sh" "$HOOKS/hook-input.sh" "$HOOKS/utf8.sh" "$HOOKS/time-limit.sh" "$HOOKS/facts.sh" "$HOOKS/answers.sh" "$HOOKS/deny-tail.sh" "$HOOKS/binary.sh" "$DISP/" 2>/dev/null; }
dispatcher_files
printf '#!/usr/bin/env bash\n# rt-hook: PreToolUse .*\n# rt-hook: Stop\ncommand -v node >"%s"\n' "$CALLED" >"$DISP/aa_mark.sh"

# $1 — каталог PATH, $2 — команда вызова, $3 — событие, $4 — каталог вызова.
said() {
    rm -f "$CALLED"
    out="$("$JQ" -cn --arg e "${3:-PreToolUse}" --arg c "${2:-ls}" --arg w "${4:-$REPO}" \
        '{session_id:"s",hook_event_name:$e,tool_name:"Bash",tool_input:{command:$c},cwd:$w}' |
        (cd "${4:-$REPO}" && PATH="$TMP/$1" CLAUDE_PROJECT_DIR="$REPO" bash "$DISP/dispatch.sh" "${3:-PreToolUse}" 2>/dev/null))"
    code=$?
}
reason() { printf '%s' "$out" | "$JQ" -r '(.hookSpecificOutput // {} | select(.permissionDecision == "deny") | .permissionDecisionReason), (select(.decision == "block") | .reason)' 2>/dev/null; }
# Строка установки из отказа без номера версии.
INSTALL='source "${NVM_DIR:-$HOME/.nvm}/nvm.sh" --no-use && nvm install'
# «запрет» или «конец-хода» и то, звана ли ветка; у пропущенного вызова — его код и вывод.
outcome() {
    local branch=не-звана
    [ -e "$CALLED" ] && branch=звана
    case "$(printf '%s' "$out" | "$JQ" -r 'if .decision then .decision else .hookSpecificOutput.permissionDecision end' 2>/dev/null)" in
        deny) printf 'запрет %s' "$branch" ;;
        block) printf 'конец-хода %s' "$branch" ;;
        *) printf '%s %s [%s]' "$code" "$branch" "$out" ;;
    esac
}
# Сколько из названных строк несёт отказ: «2/2» — обе.
names() {
    local text found=0 part
    text="$(reason)"
    for part in "$@"; do case "$text" in *"$part"*) found=$((found + 1)) ;; esac; done
    printf '%s/%s' "$found" "$#"
}
got_node() { cat "$CALLED" 2>/dev/null || echo не-звана; }
passed='0 звана []'

said all
report "SC-AK-2063 — исправные команды: вызов проходит" "$(outcome)" "$passed"

# --- SC-AK-2063 — команда стоит и не исполняет код -------------------------------------------------
# $1 — название случая, $2 — команда, $3 — тело подмены, $4 — слова отказа о ней.
dead() {
    local bin="dead-$((dead_count = ${dead_count:-0} + 1))"
    kind "$bin" "$2" "$3"
    said "$bin"
    report "SC-AK-2063 — $1: запрет" "$(outcome)" 'запрет не-звана'
    report "SC-AK-2063 — $1: отказ называет команду и путь" "$(names "$TMP/$bin/$2 $4")" '1/1'
    said "$bin" ls Stop
    report "SC-AK-2063 — $1: конец хода запрещён" "$(outcome)" 'конец-хода не-звана'
}
dead 'негодный node' node 'exit 1' 'runs no script'
dead 'node печатает версию и не исполняет сценарий' node 'echo v22.22.3' 'runs no script'
dead 'node с кодом 0 без вывода' node 'exit 0' 'runs no script'
dead 'негодный jq' jq 'exit 1' 'runs no code'
dead 'jq с кодом 0 без вывода' jq 'exit 0' 'runs no code'
dead 'негодный perl' perl 'exit 1' 'runs no code'
report "SC-AK-2063 — негодный perl: названа только perl" "$(names ' jq at ' 'node at ')" '0/2'
dead 'perl с кодом 0 без вывода' perl 'exit 0' 'runs no code'
kind hung-node node 'exec sleep 30'
said hung-node
report "SC-AK-2063 — зависший node: запрет с пределом" "$(outcome) $(names 'did not answer within 10 s')" 'запрет не-звана 1/1'
git -C "$REPO" rev-parse HEAD >"$REPO/.git/MERGE_HEAD"
for bin in dead-1:node dead-6:perl; do
    said "${bin%:*}" 'git merge --abort'
    report "SC-AK-2063 — негодный ${bin#*:} при слиянии: отмена слияния проходит" "$(outcome)" '0 не-звана []'
done
rm -f "$REPO/.git/MERGE_HEAD"
# Без perl предела нет: зависший `node` держал бы диспетчер до снятия приложением.
kind perl-hung perl 'exit 1'
rm -f "$TMP/perl-hung/node"
printf '#!/bin/sh\nexec sleep 30\n' >"$TMP/perl-hung/node"
chmod +x "$TMP/perl-hung/node"
started=$SECONDS
said perl-hung
report "SC-AK-2063 — негодный perl и зависший node: названа одна perl, node не запускался" \
    "$(outcome) $(names 'perl at ' 'node at ') $((SECONDS - started < 20))" 'запрет не-звана 1/2 1'

for state in missing unparsed old; do
    case "$state" in
        missing) rm -f "$DISP/facts.sh" ;;
        unparsed) printf '<<<<<<< HEAD\n' >>"$DISP/facts.sh" ;;
        old) printf 'rt_node_pinned_dir() { return 0; }\n' >"$DISP/facts.sh" ;;
    esac
    said all
    report "SC-AK-2063 — facts.sh $state: запрет с названием файла" "$(outcome) $(names 'the file facts.sh next to the dispatcher')" 'запрет не-звана 1/1'
    git -C "$REPO" rev-parse HEAD >"$REPO/.git/MERGE_HEAD"
    said all 'git merge --abort'
    report "SC-AK-2063 — facts.sh $state при слиянии: отмена слияния проходит" "$(outcome)" '0 не-звана []'
    rm -f "$REPO/.git/MERGE_HEAD"
    dispatcher_files
done

# --- SC-AK-2064 — node не подходит пину ------------------------------------------------------------
printf '99.0.0\n' >"$REPO/.nvmrc"
said node22
report "SC-AK-2064 — узел не по пину: запрет" "$(outcome)" 'запрет не-звана'
report "SC-AK-2064 — отказ называет пин, найденное, каталог поиска и два хода" \
    "$(names 'node v99.0.0 is pinned in .nvmrc' "PATH gives v22.1.0 at $TMP/node22/node" "$NVM_DIR/versions/node holds none" 'The owner installs node 99.0.0' 'nvm install 99.0.0.' 'under "env"')" '6/6'
printf '22.1.0\n' >"$REPO/.nvmrc"
said node22
report "SC-AK-2064 — узел по пину из PATH: вызов проходит на нём" "$(outcome) $(got_node)" "$passed $TMP/node22/node"
printf '99.0.0\n' >"$REPO/.nvmrc"
export NVM_DIR="$TMP/nvm-pin"
nvm_node "$NVM_DIR" 99.2.0 'exit 1'
nvm_node "$NVM_DIR" 99.1.0
said node22
report "SC-AK-2064 — узел под nvm не запускается, а соседний годен: берётся соседний" "$(got_node)" "$NVM_DIR/versions/node/v99.1.0/bin/node"
export NVM_DIR="$TMP/nvm-broken"
nvm_node "$NVM_DIR" 99.0.0 'exit 1'
nvm_sh "$NVM_DIR"
said node22
report "SC-AK-2064 — стоящая версия пина не запускается: переустановка, а не команда" \
    "$(outcome) $(names 'does not run: the owner reinstalls it' 'Run this command')" 'запрет не-звана 1/2'
said node22 "$INSTALL 99.0.0"
report "SC-AK-2064 — стоящая версия пина не запускается: строка установки запрещена" "$(outcome)" 'запрет не-звана'
# $1 — название, $2 — пин (пусто — без пина), $3 — стоящая нерабочая версия, $4 — каталог PATH,
# $5 — версия, которую ставит команда.
beside() {
    rm -f "$REPO/.nvmrc"
    [ -n "$2" ] && printf '%s\n' "$2" >"$REPO/.nvmrc"
    export NVM_DIR="$TMP/nvm-beside-$3-${2:-floor}"
    nvm_node "$NVM_DIR" "$3" 'exit 1'
    nvm_sh "$NVM_DIR"
    said "$4"
    report "$1: команда названа, и названа нерабочая v$3" \
        "$(outcome) $(names "nvm install $5\`" "Node v$3 under" "nvm uninstall $3")" 'запрет не-звана 3/3'
    said "$4" "$INSTALL $5"
    report "$1: строка установки проходит" "$(outcome)" '0 не-звана []'
}
beside 'SC-AK-2064 — частичный пин, нерабочая под ним' 99 99.0.0 node22 99
beside 'SC-AK-2064 — полный пин, нерабочая старшая того же мажора' 22.1.0 22.5.0 node14 22.1.0
beside 'SC-AK-2049 — без пина стоящая 20 не запускается' '' 20.19.0 node14 20
beside 'SC-AK-2049 — без пина стоящая 24 не запускается' '' 24.0.0 node14 20
printf '99.0.0\n' >"$REPO/.nvmrc"
report "SC-AK-2064 — без HOME и NVM_DIR отказ остаётся отказом" "$(unset HOME NVM_DIR; said node22; outcome)" 'запрет не-звана'

# --- SC-AK-2051 — пин старее 18 запрещён -----------------------------------------------------------
export NVM_DIR="$TMP/nvm-old"
nvm_node "$NVM_DIR" 14.21.3
nvm_sh "$NVM_DIR"
for pin in 14.21.3 14; do
    printf '%s\n' "$pin" >"$REPO/.nvmrc"
    said node22
    report "SC-AK-2051 — пин $pin: запрет и просьба поднять пин, без команды" \
        "$(outcome) $(names "node v$pin is pinned" 'older than 18' 'raises the pin' 'Run this command')" 'запрет не-звана 3/4'
done
said node22 'source "${NVM_DIR:-$HOME/.nvm}/nvm.sh" --no-use && nvm install 14'
report "SC-AK-2051 — пин 14: строка установки не проходит" "$(outcome)" 'запрет не-звана'
git -C "$REPO" rev-parse HEAD >"$REPO/.git/MERGE_HEAD"
said node22 'git merge --abort'
report "SC-AK-2051 — пин 14 при слиянии: отмена слияния проходит" "$(outcome)" '0 не-звана []'
rm -f "$REPO/.git/MERGE_HEAD"
printf '18.20.0\n' >"$REPO/.nvmrc"
kind node18 node "$(node_body 18.20.0)"
said node18
report "SC-AK-2051 — пин 18: вызов проходит" "$(outcome)" "$passed"
export NVM_DIR="$TMP/no-nvm"
rm -f "$REPO/.nvmrc"
git init -q "$TMP/other"
printf '11.0.0\n' >"$TMP/other/.nvmrc"
said node22 ls PreToolUse "$TMP/other"
report "SC-AK-2064 — пин только в копии вызова при годном узле: вызов проходит" "$(outcome)" "$passed"

# --- SC-AK-2049 — без пина нужен node 20 или новее -------------------------------------------------
said node14
report "SC-AK-2049 — узел без пина старее 20: запрет с требованием" \
    "$(outcome) $(names 'node 20 or newer is needed' 'PATH gives v14.0.0')" 'запрет не-звана 2/2'
said node20
report "SC-AK-2049 — узел 20 без пина: вызов проходит" "$(outcome)" "$passed"
export NVM_DIR="$TMP/nvm-floor"
nvm_node "$NVM_DIR" 18.9.0
said node14
report "SC-AK-2049 — под nvm только старый узел: запрет" "$(outcome)" 'запрет не-звана'
nvm_node "$NVM_DIR" 20.5.0
nvm_node "$NVM_DIR" 22.1.0 'exit 1'
for bin in node14 no-node dead-1; do
    said "$bin"
    report "SC-AK-2049 — без пина берётся старший узел nvm ($bin)" "$(got_node)" "$NVM_DIR/versions/node/v20.5.0/bin/node"
done

# --- SC-AK-2050 — выход установкой -----------------------------------------------------------------
export NVM_DIR="$TMP/nvm-exit"
nvm_sh "$NVM_DIR"
# $1 — название, $2 — каталог PATH, $3 — версия, которую должна ставить команда.
way_out() {
    local command
    said "$2"
    command="$(reason | sed -n 's/.*`\(source [^`]*\)`.*/\1/p')"
    report "SC-AK-2050 — выход установкой, $1: отказ несёт строку" "$command" "$INSTALL $3"
    report "SC-AK-2050 — выход установкой, $1: строка из отказа ставит версию" "$(bash -c "$command" 2>&1)" "nvm install $3"
    said "$2" "$command"
    report "SC-AK-2050 — выход установкой, $1: строка проходит одна, ветки не званы" "$(outcome)" '0 не-звана []'
    said "$2" "$command; ls"
    report "SC-AK-2050 — выход установкой, $1: строка с хвостом запрещена" "$(outcome)" 'запрет не-звана'
}
way_out 'без пина' node14 20
printf '99.0.0\n' >"$REPO/.nvmrc"
way_out 'по пину' node22 99.0.0
way_out 'node нет в PATH' no-node 99.0.0
said node22 "$INSTALL 22"
report "SC-AK-2050 — выход установкой: другая версия запрещена" "$(outcome)" 'запрет не-звана'
said node22 "$INSTALL 99.0.0" Stop
report "SC-AK-2050 — выход установкой: конец хода всё равно запрещён" "$(outcome)" 'конец-хода не-звана'
said dead-6 "$INSTALL 99.0.0"
report "SC-AK-2050 — выход установкой: при негодном perl строка запрещена" "$(outcome)" 'запрет не-звана'
report "SC-AK-2050 — поддельный nvm.sh без ключа кончается кодом 3" "$(bash -c 'source "$NVM_DIR/nvm.sh"'; echo $?)" 3

# --- SC-AK-2048 — git-хуки: сообщение коммита и отправка -------------------------------------------
export NVM_DIR="$TMP/no-nvm"
HOOKED="$TMP/hooked"
git init -q "$HOOKED"
mkdir -p "$HOOKED/.claude/hooks"
cp "$HOOKS/commit-msg.sh" "$HOOKS/pre-push.sh" "$HOOKS/facts.sh" "$HOOKS/utf8.sh" "$HOOKED/.claude/hooks/"
git -C "$HOOKED" -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -q --allow-empty -m base
printf 'feat: x\n' >"$TMP/msg"
# The line git hands to `pre-push`; `commit-msg` takes the file of the message instead.
REF="refs/heads/work $(git -C "$HOOKED" rev-parse HEAD) refs/heads/work $(printf '%040d' 0)"
# $1 — каталог PATH, $2 — значение CI, $3 — хук. Печатает «<код> <вывод>».
git_hook() {
    local said
    said="$(cd "$HOOKED" && printf '%s\n' "$REF" | PATH="$TMP/$1" CI="$2" bash ".claude/hooks/$3" "$TMP/msg" 2>&1)"
    printf '%s %s' "$?" "$said"
}
printf '99.0.0\n' >"$HOOKED/.nvmrc"
report "SC-AK-2048 — коммит при узле не по пину: отказ строкой целиком" "$(git_hook node22 '' commit-msg.sh)" \
    '1 commit-msg: refused — node v99.0.0 is pinned in .nvmrc and not installed; PATH gives v22.1.0 — nvm install 99.0.0. The message was not judged.'
report "SC-AK-2048 — коммит при узле не по пину под CI проходит" "$(git_hook node22 true commit-msg.sh)" '0 '
printf '22.1.0\n' >"$HOOKED/.nvmrc"
report "SC-AK-2048 — коммит при узле по пину проходит" "$(git_hook node22 '' commit-msg.sh)" '0 '
printf '99.0.0\n' >"$HOOKED/.nvmrc"
report "SC-AK-2048 — стоящая версия пина не запускается: отказ называет переустановку" \
    "$(NVM_DIR="$TMP/nvm-broken" git_hook node22 '' commit-msg.sh)" \
    '1 commit-msg: refused — node v99.0.0 is pinned in .nvmrc, and node v99.0.0 of nvm does not run; PATH gives v22.1.0 — nvm uninstall 99.0.0, then nvm install 99.0.0. The message was not judged.'
printf '22.1.0\n' >"$HOOKED/.nvmrc"
report "SC-AK-2048 — нерабочая старшая того же мажора: отказ называет установку пина" \
    "$(NVM_DIR="$TMP/nvm-beside-22.5.0-22.1.0" git_hook node14 '' commit-msg.sh)" \
    '1 commit-msg: refused — node v22.1.0 is pinned in .nvmrc, and node v22.5.0 of nvm does not run; PATH gives v14.0.0 — nvm install 22.1.0; if it answers that the version stands already, nvm uninstall 22.5.0 and install again. The message was not judged.'
printf '14.0.0\n' >"$HOOKED/.nvmrc"
report "SC-AK-2051 — коммит при пине 14 и узле 14: отказ строкой целиком" "$(git_hook node14 '' commit-msg.sh)" \
    '1 commit-msg: refused — node v14.0.0 is pinned in .nvmrc, and the checks of the hooks do not run on a node older than 18 — raise the pin to 18 or newer. The message was not judged.'
report "SC-AK-2051 — коммит при пине 14 под CI проходит" "$(git_hook node14 true commit-msg.sh)" '0 '
printf '18.20.0\n' >"$HOOKED/.nvmrc"
report "SC-AK-2051 — коммит при пине 18 проходит" "$(git_hook node18 '' commit-msg.sh)" '0 '
rm -f "$HOOKED/.nvmrc"
for bin in dead-1:node dead-4:jq dead-5:jq; do
    for hook in commit-msg pre-push; do
        report "SC-AK-2063 — $hook при негодном ${bin#*:} (${bin%:*}): отказ называет команду" \
            "$(git_hook "${bin%:*}" '' "$hook.sh" | grep -c "^1 $hook: refused — not found in PATH or running no code: ${bin#*:} —")" 1
    done
done

# --- SC-AK-2070 — окно разрешения запрещено там же, где вызов ---------------------------------------
rm -f "$REPO/.nvmrc" "$REPO/.git/MERGE_HEAD"
export NVM_DIR="$TMP/no-nvm"
dispatcher_files
# Запрет окна приложение читает только решением с кодом 0.
window() {
    if [ "$code" = 0 ] && printf '%s' "$out" | "$JQ" -e '.hookSpecificOutput.decision.behavior == "deny"' >/dev/null 2>&1; then
        echo запрет-окна
    else
        printf '%s [%s]' "$code" "$out"
    fi
}
kind w-no-perl perl
kind w-no-jq jq
kind w-bad-node node 'exit 1'
for case in w-no-perl:'без perl окно запрещено' w-no-jq:'без jq окно запрещено' w-bad-node:'негодный node запрещает окно'; do
    said "${case%%:*}" ls PermissionRequest
    report "SC-AK-2070 — ${case#*:}" "$(window)" запрет-окна
done
git -C "$REPO" rev-parse HEAD >"$REPO/.git/MERGE_HEAD"
said w-bad-node 'git merge --abort' PermissionRequest
report 'SC-AK-2070 — выход из слияния проходит окно' "$(outcome)" '0 не-звана []'
said w-bad-node ls PermissionRequest
report 'SC-AK-2070 — другая команда при слиянии запрещена в окне' "$(window)" запрет-окна
rm -f "$REPO/.git/MERGE_HEAD"
printf '99.0.0\n' >"$REPO/.nvmrc"
export NVM_DIR="$TMP/w-nvm"
nvm_sh "$NVM_DIR"
said node22 "$INSTALL 99.0.0" PermissionRequest
report 'SC-AK-2070 — установка node проходит окно' "$(outcome)" '0 не-звана []'

suite_result "хуки: негодная команда и node не по пину запрещают действие"
