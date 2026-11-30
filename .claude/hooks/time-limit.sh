#!/usr/bin/env bash
# rt-kit v0.42.2 · hooks/time-limit.sh · 1c4b61457787 · правится надстройкой, не здесь
# A call under the first time limiter the machine has: perl, then `timeout`, then `gtimeout`; with
# none of them the call runs without a limit — judged late beats not judged.
#
# NOT a guard and not a hook: there is deliberately no `rt-hook:` line. `flow-step-guard.sh`,
# `turn-exit-guard.sh`, `conscience-guard.sh`, `monitor-stream-guard.sh`, `owner-stop-call-guard.sh`
# and `dispatch.sh` source it and call `rt_limited <seconds> <command> [args…]`. The code of the call
# comes back as it is, and a call the limit ended comes back with 124, as GNU `timeout` gives it.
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
