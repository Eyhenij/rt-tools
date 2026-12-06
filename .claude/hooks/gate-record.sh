#!/usr/bin/env bash
# rt-kit v0.45.1 · hooks/gate-record.sh · 41a8ee271e69 · правится надстройкой, не здесь
# NOT a guard: it has no `rt-hook:` declaration and hooks into no agent event.
# The record of the rules a session loaded, read in one place: its path, whether a rule stands in it,
# and the mark left when the record could not be written.
#
# The rules gate writes the record by `skill-loaded.sh`, one rule to a line, `<prefix>:<rule>` or a
# bare `<rule>`. The gate of the start, the guard of the entry from a handover and the line of the
# start read it here, so the path and the form live in one file. It attaches nothing.

# The file of the record of the session $1 (an agent id stands for its own session).
rt_gate_record_file() {
    printf '%s/claude-skill-gate/%s.loaded' "${TMPDIR:-/tmp}" "${1:-nosession}"
}

# The mark of a record that could not be written in the session $1: the next start names it.
rt_gate_unwritten_file() {
    printf '%s/claude-skill-gate/%s.unwritten' "${TMPDIR:-/tmp}" "${1:-nosession}"
}

# Whether the rule $1 stands in the record of the session $2. Only the record is read.
rt_gate_record_has() {
    local file
    file="$(rt_gate_record_file "$2")"
    [ -f "$file" ] && grep -qE "^([^:]*:)?$1\$" "$file" 2>/dev/null
}

# Whether a record of the session $1 can be written: its directory takes a file. A failure leaves
# the mark of an unwritten record in the shared directory of marks and answers 1.
rt_gate_record_writable() {
    local dir="${TMPDIR:-/tmp}/claude-skill-gate"
    if mkdir -p "$dir" 2>/dev/null && : >>"$(rt_gate_record_file "$1")" 2>/dev/null; then
        return 0
    fi
    : >"${TMPDIR:-/tmp}/claude-skill-gate-unwritten" 2>/dev/null
    return 1
}
