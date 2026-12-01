#!/usr/bin/env bash
# rt-kit v0.42.3 · hooks/dispatch.sh · 59e14c0da05e · правится надстройкой, не здесь
# Requires: hooks/time-limit.sh, hooks/facts.sh, hooks/answers.sh, hooks/deny-tail.sh
# The dispatcher of agent events. NOT a guard: it has no `rt-hook:` declaration — on the contrary,
# it reads such declarations in the others. In the agent settings it stands alone on an event
# instead of a list.
#
# Why it exists. The agent calls every guard in a process of its own and feeds each of them the same
# input. There are eighteen guards on a tool call, and each parses the input anew — six or seven
# calls of the parser. The measurement of this tree: eight hundred and twenty-six milliseconds per
# call, of which eighty-five are the starting of shells, and the rest is repeated parsing of one
# text.
#
# What it does. It reads the input once, parses it once, puts the fields into the environment and
# calls the branches of the event in order. The first non-zero return code is given to the agent
# together with the output of the guard — the remaining branches are not called: a refusal ended the
# call at the very first guard before as well.
#
# What it does not do. It judges nothing itself and replaces no guard: the files stay as they were,
# the entry point changes. The event and the call pattern are carried by the guard itself, by the
# `# rt-hook:` line in its header, and the map is assembled from them — a list written out
# separately would diverge from the set of files at the very first one added.
#
# What it refuses. With a command of the hooks not found or running no code — node, jq, perl — with
# `time-limit.sh`, `facts.sh` or `answers.sh` not usable, with a pin of `.nvmrc` older than 18 or with
# no node that serves the pin (with no pin, a node 20 or newer), a tool call and the end of a turn are
# refused. The way out of an unfinished merge passes where `jq` reads the command, and so does the one
# command that installs the node. Every branch has a limit — its declared one, else 300 s, on the
# prompt 8 — and never more than the record of the event leaves; past it the branch is refused, and so
# is a call whose temporary files cannot be written whole.
#
# FAIL-OPEN, IN FAVOUR OF WORK: no event in the argument, no guards directory — exit with zero. A
# broken dispatcher has no right to jam the work.

set -u
SECONDS=0

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
. "$here/utf8.sh" 2>/dev/null || true
# The limiter of branches and the writer of refusals, `time-limit.sh`. Without it nothing is judged.
# shellcheck disable=SC1091
. "$here/time-limit.sh" 2>/dev/null
rt_dispatch_limiter=$?
# The answers of the branches, gathered and given as one — `answers.sh`.
# shellcheck disable=SC1091
. "$here/answers.sh" 2>/dev/null && command -v rt_answer_merge >/dev/null 2>&1
rt_dispatch_answers=$?

event="${1:-}"
[ -z "$event" ] && exit 0

input="$(cat 2>/dev/null)"
[ -z "$input" ] && exit 0

export RT_HOOK_INPUT="$input"

# One parse for all the branches: four fields by one call of the parser instead of six per guard.
# The values arrive already quoted for the shell — that is what `@sh` in the parser is made for: the
# command line holds both quotes and newlines, and there is no other way to substitute it. It runs
# under the limit of a probe: a `jq` that answers the probe may still hang on the input.
rt_dispatch_parse() {
    local assignments code=0 filter='@sh "RT_HOOK_TOOL=\(.tool_name // "") RT_HOOK_CMD=\(.tool_input.command // "") RT_HOOK_FILE=\(.tool_input.file_path // "") RT_HOOK_CWD=\(.cwd // "") RT_HOOK_SOURCE=\(.source // "")"'
    if [ -n "$rt_probe_limit" ]; then
        assignments="$(printf '%s' "$input" | rt_probe_run "$rt_probe_limit" jq -r "$filter" 2>/dev/null)" || code=$?
    else
        assignments="$(printf '%s' "$input" | jq -r "$filter" 2>/dev/null)"
    fi
    if [ "$code" -eq 124 ]; then
        rt_dispatch_dead="${rt_dispatch_dead:+$rt_dispatch_dead; }jq at $(command -v jq) did not answer within $rt_probe_limit s on the input"
        return 1
    fi
    [ -n "$assignments" ] || return 0
    eval "$assignments" 2>/dev/null || true
    export RT_HOOK_TOOL RT_HOOK_CMD RT_HOOK_FILE RT_HOOK_CWD RT_HOOK_SOURCE
    # The sign of parsing: by it the branches tell a ready field from an empty variable that ended
    # up in the run environment by chance. Without it an empty value reads as "there is no field".
    export RT_HOOK_PARSED=1
}

