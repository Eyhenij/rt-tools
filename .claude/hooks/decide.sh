#!/usr/bin/env bash
# rt-kit v0.52.0 · hooks/decide.sh · d2cc86d21bee · правится надстройкой, не здесь
# The call of the decider from a guard. NOT a guard: it has no `rt-hook:` declaration and hooks into
# no agent event. A guard gathers the facts of the state, sources this file and asks `rt_decide`;
# the decision, the move a refusal names and its text come from the decision table.
#
# One call keeps the decision in one place: a row edited in the table is what the guard does.
#
# Requires: hooks/night-call.sh, hooks/binary.sh, hooks/after-plan-call.sh
#
#   rt_decide <hook> <action> <facts JSON> [params JSON] [event] [hook input JSON]
#
# An empty action with the hook input given lets the decider find the action from the call itself;
# «?<action>» does the same and names the hook's own action for a call no class fits.
# «<class>><action>» names the plain action that decides when no row of the class fits the facts.
#
# It prints the answer and returns 1 when the table refuses or asks; prints nothing and returns 0
# when it allows. The event is `PreToolUse` unless named: `Stop` gets the block form,
# `PermissionRequest` the refusal of the host's window, `git` and `stderr` the bare text on the error
# stream with the code 2. The binary `rt-kit decide` decides when it answers its probe; else node.
#
# FAIL-OPEN, IN FAVOUR OF WORK: no decider, no table, a decider that fails — nothing is printed and 0
# is returned. A missing binary falls back to node; the hooks of git refuse by themselves.

