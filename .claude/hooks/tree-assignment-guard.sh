#!/usr/bin/env bash
# rt-kit v0.43.0 · hooks/tree-assignment-guard.sh · ac5fd443c050 · правится надстройкой, не здесь
# rt-hook: PreToolUse Bash|mcp__webstorm__execute_terminal_command|mcp__webstorm__execute_tool
# Requires: hooks/deny-tail.sh, checks/tree-assignment.mjs
# Guard of the assignment of an epic to a working copy. PreToolUse on a call that takes new work
# past the branch: creating a task under an epic and moving a card into the working column.
#
# The branch is judged by the delivery guard — there the epic of the task comes from the queue, and
# the base is judged along with it. But work is taken by three calls, not one, and the other two go
# past that guard entirely: a task created under someone else's epic and a card moved into work are
# both work taken, and both were silent.
#
# What this cost. A session found the freshest epic of the open list, decided it was its own and
# worked the whole day on it: a branch, a task folder, a plan, a written agreement — the owner
# stopped that, not a check, and said plainly they had never given that epic into work.
#
# FAIL-OPEN: no reading command, an unreadable table — the call is ALLOWED. A guard that jams the
# work when a file is missing is switched off on the first day, and the price of a miss here is one
# turn of the owner's attention.
# A missing command: the dispatcher refuses first; called past it, this hook passes.

# Its own name in the observations: the refusal is written by the shared deny tail, not by the
# guard itself.
RT_GUARD_NAME=tree-assignment-guard
RT_GUARD_RULE=epic-flow

. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/utf8.sh" 2>/dev/null || true
. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/hook-input.sh" 2>/dev/null || true

rt_hook_read
input="$RT_HOOK_INPUT"
[ -z "$input" ] && exit 0

command -v jq >/dev/null 2>&1 || exit 0
command -v node >/dev/null 2>&1 || exit 0

tool="$(rt_hook_tool)"
case "$tool" in
    Bash | mcp__webstorm__execute_terminal_command | mcp__webstorm__execute_tool) ;;
    *) exit 0 ;;
esac

cmd="$(rt_hook_cmd)"
[ -z "$cmd" ] && exit 0

# The universal executor of the environment passes the real command as a nested string: it is the
# one to judge, not the wrapper.
if [ "$tool" = "mcp__webstorm__execute_tool" ] && command -v perl >/dev/null 2>&1; then
    inner="$(printf '%s' "$cmd" | perl -0ne '
        if (/--command(?:=|\s+)(?:"((?:[^"\\]|\\.)*)"|\x27([^\x27]*)\x27|(.+))/s) {
            print defined $1 ? $1 : (defined $2 ? $2 : $3);
        }
    ' 2>/dev/null)"
    [ -n "$inner" ] && cmd="$inner"
fi

root="$(git rev-parse --show-toplevel 2>/dev/null)"
[ -n "$root" ] || exit 0
cd "$root" 2>/dev/null || exit 0
# A tree without epics (`flow.epics: false`) assigns no epic to a copy: there is nothing to judge.
jq -e '.flow.epics == false' .claude/rt-kit.json >/dev/null 2>&1 && exit 0

checks="$(jq -r '.layout.checks // "tools"' ".claude/rt-kit.json" 2>/dev/null)"
[ -n "$checks" ] && [ "$checks" != null ] || checks=tools
reader="${checks}/tree-assignment.mjs"
[ -f "$reader" ] || exit 0

# What is judged, and what the epic of the work is taken from. Creating a task names its epic in the
# call itself; a card moved into work does not name it at all, and for that the table alone answers:
# a copy with no assignment takes no work whatever epic it belongs to.
takes_work() {
    printf '%s' "$cmd" | grep -qE '(task:new|task-new\.mjs)' 2>/dev/null && return 0
    printf '%s' "$cmd" \
        | grep -qE '(task:move|board\.mjs[[:space:]]+move)([^|;&]*)in-progress' 2>/dev/null
}

# Creating an epic is not taking work: it is the owner's order written down, and the assignment for
# it is given after, by the owner, in the table.
creates_epic() {
    printf '%s' "$cmd" \
        | grep -qE '(task:new|task-new\.mjs)[^|;&]*--epic([[:space:]]|$)' 2>/dev/null
}

takes_work || exit 0
creates_epic && exit 0

epic="$(printf '%s' "$cmd" | sed -nE 's/.*--epic-of[[:space:]]+([0-9]+).*/\1/p' | head -1)"

