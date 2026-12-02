#!/usr/bin/env bash
# rt-kit v0.43.0 · hooks/after-plan-ask-guard.sh · cd3b0a910771 · правится надстройкой, не здесь
# rt-hook: PreToolUse AskUserQuestion
# Requires: checks/task-flow-script.mjs, checks/fork.mjs, hooks/decide.sh, hooks/hook-input.sh, hooks/time-limit.sh
#
# The guard of questions after the plan. By day, once the plan of the branch is approved, a window
# asking the owner is refused, and the refusal hands every question of the window to the fork decider
# with a ready call: the question and the options filled in, the sign and the cost left to the executor.
#
# Why. On 2 December 2026 the owner asked that after planning nothing is asked of him: every question
# is settled at planning. That day two tasks brought him six windows after their plans were approved.
#
# How. The engine answers by `ask-call`: the plan of the branch is approved and no night runs. The night
# guard judges the night. An engine that outlives its limit judged nothing, and the window passes.
#
# FAIL-OPEN: no input, no engine or a broken one — the call passes. A false refusal would lock the
# conversation while the owner plans.
# With node or jq missing this hook passes. The dispatcher refuses a missing command first.

RT_GUARD_NAME=after-plan-ask-guard
RT_GUARD_RULE=task-flow-owner

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
. "$here/utf8.sh" 2>/dev/null || true
. "$here/hook-input.sh" 2>/dev/null || exit 0
rt_hook_read
input="$RT_HOOK_INPUT"
[ -n "$input" ] || exit 0
command -v jq >/dev/null 2>&1 && command -v node >/dev/null 2>&1 || exit 0
[ "$(printf '%s' "$input" | jq -r '.tool_name // ""' 2>/dev/null)" = AskUserQuestion ] || exit 0

root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
# The branch is judged where the session works: a second working copy of the same repository has a
# branch of its own. Any other directory — outside the repository, another one, unreadable — is not it.
copy="$(printf '%s' "$input" | jq -r '.cwd // ""' 2>/dev/null)"
common() { git -C "$1" rev-parse --path-format=absolute --git-common-dir 2>/dev/null; }
[ -n "$copy" ] && [ "$(common "$copy")" = "$(common "$root")" ] || copy="$root"
engine="${RT_FLOW_ENGINE:-}"
[ -n "$engine" ] || for candidate in "$here/../checks/task-flow-script.mjs" "$here/../../tools/task-flow-script.mjs" "$root/tools/task-flow-script.mjs"; do
    [ -f "$candidate" ] && engine="$candidate" && break
done
[ -f "$engine" ] || exit 0
# shellcheck disable=SC1091
command -v rt_limited >/dev/null 2>&1 || . "$here/time-limit.sh" 2>/dev/null
command -v rt_limited >/dev/null 2>&1 || rt_limited() { shift; "$@"; }
answer="$(printf '%s' "$input" | (cd "$copy" && rt_limited 10 node "$engine" ask-call 2>/dev/null))" || exit 0
printf '%s' "$answer" | jq -e '.refuse == true' >/dev/null 2>&1 || exit 0

# One ready call of the decider per question of the window, quoted for the shell.
forks="$(printf '%s' "$input" | jq -r '[.tool_input.questions // [] | .[]
    | "node tools/fork.mjs --question " + (.question // "" | @sh)
      + ([.options // [] | .[] | " --option " + (.label // "" | @sh)] | join(""))
      + " (--reversible | --kind irreversible|outward|payment)"
      + ([.options // [] | .[] | " --undo " + ((.label // "") + "=<minutes>" | @sh)] | join(""))] | join("; ")' 2>/dev/null)"
[ -n "$forks" ] || forks="node tools/fork.mjs --question <question> --option <a> --option <b> (--reversible | --kind irreversible|outward|payment) --undo '<a>=<minutes>' --undo '<b>=<minutes>'"

# shellcheck disable=SC1091
. "$here/decide.sh" 2>/dev/null
command -v rt_decide >/dev/null 2>&1 || exit 0
rt_decide after-plan-ask-guard.sh ask_after_plan '{}' "$(jq -cn --arg forks "$forks" '{forks: $forks}')" PreToolUse "$input"
exit 0
