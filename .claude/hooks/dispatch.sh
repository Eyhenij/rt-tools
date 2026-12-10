#!/usr/bin/env bash
# rt-kit v0.50.0 · hooks/dispatch.sh · 6bae0f3ab056 · правится надстройкой, не здесь
# Requires: hooks/binary.sh, hooks/time-limit.sh, hooks/deny-tail.sh
# The entry of agent events. NOT a guard: it has no `rt-hook:` declaration. The settings of the agent
# call it with the name of the event; it hands the event to the dispatcher of the binary,
# `rt-kit dispatch <event>`, which reads the `# rt-hook:` lines of the guards and calls them.
#
# What it does. One start of `rt-kit dispatch --probe`; a binary that answers `rt-kit dispatch` gets
# the place of this shell with the input stream untouched. The entry reads no input then.
#
# What it refuses. With no binary that answers the probe — none laid, one that does not run, one of an
# earlier version — or with `binary.sh` unusable, a tool call, the permission window and the end of a
# turn are refused; any other event is told what went unjudged. Only then it reads the input: the one
# command that installs the binary and the way out of an unfinished merge pass.
#
# FAIL-OPEN, IN FAVOUR OF WORK: no event in the argument, an empty input — exit with zero.

set -u
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
event="${1:-}"
[ -z "$event" ] && exit 0
rt_dispatch_root="$(cd "${CLAUDE_PROJECT_DIR:-$here/../..}" 2>/dev/null && pwd -P)"
rt_dispatch_nobin="${RT_KIT_BIN:-$rt_dispatch_root/.claude/rt-kit/bin/rt-kit}"
if [ -x "$rt_dispatch_nobin" ] && [ "$("$rt_dispatch_nobin" dispatch --probe 2>/dev/null)" = 'rt-kit dispatch' ] &&
    . "$here/binary.sh" 2>/dev/null && command -v rt_binary_unmet >/dev/null 2>&1; then
    RT_KIT_HOOKS="$here" exec "$rt_dispatch_nobin" dispatch "$event"
fi

input="$(cat 2>/dev/null)"
[ -z "$input" ] && exit 0
rt_dispatch_cmd="$(printf '%s' "$input" | jq -r '.tool_input.command // ""' 2>/dev/null |
    sed -E 's/^[[:space:]]+//; s/[[:space:]]+$//; s/^git -C [^[:space:];&|$`]+ /git /')"
rt_dispatch_rel="$(cd "$here" && pwd -P)"
case "$rt_dispatch_rel" in "$rt_dispatch_root"/*) rt_dispatch_rel="${rt_dispatch_rel#"$rt_dispatch_root"/}" ;; *) rt_dispatch_rel=".claude/hooks" ;; esac
rt_dispatch_recovery="git checkout --ours -- $rt_dispatch_rel"
# The way out of a merge passes the call and its permission window alike; one guard is put back by its file.
case "$rt_dispatch_cmd" in "$rt_dispatch_recovery/"*[!A-Za-z0-9_./-]* | *..*) ;; "$rt_dispatch_recovery/"*.sh) rt_dispatch_cmd="$rt_dispatch_recovery" ;; esac
case "$event:$rt_dispatch_cmd" in
    PreToolUse:* | PermissionRequest:*)
        case "$rt_dispatch_cmd" in "$rt_dispatch_recovery" | 'git merge --abort' | 'git rebase --abort' | 'git cherry-pick --abort')
            for rt_dispatch_head in MERGE_HEAD REBASE_HEAD CHERRY_PICK_HEAD; do
                git -C "$here" rev-parse -q --verify "$rt_dispatch_head" >/dev/null 2>&1 && exit 0
            done ;;
        esac ;;
esac

# The refusal in the form the app reads for the event: written here, so it stands with any neighbour lost.
rt_dispatch_refuse() {
    case "$event" in PreToolUse | PermissionRequest | Stop | SubagentStop) ;; *) printf 'NOT JUDGED: %s\n' "$1"; exit 0 ;; esac
    local reason="BLOCKED: $1" json common
    # shellcheck disable=SC1091
    . "$here/deny-tail.sh" 2>/dev/null && reason="$reason $(rt_deny_tail '')"
    if [ "$event" = PermissionRequest ]; then
        json="$(printf '%s' "$reason" | LC_ALL=C tr '[:cntrl:]' ' ' | LC_ALL=C sed 's/\\/\\\\/g; s/"/\\"/g')"
        printf '{"hookSpecificOutput":{"hookEventName":"PermissionRequest","decision":{"behavior":"deny","message":"%s"}}}\n' "$json"
        exit 0
    fi
    # shellcheck disable=SC1091
    if . "$here/time-limit.sh" 2>/dev/null && command -v rt_refusal_answer >/dev/null 2>&1; then
        rt_refusal_answer "$event" "$reason" "$input"
        exit 0
    fi
    if [ "$event" != PreToolUse ] && printf '%s' "$input" | grep -q '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then
        common="$(git -C "$rt_dispatch_root" rev-parse --path-format=absolute --git-common-dir 2>/dev/null)"
        [ -n "$common" ] && mkdir -p "$common/rt-kit" 2>/dev/null &&
            printf '%s\t%s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "движок упал: the repeated stop is released — $1" >>"$common/rt-kit/turn-exit.log"
        exit 0
    fi
    printf '%s\n' "$reason" >&2
    exit 2
}

# shellcheck disable=SC1091
if ! { . "$here/binary.sh" 2>/dev/null && command -v rt_binary_unmet >/dev/null 2>&1; }; then
    rt_dispatch_refuse "the hooks judged nothing: the file binary.sh next to the dispatcher is missing, does not load or is of another version. The owner restores it in their own terminal: removes the file or takes it back from git, then agent-kit sync. During a merge one of two commands passes here, alone in the call: $rt_dispatch_recovery, or git merge --abort."
fi
rt_binary_unmet "$rt_dispatch_root" "$rt_dispatch_cmd"
