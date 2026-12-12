#!/usr/bin/env bash
# rt-kit v0.52.0 · hooks/deny-tail.sh · b98116c0179f · правится надстройкой, не здесь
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

# The text of a refusal by day after the plan of the branch is approved: every phrase of the list that
# calls the owner gives way to the move of the fork decider, which picks a way and marks no step by
# hand; a step is put off only after two red commits of its check. The list is the article of the spec of the decider; a phrase off it —
# a ground `--by owner`, the owner's word as a fact — stays.
#   text="$(rt_after_plan_text "$text")"
rt_after_plan_text() {
    local t="$1" m='close the choice by the fork decider: node tools/fork.mjs --question <the choice> --option <a> --option <b> (--reversible | --kind irreversible|outward|payment) --undo <a>=<minutes> --undo <b>=<minutes>, with a ground also --by owner|law|mission|direction <quotation> --pick <a>, picks a way by the written rules and writes the line into the progress; the options are ways to do what the check names, a bypass of the check is never one of them; it marks no step by hand, and a step is put off only by the option «отложить шаг N.M» after the engine measured its check red at two commits; after the plan the owner is not asked'
    _rt_said() {
        # A quoted replacement keeps its quotes in bash 3.2: the replacement goes bare, the pattern quoted.
        local r="$2"
        t=${t//"$1"/$r}
    }
    _rt_said "bring the owner the price of a bypass and wait for their word" "$m"
    _rt_said "show the analysis to the owner and correct the check" "write the analysis into the progress and correct the check"
    _rt_said "ask the owner, do not bypass it yourself" "$m; do not bypass it yourself"
    _rt_said "tell the owner instead of launching a second one" "write it into the progress and $m, instead of launching a second one"
    _rt_said "name the repeat to the owner in words" "write the repeat into the progress in words"
    _rt_said "then say so to the owner:" "then write it off with its reason in the progress:"
    _rt_said "where the work stands on the owner's word, wait for the word" "where the work stands on a choice, $m"
    _rt_said "the way out is to name the change to the owner:" "the way out is to $m:"
    _rt_said "are created only with the explicit approval of the owner, and it is asked before the first file is written" "are approved only at planning; after the plan, reuse what exists and write the need for one of one's own into the progress"
    _rt_said "and give the owner the path to it" "and write its path into the progress"
    _rt_said "a read of any file, a question to the owner;" "a read of any file;"
    printf '%s' "$t"
}

rt_deny_tail() {
    if [ -n "$1" ]; then
        printf 'Two moves from here: fix what is named and repeat the call, or bring the owner the price of a bypass and wait for their word. The lawful form of bypass: %s. An edit is not laid past the guard in silence: it refuses one call, and a bypassed one lifts the requirement from the whole tree and says nothing about it.' "$1"
        return 0
    fi

    printf 'Two moves from here: fix what is named and repeat the call, or bring the owner the price of a bypass and wait for their word. There is no lawful form of bypass for this refusal. An edit is not laid past the guard in silence: it refuses one call, and a bypassed one lifts the requirement from the whole tree and says nothing about it.'
}