journal_file=""
rt_dispatch_journal() {
    [ -n "$journal_file" ] || return 0
    mkdir -p "$(dirname "$journal_file")" 2>/dev/null || return 0
    printf '%s\t%s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$1" >> "$journal_file" 2>/dev/null
}
# A merge of the base leaves conflict markers in the guards themselves, and a guard that does not parse
# refuses every call, the one that takes the markers off with the rest. They are taken off by the text
# of this side, for one guard or for all of them, and by the undoing of the merge, the rebase or the
# cherry-pick. While a file of the guards does not parse and one of the three goes on, exactly these pass
# unjudged; a call after them is judged as before. Outside of the three the same restore would silently
# drop an edit nobody committed, and it does not pass. They pass the same way while `node` or perl is
# not found: the merge may have taken `.nvmrc`, the only road to `node` on a machine. With no `jq` the
# command of the call is not read, and nothing passes.
rt_dispatch_has() { local found; found="$(command -v "$1" 2>/dev/null)" && [ -x "$found" ]; }
# The limiter is usable: loaded to its last line and of this version — every function the dispatcher
# calls is there. A file of another version would leave a call unfound, and the exit with the code 1
# refuses nothing. The probes of the commands, the refusal and the way out of a merge ask the same.
rt_dispatch_limiter_ok() {
    local one
    [ "$rt_dispatch_limiter" -eq 0 ] || return 1
    for one in rt_limited rt_limit_refused rt_probe_run rt_probe_limit_of rt_record_limit rt_record_room \
        rt_branch_variable rt_branch_limit rt_branch_run; do
        command -v "$one" >/dev/null 2>&1 || return 1
    done
}
# Every file the dispatcher sources is usable.
rt_dispatch_files_ok() { rt_dispatch_limiter_ok && [ "$rt_dispatch_facts" -eq 0 ] && [ "$rt_dispatch_answers" -eq 0 ]; }
# The facts of the tree judge the commands: whether each one runs code and which node serves the pin.
# shellcheck disable=SC1091
. "$here/facts.sh" 2>/dev/null && command -v rt_command_starts >/dev/null 2>&1 && command -v rt_node_newest_dir >/dev/null 2>&1
rt_dispatch_facts=$?

# A command not found, and one that is found and runs no code, are listed apart. With no facts only
# the presence is asked.
rt_dispatch_absent=""
rt_dispatch_dead=""
rt_dispatch_note() {
    local found code=0
    if ! rt_dispatch_has "$1"; then
        rt_dispatch_absent="${rt_dispatch_absent:+$rt_dispatch_absent, }$1"
        return 1
    fi
    [ "$rt_dispatch_facts" -eq 0 ] || return 0
    # With no limiter only perl is probed: a hung `jq` or `node` would hold the hook, and the app that
    # ends it lets the action through.
    [ "$1" = perl ] || [ -n "$rt_probe_limit" ] || return 0
    found="$(command -v "$1")"
    rt_command_starts "$found" >/dev/null || code=$?
    [ "$code" -eq 0 ] && return 0
    [ "$code" -eq 124 ] && code="did not answer within $rt_probe_limit s" || code="runs no code"
    rt_dispatch_dead="${rt_dispatch_dead:+$rt_dispatch_dead; }$1 at $found $code"
    return 1
}

