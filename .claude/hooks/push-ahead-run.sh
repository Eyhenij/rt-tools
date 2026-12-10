#!/usr/bin/env bash
# rt-kit v0.51.0 · hooks/push-ahead-run.sh · da7253357c20 · правится надстройкой, не здесь
# The number of a running set run ahead of the push, and whether that set is alive.
#
# NOT a guard: it has no `rt-hook:` declaration and hooks into no agent event. Three hooks source it:
# the set that writes the number (`git-guard-push-ahead.sh`), the handover that keeps its hands off
# the copy while the set runs (`handoff-write.sh`), and the guard that refuses an edit of the copy
# under the set (`push-ahead-edit-guard.sh`). The name of the file lives here alone: a reader with a
# copy of it breaks silently when it changes.
#
# FAIL-OPEN: no git, no file, a number that is not a number or names another process — no live set.

# The file of the number, in the git directory of the copy `$1` (the current one by default). It is
# the directory of the working copy, not the shared one: each copy runs a set of its own.
rt_push_ahead_mark() {
    local dir
    dir="$(git -C "${1:-.}" rev-parse --absolute-git-dir 2>/dev/null)" || return 1
    printf '%s/rt-push-ahead.pid\n' "$dir"
}

# Whether a set run ahead of the copy `$1` is alive; prints its number when it is. A number left by a
# killed set may belong to another process by now, so the command of the process is asked too.
rt_push_ahead_running() {
    local mark pid
    mark="$(rt_push_ahead_mark "${1:-.}")" || return 1
    pid="$(head -1 "$mark" 2>/dev/null)"
    case "$pid" in '' | *[!0-9]*) return 1 ;; esac
    ps -p "$pid" -o command= 2>/dev/null | grep -q 'git-guard-push-ahead' || return 1
    printf '%s\n' "$pid"
}
