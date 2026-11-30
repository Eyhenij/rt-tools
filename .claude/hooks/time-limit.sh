#!/usr/bin/env bash
# rt-kit v0.42.2 · hooks/time-limit.sh · ab6b63328c74 · правится надстройкой, не здесь
# A call under the first time limiter the machine has: `timeout`, then `gtimeout`, then perl; with
# none of them the call runs without a limit — judged late beats not judged.
#
# NOT a guard and not a hook: there is deliberately no `rt-hook:` line. `flow-step-guard.sh`,
# `turn-exit-guard.sh`, `conscience-guard.sh`, `monitor-stream-guard.sh`, `owner-stop-call-guard.sh`
# and `dispatch.sh` source it and call `rt_limited <seconds> <command> [args…]`. The code of the call comes back as it is, and a
# call the limit ended comes back with 124, as GNU `timeout` gives it.
#
# A Mac without GNU coreutils has no `timeout`: a call of the missing command failed, the hook took
# it for a failed engine, and the edit passed unjudged. A limiter counts only when it runs: bash 3.2
# names a file without the exec bit, and its failed call would pass the edit the same way.
#
# The perl limiter ends the whole process group of the call, as `timeout` does: the engine starts
# git and the shell commands of a plan, and a plain `alarm` before `exec` ended node alone and left
# them running after the limit. The group is set from both sides, so a signal never finds the child
# still in the group of the hook. HUP, INT, QUIT and TERM sent to the limiter go on to the group, and
# a second later the group gets KILL: a hook ended from outside leaves nothing running without a limit.

rt_runs() {
    local found
    found="$(command -v "$1" 2>/dev/null)" && [ -x "$found" ]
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
            my $end = sub { kill $_[0], -$pid; sleep 1; kill "KILL", -$pid; exit $_[1] };
            $SIG{ALRM} = sub { $end->("TERM", 124) };
            $SIG{HUP} = sub { $end->("HUP", 129) };
            $SIG{INT} = sub { $end->("INT", 130) };
            $SIG{QUIT} = sub { $end->("QUIT", 131) };
            $SIG{TERM} = sub { $end->("TERM", 143) };
            alarm $limit;
            waitpid($pid, 0);
            exit(($? & 127) ? 128 + ($? & 127) : $? >> 8);' "$limit" "$@"
    else
        "$@"
    fi
}
