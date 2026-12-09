#!/usr/bin/env bash
# rt-kit v0.49.0 · hooks/push-ahead-edit-guard.sh · 2d323da0a1ea · правится надстройкой, не здесь
# rt-hook: PreToolUse Edit|MultiEdit|Write|NotebookEdit|mcp__webstorm__create_new_file
# Requires: hooks/deny-tail.sh, hooks/decide.sh, hooks/push-ahead-run.sh, hooks/hook-input.sh
# Guard of the copy under the run ahead: an edit of a path inside this copy is refused while the set
# run ahead of its push is alive.
#
# The set looks at the copy between its steps. An edit made under it is seen after the step, the run
# ends «not judged» with the code 101, and the whole set runs again: on one task an edit of the
# progress under a running set had to be put back by hand. The handover of the session already keeps
# its hands off the copy while the set runs; the executor's own edit passed.
#
# WHAT IS JUDGED. The tools that write a file: Edit, MultiEdit, Write, NotebookEdit and the file creation
# of WebStorm. A path inside a working copy is refused while the number in that copy's git directory
# names a live process of the set — the test of `rt_push_ahead_running`, the same the handover asks. A
# path the set does not count passes: outside any copy, ignored by git, or in the record of observations.
# A write by a shell command is not judged here: the set ends «not judged» on it by the code 101.
#
# FAIL-OPEN: broken input, a foreign tool, no git, no helper, no live set — the edit is ALLOWED.
# A missing command: the dispatcher refuses first; called past it, this hook passes.

RT_GUARD_NAME=push-ahead-edit-guard
RT_GUARD_RULE=git-workflow-push

. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/utf8.sh" 2>/dev/null || true
. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/hook-input.sh" 2>/dev/null || true

rt_hook_read
input="$RT_HOOK_INPUT"
[ -z "$input" ] && exit 0
command -v jq >/dev/null 2>&1 || exit 0

case "$(rt_hook_tool)" in
    Edit | MultiEdit | Write | NotebookEdit | mcp__webstorm__create_new_file) ;;
    *) exit 0 ;;
esac
path="$(printf '%s' "$input" | jq -r '.tool_input.file_path // .tool_input.notebook_path // .tool_input.pathInProject // empty' 2>/dev/null)"
[ -z "$path" ] && exit 0

rt_hooks_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
. "$rt_hooks_dir/push-ahead-run.sh" 2>/dev/null || exit 0
command -v rt_push_ahead_running >/dev/null 2>&1 || exit 0

# The path made whole: a relative one is read from the session's copy, the way the host gives it. A file
# that does not exist yet is judged by its directory, the nearest one that does, links resolved.
root="${CLAUDE_PROJECT_DIR:-$(printf '%s' "$input" | jq -r '.cwd // empty' 2>/dev/null)}"
case "$path" in /*) ;; *) path="${root:-$PWD}/$path" ;; esac
dir="$(dirname "$path")"
rest="$(basename "$path")"
while [ ! -d "$dir" ] && [ "$dir" != / ]; do
    rest="$(basename "$dir")/$rest"
    dir="$(dirname "$dir")"
done
dir="$(cd "$dir" 2>/dev/null && pwd -P)" || exit 0

# The copy is the one that holds the path, not the session's: a second working copy runs a set of its
# own, and an edit there ends that set «not judged» the same way.
top="$(git -C "$dir" rev-parse --show-toplevel 2>/dev/null)" || exit 0
top="$(cd "$top" 2>/dev/null && pwd -P)" || exit 0
full="$dir/$rest"
case "$full" in "$top"/*) ;; *) exit 0 ;; esac
relative="${full#"$top"/}"

# The live set over that copy: its number, or nothing.
set_running() {
    rt_push_ahead_running "$top"
}
pid="$(set_running)" || exit 0
[ -z "$pid" ] && exit 0

case "$relative" in .claude/rt-kit/observations/*) exit 0 ;; esac
git -C "$top" check-ignore -q -- "$relative" 2>/dev/null && exit 0

# shellcheck disable=SC1091
. "$rt_hooks_dir/decide.sh" 2>/dev/null
command -v rt_decide >/dev/null 2>&1 || exit 0
rt_decide push-ahead-edit-guard.sh edit_under_set '{"push_ahead_running":"yes"}' \
    "$(jq -cn --arg p "$relative" --arg n "$pid" '{path:$p, pid:$n}')" PreToolUse "$input"
exit 0