# The kind of the miss is the fact the decision table reads, the text is the words of the miss.
unmet="$(node "$reader" --unmet "$epic" 2>/dev/null)"
kind="$(printf '%s' "$unmet" | jq -r '.kind // empty' 2>/dev/null)"
said="$(printf '%s' "$unmet" | jq -r '.text // empty' 2>/dev/null)"
[ -n "$said" ] || exit 0

# The only task of a grill has no number before its card, so the owner can write no row for it yet: a
# copy with no row creates it, and its row is judged by the taking of the branch. A dash is an answer of
# the owner, and it holds.
#
# The call is read as the shell reads it: a continued line is one line, a quoted text, a here-document and
# a comment are no flag and no call, a redirect ends nothing. A shell named with `-c` and a `$(…)` inside
# double quotes are opened. The call must be the only one that takes work: its neighbour would go past the
# table with it.
creates_single() {
    command -v perl >/dev/null 2>&1 || return 1
    printf '%s' "$cmd" | perl -0777 -ne '
        my $paren = qr/(\((?:[^()"\x27\\]++|\\.|\x27[^\x27]*\x27|"(?:[^"\\]|\\.)*"|(?-1))*\))/s;
        sub shell {
            my $t = shift;
            $t =~ s/\\\n/ /g;
            1 while $t =~ s/<<-?[ \t]*[\x27"\\]?([^\s\x27"\\<>|;&()]+)[\x27"]?([^\n]*)\n(?:.*?\n)?[ \t]*\1[ \t]*(?=\n|\z)/$2/s;
            my ($out, $opened) = ("", "");
            while ($t =~ /\G(?:
                  (\b(?:ba|z|da|k)?sh(?:\s+-\w+)*?\s+-\w*c\s+)(?:\x27([^\x27]*)\x27|"((?:[^"\\]|\\.)*)")
                | \x27[^\x27]*\x27
                | "((?:[^"\\\$]++|\\.|\$$paren|\$)*)"
                | \\(?s:.)
                | (?<![^\s;&|(])\#[^\n]*
                | ((?s:.))
                )/gcx) {
                if (defined $1) { $opened .= "\n" . shell(defined $2 ? $2 : $3); $out .= "_"; }
                elsif (defined $4) { my $in = $4; my $p = $paren; while ($in =~ /\$($p)/g) { $opened .= "\n" . shell(substr($1, 1, -1)); } $out .= "_"; }
                elsif (defined $6) { $out .= $6; }
                elsif (substr($t, $-[0], 1) ne "#") { $out .= "_"; }
            }
            return $out . $opened;
        }
        my $all = shell($_);
        $all =~ s/\d*[<>]+&?\d*-?/ /g;
        my $new = qr/(?:\brun\s+(?:-\S+\s+)*|\b(?:pnpm|yarn)\s+)task:new\b|\bnode\s+(?:-\S+\s+)*\S*task-new\.mjs\b/;
        my @taken = $all =~ /$new/g;
        exit 1 if @taken != 1 || $all =~ /task:move|board\.mjs\s+move/;
        exit($all =~ /$new[^|;&\n]*?\s--single(?![\w=-])/ ? 0 : 1);
    ' 2>/dev/null
}
case "$kind" in
    no_row | unnamed) creates_single && exit 0 ;;
esac

# A foreign epic is a class of its own: the copy is assigned, and the work belongs elsewhere.
if [ "$kind" = foreign ]; then
    action=task_new_other_epic
    kind=ok
elif printf '%s' "$cmd" | grep -qE '(task:new|task-new\.mjs)' 2>/dev/null; then
    action=task_new
else
    action=task_move
fi

# The decision and the words come from the decision table. The named move is held by the rules gate
# when the rule of this call is not loaded: that is a fact of the state.
# shellcheck disable=SC1091
. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/facts.sh" 2>/dev/null
# shellcheck disable=SC1091
. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/decide.sh" 2>/dev/null
command -v rt_decide >/dev/null 2>&1 || exit 0
sid="$(printf '%s' "$input" | jq -r '.session_id // "nosession"' 2>/dev/null)"
call="$(jq -cn --arg c "$cmd" '{command:$c}')"
rt_decide tree-assignment-guard.sh "$action" \
    "$(jq -cn --arg k "$kind" --arg r "$(rt_fact_move_rule_loaded Bash "$call" "$sid")" --arg g "$(rt_fact_move_gate_rule Bash "$call" "$sid")" '{copy_assignment:$k, rule_loaded:$r, gate_rule:$g}')" \
    "$(jq -cn --arg s "$said" '{said:$s}')" PreToolUse "$input"
exit 0
