#!/usr/bin/env bash
# rt-kit v0.42.4 · hooks/time-limit.sh · 976e4c688e39 · правится надстройкой, не здесь
# A call under the first time limiter the machine has: perl, then `timeout`, then `gtimeout`; with
# none of them the call runs without a limit — judged late beats not judged.
#
# NOT a guard and not a hook: there is deliberately no `rt-hook:` line. `flow-step-guard.sh`,
# `turn-exit-guard.sh`, `conscience-guard.sh`, `monitor-stream-guard.sh`, `owner-stop-call-guard.sh`
# and `dispatch.sh` source it and call `rt_limited <seconds> <command> [args…]`. The code of the call
# comes back as it is, and a call the limit ended comes back with 124, as GNU `timeout` gives it.
#
# On 124 the caller refuses: `rt_limit_of` reads the limit from the variable that raises it, and
# `rt_limit_refused` answers the event with that variable. `rt_refusal_answer` is the answer the
# dispatcher shares with it.
#
# The dispatcher takes from here the limits of its branches and probes — the timeout of the record of
# the event among them —, and the run of a branch.
#
# A Mac without GNU coreutils has no `timeout`: a call of the missing command failed, the hook took
# it for a failed engine, and the edit passed unjudged. A limiter counts only when it runs: bash 3.2
# names a file without the exec bit, and its failed call would pass the edit the same way.
#
# Perl goes first. It stays in the process group of the hook, so a signal sent to that group reaches
# it, while `timeout` moves itself into a group of its own and the call outlives a hook ended from
# outside. Past the limit perl sends TERM to the group of the call and KILL a second later, so a child
# that ignores TERM ends too, which `timeout` leaves running.
#
# The call is a process group of its own, set from both sides, so a signal never finds the child still
# in the group of the hook. HUP, INT, QUIT and TERM sent to the limiter go on to the group, and half a
# second later the group gets KILL. A limiter inside a limited call waits half as long as the outer
# one, `RT_LIMIT_GRACE` carries the wait down, so it ends its own group before the outer one kills it.
# A KILL cannot be passed on, so the call carries an alarm of its own two seconds past the limit: it
# ends the direct child, and what that child had started stays.

rt_runs() {
    local found
    found="$(command -v "$1" 2>/dev/null)" && [ -x "$found" ]
}

rt_limited() {
    local limit="$1"
    shift
    if rt_runs perl; then
        perl -e 'my $limit = shift;
            my $grace = $ENV{RT_LIMIT_GRACE} || 0.5;
            $ENV{RT_LIMIT_GRACE} = $grace / 2;
            my $pid = fork;
            exit 125 unless defined $pid;
            if ($pid == 0) { setpgrp(0, 0); alarm($limit + 2) if $limit > 0; exec { $ARGV[0] } @ARGV; exit 127 }
            setpgrp($pid, $pid);
            my $end = sub { kill $_[0], -$pid; select(undef, undef, undef, $_[2]); kill "KILL", -$pid; exit $_[1] };
            $SIG{ALRM} = sub { $end->("TERM", 124, 1) };
            $SIG{HUP} = sub { $end->("HUP", 129, $grace) };
            $SIG{INT} = sub { $end->("INT", 130, $grace) };
            $SIG{QUIT} = sub { $end->("QUIT", 131, $grace) };
            $SIG{TERM} = sub { $end->("TERM", 143, $grace) };
            alarm $limit;
            waitpid($pid, 0);
            exit(($? & 127) ? 128 + ($? & 127) : $? >> 8);' "$limit" "$@"
    elif rt_runs timeout; then
        timeout "$limit" "$@"
    elif rt_runs gtimeout; then
        gtimeout "$limit" "$@"
    else
        "$@"
    fi
}

# A limit with no perl, for the probes of the commands: perl itself is one of them. The call is a
# process group of its own, killed past the limit with the code 124; the sleeping watcher is ended too.
rt_watched() {
    local limit="$1" pid watcher code
    shift
    set -m
    "$@" <&0 &
    pid=$!
    (
        sleep "$limit"
        kill -KILL -- "-$pid" 2>/dev/null
    ) </dev/null >/dev/null 2>&1 &
    watcher=$!
    set +m
    wait "$pid" 2>/dev/null
    code=$?
    # KILL, to the group and to the process: bash 3.2 puts off a trap of TERM while it starts the
    # sleep, and the call would wait for the whole limit.
    kill -KILL -- "-$watcher" 2>/dev/null
    kill -KILL "$watcher" 2>/dev/null
    wait "$watcher" 2>/dev/null
    [ "$code" -eq 137 ] && return 124
    return "$code"
}

