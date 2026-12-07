#!/usr/bin/env bash
# rt-kit v0.43.0 · hooks/night-permission-guard.sh · f66be5ff62ce · правится надстройкой, не здесь
# rt-hook: PermissionRequest
# Requires: checks/task-flow-script.mjs, hooks/decide.sh, hooks/hook-input.sh, hooks/night-call.sh, hooks/time-limit.sh
#
# The guard of permission windows at night. While the night runs by the newest morning list, a window
# of the host asking the owner for permission is refused: nobody answers it until morning. The refusal
# names another way instead.
#
# Why. On 23 November 2026 a night stood until morning on the window of a delete command. The rules of
# the package refuse their own questions at night, and this window is opened by the host itself.
#
# How. The host calls the event `PermissionRequest` before it asks. The helper `night-call.sh` asks the
# engine whether the night runs. Passed untouched: the window that leaves the plan mode, the question
# tool, and an edit of the morning list of this night. An engine that outlives its limit is refused:
# it judged nothing, and the list of the night is not known then.
#
# The guard only refuses or says nothing: it never allows a call.
#
# FAIL-OPEN: no input, no engine or a broken one — the window opens.
# With node or jq missing this hook passes. The dispatcher refuses a missing command first.

RT_GUARD_NAME=night-permission-guard
RT_GUARD_RULE=autonomous-work

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
. "$here/utf8.sh" 2>/dev/null || true
. "$here/hook-input.sh" 2>/dev/null || exit 0
rt_hook_read
# The input of a large call, exported to the commands of the guard or passed to one as an argument,
# exceeds the limit of the system: each command fails, the guard says nothing, and the window opens.
# The call stays in a variable of this shell, and the commands further down get its short form.
export -n RT_HOOK_INPUT RT_HOOK_CMD 2>/dev/null
input="$RT_HOOK_INPUT"
[ -n "$input" ] || exit 0
command -v jq >/dev/null 2>&1 || exit 0

# The checksum of the whole call keeps two calls apart in the record of refusals.
sum="$(printf '%s' "$input" | jq -cS '.tool_input' 2>/dev/null | cksum)"
asked="$(printf '%s' "$input" | jq -c --arg s "$sum" '{session_id, transcript_path, cwd, tool_name, hook_event_name,
    tool_input: {command: ((.tool_input.command // "") | tostring | .[0:2000]), file_path: .tool_input.file_path, sum: $s}}' 2>/dev/null)"
tool="$(printf '%s' "$input" | jq -r '.tool_name // ""' 2>/dev/null)"
case "$tool" in '' | ExitPlanMode | AskUserQuestion) exit 0 ;; esac

# The full name of a file whose directory stands, by the real path; a name from the root of the tree.
full_name() {
    local path="$1" dir
    case "$path" in /*) ;; *) path="${CLAUDE_PROJECT_DIR:-$(pwd)}/$path" ;; esac
    dir="$(cd "$(dirname "$path")" 2>/dev/null && pwd -P)" || return 1
    printf '%s/%s' "$dir" "${path##*/}"
}

permission_refusal() {
    local answer list file
    # shellcheck disable=SC1091
    . "$here/night-call.sh" 2>/dev/null || return 0
    answer="$(rt_night_call "$asked")"
    case $? in
        0) ;;
        124)
            rt_night_refused PermissionRequest night-permission-guard.sh
            return 0
            ;;
        *) return 0 ;;
    esac
    list="$(printf '%s' "$answer" | jq -r '.list // empty' 2>/dev/null)"
    case "$tool" in
        Edit | Write | MultiEdit)
            file="$(printf '%s' "$input" | jq -r '.tool_input.file_path // empty' 2>/dev/null)"
            [ -n "$file" ] && [ -n "$list" ] && [ "$(full_name "$file")" = "$(full_name "$list")" ] && return 0
            ;;
    esac
    # shellcheck disable=SC1091
    . "$here/decide.sh" 2>/dev/null
    command -v rt_decide >/dev/null 2>&1 || return 0
    RT_HOOK_INPUT="$asked"
    rt_decide night-permission-guard.sh night_permission '{}' "$(printf '%s' "$answer" | jq -c '{list: .list}')" PermissionRequest "$asked"
}

permission_refusal
exit 0
