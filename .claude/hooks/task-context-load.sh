#!/usr/bin/env bash
# rt-kit v0.50.0 · hooks/task-context-load.sh · 6337396d980e · правится надстройкой, не здесь
# rt-hook: SessionStart startup|resume|compact|clear
# rt-start: 20 1000
# Requires: hooks/profile-check.sh, hooks/start-fit.sh, hooks/facts-flow.sh
# SessionStart: the state of unfinished work goes into the context at every start of a session.
#
# It is not held by memory for the same reason as the glossary: the plan is read before a file is
# edited, and a conversation with the owner starts with a question — and the session answers without
# knowing that the work is already half done. Here the plan and the progress arrive before the first
# reply, and the owner does not have to retell what is already written down.
#
# The plan, the progress and the grill are given as paths and «Where we stand» as text, within the
# ceiling of the part: the start output of the host has a limit.
#
# FAIL-OPEN: not a git repository, no task folder — we exit silently. The session matters more
# than the context.
# A missing command: the dispatcher says so and calls no hook.

. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/utf8.sh" 2>/dev/null || true

ROOT="${CLAUDE_PROJECT_DIR:-.}"
command -v jq >/dev/null 2>&1 || exit 0
cd "$ROOT" 2>/dev/null || exit 0
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || exit 0

# shellcheck disable=SC1091
. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/facts.sh" 2>/dev/null
# shellcheck disable=SC1091
. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/facts-flow.sh" 2>/dev/null
branch="$(rt_fact_branch)"
[ -z "$branch" ] && exit 0

# The tree profile: first the package default, and over it the project override, if there is one.
rt_hooks_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
for profile in "$rt_hooks_dir/../rt-kit/defaults/project.sh" "$rt_hooks_dir/../defaults/project.sh" "$ROOT/.claude/rt-kit/defaults/project.sh" "$ROOT/.claude/rt-kit/project.sh"; do
    # shellcheck disable=SC1090
    [ -f "$profile" ] && . "$profile" 2>/dev/null
done

# A word about a missing profile function: a hook that exited silently is indistinguishable from a
# working one. The file may not be laid out — then the former behaviour stays, the silent one.
# shellcheck disable=SC1090
[ -f "$rt_hooks_dir/profile-check.sh" ] && . "$rt_hooks_dir/profile-check.sh"
command -v rt_needs >/dev/null 2>&1 || rt_needs() { command -v "$1" >/dev/null 2>&1; }

TASKS_DIR="${RT_TASKS_DIR:-docs/tasks}"
[ -z "$TASKS_DIR" ] && exit 0

DIR="$TASKS_DIR/$branch"
PLAN="$DIR/plan.md"
PROGRESS="$DIR/progress.md"
GRILL="$DIR/grill.md"

emit() {
    jq -Rs '{hookSpecificOutput:{hookEventName:"SessionStart",additionalContext:.}}' 2>/dev/null
}

