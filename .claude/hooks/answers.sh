#!/usr/bin/env bash
# rt-kit v0.48.0 · hooks/answers.sh · 830aff082c1a · правится надстройкой, не здесь
# The answers of the branches of one event, gathered and given as one.
#
# NOT a guard and not a hook: there is deliberately no `rt-hook:` line. `dispatch.sh` sources it,
# keeps here what each branch printed and its own words on an event it does not refuse, and prints
# them at the end. It reads `rt_answer_count`, and asks that the file ends in `rt_answer_merge`.
#
# The words of the dispatcher about a branch that does not parse and about a turn released by a
# failure are written here too.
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

# The lines of the journal of the turn exit written since the last prompt are said at the next one: a
# turn released by a failure is never released in silence.
#   rt_answer_journal <event> <the journal file, may be empty>
rt_answer_journal() {
    local read_mark seen total fresh
    [ "$1" = UserPromptSubmit ] && [ -s "$2" ] || return 0
    read_mark="${2%.log}.read"
    seen="$(cat "$read_mark" 2>/dev/null || echo 0)"
    total="$(wc -l <"$2" | tr -d ' ')"
    [ "$total" -gt "$seen" ] 2>/dev/null || return 0
    fresh="$(tail -n "$((total - seen))" "$2" | grep 'движок упал' | cut -f2- | tail -3)"
    printf '%s\n' "$total" >"$read_mark" 2>/dev/null
    [ -n "$fresh" ] || return 0
    rt_answer_say "$1" "The previous turn was released by a failure of the exit check, not by the scenario: ${fresh}. Measure the branch first — node tools/task-flow-script.mjs measure."
}

# The words about a branch that does not parse. The guard did not judge, and the way out is named, for
# the call that fixes the file is refused by the same file.
#   rt_answer_unparsed <file of the branch> <command of the way out> <0 while a merge goes on>
rt_answer_unparsed() {
    if [ "$3" -eq 0 ]; then
        printf 'The guard %s does not parse, so it judged nothing: the merge left conflict markers in it. Take them off by one of two commands, alone in the call — %s/%s (the edit of the other side to a laid-out guard comes back with the layout, to one of the tree by hand), or git merge --abort. Both pass while a guard does not parse. A guard one side deleted has no version of this side, and the first command stops on it: the merge is undone.' "$1" "$2" "$1"
    else
        printf 'The guard %s does not parse, so it judged nothing, and no merge goes on. A laid-out guard is put back by the layout, one of the tree is fixed by the owner in the terminal: every call of the session is refused by the same file.' "$1"
    fi
}

# The branches of an event in the order they answer, one path to a line. At the start of a session the
# place a branch declares by `# rt-start: <place> <ceiling>` orders them, a branch without a place goes
# after all with one; elsewhere, and between equal places, the name. Bytes are compared, never the
# locale of the machine: the same tree answers in the same order everywhere.
#   rt_answer_places <event> <directory of the branches>
rt_answer_places() {
    local file place
    for file in $(grep -l '^# rt-hook:' "$2"/*.sh 2>/dev/null); do
        place=""
        [ "$1" = SessionStart ] && place="$(sed -nE 's/^# rt-start: ([0-9]+)( .*)?$/\1/p' "$file" | head -n 1)"
        printf '%010d\t%s\n' "${place:-9999999999}" "$file"
    done | LC_ALL=C sort | cut -f2-
}

# Before a compaction the host passes plain text to the summary as its instructions, and a system
# message reaches the session and misses the summary. So there the answers stay plain text with any
# number of branches: the texts joined by an empty line, the order to load the rules of the beginning
# first, and the text of an object taken from its message or context field.
#   rt_answer_plain <the answers, a JSON string per line>
rt_answer_plain() {
    printf '%s' "$1" | jq -rs '
        map(. as $s | (try ($s | fromjson) catch null) as $j
            | if ($j | type) == "object"
              then ($j.systemMessage // $j.hookSpecificOutput.additionalContext? // "")
              else $s end
            | sub("\\s+$"; ""))
        | map(select(length > 0))
        | (map(select(startswith("First, before any other call"))) + map(select(startswith("First, before any other call") | not)))
        | join("\n\n")
    ' 2>/dev/null
}

# Prints what is kept: one answer as it is, several merged into one; at the start of a session even one
# answer becomes an object with the context field. Where the merge has no parser, the glued output is
# better than silence.
#   rt_answer_print <event>
rt_answer_print() {
    local merged="" least=2
    [ "$1" = SessionStart ] && least=1
    if [ "$1" = PreCompact ] && [ "$rt_answer_count" -ge 2 ]; then
        merged="$(rt_answer_plain "$rt_answer_kept")"
    elif [ "$rt_answer_count" -ge "$least" ]; then
        merged="$(rt_answer_merge "$1" "$rt_answer_kept")"
    fi
    if [ -n "$merged" ]; then
        printf '%s\n' "$merged"
    elif [ -n "$rt_answer_collected" ]; then
        printf '%s' "$rt_answer_collected"
    fi
}

# The answers of several branches are merged into one object. Objects printed one after another are
# no longer one answer: the agent read them as raw text, and the laws and the handover of a session
# start arrived cut. The texts of the context and of the system message are joined by an empty line,
# the plain text of a branch goes into the context in the place of its branch, never after the
# objects, the other fields are taken in the order of the branches. An event without a context field keeps the text in the system message.
#   rt_answer_merge <event> <the answers, a JSON string per line>
rt_answer_merge() {
    local with_context=false
    case "$1" in SessionStart | UserPromptSubmit | PreToolUse | PostToolUse) with_context=true ;; esac
    printf '%s' "$2" | jq -sc --arg ev "$1" --argjson ctx "$with_context" '
        map(. as $s | (try ($s | fromjson) catch null) as $j
            | if ($j | type) == "object" then {obj: $j} else {text: ($s | sub("\\s+$"; ""))} end)
        | [.[] | .obj // empty] as $objs
        | [.[] | (.obj.hookSpecificOutput.additionalContext? // .text // empty) | select(length > 0)] as $texts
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