# The node of the call. The pin of the strict root — the root of the session, with none named the
# tree of the hooks — judges the node of PATH; with no pin there, the floor does. A node that does not
# do is replaced by one under nvm; the pins of the other roots only help to find it: a call may stand
# in a subdirectory, outside of the tree or in another repository with a pin of its own.
rt_dispatch_floor=20
rt_dispatch_node() {
    local strict="$rt_dispatch_strict" root dir="" have version
    rt_dispatch_pin="$(rt_node_pin "$strict")"
    # A branch whose engine fails on a too old node lets the action through.
    rt_node_pin_old "$rt_dispatch_pin" && return 1
    # The answer of the node of PATH is kept: the refusal names it and starts no node anew.
    have="$(rt_command_starts node)"
    rt_dispatch_node_code=$? rt_dispatch_node_have="$have"
    if [ "$rt_dispatch_node_code" -eq 0 ]; then
        if [ -n "$rt_dispatch_pin" ]; then
            rt_node_serves "$have" "$rt_dispatch_pin" && return 0
        else
            rt_node_at_least "$have" "$rt_dispatch_floor" && return 0
        fi
    fi
    if [ -n "$rt_dispatch_pin" ]; then
        dir="$(rt_node_pinned_dir "$strict")"
    else
        for root in "$here/../.." "$(git -C "${RT_HOOK_CWD:-.}" rev-parse --show-toplevel 2>/dev/null)"; do
            [ -n "$root" ] || continue
            dir="$(rt_node_pinned_dir "$root")"
            version="${dir%/bin}"
            [ -n "$dir" ] && rt_node_at_least "${version##*/v}" "$rt_dispatch_floor" && break
            dir=""
        done
        [ -n "$dir" ] || dir="$(rt_node_newest_dir "$rt_dispatch_floor")"
    fi
    [ -n "$dir" ] || return 1
    export PATH="$dir:$PATH"
}

rt_probe_limit=""
rt_perl_ok=""
rt_dispatch_limiter_ok && rt_probe_limit="$(rt_probe_limit_of "$event")"
# With no facts perl is not probed, and the probes go under the watcher.
rt_dispatch_note perl && [ -n "$rt_probe_limit" ] && [ "$rt_dispatch_facts" -eq 0 ] && rt_perl_ok=1
rt_dispatch_note jq && rt_dispatch_parse
# The limit of the record of the event bounds the probes after it and every branch.
rt_dispatch_strict="${CLAUDE_PROJECT_DIR:-$here/../..}"
rt_dispatch_record=""
if [ -n "$rt_perl_ok" ] && [ -z "$rt_dispatch_absent$rt_dispatch_dead" ]; then
    rt_dispatch_record="$(rt_record_limit "$event" "$rt_dispatch_strict" "$rt_probe_limit")"
    rt_probe_deadline="$(rt_record_room "$rt_dispatch_record" 0)"
    rt_dispatch_room=$((rt_probe_deadline - SECONDS))
    [ "$rt_probe_limit" -le "$rt_dispatch_room" ] || rt_probe_limit=$((rt_dispatch_room > 1 ? rt_dispatch_room : 1))
fi

