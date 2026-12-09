//! A branch under its limit. The input and both streams are files of the temporary directory of the
//! event: a pipe would hold the dispatcher until the last process a branch started closed it.

use std::fs::{self, File};
use std::os::unix::{fs::DirBuilderExt, process::ExitStatusExt};
use std::path::{Path, PathBuf};
use std::process::Command;
use std::sync::mpsc;
use std::time::Duration;

unsafe extern "C" {
    fn kill(pid: i32, sig: i32) -> i32;
}

const SIGKILL: i32 = 9;
const SIGTERM: i32 = 15;

/// The code a branch the limit ended comes back with, as GNU `timeout` gives it.
pub const PAST_LIMIT: i32 = 124;

/// The limiter of `rt_limited` in `time-limit.sh`, word for word: the branch is a process group of
/// its own; past the limit it gets TERM and a second later KILL, and the code is 124. A signal to the
/// limiter goes on to the group, `RT_LIMIT_GRACE` halved for what runs inside, and the branch carries
/// an alarm of its own two seconds past the limit.
const LIMITER: &str = r#"my $limit = shift;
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
            exit(($? & 127) ? 128 + ($? & 127) : $? >> 8);"#;

/// Runs `bash <branch>` under the limiter, with the input file on its stream and the streams into
/// files. The dispatcher waits for the limiter, and a second past the limit and its grace ends its
/// group itself. A branch that cannot be started counts as exited with 127.
pub fn run(limit: u64, branch: &Path, env: &[(String, String)], input: &Path, out: &Path, err: &Path) -> i32 {
    let files = (File::open(input), File::create(out), File::create(err));
    let (Ok(stdin), Ok(stdout), Ok(stderr)) = files else { return 127 };
    let mut command = Command::new("perl");
    // The limiter stays in the group of the dispatcher: a signal the app sends to it reaches the branch.
    command.args(["-e", LIMITER, &limit.to_string(), "bash"]).arg(branch).stdin(stdin).stdout(stdout).stderr(stderr);
    command.envs(env.iter().map(|(k, v)| (k.as_str(), v.as_str())));
    let Ok(mut child) = command.spawn() else { return 127 };
    let limiter = child.id() as i32;
    let (tx, rx) = mpsc::channel();
    std::thread::spawn(move || {
        let _ = tx.send(child.wait());
    });
    match rx.recv_timeout(Duration::from_secs(limit + 3)) {
        Ok(Ok(s)) => s.code().unwrap_or_else(|| 128 + s.signal().unwrap_or(0)),
        Ok(Err(_)) => 127,
        Err(_) => {
            // SAFETY: the limiter itself did not end: it is stopped, as the app would stop it.
            unsafe { kill(limiter, SIGTERM) };
            let _ = rx.recv_timeout(Duration::from_secs(1));
            unsafe { kill(limiter, SIGKILL) };
            PAST_LIMIT
        }
    }
}

/// A full disk cuts the answer of a branch short, and a refusal cut short is read as nothing: the
/// directory must still take `bytes` more.
pub fn room(file: &Path, bytes: usize) -> bool {
    let done = fs::write(file, vec![b' '; bytes]).is_ok();
    let _ = fs::remove_file(file);
    done
}

/// The temporary directory of an event, removed with it; `None` when it cannot be made.
pub struct Scratch(pub PathBuf);

impl Scratch {
    pub fn make(base: &str) -> Option<Scratch> {
        let base = if base.is_empty() { "/tmp" } else { base };
        for n in 0..100u32 {
            let dir = Path::new(base).join(format!("rt-dispatch.{}.{n}", std::process::id()));
            // Only its owner reads it, as `mktemp -d` gave: the input of the event holds commands and file text.
            if fs::DirBuilder::new().mode(0o700).create(&dir).is_ok() {
                return Some(Scratch(dir));
            }
        }
        None
    }
}

impl Drop for Scratch {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.0);
    }
}

#[cfg(test)]
#[path = "branch_run_tests.rs"]
mod tests;
