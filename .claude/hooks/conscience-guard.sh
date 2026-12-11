#!/usr/bin/env bash
# rt-kit v0.52.0 · hooks/conscience-guard.sh · e66258a8ba31 · правится надстройкой, не здесь
# rt-hook: Stop
# Requires: agents/conscience.md, hooks/roles.sh, hooks/deny-tail.sh, checks/task-flow-script.mjs, hooks/time-limit.sh, hooks/night-call.sh, hooks/binary.sh
# Guard of conscience: a turn in which the conscience role found a repeat of an analysed miss does
# not end until the repeat has been dealt with or named to the owner.
#
# Why exactly so. An incident analysis explains the mechanism of a miss, but it is read only by
# whoever opens the directory himself. The miss that has to be recalled is exactly the one the
# executor does not remember at this minute, so calling the role is not left to his discretion: it
# would not happen where it is needed most.
#
# The role answers with its first line: «СОВЕСТЬ: повтор» or «СОВЕСТЬ: чисто». The guard judges the
# last answer of the turn and knows nothing about whether the finding is right: that is decided by
# the executor, and his decision is the work of the next turn, not the silence of this one.
#
# The turn is released when, after the finding, the executor did at least something about it:
# started an incident analysis, corrected the work or named the repeat to the owner. This is checked
# on the same turn.
#
# While the night runs, the closing words of the refusal are the night ones: nothing is asked of the owner.
#
# An engine that outlives its limit is refused: it judged nothing.
#
# FAIL-OPEN: no turn record, the role stays silent or answers out of form — the turn is ALLOWED. A
# broken conscience has no right to jam the conversation.
# A missing command: the dispatcher refuses first; called past it, this hook passes.

# Its own name in the observations: the refusal is written by the shared deny tail, not by the
# guard itself.
RT_GUARD_NAME=conscience-guard

. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/utf8.sh" 2>/dev/null || true
. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/hook-input.sh" 2>/dev/null || true

rt_hook_read
input="$RT_HOOK_INPUT"
[ -z "$input" ] && exit 0
command -v jq >/dev/null 2>&1 || exit 0

# A role switched off by the tree does not hold the guard: the list of the switched-off ones lies in
# the tree setting, and a helper next to it reads that list. An unreadable setting does not count as
# switching off — the guard works as before.
rt_hooks_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1090
[ -f "$rt_hooks_dir/roles.sh" ] && . "$rt_hooks_dir/roles.sh" 2>/dev/null
command -v rt_role_off >/dev/null 2>&1 && rt_role_off conscience && exit 0

active="$(printf '%s' "$input" | jq -r '.stop_hook_active // false' 2>/dev/null)"
[ "$active" = "true" ] && exit 0

# shellcheck disable=SC1091
. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/facts.sh" 2>/dev/null
transcript="$(rt_fact_transcript "$input")"
[ -z "$transcript" ] && exit 0
[ -f "$transcript" ] || exit 0