# The journal of the turn exit: a Stop branch that failed writes «движок упал» here, and the next
# turn starts with that line, so a released turn is never released in silence.
journal_common="$(git -C "${RT_HOOK_CWD:-${CLAUDE_PROJECT_DIR:-.}}" rev-parse --git-common-dir 2>/dev/null)"
case "$journal_common" in
    '') ;;
    /*) journal_file="$journal_common/rt-kit/turn-exit.log" ;;
    *) journal_file="${RT_HOOK_CWD:-${CLAUDE_PROJECT_DIR:-.}}/$journal_common/rt-kit/turn-exit.log" ;;
esac

rt_dispatch_unserved=""
if [ -z "$rt_perl_ok" ]; then
    rt_dispatch_has node || rt_dispatch_note node
elif ! rt_dispatch_node; then
    rt_dispatch_unserved=yes
    # Beside another unusable command the node is listed with it: one install does not open the call.
    [ -n "$rt_dispatch_absent$rt_dispatch_dead" ] && rt_dispatch_note node
fi
rt_dispatch_root="$(cd "${CLAUDE_PROJECT_DIR:-${RT_HOOK_CWD:-.}}" 2>/dev/null && pwd -P)"
rt_dispatch_rel="$(cd "$here" && pwd -P)"
case "$rt_dispatch_rel" in
    "$rt_dispatch_root"/*) rt_dispatch_rel="${rt_dispatch_rel#"$rt_dispatch_root"/}" ;;
    *) rt_dispatch_rel=".claude/hooks" ;;
esac
rt_dispatch_recovery="git checkout --ours -- $rt_dispatch_rel"
rt_dispatch_broken() {
    [ -f "$here/time-limit.sh" ] || { printf 'time-limit.sh'; return 0; }
    for rt_dispatch_file in "$here"/*.sh; do
        bash -n "$rt_dispatch_file" 2>/dev/null || { printf '%s' "${rt_dispatch_file##*/}"; return 0; }
    done
    return 1
}
rt_dispatch_merging() {
    for rt_dispatch_head in MERGE_HEAD REBASE_HEAD CHERRY_PICK_HEAD; do
        git -C "$here" rev-parse -q --verify "$rt_dispatch_head" >/dev/null 2>&1 && return 0
    done
    return 1
}
if [ "$event" = PreToolUse ]; then
    rt_dispatch_cmd="$(printf '%s' "${RT_HOOK_CMD:-}" | sed -E 's/^[[:space:]]+//; s/[[:space:]]+$//; s/^git -C [^[:space:];&|$`]+ /git /')"
    # One guard of the directory is restored by its file, and the neighbours keep their edits.
    case "$rt_dispatch_cmd" in "$rt_dispatch_recovery/"*[!A-Za-z0-9_./-]* | *..*) ;; "$rt_dispatch_recovery/"*.sh) rt_dispatch_cmd="$rt_dispatch_recovery" ;; esac
    case "$rt_dispatch_cmd" in
        "$rt_dispatch_recovery" | 'git merge --abort' | 'git rebase --abort' | 'git cherry-pick --abort')
            # A limiter file of another version parses and still refuses every call, the way out with it.
            { [ -n "$rt_dispatch_absent$rt_dispatch_dead$rt_dispatch_unserved" ] ||
                ! rt_dispatch_files_ok || rt_dispatch_broken >/dev/null; } && rt_dispatch_merging && exit 0
            ;;
    esac
fi

