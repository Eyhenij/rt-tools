#!/usr/bin/env bash
# rt-kit v0.43.0 · hooks/git-guard-discard.sh · 99413a16d1b2 · правится надстройкой, не здесь
# rt-hook: PreToolUse Bash|mcp__webstorm__execute_terminal_command|mcp__webstorm__execute_tool
# Requires: checks/decide.mjs, hooks/decide.sh, hooks/facts.sh, hooks/deny-tail.sh, hooks/guard-note.sh
# Guard of the working tree. PreToolUse on a git command that throws uncommitted edits away.
#
# `git reset --hard`, `git checkout -- <path>`, `git restore <path>` and `git clean -f` erase what
# lies in the working tree and is not committed, and git keeps no object of it: `git fsck
# --lost-found` finds nothing afterwards. In one working copy two sessions work at once, so the
# erased edits are as often a neighbour's as one's own — seven files of a neighbouring task went
# that way, and there was nothing to restore them from. The rule `git-workflow` says: a commit is
# dropped by `--soft`, and `--hard` is taken only to discard edits named before the call.
#
# The guard judges two things: the verb with its discarding form in the command, and a non-empty
# working tree in the directory the command runs in. A clean tree passes: there is nothing to lose.
# The lawful bypass is the comment `# discard: <reason>` in the same command — the edits are named
# by whoever throws them away.
#
# FAIL-OPEN: not a repository, no git, broken input — pass. A broken guard must not get in the way
# of work.
# A missing command: the dispatcher refuses first; called past it, this hook passes.

RT_GUARD_NAME=git-guard-discard
RT_GUARD_RULE=git-workflow

. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/utf8.sh" 2>/dev/null || true
. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/hook-input.sh" 2>/dev/null || true

rt_hook_read
input="$RT_HOOK_INPUT"
[ -z "$input" ] && exit 0

tool="$(rt_hook_tool)"
case "$tool" in
    Bash | mcp__webstorm__execute_terminal_command | mcp__webstorm__execute_tool) ;;
    *) exit 0 ;;
esac

cmd="$(rt_hook_cmd)"

# The universal executor of the environment passes the real command as a nested string.
if [ "$tool" = "mcp__webstorm__execute_tool" ] && command -v perl >/dev/null 2>&1; then
    inner="$(printf '%s' "$cmd" | perl -0ne '
        if (/--command(?:=|\s+)(?:"((?:[^"\\]|\\.)*)"|\x27([^\x27]*)\x27|(.+))/s) {
            print defined $1 ? $1 : (defined $2 ? $2 : $3);
        }
    ' 2>/dev/null)"
    [ -n "$inner" ] && cmd="$inner"
fi

# The bypass: the reason stands in the command itself, after the discard mark. An empty reason is
# no bypass — a mark without words names nothing.
if printf '%s' "$cmd" | grep -qE '#[[:space:]]*discard:[[:space:]]*[^[:space:]]'; then
    exit 0
fi

command -v awk >/dev/null 2>&1 || exit 0

