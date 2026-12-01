#!/usr/bin/env bash
# rt-kit v0.42.4 · hooks/night-ask-guard.sh · 3ab7f84d617d · правится надстройкой, не здесь
# rt-hook: PreToolUse AskUserQuestion|EnterPlanMode
# Requires: checks/task-flow-script.mjs, hooks/decide.sh, hooks/hook-input.sh, hooks/night-call.sh
#
# The guard of questions at night. While the night runs by the newest morning list, a window asking the
# owner is refused: nobody answers it until morning. The refusal names the default instead. The entry
# into the plan mode of the host is refused too: the mode is left only through its approval window.
#
# Why. On 23 November 2026, under an order to work without questions, the executor asked the owner five
# times. The one check before a question was a model that did not know the night, and a text of a rule
# stops no call.
#
# How. The engine answers by `night-call` whether the call is refused: the night of the measurer,
# whatever the list says about the end of its work, and for a night declared by words a record that
# holds a word of the owner. The helper `night-call.sh` asks it.
#
# FAIL-OPEN: no input, no jq, node or perl, a broken engine or one past 10 seconds — the call passes.
# A false refusal would lock the conversation with an owner who is back.

RT_GUARD_NAME=night-ask-guard
RT_GUARD_RULE=autonomous-work

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
. "$here/utf8.sh" 2>/dev/null || true
. "$here/hook-input.sh" 2>/dev/null || exit 0
rt_hook_read
input="$RT_HOOK_INPUT"
[ -n "$input" ] || exit 0
command -v jq >/dev/null 2>&1 || exit 0

# The action of the table by the tool of the call; any other tool is not judged.
night_action() {
    case "$(printf '%s' "$1" | jq -r '.tool_name // ""' 2>/dev/null)" in
        AskUserQuestion) echo night_ask ;;
        EnterPlanMode) echo night_plan_mode ;;
        *) return 1 ;;
    esac
}
action="$(night_action "$input")" || exit 0

# shellcheck disable=SC1091
. "$here/night-call.sh" 2>/dev/null || exit 0
answer="$(rt_night_call "$input")" || exit 0

# shellcheck disable=SC1091
. "$here/decide.sh" 2>/dev/null
command -v rt_decide >/dev/null 2>&1 || exit 0
rt_decide night-ask-guard.sh "$action" '{}' "$(printf '%s' "$answer" | jq -c '{list: .list, end: .end}')" PreToolUse "$input"
exit 0