# Without a command that runs, without a file the dispatcher sources and without a node that serves
# nothing is judged: a tool call and the end of a turn are refused, any other event is told what is
# missing. The way out of a merge stands above, so it passes while `node`, perl or a file is gone.
rt_dispatch_refuse() {
    case "$event" in
        PreToolUse | Stop | SubagentStop) ;;
        *) printf 'NOT JUDGED: %s\n' "$1"; exit 0 ;;
    esac
    # The two moves of every refusal come from the shared tail; with no such file they are left out.
    local reason="BLOCKED: $1"
    # shellcheck disable=SC1091
    . "$here/deny-tail.sh" 2>/dev/null && reason="$reason $(rt_deny_tail '')"
    # The writer of a file that did not load whole is not trusted.
    if [ "$rt_dispatch_limiter" -eq 0 ] && command -v rt_refusal_answer >/dev/null 2>&1; then
        rt_refusal_answer "$event" "$reason" "$input"
        exit 0
    fi
    # No writer of the answer: the refusal goes by the code 2 and the error stream.
    if [ "$event" != PreToolUse ] && printf '%s' "$input" | grep -q '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then
        rt_dispatch_journal "движок упал: the repeated stop is released — $1"
        exit 0
    fi
    printf '%s\n' "$reason" >&2
    exit 2
}
rt_dispatch_lost() {
    rt_dispatch_refuse "the hooks judged nothing: the file $1 next to the dispatcher is missing, does not load or is of another version. The owner restores it in their own terminal: removes the file or takes it back from git, then agent-kit sync. During a merge one of two commands passes here, alone in the call: $rt_dispatch_recovery, or git merge --abort."
}
# The refusal of a node that does not serve. One install command passes, alone in the call, and the
# dispatcher finds what it installed under nvm.
rt_dispatch_unmet() {
    local home="${NVM_DIR:-${HOME:-}/.nvm}" version="${rt_dispatch_pin:-$rt_dispatch_floor}" want found said way install dead
    rt_node_pin_old "$rt_dispatch_pin" &&
        rt_dispatch_refuse "the hooks judged nothing: node v$rt_dispatch_pin is pinned in .nvmrc, and the checks of the hooks do not run on a node older than $rt_node_pin_floor. The owner raises the pin to $rt_node_pin_floor or newer in their own editor."
    want="node $rt_dispatch_floor or newer is needed"
    [ -n "$rt_dispatch_pin" ] && want="node v$rt_dispatch_pin is pinned in .nvmrc"
    if ! rt_dispatch_has node; then
        said="PATH gives no node"
    else
        found="$(command -v node)"
        case "$rt_dispatch_node_code" in
            0) said="PATH gives v$rt_dispatch_node_have at $found" ;;
            124) said="node at $found did not answer within $rt_probe_limit s (RT_HOOK_LIMIT_PROBE raises that limit)" ;;
            *) said="node at $found runs no script" ;;
        esac
    fi
    install='source "${NVM_DIR:-$HOME/.nvm}/nvm.sh" --no-use && nvm install '"$version"
    # An install of the very version that stands under nvm changes nothing. Any other install may open
    # the call, and an installed node that serves and does not run is named beside it.
    if [ -x "$home/versions/node/v$version/bin/node" ]; then
        way="node v$version under $home does not run: the owner reinstalls it in their own terminal (nvm uninstall $version, then nvm install $version)."
    else
        if [ -s "$home/nvm.sh" ]; then
            [ "$event" = PreToolUse ] && [ "$rt_dispatch_cmd" = "$install" ] && exit 0
            way="Run this command alone in one call, then repeat the action: \`$install\`."
        else
            way="The owner installs node $version in their own terminal: nvm install $version."
        fi
        dead="$(rt_node_installed_serving "$rt_dispatch_pin" "$rt_dispatch_floor")"
        [ -n "$dead" ] && way="$way Node v$dead under $home does not run: if the install answers that this version stands already, the owner reinstalls it (nvm uninstall $dead, then nvm install $dead)."
    fi
    rt_dispatch_refuse "$(printf 'the hooks judged nothing: %s; %s, and %s/versions/node holds none that serves it and runs. %s Or the owner adds the directory of such a node to PATH — the full value under "env" of .claude/settings.local.json — and restarts the session. PATH seen: %s' "$want" "$said" "$home" "$way" "$PATH")"
}
rt_dispatch_missing() {
    local listed=""
    # With the time of the record spent on the probes, one cut short or never started says nothing
    # about its command: the way out is the record.
    [ -n "$rt_dispatch_dead$rt_dispatch_unserved" ] && [ -n "${rt_probe_deadline:-}" ] && [ "$SECONDS" -ge "$rt_probe_deadline" ] &&
        rt_dispatch_refuse "the hooks judged nothing: the probes of the commands took all that the timeout of the entry of $event ($rt_dispatch_record s) leaves. The owner raises \"timeout\" of the dispatcher entry of $event in .claude/settings.json or settings.local.json in their own editor and restarts the session; a command that hangs is named then."
    [ -n "$rt_dispatch_absent" ] && listed="not found in PATH — $rt_dispatch_absent"
    [ -n "$rt_dispatch_dead" ] && listed="${listed:+$listed; }$rt_dispatch_dead"
    case "$rt_dispatch_dead" in *'did not answer'*) listed="$listed (a command that is only slow gets time by RT_HOOK_LIMIT_PROBE)" ;; esac
    [ -n "$listed" ] && rt_dispatch_refuse "$(printf 'the hooks judged nothing: %s. The owner installs it in their own terminal (node: nvm install; jq and perl: the package manager of the machine). If it is installed already, the owner adds its directory to PATH — the full value under "env" of .claude/settings.local.json — and restarts the session. PATH seen: %s' "$listed" "$PATH")"
    rt_dispatch_limiter_ok || rt_dispatch_lost time-limit.sh
    [ "$rt_dispatch_facts" -eq 0 ] || rt_dispatch_lost facts.sh
    [ "$rt_dispatch_answers" -eq 0 ] || rt_dispatch_lost answers.sh
    [ -z "$rt_dispatch_unserved" ] || rt_dispatch_unmet
}
rt_dispatch_missing