# The limiter of a probe: perl once the caller has proved it runs and set `rt_perl_ok`, else the
# watcher. A caller that set `rt_probe_deadline` gets no probe past that second of the run: several
# probes in a row share what is left, and with nothing left the code is 124.
#   rt_probe_run <limit> <command> [args…]
rt_probe_run() {
    local limit="$1" left
    shift
    if [ -n "${rt_probe_deadline:-}" ]; then
        left=$((rt_probe_deadline - SECONDS))
        [ "$left" -ge 1 ] || return 124
        [ "$limit" -le "$left" ] || limit=$left
    fi
    if [ -n "${rt_perl_ok:-}" ]; then rt_limited "$limit" "$@"; else rt_watched "$limit" "$@" 2>/dev/null; fi
}

# The limit of a probe of a command: 10 s, on the prompt of the owner 8; `RT_HOOK_LIMIT_PROBE` raises
# it to 30, there to 8.
#   rt_probe_limit_of <event>
rt_probe_limit_of() {
    local default=10 ceiling=30 value="${RT_HOOK_LIMIT_PROBE:-}"
    [ "$1" = UserPromptSubmit ] && default=8 ceiling=8
    case "$value" in '' | *[!0-9]*) value=0 ;; esac
    value=$((10#$value))
    [ "$value" -gt 0 ] || value=$default
    [ "$value" -le "$ceiling" ] || value=$ceiling
    printf '%s' "$value"
}

# The limit of the record of an event: the smallest `timeout` of the dispatcher commands of the event
# in the settings of the project. A command with no field counts as the default of the app — 600 s, on
# the prompt of the owner 30. Each file is read apart: one that does not parse or names no such command
# leaves the entry of the other in force, and with no entry read the default stands.
#   rt_record_limit <event> <root of the project> <limit of the read>
rt_record_limit() {
    local default=600 file one found=""
    [ "$1" = UserPromptSubmit ] && default=30
    for file in "$2/.claude/settings.json" "$2/.claude/settings.local.json"; do
        [ -f "$file" ] || continue
        one="$(rt_probe_run "$3" jq -r --arg e "$1" --argjson d "$default" '
            [.hooks[$e][]? | .hooks[]?
                | select((.command | type) == "string" and (.command | test("dispatch\\.sh[^A-Za-z0-9_]+" + $e + "([^A-Za-z]|$)")))
                | if (.timeout | type) == "number" then (.timeout | floor) else $d end] | min // empty' "$file" 2>/dev/null)"
        case "$one" in '' | *[!0-9]*) continue ;; esac
        [ -n "$found" ] && [ "$found" -le "$one" ] || found="$one"
    done
    printf '%s' "${found:-$default}"
}

# What is left of the limit of the record after <elapsed> s: a tenth of the record is kept back, no
# less than 3 s and no more than 20, so the refusal is written before the app ends the dispatcher.
#   rt_record_room <record> <elapsed>
rt_record_room() {
    local keep=$(($1 / 10))
    [ "$keep" -ge 3 ] || keep=3
    [ "$keep" -le 20 ] || keep=20
    printf '%s' $(($1 - $2 - keep))
}

# The variable that raises the limit of a branch, named after its file.
rt_branch_variable() {
    local name="${1##*/}"
    printf 'RT_HOOK_LIMIT_%s' "$(printf '%s' "${name%.sh}" | tr 'a-z' 'A-Z' | tr -c 'A-Z0-9' '_')"
}

