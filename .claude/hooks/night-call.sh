#!/usr/bin/env bash
# rt-kit v0.43.0 · hooks/night-call.sh · af64f56f1647 · правится надстройкой, не здесь
# Requires: hooks/time-limit.sh
# Whether the night runs, asked of the engine. NOT a guard: it has no `rt-hook:` declaration and
# hooks into no agent event. A caller sources it, asks `rt_night_call` and reads its code.
#
#   answer="$(rt_night_call "$hook_input")"; code=$?
#
# Prints the answer of `night-call` — one JSON line with the morning list and the line that ends the
# night — and returns 0 while a call is refused at night. Prints nothing and returns 1 otherwise: day,
# a night declared by words with no record to compare its order with, and everything the engine
# cannot be asked about. Returns 124 when the engine ran past its limit: nothing was judged. The
# guards of the night and the decider then refuse by `rt_night_refused`; the conscience guard reads
# no limit and refuses by its own finding.
#
# Why a file of its own. The guard of night questions, the call of the decider and the guard of the
# permission window need one answer about the night; a copy of the search of the engine and of the
# profile would diverge in silence.
#
# The engine runs under `time-limit.sh`: past `RT_NIGHT_CALL_LIMIT` seconds (10) its whole group ends.
# Without perl the limit goes by `timeout` or `gtimeout`; with none of the three there is no limit.
#
# FAIL-OPEN: no engine or a broken one — the answer is «day», and the window opens as it does by day.
# With node or jq missing the answer is «day» too. The dispatcher refuses a missing command first.

# shellcheck disable=SC1091
command -v rt_limit_refused >/dev/null 2>&1 || . "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/time-limit.sh" 2>/dev/null
command -v rt_limited >/dev/null 2>&1 || { rt_limited() { shift; "$@"; }; rt_limit_of() { printf '%s' "$3"; }; }

rt_night_limit() { rt_limit_of PreToolUse RT_NIGHT_CALL_LIMIT 10; }

# The refusal of an engine past its limit, in the form of the event. Whether the night runs is not
# known then, so the words name the move of a night as well.
#   rt_night_refused <event> <hook> [the input of the hook: a repeated end of a turn is released]
rt_night_refused() {
    rt_refusal_answer "$1" "BLOCKED: $2 ran past its limit of $(rt_night_limit) s: the engine of the night did not answer, so the call was not judged. Retry once. If it repeats and nobody answers, do not repeat it again: take a way that opens no window, add the question to the morning list and take the next work. The owner raises RT_NIGHT_CALL_LIMIT under \"env\" of .claude/settings.local.json in their own editor and restarts the session." "${3:-}"
}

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
    local here root engine candidate answer code input="$1"
    [ -n "$input" ] || input='{}'
    here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
    root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
    engine="${RT_FLOW_ENGINE:-}"
    [ -n "$engine" ] || for candidate in "$here/../checks/task-flow-script.mjs" "$here/../../tools/task-flow-script.mjs" "$root/tools/task-flow-script.mjs"; do
        [ -f "$candidate" ] && engine="$candidate" && break
    done
    [ -f "$engine" ] && command -v node >/dev/null 2>&1 && command -v jq >/dev/null 2>&1 || return 1
    # The profile assigns the handover directory without `export`, and the engine reads the morning
    # list there. Read in a subshell: no other setting of the profile reaches the engine or the caller.
    answer="$(
        RT_HANDOFF_DIR="$(rt_night_handoff_dir)"
        export RT_HANDOFF_DIR
        printf '%s' "$input" | rt_limited "$(rt_night_limit)" node "$engine" night-call 2>/dev/null
    )"
    code=$?
    [ "$code" -eq 124 ] && return 124
    printf '%s' "$answer" | jq -e '.refuse == true' >/dev/null 2>&1 || return 1
    printf '%s' "$answer"
}
