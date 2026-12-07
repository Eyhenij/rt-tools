#!/usr/bin/env bash
# Сценарии SC-AK-90005–90007: без бинарника `rt-kit`, который запускается, диспетчер отказывает вызову,
# окну разрешения и концу хода, называет платформу и команду установки; эта команда одна в вызове и
# выход из слияния проходят; на платформе вне четырёх отказ называет четыре.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "бинарник кита: отказ диспетчера без него"

TMP="$(mktemp -d)" || exit 1
TMP="$(cd "${TMP:?}" && pwd -P)" || exit 1
trap 'rm -rf "${TMP:?}"' EXIT
JQ="$(command -v jq)"
# Набор судит отказ без бинарника: заглушка обвязки снимается, бинарник кладётся там, где нужен.
STUB="$RT_KIT_BIN"
unset RT_KIT_BIN RT_HOOK_INPUT RT_HOOK_PARSED RT_HOOK_TOOL RT_HOOK_CMD RT_HOOK_CWD

REPO="$TMP/repo"
DISP="$REPO/.claude/hooks"
CALLED="$TMP/called"
mkdir -p "$DISP"
git init -q "$REPO"
git -C "$REPO" -c user.name=t -c user.email=t@t -c commit.gpgsign=false commit -q --allow-empty -m base
cp "$HOOKS/dispatch.sh" "$HOOKS/hook-input.sh" "$HOOKS/utf8.sh" "$HOOKS/time-limit.sh" "$HOOKS/facts.sh" \
    "$HOOKS/answers.sh" "$HOOKS/deny-tail.sh" "$HOOKS/binary.sh" "$DISP/"
