#!/usr/bin/env bash
# rt-kit v0.42.4 · hooks/night-call.sh · accbf0cd9daf · правится надстройкой, не здесь
# Whether the night runs, asked of the engine. NOT a guard: it has no `rt-hook:` declaration and
# hooks into no agent event. A caller sources it and asks `rt_night_call`.
#
#   answer="$(rt_night_call "$hook_input")" || exit 0
#
# Prints the answer of `night-call` — one JSON line with the morning list and the line that ends the
# night — and returns 0 while a call is refused at night. Prints nothing and returns 1 otherwise: day,
# a night declared by words with no record to compare its order with, and everything the engine
# cannot be asked about.
#
# Why a file of its own. The guard of night questions, the call of the decider and the guard of the
# permission window need one answer about the night; a copy of the search of the engine and of the
# profile would diverge in silence.
#
# FAIL-OPEN: no jq, node or perl, no engine, a broken one or one past `RT_NIGHT_CALL_LIMIT` seconds
# (10) — the answer is «day», and the window opens as it does by day.

# The handover directory the profile of the tree names, or nothing. The profile assigns it without
# `export`, so it is read in a subshell: no other setting of the profile reaches the caller.
rt_night_handoff_dir() {
    local here root profile
    here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
    root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
    for profile in "$here/../rt-kit/defaults/project.sh" "$here/../defaults/project.sh" "$root/.claude/rt-kit/defaults/project.sh" "$root/.claude/rt-kit/project.sh"; do [ -f "$profile" ] && . "$profile"; done >/dev/null 2>&1
    printf '%s' "${RT_HANDOFF_DIR:-}"
}

rt_night_call() {
    local here root engine candidate answer input="$1"
    [ -n "$input" ] || input='{}'
    here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
    root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
    engine="${RT_FLOW_ENGINE:-}"
    [ -n "$engine" ] || for candidate in "$here/../checks/task-flow-script.mjs" "$here/../../tools/task-flow-script.mjs" "$root/tools/task-flow-script.mjs"; do
        [ -f "$candidate" ] && engine="$candidate" && break
    done
    [ -f "$engine" ] && command -v node >/dev/null 2>&1 && command -v perl >/dev/null 2>&1 && command -v jq >/dev/null 2>&1 || return 1
    # The profile assigns the handover directory without `export`, and the engine reads the morning
    # list there. Read in a subshell: no other setting of the profile reaches the engine or the caller.
    answer="$(
        RT_HANDOFF_DIR="$(rt_night_handoff_dir)"
        export RT_HANDOFF_DIR
        printf '%s' "$input" | perl -e 'alarm shift; exec @ARGV' "${RT_NIGHT_CALL_LIMIT:-10}" node "$engine" night-call 2>/dev/null
    )"
    printf '%s' "$answer" | jq -e '.refuse == true' >/dev/null 2>&1 || return 1
    printf '%s' "$answer"
}