# The turn is everything recorded after the owner's last real remark. A tool answer arrives under
# the same role, so lines with `tool_result` do not count as a remark.
#
# The verdict of the role and the deed by the finding are read from different halves of the same
# record. The verdict is looked for only where the role can answer: a marker printed by a tool
# that reads and writes files, and a marker in the executor's own text, are not a verdict —
# otherwise reading a file with that line stands for the role having found a repeat. The deed is
# looked for over the whole record: the analysis is created by a command, and the word to the
# owner lies in the reply text.
#
# The turn is read whole: a tail of the record lost the owner's remark and the finding of a long turn.
# The line of the last remark is found by a streaming pass, and only the turn is read as one array.
# Each line is parsed apart: a broken line of a crashed client is skipped, not the whole record.
start="$(jq -R -r 'fromjson? | objects |
    select(.type == "user" and ((.isCompactSummary // false) | not) and ((.isMeta // false) | not)
        and (((.message.content // []) | if type == "array"
                then ([.[] | select(.type == "tool_result")] | length) else 0 end) == 0))
    | input_line_number' "$transcript" 2>/dev/null | tail -n 1)"
case "$start" in '' | *[!0-9]*) start=1 ;; esac
found="$(tail -n "+$start" "$transcript" 2>/dev/null | jq -c -R 'fromjson? | objects' 2>/dev/null | jq -s -r '
    def textof:
        if type == "string" then .
        elif type == "array" then (map(if type == "object" then (.text // "") else tostring end) | join("\n"))
        else tostring end;

    def is_input:
        .type == "user"
        and ((.isCompactSummary // false) | not)
        and ((.isMeta // false) | not)
        and (((.message.content // []) | if type == "array"
                then ([.[] | select(.type == "tool_result")] | length)
                else 0 end) == 0);

    (map(is_input) | rindex(true)) as $i
    | (if $i == null then [] else .[$i:] end) as $turn

    # Tools that read and write files: their answer is not a verdict of the role. The same set the
    # exam guard mutes — there the marker was forged by an echo, here it arrives by an honest
    # reading of an archive record that names the marker in its list.
    | ["Bash", "Read", "Grep", "Glob", "Edit", "Write", "MultiEdit", "NotebookEdit"] as $mute
    | ([ $turn[] | select(.type == "assistant") | (.message.content // [])[]
          | select(.type == "tool_use") | select(.name as $n | $mute | index($n) != null) | (.id // "") ]
      | map({(.): true}) | add // {}) as $muted

    | [ $turn[] | {
          say: (if .type == "assistant" then ""
                elif .type == "user" then
                    ([ ((.message.content // []) | if type == "array" then .[] else empty end
                          | select(.type == "tool_result")
                          | select(((.tool_use_id // "") | if . == "" then null else . end) as $id
                                   | $id == null or $muted[$id] == null)
                          | .content | textof),
                       (. as $rec
                        | if ($rec.toolUseResult // null) == null then ""
                          elif ([($rec.message.content // []) | if type == "array" then .[] else empty end
                                  | select(.type == "tool_result") | (.tool_use_id // "")]
                                | map($muted[.]) | any(. != null)) then ""
                          else ($rec.toolUseResult | textof) end)
                     ] | join("\n"))
                # Host records — the role completion notice and the attachment: the host chooses
                # their form, and they count whole.
                else tostring end),
          act: (if .type == "assistant"
                then ([(.message.content // [])[]
                        | if .type == "tool_use" then (.input.command // "") else (.text // "") end] | join("\n"))
                elif .type == "user"
                then ([(.message.content // []) | if type == "array" then .[] else empty end
                         | select(.type == "tool_result") | .content | textof] | join("\n"))
                else "" end)
      } ] as $flow

    | ($flow | map(.say | test("(СОВЕСТЬ|CONSCIENCE):[[:space:]]*(повтор|repeat)")) | index(true)) as $at
    | if $at == null then "no-finding"
      else (($flow[($at + 1):] | map(.act + "\n" + .say) | join("\n"))
            | if test("postmortems|разбор происшествия|analysis of the incident|(СОВЕСТЬ|CONSCIENCE): (разобрано|analysed)")
              then "analysed" else "standing" end)
           # The refusal names the finding, and it is taken from the very answer that was judged:
           # taken by a search over the record it would quote the file that was read.
           + "\n"
           + (($flow[$at].say | split("\n")) as $lines
              | ($lines | map(test("(СОВЕСТЬ|CONSCIENCE):[[:space:]]*(повтор|repeat)")) | index(true)) as $line
              | $lines[$line:($line + 4)] | join("\n"))
      end
' 2>/dev/null)"

verdict="$(printf '%s\n' "$found" | head -1)"
[ "$verdict" = "standing" ] || exit 0

detail="$(printf '%s\n' "$found" | tail -n +2)"

# The owner's stop stands — a stop word or Esc with no working order after it: the turn ends, and
# the finding waits for the owner's next word. The engine judges the record, as the exit check does.
# The engine runs under `time-limit.sh`, its whole group ended past `RT_CONSCIENCE_LIMIT` seconds.
# shellcheck disable=SC1091
. "$rt_hooks_dir/time-limit.sh" 2>/dev/null
command -v rt_limited >/dev/null 2>&1 || { rt_limited() { shift; "$@"; }; rt_limit_of() { printf '%s' "$3"; }; }
for engine in "${RT_FLOW_ENGINE:-}" "$rt_hooks_dir/../checks/task-flow-script.mjs" "${CLAUDE_PROJECT_DIR:-.}/tools/task-flow-script.mjs"; do [ -f "$engine" ] && break; done
# The binary judges the stop without node; `RT_FLOW_ENGINE` names the engine run on node instead.
# shellcheck disable=SC1091
. "$rt_hooks_dir/binary.sh" 2>/dev/null
asked=''
if [ -f "$engine" ] && [ -z "${RT_FLOW_ENGINE:-}" ] && command -v rt_kit_bin >/dev/null 2>&1 && rt_kit_bin stop; then
    asked="$rt_kit_found"
elif [ -f "$engine" ] && command -v node >/dev/null 2>&1; then
    asked=node
fi
if [ -n "$asked" ]; then
    limit="$(rt_limit_of Stop RT_CONSCIENCE_LIMIT 30)"
    code=2
    # A binary that answers by its usage line or does not start (126, 127) loses its marker, and the
    # engine runs on node instead.
    if [ "$asked" != node ]; then
        printf '%s' "$input" | rt_limited "$limit" "$asked" stop "$engine" >/dev/null 2>&1
        code=$?
        case "$code" in 126 | 127) code=2 ;; esac
        [ "$code" -ne 2 ] || { rm -f "$rt_kit_marker" 2>/dev/null; command -v node >/dev/null 2>&1 || code=1; }
    fi
    if [ "$code" -eq 2 ]; then
        printf '%s' "$input" | rt_limited "$limit" node "$engine" stop >/dev/null 2>&1
        code=$?
    fi
    case $code in
        0) exit 0 ;;
        124)
            rt_limit_refused Stop conscience-guard.sh "$limit" RT_CONSCIENCE_LIMIT "$input"
            exit 0
            ;;
    esac
fi

# The decision and the words come from the decision table; the hook names what the conscience found.
# shellcheck disable=SC1091
. "$rt_hooks_dir/night-call.sh" 2>/dev/null
night=''
command -v rt_night_call >/dev/null 2>&1 && night="$(rt_night_call "$input")"
# shellcheck disable=SC1091
. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/decide.sh" 2>/dev/null
command -v rt_decide >/dev/null 2>&1 && RT_DECIDE_NIGHT="$night" rt_decide conscience-guard.sh end_turn \
    '{"conscience_repeat_found":"yes","repeat_dealt_with":"no","stop_hook_active":"no"}' \
    "$(jq -cn --arg d "$detail" '{detail:$d}')" Stop
exit 0
