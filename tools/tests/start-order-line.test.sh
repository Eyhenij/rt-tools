#!/usr/bin/env bash
# The scenarios of the order line of this tree: the first line of `CLAUDE.md` names the rules of the
# beginning the settings declare, and the pattern of the package describes where a tree declares them.
#
# The start output of the package names the rules first only in a session the hooks reach; the line
# of `CLAUDE.md` reaches every session. A rule added to `RT_START_RULES` and left out of that line
# would leave the two texts saying different things about the start.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

echo "the order line"

ROOT="$(cd "$TOOLS/.." && pwd)"

# The rules of the beginning of this tree: `task-flow`, then the names of `RT_START_RULES`.
want="task-flow $(jq -r '.env.RT_START_RULES // empty' "$ROOT/.claude/settings.json" 2>/dev/null)"
missing=""
# The first paragraph after the heading, joined into one line: the order is wrapped at the width of the text.
first="$(awk '/^#/ && !seen { next } /^$/ { if (seen) exit; next } { seen = 1; printf "%s ", $0 }' "$ROOT/CLAUDE.md")"
for rule in $want; do
    printf '%s' "$first" | grep -q "\`$rule\`" || missing="$missing $rule"
done
report "SC-AK-2386 — the first line of CLAUDE.md names every rule of the beginning" "${missing:-none}" none
report "SC-AK-2386 — the first line of CLAUDE.md orders them before any other call" \
    "$(printf '%s' "$first" | grep -c 'before any other call')" 1
report "SC-AK-2386 — the pattern of the package names RT_START_RULES" \
    "$(grep -c 'RT_START_RULES' "$ROOT/projects/agent-kit/assets/skills/agent-kit-extend.md")" 1

suite_result "start-order-line"