printf '#!/usr/bin/env bash\n# rt-hook: PreToolUse .*\n# rt-hook: PermissionRequest .*\n# rt-hook: Stop\n# rt-hook: UserPromptSubmit\ntouch "%s"\n' "$CALLED" >"$DISP/aa_mark.sh"
chmod +x "$DISP"/*.sh

# Платформа машины словами пакета — та, что должен назвать отказ.
case "$(uname -s)-$(uname -m)" in
    Darwin-arm64) PLATFORM=darwin-arm64 ;; Darwin-x86_64) PLATFORM=darwin-x64 ;;
    Linux-x86_64) PLATFORM=linux-x64 ;; Linux-aarch64 | Linux-arm64) PLATFORM=linux-arm64 ;; *) PLATFORM=unknown ;;
esac

input_of() {
    case "$1" in
        PreToolUse | PermissionRequest)
            printf '{"session_id":"s","hook_event_name":"%s","tool_name":"Bash","tool_input":{"command":"%s"},"cwd":"%s"}' "$1" "${2:-ls}" "$REPO" ;;
        *) printf '{"session_id":"s","hook_event_name":"%s","cwd":"%s","stop_hook_active":false}' "$1" "$REPO" ;;
    esac
}
# $1 — событие, $2 — команда вызова, $3 — каталог впереди PATH. Печатает ответ; код — в $TMP/code.
said() {
    rm -f "$CALLED"
    input_of "$1" "${2:-}" | (cd "$REPO" && PATH="${3:+$3:}$PATH" CLAUDE_PROJECT_DIR="$REPO" bash "$DISP/dispatch.sh" "$1" 2>"$TMP/err")
    echo "${PIPESTATUS[1]}" >"$TMP/code"
}
called() { [ -e "$CALLED" ] && echo звана || echo не-звана; }
# Текст отказа: запрет вызова, запрет окна, конец хода или поток ошибок.
reason() {
    { printf '%s' "$1" | "$JQ" -r '(.hookSpecificOutput // {} | (select(.permissionDecision == "deny") | .permissionDecisionReason), (.decision // {} | select(.behavior == "deny") | .message)), (select(.decision == "block") | .reason)' 2>/dev/null; cat "$TMP/err"; } | tr '\n' ' '
}
has() { case "$1" in *"$2"*) echo да ;; *) echo нет ;; esac; }

# --- SC-AK-90005 — без бинарника вызов, окно и конец хода отказаны с платформой и командой -------
for event in PreToolUse PermissionRequest Stop; do
    out="$(said "$event")"
    why="$(reason "$out")"
    report "SC-AK-90005 — $event без бинарника отказан, ветка не звана" \
        "$(has "$why" 'no runnable binary of the kit') $(has "$why" "for $PLATFORM") $(has "$why" '`npx agent-kit sync`') $(called)" 'да да да не-звана'
done
out="$(said UserPromptSubmit)"
report "SC-AK-90005 — другое событие узнаёт, что не проверено" "$(has "$out" 'NOT JUDGED') $(cat "$TMP/code")" 'да 0'
printf '#!/bin/sh\necho broken\n' >"$TMP/broken"
chmod +x "$TMP/broken"
mkdir -p "$REPO/.claude/rt-kit/bin"
cp "$TMP/broken" "$REPO/.claude/rt-kit/bin/rt-kit"
out="$(said PreToolUse)"
report "SC-AK-90005 — бинарник без версии отказан так же" "$(has "$(reason "$out")" 'no runnable binary') $(called)" 'да не-звана'
cp "$STUB" "$REPO/.claude/rt-kit/bin/rt-kit"
out="$(said PreToolUse)"
report "SC-AK-90005 — с бинарником ветка звана без отказа" "$(has "$(reason "$out")" 'judged nothing') $(called)" 'нет звана'
rm -f "$REPO/.claude/rt-kit/bin/rt-kit"

# --- SC-AK-90006 — команда установки одна в вызове и выход из слияния проходят -------------------
out="$(said PreToolUse 'npx agent-kit sync')"
report "SC-AK-90006 — команда установки одна в вызове проходит" "$(cat "$TMP/code") $(has "$(reason "$out")" 'judged nothing')" '0 нет'
out="$(said PermissionRequest 'npx agent-kit sync')"
report "SC-AK-90006 — окно команды установки не отказано" "$(cat "$TMP/code") $(has "$(reason "$out")" 'judged nothing')" '0 нет'
out="$(said PreToolUse 'npx agent-kit sync && ls')"
report "SC-AK-90006 — команда установки в цепочке отказана" "$(has "$(reason "$out")" 'no runnable binary')" 'да'
printf '{"binaryInstall": "pnpm run agent-kit:sync"}\n' >"$REPO/.claude/rt-kit.json"
out="$(said PreToolUse)"
report "SC-AK-90006 — отказ называет binaryInstall дерева" "$(has "$(reason "$out")" '`pnpm run agent-kit:sync`')" 'да'
out="$(said PreToolUse 'pnpm run agent-kit:sync')"
report "SC-AK-90006 — команда дерева одна в вызове проходит" "$(cat "$TMP/code") $(has "$(reason "$out")" 'judged nothing')" '0 нет'
rm -f "$REPO/.claude/rt-kit.json"
git -C "$REPO" rev-parse HEAD >"$REPO/.git/MERGE_HEAD"
out="$(said PreToolUse 'git merge --abort')"
report "SC-AK-90006 — выход из слияния проходит" "$(cat "$TMP/code") $(has "$(reason "$out")" 'judged nothing')" '0 нет'
rm -f "$REPO/.git/MERGE_HEAD"
out="$(said PreToolUse 'git merge --abort')"
report "SC-AK-90006 — без слияния тот же выход отказан" "$(has "$(reason "$out")" 'no runnable binary')" 'да'

# --- SC-AK-90007 — на платформе вне четырёх отказ называет четыре ------------------------------
mkdir -p "$TMP/windows"
printf '#!/bin/sh\ncase "$1" in -s) echo MINGW64_NT-10.0 ;; -m) echo x86_64 ;; *) echo MINGW64_NT-10.0 ;; esac\n' >"$TMP/windows/uname"
chmod +x "$TMP/windows/uname"
out="$(said PreToolUse ls "$TMP/windows")"
why="$(reason "$out")"
report "SC-AK-90007 — чужая платформа: отказ называет четыре" \
    "$(has "$why" 'darwin-arm64, darwin-x64, linux-x64, linux-arm64') $(has "$why" 'MINGW64') $(called)" 'да да не-звана'

suite_result "бинарник кита: отказ диспетчера без него"
