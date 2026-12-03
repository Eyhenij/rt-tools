#!/usr/bin/env bash
# rt-kit v0.43.0 · hooks/git-guard-delivery-rerun.sh · 88d35c08e970 · правится надстройкой, не здесь
# The rerun of the done steps before a PR opens, for the delivery guard. NOT a guard: it has no
# `rt-hook:` declaration and hooks into no agent event. The delivery guard sources it and calls
# `rt_delivery_rerun` on a PR opening, before it names what is unmet.
#
# Only the engine marks a step done, and the work-conduct guard refuses a hand mark. A script that
# writes the done mark and a step mark past both is caught here: every step the progress marks done
# is measured once more, whatever mark lies on disk, and a step that does not match keeps the PR
# closed. The engine puts a taken-apart task folder back from the history for the run.
#
# FAIL-OPEN: no engine, a branch with no plan or a plan with no checks — nothing is judged.
# A missing command: the dispatcher refuses first; called past it, this hook passes.
#
# Requires: hooks/facts.sh

rt_delivery_rerun() {
    command -v node >/dev/null 2>&1 || return 0
    local engine="" candidate out code
    for candidate in "$rt_hooks_dir/../checks/task-flow-script.mjs" "${CLAUDE_PROJECT_DIR:-.}/tools/task-flow-script.mjs"; do
        [ -f "$candidate" ] && engine="$candidate" && break
    done
    [ -n "$engine" ] || return 0
    local dir="${root:-${CLAUDE_PROJECT_DIR:-.}}" pinned run_path="$PATH"
    # The checks run on the node the tree pins in .nvmrc, as they ran when measured: the session may
    # carry another default, and a tree with an engines field refuses it. The same function names the
    # directory for the push set.
    # shellcheck disable=SC1091
    command -v rt_node_pinned_dir >/dev/null 2>&1 || { [ -f "$rt_hooks_dir/facts.sh" ] && . "$rt_hooks_dir/facts.sh" 2>/dev/null; }
    command -v rt_node_pinned_dir >/dev/null 2>&1 && pinned="$(rt_node_pinned_dir "$dir")"
    [ -n "$pinned" ] && run_path="$pinned:$PATH"
    out="$(cd "$dir" && PATH="$run_path" node "$engine" step --done --pr 2>&1)"
    code=$?
    [ "$code" -eq 0 ] && return 0
    # The move names the steps by their numbers: a line of a step begins with it and does not end matched.
    local steps move
    steps="$(printf '%s\n' "$out" | awk '/^[0-9]+\.[0-9]+ / && !/· совпало$/ { printf "%s`node tools/task-flow-script.mjs step %s`", (n++ ? ", " : ""), $1 }')"
    move="Fix what each step measures and run $steps again: it marks the step done when the check matches."
    # No unmatched step: a live run holds the folder, or a check changed a tracked file — the lines say which.
    [ -n "$steps" ] || move="The lines above name the cause: do what they say, then open the PR again."
    printf '%s' "$out" | grep -q 'git revert --no-edit' &&
        move="$move The task folder is taken apart: the command puts it back for the run, and a fix that lies in the folder takes the move the engine named above."
    # A folder of the working copy comes back from its frozen copy, never from the history.
    printf '%s' "$out" | grep -q 'engine command `restore`' &&
        move="$move The task folder is not on disk: the command puts its frozen copy back for the run, and a fix that lies in the folder needs \`node tools/task-flow-script.mjs restore\` first."
    unmet steps_remeasured no "the done steps of the plan were measured once more before the PR, and not every one matched:
$(printf '%s\n' "$out" | sed 's/^/    /')
$move"
}
