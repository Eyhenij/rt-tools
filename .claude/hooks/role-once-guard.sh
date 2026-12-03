#!/usr/bin/env bash
# rt-kit v0.43.0 · hooks/role-once-guard.sh · 1247eddd305d · правится надстройкой, не здесь
# rt-hook: PreToolUse Agent|Task
# Requires: hooks/hook-input.sh, hooks/decide.sh, hooks/utf8.sh
#
# The guard of one instance per role. A second launch of a role that has a file in the agents
# directory is refused while the session holds an instance of that role for the same task that the
# host can still continue — a finished one too: the host keeps it for `SendMessage`. The refusal
# names the instance, and the next review goes to it with only what changed.
#
# Why. On 3 December 2026 one plan of RT-3887 cost 176 launches of roles over 23 rounds, 168 of them
# repeats on the same branch: every round started each role anew, and every new instance read the whole tree again and found new trifles. The
# owner: «Я запрещаю тебе вызывать каждый раз свежие роли и пихать в них новый контекст.»
#
# WHAT IS HELD. A role with a file `<agents>/<role>.md`. A built-in type of the host — `Explore`,
# `general-purpose`, `Plan`, `claude`, `fork` — has no file and passes.
#
# WHAT LETS A NEW LAUNCH THROUGH.
#   - No earlier launch of the role in the record of the session.
#   - The host can no longer continue the earlier instance: its launch result says
#     `canContinueAgent: false`, or a `SendMessage` to it came back as an error.
#   - Another task: the earlier launch was made on a branch of another task. The host writes the
#     branch into every line of the record; a branch with a task key is judged by the key, any other
#     by its whole name.
#   - A call made inside a subagent: the input carries `agent_id`, and the record is not its own.
#
# FAIL-OPEN: no input, no record, no `jq` — the call passes. A missing command: the dispatcher
# refuses first; called past it, this hook passes.

RT_GUARD_NAME=role-once-guard
RT_GUARD_RULE=turn-conduct

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
. "$here/utf8.sh" 2>/dev/null || true
. "$here/hook-input.sh" 2>/dev/null || exit 0
rt_hook_read
input="$RT_HOOK_INPUT"
[ -n "$input" ] || exit 0
command -v jq >/dev/null 2>&1 || exit 0

fields="$(printf '%s' "$input" | jq -r '[.tool_name // "", .tool_input.subagent_type // "", .transcript_path // "", .agent_id // ""] | join("\u001f")' 2>/dev/null)"
IFS=$'\x1f' read -r -d '' tool role record inside <<<"$fields"
inside="${inside%$'\n'}"
case "$tool" in Agent | Task) ;; *) exit 0 ;; esac
[ -n "$role" ] && [ -z "$inside" ] && [ -f "$record" ] || exit 0

root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
agents="$(jq -r '.layout.agents // ".claude/agents"' "$root/.claude/rt-kit.json" 2>/dev/null)"
[ -n "$agents" ] && [ "$agents" != null ] || agents=.claude/agents
[ -f "$root/$agents/$role.md" ] || exit 0

# The branch of the call: the working directory of the call first, the host's own field of the last
# line of the record where git answers nothing.
branch="$(git -C "$(printf '%s' "$input" | jq -r '.cwd // empty' 2>/dev/null)" branch --show-current 2>/dev/null)"
[ -n "$branch" ] || branch="$(tail -n 200 "$record" 2>/dev/null | jq -r '.gitBranch // empty' 2>/dev/null | tail -n 1)"
# A detached head names no task: launches made during a rebase would all share the task «HEAD».
case "$branch" in '' | HEAD) exit 0 ;; esac

# The instance of the role launched on the same task that the host can continue, or nothing. The record is filtered by
# fixed strings first: it grows to tens of megabytes, and only the lines of launches, their results
# and the messages to instances matter. The task of a launch is the branch the host wrote into its
# line, cut to the task key where the branch carries one: the description is the executor's word,
# and a word is no boundary. An earlier call of the same role in the same message of the model holds
# the role as well while its result has not come: the call itself is found by its `tool_use_id`, its
# neighbours by the id of the message. A host that gives no `tool_use_id` is not judged on that.
rt_role_instance() {
    grep -F -e '"name":"Agent"' -e '"name":"Task"' -e '"agentId"' -e '"name":"SendMessage"' \
        -e '"is_error":true' -e '"success":false' "$record" 2>/dev/null |
        jq -rs --arg role "$role" --arg branch "$branch" --arg self "$(printf '%s' "$input" | jq -r '.tool_use_id // empty')" \
            "$RT_ROLE_PROGRAM" 2>/dev/null
}

# shellcheck disable=SC2016
RT_ROLE_PROGRAM='
def task($b): (($b // "") | (capture("^(?<k>[A-Z][A-Z0-9]*-[0-9]+)") | .k) // .);
def uses: [to_entries[] | .key as $at | .value.gitBranch as $g | .value.message.id as $m
    | .value.message.content? | arrays | to_entries[] | .key as $pos | .value
    | select(.type? == "tool_use") | . + {branch: $g, mid: $m, at: ($at * 1000 + $pos)}];
def results: [.[] | select(.message.content? | arrays) as $l | $l.message.content[]
    | select(.type? == "tool_result") | {id: .tool_use_id, error: (.is_error == true), tu: $l.toolUseResult}];
(uses | group_by(.id) | map(.[0]) | sort_by(.at)) as $u
| results as $r
| ([$r[] | {key: .id, value: .}] | from_entries) as $answer
| [$u[] | select((.name == "Agent" or .name == "Task") and .input.subagent_type? == $role and task(.branch) == task($branch))] as $same
| ([$u[] | select(.name == "SendMessage") | {to: .input.to, bad: (($answer[.id] // null) as $a | $a != null and ($a.error or $a.tu.success? == false))}]
   | group_by(.to) | map(select(last.bad) | .[0].to)) as $dead
| [$same[] | ($answer[.id].tu // null) as $res | select($res.agentId? != null)
    | select($res.canContinueAgent != false and (($dead | index($res.agentId)) | not))
    | $res.agentId] as $held
| ([$u[] | select(.id == $self)] | first // null) as $me
| [$same[] | select($me != null and $me.mid != null and .mid == $me.mid and .at < $me.at and $answer[.id] == null)] as $pending
| if ($held | length) > 0 then $held | last
  elif ($pending | length) > 0 then "the instance the earlier call of this message starts, once its id comes"
  else empty end'

instance="$(rt_role_instance)"
[ -n "$instance" ] || exit 0

# shellcheck disable=SC1091
. "$here/decide.sh" 2>/dev/null
command -v rt_decide >/dev/null 2>&1 || exit 0
rt_decide role-once-guard.sh role_relaunch '{}' "$(jq -cn --arg r "$role" --arg i "$instance" '{role: $r, instance: $i}')" PreToolUse "$input"
exit 0
