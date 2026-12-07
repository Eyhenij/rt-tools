//! The map of branches: what every `*.sh` file of the hooks directory declares, kept between events
//! and rebuilt when the sign of the directory changes.

use crate::command_line;
use serde_json::{Value, json};
use std::ffi::{CString, c_char, c_void};
use std::fs;
use std::os::unix::fs::{DirBuilderExt, MetadataExt, PermissionsExt};
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};

/// The version of the stored map: a map of another binary is rebuilt, never trusted.
const VERSION: &str = concat!("rt-kit map 1 ", env!("CARGO_PKG_VERSION"));

/// One branch: its declarations, its limit, its place at the start and its command line.
#[derive(Debug, Clone, PartialEq)]
pub struct Branch {
    pub path: PathBuf,
    pub declarations: Vec<String>,
    pub timeout: Option<String>,
    pub start: Option<u64>,
    pub commands: Vec<String>,
}

/// The map: the branches by name, and whether the files the branches source are usable.
#[derive(Debug, Clone, PartialEq)]
pub struct Map {
    pub branches: Vec<Branch>,
    pub limiter_ok: bool,
    pub facts_ok: bool,
    pub tail_ok: bool,
}

/// The sign of the directory: name, size, change times and inode of every `*.sh` file.
fn sign(dir: &Path) -> Option<Vec<Value>> {
    let mut files: Vec<(String, Value)> = Vec::new();
    for entry in fs::read_dir(dir).ok()? {
        let entry = entry.ok()?;
        let name = entry.file_name().to_string_lossy().into_owned();
        if !name.ends_with(".sh") {
            continue;
        }
        let Ok(m) = fs::metadata(entry.path()) else { continue };
        let times = [m.mtime(), m.mtime_nsec(), m.ctime(), m.ctime_nsec()];
        files.push((name.clone(), json!([name, m.size(), times, m.ino()])));
    }
    files.sort_by(|a, b| a.0.as_bytes().cmp(b.0.as_bytes()));
    Some(files.into_iter().map(|(_, v)| v).collect())
}

/// The lines of a file after a header word, its blanks dropped.
fn lines_after<'a>(text: &'a str, word: &'a str) -> impl Iterator<Item = &'a str> + 'a {
    text.lines().filter_map(move |l| l.strip_prefix(word)).map(|l| l.trim_start())
}

/// Reads one branch from its text; `None` when it declares no event.
fn branch(path: PathBuf, text: &str) -> Option<Branch> {
    if !text.lines().any(|l| l.starts_with("# rt-hook:")) {
        return None;
    }
    let digits = |s: &str| s.chars().take_while(char::is_ascii_digit).collect::<String>();
    let start = text.lines().find_map(|l| {
        let rest = l.strip_prefix("# rt-start: ")?;
        let place = digits(rest);
        let tail = &rest[place.len()..];
        (!place.is_empty() && (tail.is_empty() || tail.starts_with(' '))).then(|| place.parse().ok())?
    });
    Some(Branch {
        declarations: lines_after(text, "# rt-hook:").map(str::to_string).collect(),
        timeout: lines_after(text, "# rt-hook-timeout:").map(digits).find(|d| !d.is_empty()),
        start,
        commands: lines_after(text, "# rt-hook-command:").flat_map(command_line::parse).collect(),
        path,
    })
}

/// A file the branches source is usable: it loads to its last line and defines every function named.
fn usable(path: &Path, functions: &[&str]) -> bool {
    let script = r#". "$1" >/dev/null 2>&1 || exit 1; shift; for f in "$@"; do command -v "$f" >/dev/null 2>&1 || exit 1; done"#;
    path.is_file()
        && Command::new("bash").args(["-c", script, "rt-kit"]).arg(path).args(functions)
            .stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::null()).status().is_ok_and(|s| s.success())
}

/// Builds the map from the files of the directory.
fn build(dir: &Path) -> Map {
    let mut names: Vec<String> = fs::read_dir(dir)
        .map(|it| it.flatten().map(|e| e.file_name().to_string_lossy().into_owned()).collect())
        .unwrap_or_default();
    names.retain(|n| n.ends_with(".sh"));
    names.sort_by(|a, b| a.as_bytes().cmp(b.as_bytes()));
    let branches = names
        .into_iter()
        .filter_map(|n| fs::read(dir.join(&n)).ok().map(|b| (n, String::from_utf8_lossy(&b).into_owned())))
        .filter_map(|(n, text)| branch(dir.join(n), &text))
        .collect();
    let limiter = ["rt_runs", "rt_limited", "rt_limit_of", "rt_limit_refused", "rt_refusal_journal", "rt_refusal_answer"];
    Map {
        branches,
        limiter_ok: usable(&dir.join("time-limit.sh"), &limiter),
        facts_ok: usable(&dir.join("facts.sh"), &["rt_command_starts", "rt_node_pin_mismatch"]),
        tail_ok: usable(&dir.join("deny-tail.sh"), &["rt_deny_tail"]),
    }
}

