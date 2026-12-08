#!/usr/bin/env bash
# rt-kit v0.46.0 · hooks/plan-ask-guard.sh · 3922089ffb75 · правится надстройкой, не здесь
# rt-hook: PreToolUse AskUserQuestion|ExitPlanMode
# rt-hook-timeout: 120
# Requires: checks/task-flow-script.mjs, checks/plan-commands.mjs, checks/plan-handed.mjs, checks/plan-claims.mjs, checks/plan-proof.mjs, hooks/decide.sh, hooks/hook-input.sh, hooks/time-limit.sh
#
# The guard of the plan window. A window to the owner and the exit from the host's plan mode open only
# when the roles of the path proved, by the canonical commands, that they read the current fingerprint
# of the plan, and a window about the plan stands in the exact form.
#
# Why. On 3 December 2026 the plan of RT-3866 was rewritten after the roles read it, and the approval
# window reached the owner with five blockers, each found by one command. The judge of questions saw
# role calls in the record and did not see that they read an older text.
#
# How. The engine answers by `plan-ask-call` from the hook input: the effective plan, its fingerprint,
# the role records of the session, the mark of the branch. The refusal comes from the decision table.
#
# FAIL-CLOSED for a window about a plan and for the exit: a missing or broken engine and a run past the
# limit refuse them.
# FAIL-OPEN for any other window and for a missing input: the check judged nothing about it, and the
# next branches of the dispatcher judge the call.

RT_GUARD_NAME=plan-ask-guard
RT_GUARD_RULE=task-flow

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
. "$here/utf8.sh" 2>/dev/null || true
. "$here/hook-input.sh" 2>/dev/null || exit 0
rt_hook_read
input="$RT_HOOK_INPUT"
[ -n "$input" ] || exit 0
command -v jq >/dev/null 2>&1 || exit 0

tool="$(printf '%s' "$input" | jq -r '.tool_name // ""' 2>/dev/null)"
case "$tool" in AskUserQuestion | ExitPlanMode) ;; *) exit 0 ;; esac

# About a plan: the exit always; a window whose option carries an approval word and that names the plan.
about=no
[ "$tool" = ExitPlanMode ] && about=yes
printf '%s' "$input" | jq -e '[.tool_input.questions[]?] as $q
    | ([$q[].options[]?.label // ""] | any(test("одобр|утвер|соглас|принима|approve|accept"; "i")))
    and ([$q[] | (.question // ""), (.options[]? | (.label // ""), (.preview // ""))] | any(test("план|plan"; "i")))' >/dev/null 2>&1 && about=yes

# shellcheck disable=SC1091
. "$here/decide.sh" 2>/dev/null
broken() {
    [ "$about" = yes ] || exit 0
    command -v rt_decide >/dev/null 2>&1 || exit 0
    rt_decide plan-ask-guard.sh plan_unread '{}' "$(jq -cn --arg w "the check of the plan judged nothing: $1; the window about the plan and the exit are refused until it runs." '{why: $w}')" PreToolUse "$input"
    exit 0
}

engine="${RT_FLOW_ENGINE:-}"
root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
[ -n "$engine" ] || for candidate in "$here/../checks/task-flow-script.mjs" "$here/../../tools/task-flow-script.mjs" "$root/tools/task-flow-script.mjs"; do
    [ -f "$candidate" ] && engine="$candidate" && break
done
[ -f "$engine" ] && command -v node >/dev/null 2>&1 || broken "the engine task-flow-script.mjs or node is missing"

# The tool that hands the plan file to the owner and the handover directory come from the tree profile, read
# in a subshell: an empty tool lifts the check of the hand-off, a profile without the line keeps the default
# `SendUserFile` given here — the defaults file of the profile stands at its length limit.
eval "$(for profile in "$here/../rt-kit/defaults/project.sh" "$here/../defaults/project.sh" "${CLAUDE_PROJECT_DIR:-.}/.claude/rt-kit/defaults/project.sh" "${CLAUDE_PROJECT_DIR:-.}/.claude/rt-kit/project.sh"; do [ -f "$profile" ] && . "$profile"; done >/dev/null 2>&1; printf 'RT_PLAN_FILE_TOOL=%q RT_HANDOFF_DIR=%q' "${RT_PLAN_FILE_TOOL-SendUserFile}" "${RT_HANDOFF_DIR:-}")"
export RT_PLAN_FILE_TOOL RT_HANDOFF_DIR

# shellcheck disable=SC1091
. "$here/time-limit.sh" 2>/dev/null
command -v rt_limited >/dev/null 2>&1 || { rt_limited() { shift; "$@"; }; rt_limit_of() { printf '%s' "$3"; }; }
limit="$(rt_limit_of PreToolUse RT_PLAN_ASK_LIMIT 75)"
answer="$(printf '%s' "$input" | rt_limited "$limit" node "$engine" plan-ask-call 2>/dev/null)"
if [ $? -eq 124 ]; then
    [ "$about" = yes ] || exit 0
    rt_limit_refused PreToolUse plan-ask-guard.sh "$limit" RT_PLAN_ASK_LIMIT "$input"
    exit 0
fi
printf '%s' "$answer" | jq -e '.refuse | type == "boolean"' >/dev/null 2>&1 || broken "the engine gave no verdict"
printf '%s' "$answer" | jq -e '.refuse == true' >/dev/null 2>&1 || exit 0

command -v rt_decide >/dev/null 2>&1 || exit 0
rt_decide plan-ask-guard.sh plan_unread '{}' "$(printf '%s' "$answer" | jq -c '{why: .text}')" PreToolUse "$input"
exit 0
