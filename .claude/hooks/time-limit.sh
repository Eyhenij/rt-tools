#!/usr/bin/env bash
# rt-kit v0.42.2 · hooks/time-limit.sh · acac359140d5 · правится надстройкой, не здесь
# A call under the first time limiter the machine has: `timeout`, then `gtimeout`, then perl; with
# none of them the call runs without a limit — judged late beats not judged.
#
# NOT a guard and not a hook: there is deliberately no `rt-hook:` line. `flow-step-guard.sh` sources it
# and calls `rt_limited <seconds> <command> [args…]`. The code of the call comes back as it is, and a
# call the limit ended comes back with 124, as GNU `timeout` gives it.
#
# A Mac without GNU coreutils has no `timeout`: a call of the missing command failed, the hook took
# it for a failed engine, and the edit passed unjudged. A limiter counts only when it runs: bash 3.2
# names a file without the exec bit, and its failed call would pass the edit the same way.
#
# The perl limiter ends the whole process group of the call, as `timeout` does: the engine starts
# git and the shell commands of a plan, and a plain `alarm` before `exec` ended node alone and left
# them running after the limit. The group is set from both sides, so a signal never finds the child
# still in the group of the hook; TERM and INT sent to the limiter go on to the group.

rt_runs() {
    local path
    path="$(command -v "$1" 2>/dev/null)" && [ -x "$path" ]
}

rt_limited() {
    local limit="$1"
    shift
    if rt_runs timeout; then
        timeout "$limit" "$@"
    elif rt_runs gtimeout; then
        gtimeout "$limit" "$@"
    elif rt_runs perl; then
        perl -e 'my $limit = shift;
            my $pid = fork;
            exit 125 unless defined $pid;
            if ($pid == 0) { setpgrp(0, 0); exec { $ARGV[0] } @ARGV; exit 127 }
            setpgrp($pid, $pid);
            $SIG{ALRM} = sub { kill "TERM", -$pid; sleep 1; kill "KILL", -$pid; exit 124 };
            $SIG{TERM} = sub { kill "TERM", -$pid; exit 143 };
            $SIG{INT} = sub { kill "INT", -$pid; exit 130 };
            alarm $limit;
            waitpid($pid, 0);
            exit(($? & 127) ? 128 + ($? & 127) : $? >> 8);' "$limit" "$@"
    else
        "$@"
    fi
}