# Where the decider lies: next to the hooks in the package source, otherwise in the checks directory
# the tree named in its settings — the same way the neighbouring helpers find a program of the tree.
rt_decide_cmd() {
    # A path named by the caller wins: a suite that copies hooks apart from the package names it.
    if [ -n "${RT_DECIDE_CMD:-}" ] && [ -f "$RT_DECIDE_CMD" ]; then printf '%s' "$RT_DECIDE_CMD"; return 0; fi
    _here="$(case ${BASH_SOURCE[0]} in (*/*) cd "${BASH_SOURCE[0]%/*}" ;; esac && pwd)"
    if [ -f "$_here/../checks/decide.mjs" ]; then printf '%s/../checks/decide.mjs' "$_here"; return 0; fi
    _root="${CLAUDE_PROJECT_DIR:-$PWD}"
    _checks="$(jq -r '.layout.checks // "tools"' "$_root/.claude/rt-kit.json" 2>/dev/null)"
    [ -n "$_checks" ] && [ "$_checks" != null ] || _checks=tools
    printf '%s/%s/decide.mjs' "$_root" "$_checks"
}

# The text as `jq -c` writes it inside a string, into `_rt_json`: no program is started.
rt_json_inner() {
    local s="${1//\\/\\\\}" ch
    s="${s//\"/\\\"}" s="${s//$'\n'/\\n}" s="${s//$'\t'/\\t}"
    s="${s//$'\r'/\\r}" s="${s//$'\b'/\\b}" s="${s//$'\f'/\\f}"
    set -- 01 02 03 04 05 06 07 0b 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 7f
    for ch in $'\x01' $'\x02' $'\x03' $'\x04' $'\x05' $'\x06' $'\x07' $'\x0b' $'\x0e' $'\x0f' $'\x10' $'\x11' $'\x12' $'\x13' \
        $'\x14' $'\x15' $'\x16' $'\x17' $'\x18' $'\x19' $'\x1a' $'\x1b' $'\x1c' $'\x1d' $'\x1e' $'\x1f' $'\x7f'; do
        case "$s" in *"$ch"*) s="${s//$ch/\\u00$1}" ;; esac
        shift
    done
    _rt_json="$s"
}

# The call through the binary: one start for the decision, a second only for the numbers of the window
# or the night. The binary prints nothing for an allowed call; for a refusal or a question the head —
# the decision, whether the window numbers are due, whether the input parsed, the bypass — then U+001E
# and the answer in the form of the event, with U+001F where the closing words go. Returns 3 when the
# binary answers by its usage line or does not start (126, 127), on either start: the caller then
# runs node.
rt_decide_bin() {
    local here="${BASH_SOURCE[0]%/*}" out code head rest body tail wp
    [ "$here" != "${BASH_SOURCE[0]}" ] || here=.
    _rt_decide_ask() {
        out="$(printf '%s' "$_input" | "$rt_kit_found" decide "$here" "$_hook" "$_action" "$_facts" "$_params" "$_event" "$@" 2>/dev/null)"
        code=$?
        head="${out%%$'\x1e'*}" body="${out#*$'\x1e'}"
        _decision="${head%%$'\x1d'*}" rest="${head#*$'\x1d'}"
        _window="${rest%%$'\x1d'*}" rest="${rest#*$'\x1d'}"
        _inok="${rest%%$'\x1d'*}" _bypass="${rest#*$'\x1d'}"
    }
    _rt_decide_ask
    # A usage line, or a binary that did not start (replaced or gone, 126/127), hands the call to node.
    case "$code" in 2 | 126 | 127) [ -n "$out" ] || { rm -f "$rt_kit_marker" 2>/dev/null; return 3; } ;; esac
    [ "$code" != 0 ] && [ -n "$out" ] || return 0
    [ "$_inok" = 1 ] || _input=null
    if [ "$_window" = yes ]; then
        # shellcheck disable=SC1091
        command -v rt_fact_window_params >/dev/null 2>&1 || . "$here/facts.sh" 2>/dev/null
        wp="$(rt_fact_window_params "$(printf '%s' "$_input" | jq -r '.transcript_path // empty' 2>/dev/null)")"
        # A second start that answers nothing (replaced, gone, ended) is no pass: node decides.
        [ -n "$wp" ] && { _rt_decide_ask --window "$wp"; [ -n "$out" ] || { rm -f "$rt_kit_marker" 2>/dev/null; return 3; }; }
    fi
    if [ "$_event" = PreToolUse ] && [ "$_decision" = ask ]; then
        # shellcheck disable=SC1091
        command -v rt_night_call >/dev/null 2>&1 || . "$here/night-call.sh" 2>/dev/null
        if command -v rt_night_call >/dev/null 2>&1; then
            _night="$(rt_night_call "$([ "$_input" = null ] || printf '%s' "$_input")")"
            case $? in
                0) local was="$out" was_code="$code" was_bypass="$_bypass"
                   RT_DECIDE_NIGHT="$_night" _rt_decide_ask ${wp:+--window "$wp"}
                   [ "$code" != 0 ] && [ -n "$out" ] || { out="$was" code="$was_code" head="${was%%$'\x1e'*}" body="${was#*$'\x1e'}" _decision="${head%%$'\x1d'*}" _bypass="$was_bypass"; } ;;
                124) rt_night_refused PreToolUse "$_hook"; return 1 ;;
            esac
        fi
    fi
    [ -n "$_decision" ] || return 0
    case "$body" in
        *$'\x1f'*)
            tail=''
            # shellcheck disable=SC1090
            command -v rt_deny_tail >/dev/null 2>&1 || . "$here/deny-tail.sh" 2>/dev/null
            command -v rt_deny_tail >/dev/null 2>&1 && tail=$'\n\n'"$(rt_deny_tail "$_bypass")"
            case "$_event" in git | stderr) ;; *) rt_json_inner "$tail"; tail="$_rt_json" ;; esac
            body="${body%%$'\x1f'*}$tail${body#*$'\x1f'}"
            ;;
    esac
    [ "$_decision" = deny ] && rt_decide_after_plan "$body" && body="$_rt_after"
    rt_decide_note
    if [ "$code" = 2 ]; then printf '%s\n' "$body" >&2; else [ -z "$body" ] || printf '%s\n' "$body"; fi
    return "$code"
}

# The text of a refusal by day after the plan: a text that names the owner, while the plan of the branch
# is approved and no night runs, goes through `rt_after_plan_text` into `_rt_after`; returns 1 otherwise.
# The engine is asked only for a text the list changes, and a broken one leaves the text as it was.
rt_decide_after_plan() {
    local here="${BASH_SOURCE[0]%/*}"
    [ "$here" != "${BASH_SOURCE[0]}" ] || here=.
    case "$1" in *owner*) ;; *) return 1 ;; esac
    # shellcheck disable=SC1090
    command -v rt_after_plan >/dev/null 2>&1 || . "$here/after-plan-call.sh" 2>/dev/null
    command -v rt_after_plan_text >/dev/null 2>&1 || . "$here/deny-tail.sh" 2>/dev/null
    command -v rt_after_plan >/dev/null 2>&1 && command -v rt_after_plan_text >/dev/null 2>&1 || return 1
    _rt_after="$(rt_after_plan_text "$1")"
    [ "$_rt_after" != "$1" ] && rt_after_plan "$([ "$_input" = null ] || printf '%s' "$_input")"
}

# The record of the decision: every refusal and every question of a guard passes through here, and
# the event is named by the decision the table took — `guard-deny` or `guard-ask`. A hook that keeps
# its own observation of a refusal names it in `RT_DECIDE_NOTE`: the event prefix and its fields.
rt_decide_note() {
    local here="${BASH_SOURCE[0]%/*}"
    [ "$here" != "${BASH_SOURCE[0]}" ] || here=.
    # shellcheck disable=SC1090
    command -v rt_guard_note >/dev/null 2>&1 || . "$here/guard-note.sh" 2>/dev/null
    command -v rt_guard_note >/dev/null 2>&1 && RT_HOOK_INPUT="${RT_HOOK_INPUT:-$_input}" rt_guard_note "guard-$_decision"
    if [ -n "${RT_DECIDE_NOTE:-}" ]; then
        # shellcheck disable=SC1090
        command -v rt_note >/dev/null 2>&1 || . "$here/observe.sh" 2>/dev/null
        # shellcheck disable=SC2086
        command -v rt_note >/dev/null 2>&1 && rt_note "${RT_DECIDE_NOTE%% *}-${_decision}" ${RT_DECIDE_NOTE#* }
    fi
}

rt_decide() {
    _hook="$1"
    _action="$2"
    _facts="${3:-"{}"}"
    _params="${4:-"{}"}"
    _event="${5:-PreToolUse}"
    _input="${6:-null}"
    # The guard note names the hook that asked, when the hook named nobody itself.
    RT_GUARD_NAME="${RT_GUARD_NAME:-${_hook%.sh}}"

    # A binary that answers the probe decides in one start; with none, node decides as before.
    [ "$_input" != null ] || _input="${RT_HOOK_INPUT:-null}"
    # shellcheck disable=SC1091
    command -v rt_kit_bin >/dev/null 2>&1 || . "${BASH_SOURCE[0]%/*}/binary.sh" 2>/dev/null
    if command -v rt_kit_bin >/dev/null 2>&1 && rt_kit_bin decide; then
        rt_decide_bin
        _rt_code=$?
        [ "$_rt_code" = 3 ] || return "$_rt_code"
    fi

    command -v node >/dev/null 2>&1 || return 0
    _cmd="$(rt_decide_cmd)"
    [ -f "$_cmd" ] || return 0

    [ "$_input" != null ] || _input="${RT_HOOK_INPUT:-null}"
    printf '%s' "$_input" | jq -e . >/dev/null 2>&1 || _input=null

    # The slots every hook's text may hold, the neighbours' included: the branch and the tasks
    # directory. The caller's own params win.
    _dir="$(printf '%s' "$_input" | jq -r '.cwd // empty' 2>/dev/null)"
    [ -d "$_dir" ] || _dir="${CLAUDE_PROJECT_DIR:-.}"
    # shellcheck disable=SC1091
    command -v rt_fact_branch >/dev/null 2>&1 || . "$(case ${BASH_SOURCE[0]} in (*/*) cd "${BASH_SOURCE[0]%/*}" ;; esac && pwd)/facts.sh" 2>/dev/null
    _shared="$(jq -cn --arg b "$(rt_fact_branch "$_dir" 2>/dev/null)" --arg t "${RT_TASKS_DIR:-docs/tasks}" '{branch:$b, tasks_dir:$t}')"
    _params="$(jq -cn --argjson s "$_shared" --argjson p "$_params" '$s + $p' 2>/dev/null || printf '%s' "$_params")"

    # A refusal past the window threshold names the numbers of the window, for whichever hook asks.
    if [ "$(printf '%s' "$_facts" | jq -r '.window_over_stop // empty' 2>/dev/null)" = yes ]; then
        # shellcheck disable=SC1091
        command -v rt_fact_window_params >/dev/null 2>&1 || . "$(case ${BASH_SOURCE[0]} in (*/*) cd "${BASH_SOURCE[0]%/*}" ;; esac && pwd)/facts.sh" 2>/dev/null
        _wp="$(rt_fact_window_params "$(printf '%s' "$_input" | jq -r '.transcript_path // empty' 2>/dev/null)")"
        [ -n "$_wp" ] && _params="$(jq -cn --argjson w "$_wp" --argjson p "$_params" '$w + $p' 2>/dev/null || printf '%s' "$_params")"
    fi

    _fallback='' _base=''
    case "$_action" in "?"*) _fallback="${_action#\?}"; _action='' ;; esac
    case "$_action" in *">"*) _base="${_action#*>}"; _action="${_action%%>*}" ;; esac
    _night="${RT_DECIDE_NIGHT:-null}"
    printf '%s' "$_night" | jq -e . >/dev/null 2>&1 || _night=null
    _query="$(jq -cn --arg h "$_hook" --arg a "$_action" --arg fb "$_fallback" --arg bs "$_base" --argjson f "$_facts" --argjson p "$_params" --argjson i "$_input" --argjson n "$_night" \
        '{hook:$h, action:$a, facts:$f, params:$p} + (if $i == null then {} else {input:$i} end) + (if $fb == "" then {} else {fallback:$fb} end) + (if $bs == "" then {} else {base:$bs} end) + (if $n == null then {} else {night:$n} end)' 2>/dev/null)" || return 0
    _answer="$(node "$_cmd" "$_query" 2>/dev/null)"
    [ -n "$_answer" ] || return 0
    # Nobody answers a question window at night: the engine is asked for a question before a call.
    if [ "$_event" = PreToolUse ] && [ "$(printf '%s' "$_answer" | jq -r '.decision // empty' 2>/dev/null)" = ask ]; then
        # shellcheck disable=SC1091
        command -v rt_night_call >/dev/null 2>&1 || . "$(case ${BASH_SOURCE[0]} in (*/*) cd "${BASH_SOURCE[0]%/*}" ;; esac && pwd)/night-call.sh" 2>/dev/null
        if command -v rt_night_call >/dev/null 2>&1; then
            _night="$(rt_night_call "$([ "$_input" = null ] || printf '%s' "$_input")")"
            case $? in
                0) _atnight="$(node "$_cmd" "$(printf '%s' "$_query" | jq -c --argjson n "$_night" '. + {night:$n}' 2>/dev/null)" 2>/dev/null)"
                   [ -n "$_atnight" ] && _answer="$_atnight" ;;
                124) rt_night_refused PreToolUse "$_hook"; return 1 ;;
            esac
        fi
    fi

    _decision="$(printf '%s' "$_answer" | jq -r '.decision // empty' 2>/dev/null)"
    _text="$(printf '%s' "$_answer" | jq -r '.text // empty' 2>/dev/null)"
    [ -n "$_decision" ] || return 0

    # The closing words come from the shared tail; `bypass` names the lawful form of a bypass, `after`
    # a word the hook adds below the whole refusal.
    # shellcheck disable=SC1090
    command -v rt_deny_tail >/dev/null 2>&1 || . "$(case ${BASH_SOURCE[0]} in (*/*) cd "${BASH_SOURCE[0]%/*}" ;; esac && pwd)/deny-tail.sh" 2>/dev/null
    _bypass="$(printf '%s' "$_params" | jq -r '.bypass // empty' 2>/dev/null)"
    _after="$(printf '%s' "$_params" | jq -r '.after // empty' 2>/dev/null)"
    if [ "$(printf '%s' "$_answer" | jq -r '.tail // false' 2>/dev/null)" = true ]; then
        command -v rt_deny_tail >/dev/null 2>&1 && _text="$_text

$(rt_deny_tail "$_bypass")"
    fi

    [ "$_decision" = deny ] && rt_decide_after_plan "$_text" && _text="$_rt_after"
    rt_decide_note
    [ -n "$_after" ] && _text="$_text

$_after"

    # The form by the event, as `FORMS` of the binary names it.
    if [ "$_event" = git ] || [ "$_event" = stderr ]; then
        printf '%s\n' "$_text" >&2
    elif [ "$_event" = Stop ] || [ "$_event" = SubagentStop ]; then
        jq -cn --arg r "$_text" '{decision:"block", reason:$r}'
    elif [ "$_event" = PermissionRequest ]; then
        [ "$_decision" != deny ] || jq -cn --arg r "$_text" --arg e "$_event" '{hookSpecificOutput:{hookEventName:$e, decision:{behavior:"deny", message:$r}}}'
    else
        jq -cn --arg d "$_decision" --arg r "$_text" --arg e "$_event" \
            '{hookSpecificOutput:{hookEventName:$e, permissionDecision:$d, permissionDecisionReason:$r}}'
    fi
    [ "$_event" = git ] || [ "$_event" = stderr ] && return 2
    return 1
}
