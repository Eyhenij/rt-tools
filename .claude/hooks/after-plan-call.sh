#!/usr/bin/env bash
# rt-kit v0.52.0 · hooks/after-plan-call.sh · 36f929f0406e · правится надстройкой, не здесь
# Requires: hooks/time-limit.sh, checks/task-flow-script.mjs
# Whether the plan of the branch is approved and no night runs, asked of the engine. NOT a guard: it
# has no `rt-hook:` declaration and hooks into no agent event. A caller sources it and reads its code.
#
#   rt_after_plan "$hook_input" && echo "day after the plan"
#
# Returns 0 when the engine answers `ask-call` with a refusal: the plan of the branch the session works
# in is approved and no night runs. Returns 1 otherwise: before the approval, at night, and whenever the
# engine cannot be asked or runs past its limit.
#
# Why a file of its own. The guard of questions after the plan and the text of every refusal need one
# answer about the approved plan; a copy of the search of the engine and of the working copy would
# diverge in silence, as `night-call.sh` says of the night.
#
# The engine runs under `time-limit.sh`: past `RT_AFTER_PLAN_LIMIT` seconds (10) its whole group ends.
#
# FAIL-OPEN: no engine, a broken or a slow one — the answer is «not after the plan», and the window or
# the refusal keeps the words it had. With node or jq missing the answer is the same.

# shellcheck disable=SC1091
command -v rt_limit_refused >/dev/null 2>&1 || . "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/time-limit.sh" 2>/dev/null
command -v rt_limited >/dev/null 2>&1 || { rt_limited() { shift; "$@"; }; rt_limit_of() { printf '%s' "$3"; }; }

#
# The engine costs a second of node, so it is asked only when git shows the approval mark `plan-red`
# writes for the branch and no night is given, and once per shell: a refusal before that mark, at a
# given night or on a second question of the same call starts no node and no jq.
rt_after_plan() {
    local here root copy engine candidate common branch input="${1:-}"
    [ -z "${_rt_after_plan_known:-}" ] || return "$_rt_after_plan_known"
    _rt_after_plan_known=1
    case "${RT_DECIDE_NIGHT:-null}" in null | '') ;; *) return 1 ;; esac
    [ -n "$input" ] && [ "$input" != null ] || input='{}'
    here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
    root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
    # The branch is judged where the session works: a second working copy of the same repository has a
    # branch of its own. Any other directory — outside the repository, another one, unreadable — is not it.
    copy=''
    [[ "$input" =~ \"cwd\"[[:space:]]*:[[:space:]]*\"([^\"]*)\" ]] && copy="${BASH_REMATCH[1]}"
    _rt_common() { git -C "$1" rev-parse --path-format=absolute --git-common-dir 2>/dev/null; }
    common="$(_rt_common "$root")"
    [ -n "$copy" ] && [ "$(_rt_common "$copy")" = "$common" ] || copy="$root"
    branch="$(git -C "$copy" branch --show-current 2>/dev/null)"
    [ -n "$common" ] && [ -n "$branch" ] && [ -f "$common/rt-kit/approval/$branch.json" ] || return 1
    command -v node >/dev/null 2>&1 && command -v jq >/dev/null 2>&1 || return 1
    engine="${RT_FLOW_ENGINE:-}"
    [ -n "$engine" ] || for candidate in "$here/../checks/task-flow-script.mjs" "$here/../../tools/task-flow-script.mjs" "$root/tools/task-flow-script.mjs"; do
        [ -f "$candidate" ] && engine="$candidate" && break
    done
    [ -f "$engine" ] || return 1
    printf '%s' "$input" | (cd "$copy" && rt_limited "$(rt_limit_of PreToolUse RT_AFTER_PLAN_LIMIT 10)" node "$engine" ask-call 2>/dev/null) |
        jq -e '.refuse == true' >/dev/null 2>&1 || return 1
    _rt_after_plan_known=0
}
