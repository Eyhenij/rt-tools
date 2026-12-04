#!/usr/bin/env bash
# rt-kit v0.44.0 · hooks/pr-call.sh · 3982e499e7aa · правится надстройкой, не здесь
# Requires: checks/pr-call.mjs
# Shared reading of a PR call. NOT a guard: it has no `rt-hook:` declaration. The helpers of the
# delivery guard source it and read the parts of the call it puts into variables.
#
# Why it exists. Nine helpers read the flags of a PR call each by its own pattern, in the form of `gh`.
# On `az` that form reads `-d` as a draft and every `update` as a merge, and the MCP tool has no flags at
# all. The reader of the engine takes a call of `gh`, `glab`, `az` or the MCP tool apart in one place,
# and this helper hands its record to the shell: a new client changes the reader, not the helpers.
#
# The variables: `pr_client`, `pr_verb`, `pr_actions` (space separated: open ready unready merge
# reviewer link move edit), `pr_base`, `pr_head`, `pr_title`, `pr_body`, `pr_body_file`, `pr_draft`
# (1 or 0), `pr_reviewers`, `pr_work_items`, `pr_work_items_named` (1 when the call names them, even
# empty), `pr_number`, `pr_bypass` (1 or 0), `pr_state`. `rt_pr_call` answers 0 when there is a PR call.
#
# FAIL-OPEN, IN FAVOUR OF WORK: no node, no reader, an input that does not parse — every variable is
# empty and the answer is 1, as for a call that is no PR call.

rt_pr_call_vars='client verb actions base head title body body_file draft reviewers work_items work_items_named number bypass state'

# The reader's entry: next to the hooks in the package, under `tools/` in a laid-out tree.
rt_pr_call_entry() {
    local here entry
    here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
    for entry in "${RT_PR_CALL_ENTRY:-}" "$here/../checks/pr-call.mjs" "${CLAUDE_PROJECT_DIR:-.}/tools/pr-call.mjs"; do
        [ -n "$entry" ] && [ -f "$entry" ] && { printf '%s' "$entry"; return 0; }
    done
    return 1
}

# Reads the PR call of the command line given as the first argument, or of the hook input when it is
# empty. The second argument names an action: the first call of the line that carries it is read.
# A line that names no client of a hosting is no PR call, and node is not started for it; the same
# line and action asked again are answered from the last reading.
rt_pr_call() {
    local name entry parsed key="${1:-}|${2:-}"
    [ -n "${1:-}" ] || key="|${2:-}|${RT_HOOK_INPUT:-}"
    if [ "${rt_pr_call_key-}" = "$key" ]; then eval "$rt_pr_call_saved"; [ -n "$pr_client" ]; return; fi
    for name in $rt_pr_call_vars; do eval "pr_$name=''"; done
    rt_pr_call_key="$key" rt_pr_call_saved=''
    if [ -n "${1:-}" ]; then
        printf '%s' "$1" | grep -qE '(^|[^[:alnum:]_-])(gh|glab|az)([[:space:]]|$)' || return 1
    fi
    command -v node >/dev/null 2>&1 || return 1
    entry="$(rt_pr_call_entry)" || return 1
    if [ -n "${1:-}" ]; then
        parsed="$(node "$entry" --shell --command "$1" ${2:+--action "$2"} 2>/dev/null)"
    else
        command -v rt_hook_read >/dev/null 2>&1 && rt_hook_read
        parsed="$(printf '%s' "${RT_HOOK_INPUT:-}" | node "$entry" --shell 2>/dev/null)"
    fi
    [ -n "$parsed" ] || return 1
    rt_pr_call_saved="$parsed"
    # The output is `pr_<part>='<value>'` assignments only: the entry quotes every value itself, a
    # quote inside as `'\''`, so a body of many lines stays one value. Output of another shape is not
    # evaluated.
    case "$parsed" in pr_client=\'*) eval "$parsed" ;; *) return 1 ;; esac
    [ -n "$pr_client" ]
}

# Whether the action is among the actions of the call: `rt_pr_is merge`.
rt_pr_is() {
    case " ${pr_actions:-} " in *" $1 "*) return 0 ;; esac
    return 1
}