# A branch under a task without a folder — the work goes past the rule. We do not tear the session:
# a SessionStart that refuses the start leaves the owner without an agent at all, while a code edit
# will be caught by `task-flow-guard`.
if [ ! -d "$DIR" ]; then
    # The folder is missing for two different reasons, and different things have to be said about
    # them. The first — the work went past the rule. The second — the folder was taken apart by the
    # branch itself with the last commit before the PR: that is a lawful outcome, and an instruction
    # to build it again takes the session from the tail of the work back to its beginning.
    #
    # The branch history tells them apart: the folder removed by a commit of the branch after the
    # common ancestor with the main one. The progress by that minute has gone with the folder, and
    # the state is held by the PR and the session handover.
    # A folder of the working copy leaves no commit: its frozen copy tells a removed folder from one
    # never made, and the green marks of every step of the frozen plan tell taken apart from lost.
    frozen="$(git rev-parse --path-format=absolute --git-common-dir 2>/dev/null)/rt-kit/approval/$branch"
    if command -v rt_flow_field >/dev/null 2>&1 && [ "$(rt_flow_field taskFolder history)" = workcopy ] && [ -f "$frozen/plan.md" ]; then
        # Each step of the frozen plan by its number, as the engine parses it: a mark left from another
        # plan of the branch is not counted.
        counts="$(rt_frozen_steps "$(git rev-parse --show-toplevel 2>/dev/null)" "$branch")"
        green="${counts% *}" planned="${counts#* }"
        [ -n "$counts" ] || green=0 planned=0
        if [ "$planned" -gt 0 ] && [ "$green" -ge "$planned" ]; then
            printf 'WORK IS CLOSING — the task folder of the working copy is removed from disk, every step is green.\n\nThe state is held by the marks and the PR; the folder is not rebuilt. The order — skill `task-flow`, pattern `task-flow-close`.\n' | emit
        else
            printf 'THE TASK FOLDER IS LOST — %s/ is not on disk, and %s of %s steps are green.\n\nPut it back from the frozen copy of the approval, the progress written from the green marks:\n\n    node tools/task-flow-script.mjs restore\n\nA copy by a shell command is refused by guard `flow-step-guard`.\n' "$DIR" "$green" "$planned" | emit
        fi
        exit 0
    fi
    main_branch="${RT_MAIN_BRANCH:-main}"
    base="$(git merge-base "origin/${main_branch}" HEAD 2>/dev/null || git merge-base "$main_branch" HEAD 2>/dev/null)"
    dropped=''
    [ -n "$base" ] && dropped="$(git log "${base}..HEAD" --diff-filter=D --name-only --pretty=format: -- "$DIR" 2>/dev/null | head -1)"

    if [ -n "$dropped" ]; then
        {
            printf 'WORK IS CLOSING — the task folder has been taken apart by this branch.\n\n'
            printf 'The progress was removed with the folder: the state is held by the PR and the session handover.\n'
            printf 'The folder is not rebuilt. A code edit after the folder was taken apart requires restoring it\n'
            printf 'for the time of the edit and taking it apart again in the same commit. The order — skill `task-flow`,\n'
            printf 'patterns `task-flow-close` and `task-flow-archive`.\n'
        } | emit
        exit 0
    fi

    if rt_needs rt_task_branch_ok task-context-load && rt_task_branch_ok "$branch"; then
        {
            printf 'WORK WITHOUT A TASK FOLDER.\n\n'
            printf 'Branch `%s` is named after a task, and `%s/` is missing: there is nowhere to write the progress,\n' "$branch" "$DIR"
            printf 'and the next session will start by questioning the owner.\n\n'
            printf 'Build it from the template:\n\n    cp -r %s/_template %s\n\n' "$TASKS_DIR" "$DIR"
            # The folder happens to be named not by the branch name: the stages of one large task
            # go as separate branches with one shared folder. A folder named by name is the only
            # thing by which the session will find it; otherwise it reads the refusal as "there are
            # no records" and answers the owner from the code, bypassing everything decided in those
            # records.
            others="$(find "$TASKS_DIR" -mindepth 1 -maxdepth 1 -type d ! -name '_template' 2>/dev/null | LC_ALL=C sort)"
            total="$(printf '%s' "$others" | grep -c .)"
            [ "$total" -gt 5 ] && others="$(printf '%s' "$others" | head -n 5)
… and $((total - 5)) more: ls $TASKS_DIR"
            if [ -n "$others" ]; then
                printf 'The tasks directory meanwhile holds:\n\n%s\n\n' "$others"
                printf 'Stages of one task go as separate branches with a shared folder: before\n'
                printf 'concluding that there are no records, look into the folders named above.\n\n'
            fi
            # About a neighbouring resource — conditionally and by name: the package does not know
            # whether it is laid out here, and what is said unconditionally arrives in the context
            # of every session and lies about the tree all the more confidently because the tool
            # prints it itself.
            if [ -f "$rt_hooks_dir/task-flow-guard.sh" ]; then
                printf 'Until then, an application code edit is refused by guard `task-flow-guard`. The rule — skill `task-flow`.\n'
            else
                printf 'The rule — skill `task-flow`. Guard `task-flow-guard` is not in this tree: nothing refuses a code edit until then.\n'
            fi
        } | emit
    fi
    exit 0
fi

# The start output keeps within the limit of the host, so this part keeps within its ceiling: «Where we
# stand» goes as text, and the plan, the progress and the grill as paths the session reads whole.
# shellcheck disable=SC1091
. "$rt_hooks_dir/start-fit.sh" 2>/dev/null || exit 0
ceiling="$(rt_start_ceiling "${BASH_SOURCE[0]}")"
head_text="$(
    printf 'WORK STATE — folder `%s/`, written by previous sessions: the owner is not asked about it.\n' "$DIR"
    printf 'Read whole before work:'
    [ -f "$PLAN" ] && printf ' `plan.md`'
    [ -f "$PROGRESS" ] && printf ' `progress.md`'
    [ -f "$GRILL" ] && printf ' `grill.md`'
    printf ' of the folder; rule `task-flow`, pattern `task-flow-resume`.'
)"
where=""
[ -f "$PROGRESS" ] && where="$(LC_ALL=C awk '/^## (Where we stand|Где стоим)/{f=1} f&&/^## /&&!/^## (Where we stand|Где стоим)/{exit} f' "$PROGRESS")"
room=$((ceiling - $(rt_start_length "$head_text") - 2))
{
    printf '%s' "$head_text"
    [ -n "$where" ] && printf '\n\n%s' "$(rt_start_fit "$room" '«Where we stand»' "$where" "$PROGRESS")"
} | emit