# The files under the task folders one clean reaches: the untracked ones, and the ignored ones under
# `-x`, unless an exclusion `-e` keeps the folders; under `-X` only the ignored ones go, and an
# exclusion does not keep them — git adds it to the ignore rules, which `-X` removes.
# The clean reaches only the paths it names, read from the directory it runs in; with none, that
# directory itself; `:/` — the whole tree, where the paths cannot be read from the text of the call.
# git prints the paths from the root of the tree. An empty tasks dir lists every file reached.
#   rt_discard_reach <tasks dir> <x | X | -> [exclusions...] [-- paths...]
rt_discard_reach() {
    local dir="$1" mode="$2" e st kept=0
    shift 2
    while [ "$#" -gt 0 ] && [ "$1" != -- ]; do
        e="${1//\'/}"
        e="${e//\"/}"
        e="${e#/}"
        e="${e%\*}"
        e="${e%\*}"
        e="${e%/}"
        [ "$mode" != X ] && case "$dir/" in "$e"/*) kept=1 ;; esac
        shift
    done
    [ "$kept" = 1 ] && return 0
    [ "$1" = -- ] && shift
    [ "$#" -gt 0 ] || set -- .
    st="$(git status --porcelain --untracked-files=all --ignored -- "$@" 2>/dev/null)"
    case "$mode" in
        X) printf '%s\n' "$st" | sed -n 's/^!! //p' ;;
        x) printf '%s\n' "$st" | sed -nE 's/^(\?\?|!!) //p' ;;
        *) printf '%s\n' "$st" | sed -n 's/^?? //p' ;;
    esac | grep "^${dir:+$dir/}"
}

# The verb is looked for in the command position, the same way the main-branch guard does it: the
# options between `git` and the verb are skipped, and the verb's own arguments are read on to the
# end of the shell word list of that call. Printed is one line per discarding call: the verb and
# the sign that makes it discarding.
#
#   reset    — `--hard` among the arguments
#   checkout — `--` among the arguments, or a lone `.` (a path, not a branch)
#   restore  — any argument without a leading dash, unless `--staged` alone is asked
#   clean    — `-f`, `-fd`, `-df`, `--force` among the arguments
hits="$(printf '%s\n' "$cmd" | awk '
    function flush() {
        if (verb == "reset" && hard) print "reset --hard"
        if (verb == "checkout" && (dashdash || dot)) print "checkout --"
        if (verb == "restore" && path && !staged) print "restore"
        # A path written by a variable, a home sign or a command, or a directory changed before the
        # call: the paths are not read from the text, and the whole tree is judged.
        if (verb == "clean" && (unsafe || moved)) cpaths = " :/"
        if (verb == "clean" && force) { print "clean -f"; print "clean-reach " (bigx ? "X" : (smallx ? "x" : "-")) excl " --" cpaths }
        verb = ""; hard = 0; dashdash = 0; dot = 0; path = 0; staged = 0; force = 0
        smallx = 0; bigx = 0; excl = ""; want = 0; cpaths = ""; clean_done = 0; redirect = 0; unsafe = 0
    }
    {
        for (i = 1; i <= NF; i++) {
            word = $i
            if (word == "&&" || word == "||" || word == ";" || word == "|") { flush(); continue }
            sub(/^.*\//, "", word)
            # A directory changed anywhere in the command: the paths of a later clean are not read.
            if (word == "cd" || word == "pushd") moved = 1
            if (word == "git") {
                flush()
                for (j = i + 1; j <= NF; j++) {
                    arg = $j
                    if (arg == "-C") moved = 1
                    if (arg == "-c" || arg == "-C" || arg == "--git-dir" || arg == "--work-tree" \
                        || arg == "--namespace" || arg == "--exec-path") { j++; continue }
                    if (substr(arg, 1, 1) == "-") continue
                    verb = arg
                    break
                }
                i = j
                continue
            }
            if (verb == "") continue
            # What a clean reaches besides the untracked files: the ignored ones under `-x` or
            # `-X`, minus the exclusions `-e`. Short options of a clean come joined in any order.
            if (want) { excl = excl " " $i; want = 0; continue }
            if (verb == "clean" && $i == "-e") { want = 1; continue }
            if (verb == "clean" && $i ~ /^--exclude=/) { excl = excl " " substr($i, 11); continue }
            if (verb == "clean" && $i ~ /^-e./) { excl = excl " " substr($i, 3); continue }
            # The paths a clean names: a redirection, a comment and a quote are no path of it.
            # The target of a redirection written apart, `> file` or `2> file`, is no path either.
            if (verb == "clean" && $i ~ /^#/) { clean_done = 1 }
            if (verb == "clean" && redirect) { redirect = 0; continue }
            if (verb == "clean" && $i ~ /^[0-9&]*[<>]+&?$/) { redirect = 1; continue }
            if (verb == "clean" && !clean_done && substr($i, 1, 1) != "-" && $i !~ /[<>]/) {
                p = $i; gsub(/["\x27]/, "", p); cpaths = cpaths " " p
                if (p !~ /^[A-Za-z0-9._][A-Za-z0-9._\/-]*$/) unsafe = 1
                continue
            }
            if (verb == "clean" && word ~ /^-[a-zA-Z]+$/) {
                if (word ~ /f/) force = 1
                if (word ~ /x/) smallx = 1
                if (word ~ /X/) bigx = 1
            }
            if (word == "--hard") hard = 1
            if (word == "--") dashdash = 1
            if (word == ".") dot = 1
            if (word == "--staged" || word == "-S") staged = 1
            if (word == "-f" || word == "-fd" || word == "-df" || word == "-fdx" || word == "-fx" \
                || word == "-xf" || word == "-dfx" || word == "--force") force = 1
            if (substr(word, 1, 1) != "-") path = 1
        }
    }
    END { flush() }
' 2>/dev/null)"
[ -z "$hits" ] && exit 0
reach_lines="$(printf '%s\n' "$hits" | sed -n 's/^clean-reach //p')"
hits="$(printf '%s\n' "$hits" | grep -v '^clean-reach ')"

# The tree is read in the directory the command runs in: a separate working copy has a tree of its
# own, and the project root would answer for the wrong one.
workdir="$(rt_hook_cwd)"
[ -z "$workdir" ] && workdir="${CLAUDE_PROJECT_DIR:-.}"
cd "$workdir" 2>/dev/null || exit 0
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || exit 0

# `clean` erases what is untracked; the other three erase what is tracked and changed. Each is
# judged by the part of the tree it can lose.
if printf '%s\n' "$hits" | grep -q '^clean'; then
    changed="$(git status --porcelain --untracked-files=all 2>/dev/null)"
else
    changed="$(git status --porcelain --untracked-files=no 2>/dev/null)"
fi

# A tree whose task folders live in the working copy keeps them out of the history by design: a clean
# that reaches them erases the plan and the progress of the work, and nothing restores them. With no
# other edit in the tree the refusal names the folders and the exclusion, not a commit or a stash.
if [ -n "$reach_lines" ]; then
    rt_hooks_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
    root="$(git rev-parse --show-toplevel 2>/dev/null)"
    for profile in "$rt_hooks_dir/../rt-kit/defaults/project.sh" "$rt_hooks_dir/../defaults/project.sh" "$root/.claude/rt-kit/defaults/project.sh" "$root/.claude/rt-kit/project.sh"; do
        # shellcheck disable=SC1090
        [ -f "$profile" ] && . "$profile" 2>/dev/null
    done
    tasks="${RT_TASKS_DIR:-docs/tasks}"
    if command -v rt_flow_field >/dev/null 2>&1 && [ "$(CLAUDE_PROJECT_DIR="$root" rt_flow_field taskFolder history)" = workcopy ]; then
        # The folders are judged apart: the other edits are what the call may lose besides them. Only the
        # untracked files of the folders leave the list: the tracked template counts as before.
        changed="$(printf '%s\n' "$changed" | grep -v "^?? $tasks/" | grep .)"
        # shellcheck disable=SC2086
        reached="$(printf '%s\n' "$reach_lines" | while read -r mode rest; do rt_discard_reach "$tasks" "$mode" $rest; done)"
        if [ -n "$reached" ]; then
            # The other files the same clean erases: what it reaches outside the task folders.
            # shellcheck disable=SC2086
            beside="$(printf '%s\n' "$reach_lines" | while read -r mode rest; do rt_discard_reach '' "$mode" $rest; done | grep -v "^$tasks/" | grep .)"
            others=''
            if [ -n "$beside" ]; then
                others="$(printf '\n\nThe call would also erase %s other files:\n%s\nKeep each out of the call the same way, by `-e <path>`, or name the paths to clean: a `# discard:` comment lifts the guard of the task folders too.' \
                    "$(printf '%s\n' "$beside" | grep -c .)" "$(printf '%s\n' "$beside" | head -20 | sed 's/^/    /')")"
            fi
            params="$(jq -cn --arg w "$(printf '%s\n' "$hits" | sort -u | paste -sd ',' - | sed 's/,/, /g')" --arg f "$tasks" --arg o "$others" '{what:$w, folder:$f, others:$o}')"
            # shellcheck disable=SC1091
            . "$rt_hooks_dir/decide.sh" 2>/dev/null
            command -v rt_decide >/dev/null 2>&1 && rt_decide git-guard-discard.sh discard '{"task_folder_on_disk":"yes"}' "$params"
            exit 0
        fi
    fi
fi
[ -z "$changed" ] && exit 0

count="$(printf '%s\n' "$changed" | grep -c .)"
files="$(printf '%s\n' "$changed" | sed 's/^...//' | head -20 | sed 's/^/    /')"
[ "$count" -gt 20 ] && files="${files}
    … and $((count - 20)) more"
what="$(printf '%s\n' "$hits" | sort -u | paste -sd ',' - | sed 's/,/, /g')"

# The decision and its text come from the decision table; the hook names the state and the files.
params="$(jq -cn --arg w "$what" --arg c "$count" --arg f "$files" \
    --arg b 'the comment `# discard: <reason>` in the same command, the erased files named in the reason' \
    '{what:$w, count:$c, files:$f, bypass:$b}')"
# shellcheck disable=SC1091
. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/decide.sh" 2>/dev/null
command -v rt_decide >/dev/null 2>&1 && rt_decide git-guard-discard.sh discard '{"tree_dirty":"yes"}' "$params"
exit 0
