#!/usr/bin/env bash
# rt-kit v0.43.0 · hooks/deny-tail.sh · ed1f7a1eadf9 · правится надстройкой, не здесь
# The shared deny tail. NOT a guard: it has no `rt-hook:` declaration and hooks into no agent event.
# The guards source it themselves — the same way they source the observation record and the word
# about a missing profile function.
#
# Why it exists. A guard's refusal names the miss and the way to lift it, and nobody names what to
# do when lifting it does not work out. The empty place is taken by a third move that is in no rule:
# bypass silently — by a shell command, by a neighbouring tool, by editing the guard itself. That is
# what happened: within one hour a refusal was bypassed twice, and both times the edit landed past
# the guard. There are two lawful moves, and both are named right in the refusal text instead of
# being left to the reader's guess.
#
# WHAT IS SAID. Fix what was named and repeat the call — or bring the owner the price of the bypass
# and wait for their word. Where the bypass has a lawful form — a line in the commit body, a line
# in the plan, a command flag — the same tail names it: a bypass known to be lawful is looked for by
# the guard's own words, not past the guard.
#
# WHAT THE TAIL DOES NOT DO. It does not judge whether the bypass fits this case: the owner decides
# that. And it does not replace the refusal reason — that stands before it and names the miss by
# name.
#
# THE REFUSAL RECORD IS NOT HERE. Every refusal passes through the decider call, `rt_decide` in
# `decide.sh`: it knows the decision the table took and writes the record.

# The deny tail as a string. The first parameter is the lawful form of bypass, if the refusal has
# one; empty means there is no lawful form at all, and this is said outright.
#
#   reason="BLOCKED: <reason>. $(rt_deny_tail 'the line `Docs-skip: <reason>` in the commit body')"
#   reason="BLOCKED: <reason>. $(rt_deny_tail)"
# The rule the rules gate still waits for in this session, or nothing. A refusal names a move, and
# the gate refuses that very move while its rule is not loaded: the executor then walks from one
# refusal to the next. A guard that names a move the gate judges asks here first and names the
# loading of the rule instead. The gate's own reading is repeated, not called: the gate is a hook
# with input of its own, and the record and the rule directory are the whole of its answer.
# Parameters: the rule name, the session id.
rt_gate_pending() {
    local rule="$1" sid="${2:-nosession}"
    local loaded="${TMPDIR:-/tmp}/claude-skill-gate/${sid}.loaded"
    [ -f "${CLAUDE_PROJECT_DIR:-.}/${RT_RULES_DIR:-.claude/skills}/${rule}/SKILL.md" ] || return 1
    [ -f "$loaded" ] && grep -qE "^([^:]*:)?${rule}$" "$loaded" 2>/dev/null && return 1
    printf '%s' "$rule"
}

# The words about the part of a compound command a refusal judges, or nothing for a plain command.
# The harness refuses the call whole, so the neighbours of the judged part did not run either, and a
# refusal that does not say so reads as if the rest of the command were done. The second parameter is
# what the guard judged: literals split by `|`. The part named is the one whose write targets carry one,
# by the parse of `write-targets.sh` the guard sourced: a part that only reads is not. The body of a heredoc is data and is no part; a body that carries
# a literal may be what was judged, and then no part is named. No part carries it — a script file holds
# it, or a loop gives it through a variable — and the words name the call as a whole.
rt_judged_part() {
    local _jp_parts _jp_count _jp_part _jp_want _jp_said=''
    # Bytes, not letters: the awk of macOS dies on half a letter handed to an expression.
    _jp_parts="$(printf '%s\n' "$1" | RT_JP_WANT="$2" LC_ALL=C awk -v sq="'" '
        function carries(s,   w) { for (w = 1; w <= wants; w++) { if (want[w] != "" && index(s, want[w])) { return 1 } } return 0 }
        function flush() {
            gsub(/^[ \t]+|[ \t]+$/, "", seg)
            if (seg != "") { part[++n] = seg }
            seg = ""
        }
        BEGIN { wants = split(ENVIRON["RT_JP_WANT"], want, "|") }
        {
            if (tag != "") {
                line = $0; gsub(/^[ \t]+|[ \t]+$/, "", line)
                if (line == tag) { tag = "" } else if (carries($0)) { body = 1 }
                next
            }
            len = length($0); on = 0
            for (i = 1; i <= len; i++) {
                c = substr($0, i, 1); before = i > 1 ? substr($0, i - 1, 1) : ""
                if (c == "\\" && (q != sq || ansi) && i < len) { seg = seg c substr($0, i + 1, 1); i++; continue }
                # A line that ends with a backslash goes on with the next one.
                if (c == "\\" && q != sq) { on = 1; seg = seg " "; continue }
                if (q != "") { if (c == q) { q = "" } }
                else if (c == "\"" || c == sq || c == "`") { q = c; ansi = c == sq && before == "$" }
                else if (c == "#" && (before == "" || index(" \t;|&()", before))) { break }
                else if (c == ";" || c == "|") { flush(); continue }
                else if (c == "&" && substr($0, i + 1, 1) != ">" && before != ">") { flush(); continue }
                seg = seg c
            }
            gsub(/<<</, " ")
            if (q == "" && match($0, "<<-?[ \t]*[\"" sq "]?[A-Za-z_][A-Za-z0-9_]*")) {
                tag = substr($0, RSTART, RLENGTH); sub("^<<-?[ \t]*[\"" sq "]?", "", tag)
            }
            if (q == "" && !on) { flush() } else if (!on) { seg = seg " " }
        }
        END {
            flush()
            if (n < 2) { exit }
            print n
            for (k = 1; k <= n && !body; k++) { if (carries(part[k])) { print part[k] } }
        }
    ' 2>/dev/null)"
    _jp_count="${_jp_parts%%$'\n'*}"
    [ -n "$_jp_count" ] || return 0
    if command -v rt_write_targets >/dev/null 2>&1; then
        while IFS= read -r _jp_part; do
            [ -n "$_jp_part" ] || continue
            _jp_want="$(printf '%s' "$_jp_part" | RT_WT_SCRIPT=1 rt_write_targets 2>/dev/null)"
            [ -n "$_jp_want" ] && printf '%s\n' "$_jp_want" | grep -qF -e "$(printf '%s' "$2" | tr '|' '\n')" && { _jp_said="$_jp_part"; break; }
        done <<<"$(printf '%s\n' "$_jp_parts" | tail -n +2)"
    fi
    # Cut at a space: a cut in bytes would split a letter.
    [ "${#_jp_said}" -gt 240 ] && _jp_said="$(printf '%s' "$_jp_said" | LC_ALL=C cut -c1-240 | LC_ALL=C sed 's/[^ ]*$//')…"
    [ -n "$_jp_said" ] && printf 'The part of the command judged here: `%s`. ' "$_jp_said"
    printf 'The call is refused whole: none of the %d parts of the command ran, send the others as calls of their own.' "$_jp_count"
}

