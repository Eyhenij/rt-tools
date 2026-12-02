#!/usr/bin/env bash
# rt-kit v0.43.0 · hooks/turn-capped-notice.sh · 7a09b6d9de63 · правится надстройкой, не здесь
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
# record gives the number while the model has answered no request of a person after it: a request
# may already stand in the record, a command may get no answer, and a turn woken by a notice or by
# another session is no request, and its answer is no answer to the command before it. The state, the step and the time come from the last refusal of the
# turn exit guard in the turn the host ended, never from an earlier one.
#
# FAIL-OPEN: no input, no record or no such line — nothing is said.
# A missing command: the dispatcher says it first; called past it, this hook says nothing.

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
. "$here/utf8.sh" 2>/dev/null || true
. "$here/hook-input.sh" 2>/dev/null || exit 0
rt_hook_read
command -v jq >/dev/null 2>&1 || exit 0
record="$(printf '%s' "$RT_HOOK_INPUT" | jq -r '.transcript_path // empty' 2>/dev/null)"
[ -f "$record" ] || exit 0

# An entry of the record that opens a turn: not a result of a call, not an entry of the host about
# itself and not the mark of an interruption; a message of another session opens one, marked as the
# host own as it is. `typed` are its texts, an image counted as a word. A turn is woken by a notice or
# by another session; a request of a person holds a text the host did not write.
OPENER='def typed: [.message.content] | flatten
    | map(if type == "string" then . elif .type == "text" then .text elif .type == "image" then "image" else empty end);
def opens: .type == "user" and .isSidechain != true and (.isMeta != true or .origin.kind? == "peer") and .isCompactSummary != true
    and (has("toolUseResult") | not) and (typed | join("") | length > 0 and (startswith("[Request interrupted") | not));
def wake: "^\\s*(\\[Cross-session idle notice\\]|(Background|Task) \\(from the session|Another Claude session sent a message|<(task-notification|agent-message|teammate-message|ci-monitor-event)\\b)";
def hosts: "^\\s*(Stop hook feedback:|Caveat:|This session is being continued|The app was quit|<(local-command-[a-z]+|bash-[a-z]+|system-reminder|ide_[a-z_]+)\\b)";
def woke: opens and (((.origin.kind? // "human") != "human") or any(typed[]; test(wake)));
def person: opens and (woke | not) and any(typed[]; test(hosts) | not);'

# Prints the line about the turn the host ended, or nothing.
capped_refusals() {
    local cap line count at due said state step
    # The words alone also stand in texts that quote them: the shape of the record decides.
    cap="$(grep -nF 'A hook blocked the turn from ending' "$1" 2>/dev/null | jq -Rr '
        index(":") as $i | .[:$i] as $n | (.[$i + 1:] | fromjson?) as $o
        | select($o.type == "system" and $o.subtype == "informational" and $o.isSidechain != true)
        | ($o.content | tostring | capture("^A hook blocked the turn from ending (?<c>\\d+) consecutive times")) as $m
        | "\($n) \($m.c) \($o.timestamp // "")"' 2>/dev/null | tail -1)"
    [ -n "$cap" ] || return 0
    read -r line count at <<<"$cap"
    # After the cap: «p» a request of a person, «w» a woken turn, «a» an answer of the model. An
    # answered request means the line was already said at its start; the reading stops there.
    due="$(tail -n "+$((line + 1))" "$1" | jq --unbuffered -Rr "$OPENER"'
        (fromjson? // empty) | select(.isSidechain != true)
        | if .type == "assistant" and .message.model != "<synthetic>" then "a" elif person then "p" elif woke then "w" else empty end' 2>/dev/null \
        | awk '$0 == "p" { asked = 1 } $0 == "w" { asked = 0 } $0 == "a" && asked { said = 1; exit } END { print said ? "no" : "yes" }')"
    [ "$due" = yes ] || return 0
    # The turn the host ended starts at the last opener before the cap: an older refusal is dropped there.
    said="$(head -n "$line" "$1" | jq -Rr "$OPENER"'
        (fromjson? // empty) | select(.isSidechain != true)
        | if opens then "o"
          elif .type == "user" and .isMeta == true and (.message.content | tostring | startswith("Stop hook feedback:") and contains("BLOCKED by turn-exit-guard"))
          then "f\t\(.timestamp // "")\t\(.message.content | tostring | gsub("\n"; " "))" else empty end' 2>/dev/null \
        | awk '$0 == "o" { last = "" } /^f\t/ { last = substr($0, 3) } END { print last }')"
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