# Read after the check of the commands: a prompt answered by a refusal leaves the failure unread.
if [ "$event" = UserPromptSubmit ] && [ -s "$journal_file" ]; then
    read_mark="${journal_file%.log}.read"
    seen="$(cat "$read_mark" 2>/dev/null || echo 0)"
    total="$(wc -l < "$journal_file" | tr -d ' ')"
    if [ "$total" -gt "$seen" ] 2>/dev/null; then
        fresh="$(tail -n "$((total - seen))" "$journal_file" | grep 'движок упал' | cut -f2- | tail -3)"
        printf '%s\n' "$total" > "$read_mark" 2>/dev/null
        if [ -n "$fresh" ]; then
            notice="The previous turn was released by a failure of the exit check, not by the scenario: ${fresh}. Measure the branch first — node tools/task-flow-script.mjs measure."
            rt_answer_say "$event" "$notice"
        fi
    fi
fi

branches="$(grep -l '^# rt-hook:' "$here"/*.sh 2>/dev/null | sort)"
[ -z "$branches" ] && [ "$rt_answer_count" -eq 0 ] && exit 0

# The input and both streams of every branch are files of one directory. Without it, or with a file
# written in part, nothing is judged: the loop below reads its own lines through a temporary file too.
rt_dispatch_unwritten() {
    local said="the hooks judged nothing: no temporary file could be written whole under ${TMPDIR:-/tmp}. The owner frees the disk or fixes TMPDIR in their own terminal, then the action is repeated."
    case "$event" in PreToolUse | Stop | SubagentStop) rt_dispatch_refuse "$said" ;; esac
    rt_answer_say "$event" "NOT JUDGED: $said"
    rt_answer_print "$event"
    exit 0
}
rt_tmp="$(mktemp -d "${TMPDIR:-/tmp}/rt-dispatch.XXXXXX" 2>/dev/null)"
[ -n "$rt_tmp" ] && trap 'rm -rf "$rt_tmp"' EXIT
{ [ -n "$rt_tmp" ] && printf '%s' "$input" 2>/dev/null >"$rt_tmp/in"; } || rt_dispatch_unwritten
number=0

# A file happens to have several declarations: a guard standing both on a tool call and on the end
# of a turn names both events by lines of its own. Before, only the first was read — and the second
# branch was never called, silently: from the outside that is indistinguishable from a guard that
# looked and let through.

