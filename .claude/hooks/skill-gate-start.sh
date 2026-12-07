#!/usr/bin/env bash
# rt-kit v0.46.0 · hooks/skill-gate-start.sh · 8f7b878cd5c1 · правится надстройкой, не здесь
# NOT a guard: it has no `rt-hook:` declaration. The rules gate sources it as the first line of its
# judgement, before the maps.
# The start requirement: on a task branch no call goes on until the rules of the beginning are loaded.
#
# The start output names the rules first, and a session still began work without them: thirty calls
# in the dark, and the rule of work conduct read only when a guard refused an edit of the task folder.
# So on a task branch the first call of any tool is refused, once, naming every missing rule; after a
# compaction the record is cleared by the re-arming and the requirement comes back.
#
# What passes: a role (it has its own context and its own brief), the main branch (work has not
# started), a call with no session id (there is no record to judge by), a load of a rule of the
# beginning, the take-down of own background, the write of the progress of the task. A branch the
# gate cannot read and a record it cannot write pass too: the gate refuses only what it can judge,
# and the fault is named by the next start.
#
# Reads the input the gate already read: `$input`, `$sid`, `$tool`. Attaches `facts-start.sh` and
# `gate-record.sh`.

rt_gate_start_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
. "$rt_gate_start_dir/facts-start.sh" 2>/dev/null || return 0 2>/dev/null
# shellcheck disable=SC1091
. "$rt_gate_start_dir/gate-record.sh" 2>/dev/null || return 0 2>/dev/null

# The tools that touch an area of the rules gate: an edit, a command line, a browser, a mockup. The
# early exit of the gate reads this list; its suite holds it equal to the tool branches of the gate, so
# a tool added to a branch and not here fails a test instead of passing the gate unjudged.
rt_gate_area_tool() {
    case "$1" in
        Edit | Write | MultiEdit | Bash | mcp__webstorm__create_new_file | mcp__webstorm__execute_terminal_command \
            | mcp__webstorm__execute_tool | mcp__claude-in-chrome__* | mcp__figma__use_figma) return 0 ;;
    esac
    return 1
}

# Whether the call loads a rule of the beginning: the tool Skill with its name, or a Read of its file.
_rt_gate_start_loads() {
    local name path rule
    case "$tool" in
        Skill)
            name="$(printf '%s' "$input" | jq -r '.tool_input.skill // empty' 2>/dev/null)"
            for rule in $1; do [ "$name" = "$rule" ] && return 0; done
            ;;
        Read)
            # A read of a part of the file is no load: only a read from its start without a limit.
            path="$(printf '%s' "$input" | jq -r 'select(.tool_input.limit == null and ((.tool_input.offset // 1) <= 1)) | .tool_input.file_path // empty' 2>/dev/null)"
            for rule in $1; do case "$path" in */"$rule"/SKILL.md) return 0 ;; esac; done
            ;;
    esac
    return 1
}

# Whether the call writes the progress of the task of the branch $1: a record of state is never refused.
_rt_gate_start_progress() {
    local path
    case "$tool" in Edit | Write | MultiEdit) ;; *) return 1 ;; esac
    path="$(printf '%s' "$input" | jq -r '.tool_input.file_path // empty' 2>/dev/null)"
    case "$path" in */"${RT_TASKS_DIR:-docs/tasks}/$1/progress.md" | "${RT_TASKS_DIR:-docs/tasks}/$1/progress.md") return 0 ;; esac
    return 1
}

# Judges the call; prints the refusal and answers 0 when the call is refused, answers 1 otherwise.
rt_gate_start() {
    local agent copy branch main root rules rule missing="" reason
    agent="$(printf '%s' "$input" | jq -r '.agent_id // empty' 2>/dev/null)"
    [ -n "$agent" ] && return 1
    [ -z "$sid" ] || [ "$sid" = nosession ] && return 1
    rt_takedown_tool "$tool" && return 1

    # The branch of the copy the call runs in, not of the copy the session started from.
    copy="$(printf '%s' "$input" | jq -r '.cwd // empty' 2>/dev/null)"
    root="${CLAUDE_PROJECT_DIR:-.}"
    branch="$(git -C "${copy:-$root}" symbolic-ref --quiet --short HEAD 2>/dev/null)"
    [ -n "$branch" ] || return 1
    main="$(rt_fact_main_branch "${copy:-$root}")"
    [ "$branch" = "$main" ] && return 1

    rules=""
    for rule in $(rt_start_rules "$root"); do rules="$rules $rule"; done
    [ -n "$rules" ] || return 1
    _rt_gate_start_loads "$rules" && return 1
    _rt_gate_start_progress "$branch" && return 1
    rt_gate_record_writable "$sid" || return 1

    for rule in $rules; do
        rt_gate_record_has "$rule" "$sid" || missing="${missing}${missing:+ and }\`$rule\`"
    done
    [ -n "$missing" ] || return 1

    reason="Refused by the start requirement: on the task branch «${branch}» no call goes on until the rules of the beginning are loaded — ${missing}. Load them by the tool Skill in one turn, then repeat the action. Every rule named is needed; every call is refused until they are loaded, and again after a compaction."
    # shellcheck disable=SC1091
    . "$rt_gate_start_dir/decide.sh" 2>/dev/null
    command -v rt_decide >/dev/null 2>&1 || return 1
    RT_DECIDE_NOTE="gate res=$(printf '%s' "$rules" | sed 's/^ //; s/ /,/g') kind=start sid=$sid why=start"
    rt_decide skill-gate.sh "?edit_code" '{"rule_loaded":"no"}' "$(jq -cn --arg r "$reason" '{reason:$r}')" PreToolUse "$input"
    return 0
}
