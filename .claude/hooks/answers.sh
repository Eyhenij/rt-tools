#!/usr/bin/env bash
# rt-kit v0.42.4 · hooks/answers.sh · bf98741c6d16 · правится надстройкой, не здесь
# The answers of the branches of one event, gathered and given as one.
#
# NOT a guard and not a hook: there is deliberately no `rt-hook:` line. `dispatch.sh` sources it,
# keeps here what each branch printed and its own words on an event it does not refuse, and prints
# them at the end. It reads `rt_answer_count`, and asks that the file ends in `rt_answer_merge`.
#
# Each answer is kept apart, as a JSON string per line: glued together, two objects are no longer one
# answer, and the merge at the end needs to know where one ends.

rt_answer_kept=""
rt_answer_collected=""
rt_answer_count=0

# A full disk cuts the answer of a branch short, and a refusal cut short is read as nothing: the
# directory must still take <bytes> more, written into <file>.
#   rt_answer_room <file> <bytes>
rt_answer_room() {
    printf '%*s' "$2" '' 2>/dev/null >"$1"
}

#   rt_answer_keep <answer>
rt_answer_keep() {
    rt_answer_kept="$rt_answer_kept$(printf '%s' "$1" | jq -Rsc . 2>/dev/null)
"
    rt_answer_collected="$rt_answer_collected$1
"
    rt_answer_count=$((rt_answer_count + 1))
}

# Words of the dispatcher on an event that is not refused, in the form the app reads for it.
#   rt_answer_say <event> <text>
rt_answer_say() {
    case "$1" in
        SessionStart | UserPromptSubmit | PostToolUse) rt_answer_keep "$(jq -cn --arg e "$1" --arg c "$2" '{hookSpecificOutput:{hookEventName:$e,additionalContext:$c}}')" ;;
        *) rt_answer_keep "$(jq -cn --arg c "$2" '{systemMessage:$c}')" ;;
    esac
}

# Prints what is kept: one answer as it is, several merged into one. Where the merge has no parser, the
# glued output is better than silence.
#   rt_answer_print <event>
rt_answer_print() {
    local merged=""
    [ "$rt_answer_count" -gt 1 ] && merged="$(rt_answer_merge "$1" "$rt_answer_kept")"
    if [ -n "$merged" ]; then
        printf '%s\n' "$merged"
    elif [ -n "$rt_answer_collected" ]; then
        printf '%s' "$rt_answer_collected"
    fi
}

# The answers of several branches are merged into one object. Objects printed one after another are
# no longer one answer: the agent read them as raw text, and the laws and the handover of a session
# start arrived cut. The texts of the context and of the system message are joined by an empty line,
# the plain text of a branch goes into the context, the other fields are taken in the order of the
# branches. An event without a context field keeps the text in the system message.
#   rt_answer_merge <event> <the answers, a JSON string per line>
rt_answer_merge() {
    local with_context=false
    case "$1" in SessionStart | UserPromptSubmit | PreToolUse | PostToolUse) with_context=true ;; esac
    printf '%s' "$2" | jq -sc --arg ev "$1" --argjson ctx "$with_context" '
        map(. as $s | (try ($s | fromjson) catch null) as $j
            | if ($j | type) == "object" then {obj: $j} else {text: ($s | sub("\\s+$"; ""))} end)
        | [.[] | .obj // empty] as $objs
        | ([$objs[] | .hookSpecificOutput.additionalContext // empty]
            + [.[] | .text // empty | select(length > 0)]) as $texts
        | [$objs[] | .systemMessage // empty] as $sys
        | (reduce $objs[] as $o ({};
            . * ($o | del(.systemMessage)
                | if (.hookSpecificOutput | type) == "object"
                  then .hookSpecificOutput |= del(.additionalContext) else . end))) as $base
        | if $ctx then
            $base
            | if ($texts | length) > 0 then
                .hookSpecificOutput = ((.hookSpecificOutput // {})
                    + {hookEventName: $ev, additionalContext: ($texts | join("\n\n"))})
              else . end
            | if ($sys | length) > 0 then .systemMessage = ($sys | join("\n\n")) else . end
          else
            ($base | del(.hookSpecificOutput))
            | if (($sys + $texts) | length) > 0 then .systemMessage = (($sys + $texts) | join("\n\n"))
              else . end
          end
    ' 2>/dev/null
}
