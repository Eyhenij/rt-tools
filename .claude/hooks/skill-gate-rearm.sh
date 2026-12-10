#!/usr/bin/env bash
# rt-kit v0.50.0 · hooks/skill-gate-rearm.sh · ed92587e6217 · правится надстройкой, не здесь
# rt-hook: SessionStart compact|clear
# rt-start: 45 600
# Re-arming the gate. SessionStart(compact|clear).
#
# The gate remembers a loaded rule by the session id and from then on lets that area through
# silently. Context compaction and clearing take the TEXT of the rule itself out of the context but
# leave the session id as it was — without this hook the gate would keep letting through while the
# agent works from a retelling instead of the rule itself.
#
# Removing the record makes every area load its rule again.
#
# Requires: hooks/facts-start.sh
#
# FAIL-OPEN: any error passes. The hook removes a temporary file and refuses nothing.

. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/utf8.sh" 2>/dev/null || true
. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/hook-input.sh" 2>/dev/null || true

rt_hook_read
input="$RT_HOOK_INPUT"
[ -z "$input" ] && exit 0

sid="$(printf '%s' "$input" | jq -r '.session_id // empty' 2>/dev/null)"
[ -z "$sid" ] && exit 0

# A role compacts under its session's id, but its loads stand under its own id (`agent_id`, or its journal `subagents/agent-<id>.jsonl`): only its record is re-armed.
agent="$(printf '%s' "$input" | jq -r '.agent_id // (.transcript_path // "" | select(test("/subagents/agent-[^/]*\\.jsonl$")) | split("/") | last | ltrimstr("agent-") | rtrimstr(".jsonl")) // empty' 2>/dev/null)"
record="${TMPDIR:-/tmp}/claude-skill-gate/${agent:-$sid}.loaded"

# The names the session had loaded are read before the record is removed. The gate asks for one rule
# per refusal, and a session that does not know which rules it had loaded meets them one refusal at
# a time: one edit after a compaction went through six refusals in a row. An empty or missing record
# gives no names, and the line stays as it was.
#
# The gate puts a rule within the host limit into the session itself at the next edit of its area,
# so only the rules longer than the limit are named: asking to load the rest in one turn is the
# round the delivery removed.
# shellcheck disable=SC1091
. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/facts.sh" 2>/dev/null
over=""
if [ -s "$record" ]; then
    while IFS= read -r name; do
        [ -z "$name" ] && continue
        name="${name##*:}"
        case ", $over, " in *", $name, "*) continue ;; esac
        command -v rt_fact_rule_deliverable >/dev/null 2>&1 && rt_fact_rule_deliverable "$name" "$sid" && continue
        [ -f "${CLAUDE_PROJECT_DIR:-.}/${RT_RULES_DIR:-.claude/skills}/$name/SKILL.md" ] || continue
        over="${over}${over:+, }${name}"
    done < "$record"
fi

rm -f "$record" "${record%.loaded}.step-long" 2>/dev/null

# The re-arming is told to the session in words.
#
# A silent re-arming reads as breakage: the compaction summary says the rules were already loaded,
# the gate answers that they were not — and the session spends a turn finding out which of the two
# is right. A turn was spent that way four times in one session. The line removes the contradiction:
# the rule text is no longer in the context, which is why it is asked for again.
context="The rules gate is armed anew: the compaction took the rule texts out. A rule within the host limit comes back by itself at the next edit of its area; past the limit together the gate delivers as many as fit and refuses the rest by name. The rules of the grill and of a plan are the exception: those that have not come are read by the tool Skill first."

# The rules of the beginning go first: they come with the first call after the compaction, and a
# session that loads them by hand pays for the same text twice.
start=""
if [ -z "$agent" ] && . "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/facts-start.sh" 2>/dev/null; then
    for name in $(rt_start_rules); do
        start="${start}${start:+ and }\`$name\`"
    done
fi
[ -n "$start" ] && context="On a task branch ${start} and the rules of the step come by themselves with the first call: load none of them by hand, begin with a read. ${context}"
if [ -n "$over" ]; then
    context="${context} Over the host limit, so not delivered: ${over}. Load these by the tool Skill before the first edit of their area."
fi

jq -n --arg c "$context" '{hookSpecificOutput:{hookEventName:"SessionStart",additionalContext:$c}}' 2>/dev/null

exit 0