for branch in $branches; do
    matched=0
    while IFS= read -r declaration; do
        [ -z "$declaration" ] && continue

        branch_event="${declaration%% *}"
        [ "$branch_event" = "$event" ] || continue

        # The call pattern: there is none at all — the guard is called on any; there is one — it is
        # matched in full, not by a piece. A star and a dot with a star mean the same: any call.
        #
        # The subject of the match depends on the event. For a tool call it is the tool name; at the
        # entry into a session there is no tool name, and the pattern there names the kind of start
        # — `startup`, `resume`, `compact`, `clear`. A match against an empty name never coincided,
        # and not a single entry hook was called through the dispatcher: the session began without
        # the body of laws, without the glossary, without the work state and without the handover of
        # the previous session — with a zero code and empty output.
        matcher="${declaration#"$branch_event"}"
        matcher="${matcher#"${matcher%%[![:space:]]*}"}"
        subject="${RT_HOOK_TOOL:-}"
        [ -z "$subject" ] && subject="${RT_HOOK_SOURCE:-}"
        if [ -n "$matcher" ] && [ "$matcher" != '*' ] && [ "$matcher" != '.*' ]; then
            [[ "$subject" =~ ^(${matcher})$ ]] || continue
        fi

        matched=1
        break
    done <<EOF