fn to_json(dir: &Path, sign: &[Value], map: &Map) -> Value {
    let branches: Vec<Value> = map
        .branches
        .iter()
        .map(|b| json!({"path": b.path, "declarations": b.declarations, "timeout": b.timeout, "start": b.start, "commands": b.commands}))
        .collect();
    json!({"version": VERSION, "dir": dir, "sign": sign, "branches": branches,
        "helpers": [map.limiter_ok, map.facts_ok, map.tail_ok]})
}

fn from_json(value: &Value, dir: &Path, sign: &[Value]) -> Option<Map> {
    if value["version"] != VERSION || value["dir"] != json!(dir) || value["sign"].as_array()? != sign {
        return None;
    }
    let strings = |v: &Value| -> Option<Vec<String>> { v.as_array()?.iter().map(|s| s.as_str().map(String::from)).collect() };
    let branches = value["branches"]
        .as_array()?
        .iter()
        .map(|b| {
            Some(Branch {
                path: PathBuf::from(b["path"].as_str()?),
                declarations: strings(&b["declarations"])?,
                timeout: b["timeout"].as_str().map(String::from),
                start: b["start"].as_u64(),
                commands: strings(&b["commands"])?,
            })
        })
        .collect::<Option<Vec<_>>>()?;
    let helpers = value["helpers"].as_array()?;
    let flag = |i: usize| helpers.get(i).and_then(Value::as_bool);
    Some(Map { branches, limiter_ok: flag(0)?, facts_ok: flag(1)?, tail_ok: flag(2)? })
}

/// Writes a file whole by a rename: a reader sees the old file or the new one, never a half.
pub fn replace(path: &Path, text: &str) {
    // The store directory alone is made: a missing directory above it, `TMPDIR` among them, stays missing.
    let Some(parent) = path.parent() else { return };
    let _ = fs::DirBuilder::new().mode(0o700).create(parent);
    if !private(parent) {
        return;
    }
    let part = parent.join(format!(".{}.{}", path.file_name().unwrap_or_default().to_string_lossy(), std::process::id()));
    if fs::write(&part, text).is_ok() && fs::rename(&part, path).is_err() {
        let _ = fs::remove_file(&part);
    }
}

unsafe extern "C" {
    fn getuid() -> u32;
    fn regcomp(re: *mut RegexT, pattern: *const c_char, flags: i32) -> i32;
    fn regexec(re: *const RegexT, text: *const c_char, n: usize, m: *mut c_void, flags: i32) -> i32;
    fn regfree(re: *mut RegexT);
}

#[repr(C)]
struct RegexT([u64; 32]);

/// Whether a call sample, a POSIX extended expression, matches the whole subject, as `[[ =~ ]]` of
/// bash does; a sample that is not an expression matches nothing.
pub fn matches(sample: &str, subject: &str) -> bool {
    let (Ok(p), Ok(s)) = (CString::new(format!("^({sample})$")), CString::new(subject)) else { return false };
    let mut re = RegexT([0; 32]);
    // SAFETY: the buffer outsizes `regex_t` of both C libraries, and it is freed once compiled.
    unsafe {
        if regcomp(&mut re, p.as_ptr(), 1) != 0 {
            return false;
        }
        let found = regexec(&re, s.as_ptr(), 0, std::ptr::null_mut(), 0) == 0;
        regfree(&mut re);
        found
    }
}

/// A store directory is trusted only when it is the user's own and closed to others: a map names
/// the files the binary runs. One of the user's own left open is closed.
pub fn private(dir: &Path) -> bool {
    let Ok(meta) = fs::symlink_metadata(dir) else { return false };
    // SAFETY: `getuid` takes nothing and cannot fail.
    if !meta.is_dir() || meta.uid() != unsafe { getuid() } {
        return false;
    }
    meta.mode() & 0o077 == 0 || fs::set_permissions(dir, fs::Permissions::from_mode(0o700)).is_ok()
}

/// The map of the directory: the stored one while the sign holds, else built anew and stored. A
/// store that cannot be read or written leaves the map built in memory.
pub fn load(dir: &Path, cache: &Path) -> Map {
    let file = cache.join("map.json");
    let Some(sign) = sign(dir) else { return build(dir) };
    if cache.exists() && !private(cache) {
        return build(dir);
    }
    let stored = fs::read(&file).ok().and_then(|b| serde_json::from_slice::<Value>(&b).ok());
    if let Some(map) = stored.and_then(|v| from_json(&v, dir, &sign)) {
        return map;
    }
    let map = build(dir);
    replace(&file, &to_json(dir, &sign, &map).to_string());
    map
}

/// The branches of an event in the order they answer: at the start of a session by the place
/// each declares, a branch without one after all with one; elsewhere, and between equal places,
/// by name, bytes compared.
pub fn places(map: &Map, event: &str) -> Vec<Branch> {
    let mut branches = map.branches.clone();
    if event == "SessionStart" {
        branches.sort_by_key(|b| b.start.unwrap_or(9_999_999_999));
    }
    branches
}

#[cfg(test)]
#[path = "hook_map_tests.rs"]
mod tests;