# The limit of a branch: its declared one, with none or zero 300 s, on the prompt of the owner 8; its
# variable raises it; and never more than the room of the record. Prints the seconds, followed by the
# word `cut` when the room is what bounds it.
#   rt_branch_limit <event> <declared, may be empty> <variable, may be empty> <room>
rt_branch_limit() {
    local own="${2:-0}" default=300
    [ "$1" = UserPromptSubmit ] && default=8
    case "$own" in *[!0-9]*) own=0 ;; esac
    own=$((10#$own))
    [ "$own" -gt 0 ] || own=$default
    [ -n "$3" ] && own="$(rt_limit_of "$1" "$3" "$own")"
    if [ "$own" -gt "$4" ]; then printf '%s cut' "$4"; else printf '%s' "$own"; fi
}

# A branch under its limit. The input and both streams are files: a pipe would hold the caller until
# the last process of the branch closed it.
#   rt_branch_run <limit> <branch> <input file> <output file> <error file>
rt_branch_run() {
    rt_limited "$1" bash "$2" <"$3" >"$4" 2>"$5"
}

# A line of the journal of the turn exit in the common directory of git. The next turn starts with a
# «движок упал» line, so a released turn is not released in silence.
rt_refusal_journal() {
    local top="${RT_HOOK_CWD:-${CLAUDE_PROJECT_DIR:-.}}" common
    common="$(git -C "$top" rev-parse --git-common-dir 2>/dev/null)"
    case "$common" in '') return 0 ;; /*) ;; *) common="$top/$common" ;; esac
    mkdir -p "$common/rt-kit" 2>/dev/null &&
        printf '%s\t%s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$1" >>"$common/rt-kit/turn-exit.log" 2>/dev/null
}

# The refusal of the permission window of the host: the one form the app reads on `PermissionRequest`,
# where a plain text and the code 2 decide nothing. The text comes escaped for JSON.
rt_window_deny() {
    printf '{"hookSpecificOutput":{"hookEventName":"PermissionRequest","decision":{"behavior":"deny","message":"%s"}}}\n' "$1"
}

# The answer of a refusal in the form the app reads for the event: a deny of a tool call or of the
# permission window, a block of the end of a turn, plain text elsewhere. The text is escaped here,
# with no `jq`. The end of a turn is refused once: a repeated stop is released, written to the
# journal, and the code is 1.
#   rt_refusal_answer <event> <text> [the input of the hook]
rt_refusal_answer() {
    local json
    json="$(printf '%s' "$2" | LC_ALL=C tr '[:cntrl:]' ' ' | LC_ALL=C sed 's/\\/\\\\/g; s/"/\\"/g')"
    case "$1" in
        PreToolUse) printf '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"%s"}}\n' "$json" ;;
        PermissionRequest) rt_window_deny "$json" ;;
        Stop | SubagentStop)
            if printf '%s' "${3:-}" | grep -q '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then
                rt_refusal_journal "движок упал: the repeated stop is released — $2"
                return 1
            fi
            printf '{"decision":"block","reason":"%s"}\n' "$json"
            ;;
        *) printf '%s\n' "$2" ;;
    esac
}

# The limit of a check: the variable when it holds a positive whole number, cut to what the timeout of
# the event leaves above the default — 540 s, on the prompt of the owner 15 s —, else the default.
#   rt_limit_of <event> <variable> <default>
rt_limit_of() {
    local value="${!2:-}" ceiling=$(($3 + 540))
    [ "$1" = UserPromptSubmit ] && ceiling=$(($3 + 15))
    case "$value" in '' | *[!0-9]*) value=0 ;; esac
    value=$((10#$value))
    [ "$value" -gt 0 ] || value="$3"
    [ "$value" -le "$ceiling" ] || value="$ceiling"
    printf '%s' "$value"
}

# The refusal of a check that ran past its limit: what it judged, and the way out. With the limit of
# the record named, the limit was cut by it, and the way out is that field: no variable goes past it.
#   rt_limit_refused <event> <hook> <seconds> <the variables of the limit> [the input] [the record]
rt_limit_refused() {
    local word='NOT JUDGED' why
    case "$1" in PreToolUse | PermissionRequest | Stop | SubagentStop) word=BLOCKED ;; esac
    why="$2 ran past its limit of $3 s, so it judged nothing. Retry the action. If it runs past the limit again, the owner raises $4 under \"env\" of .claude/settings.local.json in their own editor and restarts the session. A value far above the default is cut. The limits of the checks of one event add up: past the timeout of its entry in .claude/settings.json the app ends the hooks with no answer, so that number is raised too."
    [ -n "${6:-}" ] && why="$2 got $3 s, all that was left of the timeout of the entry of this event ($6 s), so it judged nothing. Retry the action. If it runs out again, the owner raises \"timeout\" of the dispatcher entry of $1 in .claude/settings.json or .claude/settings.local.json in their own editor and restarts the session."
    rt_refusal_answer "$1" "$word: $why" "${5:-}"
}
