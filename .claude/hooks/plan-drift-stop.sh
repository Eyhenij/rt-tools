#!/usr/bin/env bash
# rt-kit v0.48.0 · hooks/plan-drift-stop.sh · b3a13aa4b41f · правится надстройкой, не здесь
# rt-hook: Stop
# Requires: checks/task-flow-script.mjs, checks/plan-drift.mjs, checks/plan-epic.mjs, hooks/decide.sh, hooks/hook-input.sh, hooks/time-limit.sh
#
# The check of the branch against its approved plan at the end of a turn. Every file of the branch outside
# the service directories is named by the plan of its task: by the footprint, the Modules row or a line
# «Файл добавлен» of the progress. An epic branch takes code only by the merge of a task that kept to its plan.
#
# Why. The plan of RT-3887 named 34 of the 56 files its change touched: the owner approved one text and
# got another, and nothing between the approval and the push compared the two.
#
# How. The engine answers by `plan-drift-call`: the files of the branch against the plan of the plan commit,
# its revisions, the approval mark and the budget. The refusal comes from the decision table.
#
# FAIL-CLOSED for a branch the engine judged: a broken engine or a run past the limit refuses the end of the turn.
# FAIL-OPEN for a missing input, jq, node or engine: nothing was judged, and the push set judges the
# branch again by the same command before it leaves the machine.

RT_GUARD_NAME=plan-drift-stop
RT_GUARD_RULE=task-flow

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
. "$here/utf8.sh" 2>/dev/null || true
. "$here/hook-input.sh" 2>/dev/null || exit 0
rt_hook_read
input="$RT_HOOK_INPUT"
[ -n "$input" ] || exit 0
command -v jq >/dev/null 2>&1 || exit 0
command -v node >/dev/null 2>&1 || exit 0

engine="${RT_FLOW_ENGINE:-}"
root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
[ -n "$engine" ] || for candidate in "$here/../checks/task-flow-script.mjs" "$here/../../tools/task-flow-script.mjs" "$root/tools/task-flow-script.mjs"; do
    [ -f "$candidate" ] && engine="$candidate" && break
done
[ -f "$engine" ] || exit 0

# shellcheck disable=SC1091
. "$here/decide.sh" 2>/dev/null
# shellcheck disable=SC1091
. "$here/time-limit.sh" 2>/dev/null
command -v rt_limited >/dev/null 2>&1 || { rt_limited() { shift; "$@"; }; rt_limit_of() { printf '%s' "$3"; }; }
limit="$(rt_limit_of Stop RT_PLAN_DRIFT_LIMIT 60)"
answer="$(cd "$root" && rt_limited "$limit" node "$engine" plan-drift-call 2>/dev/null)"
if [ $? -eq 124 ]; then
    rt_limit_refused Stop plan-drift-stop.sh "$limit" RT_PLAN_DRIFT_LIMIT "$input"
    exit 0
fi
answer="$(printf '%s\n' "$answer" | tail -1)"
printf '%s' "$answer" | jq -e '.refuse | type == "boolean"' >/dev/null 2>&1 ||
    answer="$(jq -cn '{refuse: true, text: "plan-drift-call gave no verdict: the check of the branch judged nothing."}')"
# A repeated stop with the refusal this hook gave last is released and written to the journal, as
# `rt_refusal_answer` does: a hold past it locks the turn with no move left. Another refusal is given
# first, and a clean answer forgets the last one. The push stays refused. The last refusal is kept per
# session: copies of one repository share the common directory of git.
common="$(git -C "$root" rev-parse --path-format=absolute --git-common-dir 2>/dev/null)"
last="$common/rt-kit/plan-drift-stop/$(printf '%s' "$input" | jq -r '.session_id // "none"' | tr -cd 'A-Za-z0-9_-').last"
printf '%s' "$answer" | jq -e '.refuse == true' >/dev/null 2>&1 || { rm -f "$last"; exit 0; }
key="$(printf '%s' "$answer" | jq -r '.text' | cksum | cut -d' ' -f1)"
if [ -n "$common" ] && printf '%s' "$input" | jq -e '.stop_hook_active == true' >/dev/null 2>&1 && [ "$(cat "$last" 2>/dev/null)" = "$key" ]; then
    command -v rt_refusal_journal >/dev/null 2>&1 && rt_refusal_journal "plan-drift-stop: the repeated stop is released — $(printf '%s' "$answer" | jq -r '.text')"
    exit 0
fi
[ -n "$common" ] && mkdir -p "${last%/*}" && printf '%s' "$key" >"$last"
command -v rt_decide >/dev/null 2>&1 || exit 0
rt_decide plan-drift-stop.sh plan_drift '{}' "$(printf '%s' "$answer" | jq -c '{why: .text}')" Stop "$input"
exit 0
