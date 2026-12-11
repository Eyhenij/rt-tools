#!/usr/bin/env bash
# rt-kit v0.52.0 · hooks/gate-record.sh · 5356c56858f4 · правится надстройкой, не здесь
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

# The mark of a record that could not be written in this copy: the next start of the same copy names
# it. It lies beside the directory of records, which may be the part that cannot be written, and
# carries the key of the copy: TMPDIR is shared by every tree of the user.
rt_gate_unwritten_file() {
    printf '%s/claude-skill-gate-unwritten.%s' "${TMPDIR:-/tmp}" \
        "$(printf '%s' "${CLAUDE_PROJECT_DIR:-$PWD}" | cksum | cut -d ' ' -f 1)"
}

# Whether the rule $1 stands in the record of the session $2. Only the record is read.
rt_gate_record_has() {
    local file
    file="$(rt_gate_record_file "$2")"
    [ -f "$file" ] && grep -qE "^([^:]*:)?$1\$" "$file" 2>/dev/null
}

# Whether a record of the session $1 can be written: its directory takes a file. A failure leaves
# the mark of an unwritten record of this copy and answers 1.
rt_gate_record_writable() {
    local dir="${TMPDIR:-/tmp}/claude-skill-gate"
    if mkdir -p "$dir" 2>/dev/null && : >>"$(rt_gate_record_file "$1")" 2>/dev/null; then
        return 0
    fi
    : >"$(rt_gate_unwritten_file)" 2>/dev/null
    return 1
}