# The closing words of a refusal at night, or nothing. The same words as the decider gives, read from the
# `night` words of the decision table, so a guard that builds its tail itself does not call for a word of
# the owner either. The engine is asked only where a morning list lies, so by day a refusal costs no run
# of node; and not at all where the caller named the night already (`RT_DECIDE_NIGHT`) — the decider
# answered for it. The input of the call comes from `RT_HOOK_INPUT`. Parameter: the lawful form of bypass.
rt_night_tail() {
    local form="$1" here root dir table night found=''
    [ -z "${RT_DECIDE_NIGHT+x}" ] && command -v jq >/dev/null 2>&1 || return 1
    here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
    root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
    command -v rt_night_call >/dev/null 2>&1 || . "$here/night-call.sh" 2>/dev/null
    command -v rt_night_call >/dev/null 2>&1 || return 1
    dir="$(rt_night_handoff_dir)"
    # The default directory is read together with the former one, as the engine reads them.
    case "${dir:-.rt-handoff}" in .rt-handoff) set -- .rt-handoff .claude/handoff ;; *) set -- "$dir" ;; esac
    for dir in "$@"; do
        case "$dir" in /*) ;; *) dir="$root/$dir" ;; esac
        [ -z "$(find -H "$dir" -maxdepth 1 -name '*-ночь.md' 2>/dev/null)" ] || found=1
    done
    [ -n "$found" ] || return 1
    for table in "${RT_DECISION_TABLE:-}" "$here/../checks/decision-table.json" "$root/tools/decision-table.json"; do [ -f "$table" ] && break; done
    [ -f "$table" ] || return 1
    night="$(rt_night_call "$([ "${RT_HOOK_INPUT:-null}" = null ] || printf '%s' "$RT_HOOK_INPUT")")" || return 1
    jq -er --argjson n "$night" --arg f "$form" '.night as $w | $w.tail | split("{list}") | join($n.list // "")
        | split("{bypass}") | join(if $f != "" and $w.bypass then ($w.bypass | split("{form}") | join($f)) else ($w.noBypass // "") end)' <(sed '1{/^#/d;}' "$table") 2>/dev/null
}

rt_deny_tail() {
    local night_text
    night_text="$(rt_night_tail "$1")" && [ -n "$night_text" ] && { printf '%s' "$night_text"; return 0; }
    if [ -n "$1" ]; then
        printf 'Two moves from here: fix what is named and repeat the call, or bring the owner the price of a bypass and wait for their word. The lawful form of bypass: %s. An edit is not laid past the guard in silence: it refuses one call, and a bypassed one lifts the requirement from the whole tree and says nothing about it.' "$1"
        return 0
    fi

    printf 'Two moves from here: fix what is named and repeat the call, or bring the owner the price of a bypass and wait for their word. There is no lawful form of bypass for this refusal. An edit is not laid past the guard in silence: it refuses one call, and a bypassed one lifts the requirement from the whole tree and says nothing about it.'
}
