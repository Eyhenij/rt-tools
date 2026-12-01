#!/usr/bin/env bash
# rt-kit v0.42.3 · hooks/turn-capped-notice.sh · c28169f0b394 · правится надстройкой, не здесь
# rt-hook: UserPromptSubmit
# Requires: hooks/hook-input.sh
#
# The notice of a turn the host ended itself. NOT a guard: it refuses nothing and only adds a line to
# the start of a turn.
#
# Why. The host ends a turn after a number of refusals of its end in a row, whatever the scenario
# says, and a night stood so with nobody told why.
#
# How. The host writes a system record into the conversation record when it does so. The last such
# record that no request has followed yet gives the number; the last refusal of the turn exit guard
# before it gives the state, the step and the time. The request of this turn may already stand in the
# record, and a turn a notice of a task woke is no request.
#
# FAIL-OPEN: no input, no jq, no record or no such line — nothing is said.

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
. "$here/utf8.sh" 2>/dev/null || true
. "$here/hook-input.sh" 2>/dev/null || exit 0
rt_hook_read
command -v jq >/dev/null 2>&1 || exit 0
record="$(printf '%s' "$RT_HOOK_INPUT" | jq -r '.transcript_path // empty' 2>/dev/null)"
[ -f "$record" ] || exit 0

# Prints the line about the turn the host ended, or nothing.
capped_refusals() {
    local cap line count at after said state step
    # The words alone also stand in texts that quote them: the shape of the record decides.
    cap="$(grep -nF 'A hook blocked the turn from ending' "$1" 2>/dev/null | jq -Rr '
        capture("^(?<n>[0-9]+):(?<j>.*)$") | .n as $n | (.j | fromjson?) as $o
        | select($o.type == "system" and $o.subtype == "informational" and $o.isSidechain != true)
        | ($o.content | tostring | capture("^A hook blocked the turn from ending (?<c>[0-9]+) consecutive times")) as $m
        | "\($n) \($m.c) \($o.timestamp // "")"' 2>/dev/null | tail -1)"
    [ -n "$cap" ] || return 0
    read -r line count at <<<"$cap"
    # After the cap: «p» a request, «a» an answer. A turn woken by a notice may stand before the one
    # request of this turn; an answered request means the line was already due.
    after="$(tail -n "+$((line + 1))" "$1" | jq -Rr '
        (fromjson? // empty) | select(.isSidechain != true)
        | if .type == "assistant" then "a"
          elif .type == "user" and .isMeta != true and .isCompactSummary != true and (has("toolUseResult") | not)
               and (.origin.kind? != "task-notification")
               and ([.message.content] | flatten | map(if type == "string" then . elif .type == "text" then .text else empty end)
                    | join("") | length > 0 and (startswith("<task-notification>") or startswith("[Request interrupted") | not))
          then "p" else empty end' 2>/dev/null | tr -d '\n')"
    [[ "$after" =~ ^a*p?$ ]] || return 0
    said="$(head -n "$line" "$1" | grep -F 'BLOCKED by turn-exit-guard' | jq -Rr '
        (fromjson? // empty) | select(.type == "user" and .isMeta == true)
        | select(.message.content | tostring | startswith("Stop hook feedback:"))
        | "\(.timestamp // "")\t\(.message.content | tostring | gsub("\n"; " "))"' 2>/dev/null | tail -1)"
    if [ -n "$said" ]; then
        at="${said%%$'\t'*}"
        state="$(printf '%s' "$said" | sed -n 's/.*the work stands in the state `\([^`]*\)`.*/\1/p' | head -1)"
        step="$(printf '%s' "$said" | sed -n 's/.*The next move is step \([0-9][0-9]*\.[0-9][0-9]*\).*/\1/p' | head -1)"
    fi
    printf 'The previous turn was ended by the host after %s refusals of its end in a row, not by the scenario: at %s%s%s. Measure the branch first — node tools/task-flow-script.mjs measure.' \
        "$count" "$at" "${state:+, in the state \`$state\`}" "${step:+, step $step}"
}

notice="$(capped_refusals "$record")"
[ -n "$notice" ] || exit 0
jq -cn --arg c "$notice" '{hookSpecificOutput:{hookEventName:"UserPromptSubmit",additionalContext:$c}}'
exit 0
