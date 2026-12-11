#!/usr/bin/env bash
# rt-kit v0.51.0 · hooks/step-rules.sh · 880f440f034e · правится надстройкой, не здесь
# rt-hook: PostToolUse .*
# Requires: checks/task-flow-script.mjs, hooks/facts-start.sh, hooks/gate-record.sh
# The rules of the step come by themselves: after a call that went through on a task branch the rules
# of the beginning and those of the measured step arrive in its answer, each once until a compaction.
#
# The session decided itself which rules to load and learned of a miss from a refusal. The rules come
# after the call and not before it: a refusal of a neighbouring hook drops every text given before the
# call, while the record of the gate would already say the rule is loaded.
#
# One answer holds up to the limit of the host; what does not fit comes with the next call. A rule
# longer than the limit is named by its path, once. After an edit nothing is given: the linter report
# shares the same limit, and a cut text would count as read.
#
# The step is measured by `task-flow-script.mjs rules` in the background, and no call waits for it: it
# asks the hosting and takes seconds. It is measured anew when the head or the task folder moved, after
# a command that talks to the server, and every five minutes: a merge changes the step with no trace in
# the copy. Until it answers, only the rules of the beginning come.
#
# FAIL-OPEN: no git, no engine, no record — nothing is given, and the gate asks for the rules as before.

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
. "$here/utf8.sh" 2>/dev/null || true
# shellcheck disable=SC1091
. "$here/hook-input.sh" 2>/dev/null || exit 0
# shellcheck disable=SC1091
. "$here/facts-start.sh" 2>/dev/null || exit 0
# shellcheck disable=SC1091
. "$here/gate-record.sh" 2>/dev/null || exit 0

rt_hook_read
[ -n "$RT_HOOK_INPUT" ] || exit 0
fields="$(printf '%s' "$RT_HOOK_INPUT" | jq -r '[.session_id // "", .agent_id // "", .tool_name // "", .cwd // "", (.tool_input.command? // "" | gsub("\\s+"; " ") | .[0:400])] | join("\u001f")' 2>/dev/null)"
IFS=$'\x1f' read -r sid agent tool copy command <<<"$fields"
# A role has its own brief, and a call with no session has no record.
[ -n "$sid" ] && [ -z "$agent" ] || exit 0

root="${CLAUDE_PROJECT_DIR:-.}"
[ -d "$copy" ] || copy="$root"
branch="$(git -C "$copy" symbolic-ref --quiet --short HEAD 2>/dev/null)"
[ -n "$branch" ] && [ "$branch" != "$(rt_fact_main_branch "$copy")" ] || exit 0
rt_gate_record_writable "$sid" || exit 0
record="$(rt_gate_record_file "$sid")"
step_file="${record%.loaded}.step"

# Starts the measurement in the background when it is due. The step file holds the branch, the key of
# the state and its rules, a line each; a measurement that failed leaves none.
rt_step_measure() {
    local key stamp="$step_file-asked" busy="$step_file-busy" engine="" candidate top
    key="$branch $(git -C "$copy" rev-parse HEAD 2>/dev/null)"
    top="$(git -C "$copy" rev-parse --show-toplevel 2>/dev/null)" || return 0
    case "$command" in
        'gh '* | */'gh '* | *' gh '* | *'git push'* | *'git fetch'*) rm -f "$stamp" 2>/dev/null ;;
    esac
    if [ -f "$stamp" ] && [ "$(cat "$stamp" 2>/dev/null)" = "$key" ] \
        && [ -z "$(find "$stamp" -mmin +5 2>/dev/null)" ] \
        && [ -z "$(find "$top/${RT_TASKS_DIR:-docs/tasks}/$branch" -newer "$stamp" 2>/dev/null | head -1)" ]; then
        return 0
    fi
    for candidate in "${RT_FLOW_ENGINE:-}" "$here/../checks/task-flow-script.mjs" "$root/tools/task-flow-script.mjs"; do
        [ -f "$candidate" ] && engine="$candidate" && break
    done
    [ -n "$engine" ] || return 0
    # One measurement at a time: the next call asks again. A mark older than its limit is a dead one.
    [ -n "$(find "$busy" -prune -mmin +3 2>/dev/null)" ] && rmdir "$busy" 2>/dev/null
    mkdir "$busy" 2>/dev/null || return 0
    printf '%s' "$key" >"$stamp" 2>/dev/null
    # shellcheck disable=SC2016
    (cd "$top" && nohup bash -c '
        . "$1/time-limit.sh" 2>/dev/null
        command -v rt_limited >/dev/null 2>&1 || rt_limited() { shift; "$@"; }
        if said="$(unset RT_HOOK_INPUT; rt_limited 120 node "$2" rules 2>/dev/null)" && [ -n "$said" ]; then
            printf "%s\n%s\n" "$3" "$said" >"$4.new" && mv -f "$4.new" "$4"
        else
            rm -f "$4"
        fi
        rmdir "$5"' _ "$here" "$engine" "$branch" "$step_file" "$busy" </dev/null >/dev/null 2>&1 &) >/dev/null 2>&1
}

