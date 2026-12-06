#!/usr/bin/env bash
# rt-kit v0.45.1 · hooks/facts-start.sh · 515a9250d1a2 · правится надстройкой, не здесь
# NOT a guard: it has no `rt-hook:` declaration and hooks into no agent event.
# Facts of the start of work, shared by the start hooks and the guards that judge the first calls:
# the rules of the beginning, the name of the main branch and the tools that take down own background.
#
# It is attached by `. "$here/facts-start.sh"` and attaches nothing itself — neither `facts.sh`, nor
# the maps of the gate, nor the profile of the tree: a hook that needs one fact pays for one file.
#
# FAIL-OPEN: no git, no profile, an unreadable copy — each fact answers with what it can, and the
# main branch falls back to `main` at the end of its chain.

# The rules of the beginning the tree lays out, in their order, each once and one to a line: the rule
# of the task flow (`RT_TASK_FLOW_RULE`, `task-flow` by default), then those of `RT_START_RULES`,
# separated by spaces or commas. A rule whose SKILL.md the tree under $1 (the project directory by
# default) does not hold is left out: no gate, line or instruction demands a rule it cannot load.
rt_start_rules() {
    local flow="${RT_TASK_FLOW_RULE:-task-flow}" name seen=" " dir
    dir="${1:-${CLAUDE_PROJECT_DIR:-.}}/${RT_RULES_DIR:-.claude/skills}"
    for name in $flow $(printf '%s' "${RT_START_RULES:-}" | tr ',' ' '); do
        case "$seen" in *" $name "*) continue ;; esac
        seen="$seen$name "
        [ -f "$dir/$name/SKILL.md" ] && printf '%s\n' "$name"
    done
}

# The name of the main branch as the profile of a copy writes it: a plain value of `RT_MAIN_BRANCH`,
# read as text and never run. The default of the package (`${RT_MAIN_BRANCH:-main}`) names nothing.
_rt_profile_main() {
    local profile="$1/.claude/rt-kit/project.sh"
    [ -f "$profile" ] || return 0
    sed -nE "s/^[[:space:]]*(export[[:space:]]+)?RT_MAIN_BRANCH=[\"']?([A-Za-z0-9._/-]+)[\"']?[[:space:]]*(#.*)?$/\2/p" \
        "$profile" 2>/dev/null | tail -n 1
}

# The main branch of the copy at $1 (the current directory by default): `RT_MAIN_BRANCH` of the
# environment, then the line of the profile of that copy, then the pointer of the remote repository,
# then `origin/main`, `origin/master`, and `main` at the end. Git is asked inside that copy.
rt_fact_main_branch() {
    local dir="${1:-.}" top name candidate
    if [ -n "${RT_MAIN_BRANCH:-}" ]; then
        printf '%s' "$RT_MAIN_BRANCH"
        return 0
    fi
    top="$(git -C "$dir" rev-parse --show-toplevel 2>/dev/null)"
    if [ -n "$top" ]; then
        name="$(_rt_profile_main "$top")"
        [ -z "$name" ] && name="$(git -C "$top" symbolic-ref --quiet --short refs/remotes/origin/HEAD 2>/dev/null | sed 's#^origin/##')"
        if [ -z "$name" ]; then
            for candidate in main master; do
                if git -C "$top" show-ref --verify --quiet "refs/remotes/origin/$candidate" 2>/dev/null; then
                    name="$candidate"
                    break
                fi
            done
        fi
    fi
    printf '%s' "${name:-main}"
}

# Whether the tool $1 takes down own background: such a call passes every requirement of the start
# and every stop of the owner, before any reading. One list, read by every guard that needs it.
rt_takedown_tool() {
    case "$1" in
        TaskStop | KillShell | KillBash | CronDelete | CronList | ToolSearch | TaskOutput) return 0 ;;
    esac
    return 1
}
