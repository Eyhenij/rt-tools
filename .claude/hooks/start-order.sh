#!/usr/bin/env bash
# rt-kit v0.50.0 · hooks/start-order.sh · 3eb216556b09 · правится надстройкой, не здесь
# rt-hook: SessionStart startup|resume|compact|clear
# rt-start: 10 500
# Requires: hooks/facts-start.sh, hooks/gate-record.sh, hooks/start-fit.sh
# SessionStart: the order line, the first line of the start output.
#
# The start output of a tree is long, and the host keeps only its head in sight when it runs past
# its limit; a session that read the laws and the glossary first began work without the rules of the
# beginning. So the first line names them: on a task branch they come by themselves with the first
# call, on the main branch they are loaded when work starts. A tree that lays out none of them
# gets no line. When the record of the rules could not be written at the previous start, the line
# after it says so: the gate of the start could not judge, and the session loads the rules by itself.
#
# FAIL-OPEN: no git, no copy — the line is printed for the main branch; a hook that fails prints
# nothing and the session starts without it.

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
. "$here/facts-start.sh" 2>/dev/null || exit 0
# shellcheck disable=SC1091
. "$here/gate-record.sh" 2>/dev/null || exit 0
# shellcheck disable=SC1091
. "$here/start-fit.sh" 2>/dev/null || exit 0

root="${CLAUDE_PROJECT_DIR:-.}"

# The rules of the beginning the tree lays out, in backticks and joined by «and».
names=""
for rule in $(rt_start_rules "$root"); do
    names="${names:+$names and }\`$rule\`"
done
[ -n "$names" ] || exit 0

# The order line for the branch of the copy: on a task branch the rules come, on the main one they are loaded.
#   rt_start_order_line <the rules, in backticks and joined by «and»>
rt_start_order_line() {
    local branch main
    branch="$(git -C "$root" symbolic-ref --quiet --short HEAD 2>/dev/null)"
    main="$(rt_fact_main_branch "$root")"
    if [ -n "$branch" ] && [ "$branch" != "$main" ]; then
        printf 'On this task branch the rules %s and those of the current step come by themselves with the first call, and again after every compaction: load none of them by hand. Begin with a read, not an edit.' "$1"
    else
        printf 'When work starts: load the rules %s by the Skill tool before the first edit. This is the main branch; on a task branch they come by themselves.' "$1"
    fi
}
line="$(rt_start_order_line "$names")"

mark="$(rt_gate_unwritten_file)"
if [ -f "$mark" ]; then
    line="$line
At the previous start the record of loaded rules could not be written under ${TMPDIR:-/tmp}: the gate of the start judged nothing. Load the rules yourself; the owner frees the disk or fixes TMPDIR."
    rm -f "$mark" 2>/dev/null
fi

rt_start_fit "$(rt_start_ceiling "${BASH_SOURCE[0]}")" 'The order line' "$line" "$root/CLAUDE.md"