# The rules of the beginning, then those of the measured step: laid out and not in the record yet.
rt_step_missing() {
    local name seen=" " step_rules=""
    [ "$(head -1 "$step_file" 2>/dev/null)" = "$branch" ] && step_rules="$(sed -n '3,$p' "$step_file" 2>/dev/null)"
    for name in $(rt_start_rules "$root") $step_rules; do
        case "$seen" in *" $name "*) continue ;; esac
        seen="$seen$name "
        [ -f "$root/$rules_dir/$name/SKILL.md" ] || continue
        rt_gate_record_has "$name" "$sid" || printf '%s\n' "$name"
    done
}

# Prints the answer that carries the texts of the rules named, as many as fit, and records them.
rt_step_answer() {
    local limit="${RT_GATE_CONTEXT_LIMIT:-10000}" step="" text body block name long="" answer
    local named="$step_file-long" given=() sizes=() k
    case "$limit" in '' | *[!0-9]*) limit=10000 ;; esac
    # The host limit is shared by every hook of the event: a reminder of a neighbour takes its part.
    limit=$((limit - 400))
    [ "$(head -1 "$step_file" 2>/dev/null)" = "$branch" ] && step="$(sed -n 2p "$step_file" 2>/dev/null)"
    text="Rules of the step «${step:-start}» come by themselves and count as loaded: nothing is to be loaded by hand."
    local head_size=${#text}
    for name in "$@"; do
        # The marker keeps the trailing newlines a substitution would cut.
        body="$(cat "$root/$rules_dir/$name/SKILL.md" 2>/dev/null && printf x)" || continue
        body="${body%x}"
        block="

=== ${rules_dir}/${name}/SKILL.md ===
${body}"
        if [ $((head_size + ${#block})) -gt "$limit" ]; then
            grep -qx "$name" "$named" 2>/dev/null && continue
            printf '%s\n' "$name" >>"$named" 2>/dev/null
            long="${long}${long:+, }${rules_dir}/${name}/SKILL.md"
        elif [ $((${#text} + ${#block})) -le "$limit" ]; then
            text="${text}${block}"
            given+=("$name")
            sizes+=("${#body}")
        fi
    done
    [ -n "$long" ] && text="${text}

Too long to come by itself, read by the tool Read: ${long}."
    [ "${#given[@]}" -gt 0 ] || [ -n "$long" ] || return 0
    answer="$(jq -cn --arg c "$text" '{hookSpecificOutput:{hookEventName:"PostToolUse",additionalContext:$c}}' 2>/dev/null)"
    [ -n "$answer" ] || return 0
    printf '%s\n' "$answer"
    [ "${#given[@]}" -gt 0 ] || return 0
    printf '%s\n' "${given[@]}" >>"$record" 2>/dev/null
    # shellcheck disable=SC1091
    . "$here/observe.sh" 2>/dev/null
    command -v rt_note >/dev/null 2>&1 || return 0
    for k in "${!given[@]}"; do
        rt_note step-deliver "res=${given[$k]}" "step=${step:-start}" "chars=${sizes[$k]}" "sid=$sid"
    done
}

rules_dir="${RT_RULES_DIR:-.claude/skills}"
rt_step_measure
case "$tool:$command" in
    Edit:* | Write:* | MultiEdit:* | NotebookEdit:* | mcp__webstorm__create_new_file:*) exit 0 ;;
    Bash:*'git mv '* | Bash:*'sed -i'* | Bash:*'tee '* | Bash:*'cat >'*) exit 0 ;;
esac

# Two calls of one message end side by side: one of them gives the rules, the other is silent.
lock="$step_file-lock"
[ -n "$(find "$lock" -prune -mmin +1 2>/dev/null)" ] && rmdir "$lock" 2>/dev/null
mkdir "$lock" 2>/dev/null || exit 0
trap 'rmdir "$lock" 2>/dev/null' EXIT
missing="$(rt_step_missing)"
# shellcheck disable=SC2086
[ -n "$missing" ] && rt_step_answer $missing
exit 0
