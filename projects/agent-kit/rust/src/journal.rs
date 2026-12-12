//! The journal of the turn exit, `<git common dir>/rt-kit/turn-exit.log`: the lines «движок упал»
//! the dispatcher writes when it releases a turn, and the reading of them at the next prompt.

use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::time::{SystemTime, UNIX_EPOCH};

/// The time now in UTC, as `date -u +%Y-%m-%dT%H:%M:%SZ` writes it.
fn utc_now() -> String {
    let secs = SystemTime::now().duration_since(UNIX_EPOCH).map_or(0, |d| d.as_secs() as i64);
    let (days, rest) = (secs.div_euclid(86_400), secs.rem_euclid(86_400));
    let z = days + 719_468;
    let era = z.div_euclid(146_097);
    let doe = z - era * 146_097;
    let yoe = (doe - doe / 1460 + doe / 36_524 - doe / 146_096) / 365;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let (d, m) = (doy - (153 * mp + 2) / 5 + 1, if mp < 10 { mp + 3 } else { mp - 9 });
    let y = yoe + era * 400 + i64::from(m <= 2);
    format!("{y:04}-{m:02}-{d:02}T{:02}:{:02}:{:02}Z", rest / 3600, rest / 60 % 60, rest % 60)
}

/// The journal in the common directory of git: the one call of git of an event.
pub fn file() -> Option<PathBuf> {
    let var = |name: &str| std::env::var(name).ok().filter(|v| !v.is_empty());
    let top = PathBuf::from(var("RT_HOOK_CWD").or_else(|| var("CLAUDE_PROJECT_DIR")).unwrap_or_else(|| ".".into()));
    let out = Command::new("git").arg("-C").arg(&top).args(["rev-parse", "--git-common-dir"]).stderr(Stdio::null()).output().ok();
    let common = out.filter(|o| o.status.success()).map(|o| String::from_utf8_lossy(&o.stdout).trim_end_matches('\n').to_string());
    common.filter(|c| !c.is_empty()).map(|c| top.join(c).join("rt-kit/turn-exit.log"))
}

/// One line of the journal, with the time before it.
pub fn write(file: &Path, line: &str) {
    use std::io::Write;
    if file.parent().is_some_and(|d| std::fs::create_dir_all(d).is_ok()) {
        let open = std::fs::OpenOptions::new().create(true).append(true).open(file);
        let _ = open.and_then(|mut f| writeln!(f, "{}\t{line}", utc_now()));
    }
}

/// A line of the journal written from outside an event: the panic of the dispatcher.
pub fn line(line: &str) {
    if let Some(file) = file() {
        write(&file, line);
    }
}

/// The last three lines «движок упал» written since the last read, the read marked; `None` when none.
pub fn unread(file: &Path) -> Option<String> {
    let text = std::fs::read_to_string(file).ok()?;
    let mark = file.with_extension("read");
    let seen: usize = std::fs::read_to_string(&mark).ok().and_then(|s| s.trim().parse().ok()).unwrap_or(0);
    let total = text.matches('\n').count();
    if total <= seen {
        return None;
    }
    let lines: Vec<&str> = text.lines().skip(seen).filter(|l| l.contains("движок упал")).map(|l| l.split_once('\t').map_or(l, |(_, r)| r)).collect();
    let fresh = lines[lines.len().saturating_sub(3)..].join("\n");
    let _ = std::fs::write(&mark, format!("{total}\n"));
    Some(fresh).filter(|f| !f.is_empty())
}