$(sed -n 's/^# rt-hook:[[:space:]]*//p' "$branch" 2>/dev/null)
EOF

    # At least one declaration matched — the branch is called once. Two declarations of one event in
    # one file would call the guard twice on one input, and the second call would judge the same
    # thing.
    [ "$matched" = 1 ] || continue

    # The error stream of a branch is collected separately, not discarded: on a successful turn it
    # is noise and does not go out, and on a refusal it is the reason itself. A guard that prints
    # its refusal there reached the executor as a line about a broken file — with the file whole and
    # the text plain, which nobody saw. In one session two refusals in a row were lost that way.
    # A branch runs under its limit, `rt_branch_limit` of `time-limit.sh`; past it the branch is
    # stopped together with everything it started, with the code 124. The owner raises the limit of one
    # branch by its own variable, named after the file.
    number=$((number + 1))
    limit="$(sed -n 's/^# rt-hook-timeout:[[:space:]]*\([0-9][0-9]*\).*/\1/p' "$branch" 2>/dev/null | head -1)"
    limit_name=""
    [ -n "${!RT_HOOK_LIMIT_*}" ] && limit_name="$(rt_branch_variable "$branch")"
    # shellcheck disable=SC2046
    set -- $(rt_branch_limit "$event" "$limit" "$limit_name" "$(rt_record_room "$rt_dispatch_record" "$SECONDS")")
    limit="$1" cut="${2:+$rt_dispatch_record}"
    code=124 branch_out="" said_err=""
    # With nothing left of the record the branch is not started and counts as past its limit.
    if [ "$limit" -ge 1 ]; then
        files="$rt_tmp/$number"
        rt_branch_run "$limit" "$branch" "$rt_tmp/in" "$files.out" "$files.err"
        code=$?
        # The streams of a branch stopped by the limit judge nothing and are not read.
        if [ "$code" -ne 124 ]; then
            [ -s "$files.out" ] && branch_out="$(<"$files.out")"
            [ -s "$files.err" ] && said_err="$(<"$files.err")"
        fi
        # An answer cut by a full disk is no answer: four bytes a character and 4 KB must still fit.
        [ "$code" -eq 124 ] || rt_answer_room "$rt_tmp/room" $((4 * ${#branch_out} + 4096)) || rt_dispatch_unwritten
    else
        limit=0
    fi
    # A branch past its limit judged nothing: the call or the end of the turn is refused. A repeated
    # stop is released, and the writer of the refusal puts it into the journal. An event that is not
    # refused is told, and the branches after this one run.
    if [ "$code" -eq 124 ]; then
        [ -n "$limit_name" ] || limit_name="$(rt_branch_variable "$branch")"
        refusal="$(rt_limit_refused "$event" "${branch##*/}" "$limit" "$limit_name" "$input" "$cut")"
        code=$?
        case "$event" in
            PreToolUse | Stop | SubagentStop) [ "$code" -eq 0 ] && { printf '%s\n' "$refusal"; exit 0; } ;;
            *) rt_answer_say "$event" "$refusal" ;;
        esac
        continue
    fi
    # On Stop a branch that failed releases the turn and says so in the journal: a stop the engine
    # did not decide is written, never taken for a verdict.
    if [ "$code" -ne 0 ] && [ "$event" = Stop ]; then
        rt_dispatch_journal "движок упал: $(basename "$branch") exited $code"
        continue
    fi
    if [ "$code" -ne 0 ]; then
        if ! bash -n "$branch" 2>/dev/null; then
            # The guard did not judge: its file does not parse. The way out is named, for the call that
            # fixes the file is refused by the same file.
            if rt_dispatch_merging; then
                refusal="$(printf 'The guard %s does not parse, so it judged nothing: the merge left conflict markers in it. Take them off by one of two commands, alone in the call — %s/%s (the edit of the other side to a laid-out guard comes back with the layout, to one of the tree by hand), or git merge --abort. Both pass while a guard does not parse. A guard one side deleted has no version of this side, and the first command stops on it: the merge is undone.' \
                    "$(basename "$branch")" "$rt_dispatch_recovery" "$(basename "$branch")")"
            else
                refusal="$(printf 'The guard %s does not parse, so it judged nothing, and no merge goes on. A laid-out guard is put back by the layout, one of the tree is fixed by the owner in the terminal: every call of the session is refused by the same file.' "$(basename "$branch")")"
            fi
        elif [ -n "$branch_out" ]; then
            refusal="$branch_out"
        elif [ -n "$said_err" ]; then
            refusal="$said_err"
        else
            # The branch exited non-zero and said nothing by either stream. From the outside that
            # is indistinguishable from a refusal on the merits, and there is nothing to fix: nobody
            # knows which file is broken. So the dispatcher names it itself, otherwise nothing says
            # anything about a broken branch.
            refusal="$(printf 'The guard %s exited with code %s and printed nothing: the file looks broken.' \
                "$(basename "$branch")" "$code")"
        fi
        printf '%s\n' "$refusal"
        # At code 2 the agent is given only the error stream, and the output stream is dropped:
        # a refusal printed only above reached the executor empty. The text goes to both.
        printf '%s\n' "$refusal" >&2
        exit "$code"
    fi

    # A refusal from a branch comes not as a return code but as a decision in the output: the guards
    # of the end of a turn print it and exit with zero. Without stopping here, the dispatcher would
    # glue this object to the output of the next branch — and what is glued together is not parsed,
    # so the refusal is lost entirely. There are two forms of a refusal under a zero code: the block
    # decision of the guards of the end of a turn and the call-denied decision of the guards of an
    # edit. The second was not recognised at all — the refusal went into the shared collected output
    # and was glued to the output of a neighbouring branch, and what is glued together is not
    # parsed: a guard called on its own answered with a denial, while through the dispatcher the
    # refusal was lost entirely.
    [ -n "$branch_out" ] || continue
    # The reading of an answer runs under the limit of a probe: a `jq` that hangs here would hold a
    # ready refusal until the app ended the dispatcher.
    printf '%s' "$branch_out" | rt_limited "$rt_probe_limit" jq -e '
        .decision == "block" or .hookSpecificOutput.permissionDecision == "deny"
    ' >/dev/null 2>&1
    code=$?
    if [ "$code" -eq 0 ]; then
        printf '%s\n' "$branch_out"
        exit 0
    fi
    if [ "$code" -eq 124 ]; then
        said_err="the hooks judged nothing: jq did not answer within $rt_probe_limit s on the answer of ${branch##*/}. Retry the action. If it repeats, the owner reinstalls jq in their own terminal."
        case "$event" in PreToolUse | Stop | SubagentStop) rt_dispatch_refuse "$said_err" ;; esac
        rt_answer_say "$event" "NOT JUDGED: $said_err"
        continue
    fi
    rt_answer_keep "$branch_out"
done

# Not one branch refused: what they printed is given out — hints and digests.
rt_answer_print "$event"
exit 0
