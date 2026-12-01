#!/usr/bin/env bash
# rt-kit v0.42.3 · hooks/night-ask-guard.sh · f0fec99b8029 · правится надстройкой, не здесь
# rt-hook: PreToolUse AskUserQuestion
# Requires: checks/task-flow-script.mjs, hooks/decide.sh, hooks/hook-input.sh
#
# The guard of questions at night. While the night runs by the newest morning list, a window asking the
# owner is refused: nobody answers it until morning. The refusal names the default instead.
#
# Why. On 23 November 2026, under an order to work without questions, the executor asked the owner five
# times. The one check before a question was a model that did not know the night, and a text of a rule
# stops no call.
#
# How. The engine answers by `night-call` whether the question is refused: the night of the measurer,
# whatever the list says about the end of its work, and for a night declared by words a record that
# holds a word of the owner. The handover directory of the tree profile goes to the engine.
#
# FAIL-OPEN: no input, no jq, node or perl, a broken engine or one past 10 seconds — the question
# passes. A false refusal would lock the conversation with an owner who is back.

RT_GUARD_NAME=night-ask-guard
RT_GUARD_RULE=autonomous-work

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
. "$here/utf8.sh" 2>/dev/null || true
. "$here/hook-input.sh" 2>/dev/null || exit 0
rt_hook_read
input="$RT_HOOK_INPUT"
[ -n "$input" ] || exit 0
command -v jq >/dev/null 2>&1 || exit 0
[ "$(printf '%s' "$input" | jq -r '.tool_name // ""' 2>/dev/null)" = AskUserQuestion ] || exit 0

# The profile assigns the handover directory without `export`, and the engine reads the morning list
# there. Read in a subshell: no other setting of the profile reaches the engine.
RT_HANDOFF_DIR="$(for profile in "$here/../rt-kit/defaults/project.sh" "$here/../defaults/project.sh" "${CLAUDE_PROJECT_DIR:-.}/.claude/rt-kit/defaults/project.sh" "${CLAUDE_PROJECT_DIR:-.}/.claude/rt-kit/project.sh"; do [ -f "$profile" ] && . "$profile"; done >/dev/null 2>&1; printf '%s' "${RT_HANDOFF_DIR:-}")"
export RT_HANDOFF_DIR

# The answer of the engine on the call: one JSON line, nothing where it cannot be asked.
night_refusal() {
    local engine="${RT_FLOW_ENGINE:-}" root="${CLAUDE_PROJECT_DIR:-$(pwd)}" candidate
    [ -n "$engine" ] || for candidate in "$here/../checks/task-flow-script.mjs" "$here/../../tools/task-flow-script.mjs" "$root/tools/task-flow-script.mjs"; do
        [ -f "$candidate" ] && engine="$candidate" && break
    done
    [ -f "$engine" ] && command -v node >/dev/null 2>&1 && command -v perl >/dev/null 2>&1 || return 0
    printf '%s' "$input" | perl -e 'alarm shift; exec @ARGV' "${RT_NIGHT_CALL_LIMIT:-10}" node "$engine" night-call 2>/dev/null
}

answer="$(night_refusal)"
printf '%s' "$answer" | jq -e '.refuse == true' >/dev/null 2>&1 || exit 0

# shellcheck disable=SC1091
. "$here/decide.sh" 2>/dev/null
command -v rt_decide >/dev/null 2>&1 || exit 0
rt_decide night-ask-guard.sh night_ask '{}' "$(printf '%s' "$answer" | jq -c '{list: .list, end: .end}')" PreToolUse "$input"
exit 0
