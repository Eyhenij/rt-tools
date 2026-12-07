//! The dispatcher of agent events: reads the input once, judges the commands the branches run on,
//! and calls the branches of the event in order; the first refusal ends the event.

use crate::answers::{self, Answers, say};
use crate::branch_run::{self, Scratch};
use crate::{command_line, hook_map, input, probes};
use serde_json::Value;
use std::ffi::{CString, c_char, c_void};
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::time::{Instant, SystemTime, UNIX_EPOCH};

/// What the event ends with: the output stream, the error stream and the exit code.
pub struct Done(pub String, pub String, pub i32);
type Step<T = ()> = Result<T, Done>;

fn var(name: &str) -> Option<String> {
    std::env::var(name).ok().filter(|v| !v.is_empty())
}

#[repr(C)]
struct RegexT([u64; 32]);
unsafe extern "C" {
    fn regcomp(re: *mut RegexT, pattern: *const c_char, flags: i32) -> i32;
    fn regexec(re: *const RegexT, text: *const c_char, n: usize, m: *mut c_void, flags: i32) -> i32;
    fn regfree(re: *mut RegexT);
}

/// Whether a call sample, a POSIX extended expression, matches the whole subject, as `[[ =~ ]]` of
/// bash does; a sample that is not an expression matches nothing.
fn matches(sample: &str, subject: &str) -> bool {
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

/// The smallest `timeout` of the dispatcher entries of the event in the settings of the project;
/// an entry without one counts as the default of the app — 600 s, on the prompt of the owner 30.
fn record_limit(event: &str, root: &Path) -> i64 {
    let default = if event == "UserPromptSubmit" { 30 } else { 600 };
    let names_event = |c: &str| c.match_indices("dispatch.sh").any(|(at, w)| {
        let rest = &c[at + w.len()..];
        let after = rest.trim_start_matches(|ch: char| !(ch.is_ascii_alphanumeric() || ch == '_'));
        after.len() < rest.len() && after.strip_prefix(event).is_some_and(|t| !t.starts_with(|ch: char| ch.is_ascii_alphabetic()))
    });
    let one = |file: &str| -> Option<i64> {
        let v: Value = serde_json::from_slice(&std::fs::read(root.join(".claude").join(file)).ok()?).ok()?;
        let entries = v["hooks"][event].as_array()?.iter().flat_map(|e| e["hooks"].as_array().cloned().unwrap_or_default());
        entries.filter(|h| h["command"].as_str().is_some_and(names_event)).map(|h| h["timeout"].as_f64().map_or(default, |t| t.floor() as i64)).min()
    };
    ["settings.json", "settings.local.json"].iter().filter_map(|f| one(f)).min().unwrap_or(default)
}

/// What is left of the record after `elapsed` s: a tenth is kept back, 3 s to 20 s.
fn record_room(record: i64, elapsed: i64) -> i64 {
    record - elapsed - (record / 10).clamp(3, 20)
}

/// A positive whole number of a variable, else `default`, never above `ceiling`.
fn whole(value: Option<String>, default: u64, ceiling: u64) -> u64 {
    let v = value.filter(|v| v.chars().all(|c| c.is_ascii_digit())).and_then(|v| v.trim_start_matches('0').parse().ok()).unwrap_or(0);
    if v > 0 { v.min(ceiling) } else { default.min(ceiling) }
}

/// The journal of the turn exit in the common directory of git: the one call of git of an event.
fn journal_file() -> Option<PathBuf> {
    let top = PathBuf::from(var("RT_HOOK_CWD").or_else(|| var("CLAUDE_PROJECT_DIR")).unwrap_or_else(|| ".".into()));
    let out = Command::new("git").arg("-C").arg(&top).args(["rev-parse", "--git-common-dir"]).stderr(Stdio::null()).output().ok();
    let common = out.filter(|o| o.status.success()).map(|o| String::from_utf8_lossy(&o.stdout).trim_end_matches('\n').to_string());
    common.filter(|c| !c.is_empty()).map(|c| top.join(c).join("rt-kit/turn-exit.log"))
}

fn write_line(file: &Path, line: &str) {
    use std::io::Write;
    if file.parent().is_some_and(|d| std::fs::create_dir_all(d).is_ok()) {
        let open = std::fs::OpenOptions::new().create(true).append(true).open(file);
        let _ = open.and_then(|mut f| writeln!(f, "{}\t{line}", utc_now()));
    }
}

/// A line of the journal written from outside an event: the panic of the dispatcher.
pub fn journal_line(line: &str) {
    if let Some(file) = journal_file() {
        write_line(&file, line);
    }
}

/// The store of the map: `.claude/rt-kit/cache/` of a tree, or, for hooks that stand outside a
/// tree, a directory under `TMPDIR` named by the hooks directory.
pub fn cache_dir(here: &Path) -> PathBuf {
    use std::os::unix::ffi::OsStrExt;
    let abs = std::fs::canonicalize(here).unwrap_or_else(|_| here.to_path_buf());
    if abs.ends_with(".claude/hooks") {
        return abs.with_file_name("rt-kit").join("cache");
    }
    let hash = abs.as_os_str().as_bytes().iter().fold(0xcbf2_9ce4_8422_2325_u64, |h, b| (h ^ u64::from(*b)).wrapping_mul(0x100_0000_01b3));
    PathBuf::from(var("TMPDIR").unwrap_or_else(|| "/tmp".into())).join(format!("rt-kit-cache-{hash:016x}"))
}

struct Event {
    name: String,
    input: input::Input,
    here: PathBuf,
    started: Instant,
    tail: bool,
    limiter: bool,
    journal: Option<Option<PathBuf>>,
}

impl Event {
    fn elapsed(&self) -> i64 {
        self.started.elapsed().as_secs() as i64
    }

    /// A field of the input; with no parsed input, the variable the dispatcher inherited.
    fn field(&self, name: &str) -> String {
        let Some(f) = &self.input.fields else { return var(name).unwrap_or_default() };
        match name {
            "RT_HOOK_TOOL" => f.tool.clone(),
            "RT_HOOK_CMD" => f.command.clone(),
            _ => f.source.clone(),
        }
    }

    fn journal_file(&mut self) -> Option<PathBuf> {
        self.journal.get_or_insert_with(journal_file).clone()
    }

    fn journal(&mut self, line: &str) {
        if let Some(file) = self.journal_file() {
            write_line(&file, line);
        }
    }

    /// The refusal of the dispatcher: a decision on the events it refuses, words on the others.
    fn refuse(&mut self, text: &str) -> Done {
        if !answers::refusing(&self.name) {
            return Done(format!("NOT JUDGED: {text}\n"), String::new(), 0);
        }
        let reason = if self.tail { format!("BLOCKED: {text} {}", answers::TAIL) } else { format!("BLOCKED: {text}") };
        if self.name == "PermissionRequest" {
            return Done(answers::window_deny(&answers::escape(&reason)), String::new(), 0);
        }
        let repeated = self.input.stop_repeated();
        if self.limiter {
            return match answers::refusal_answer(&self.name, &reason, repeated) {
                Some(answer) => Done(answer, String::new(), 0),
                None => {
                    self.journal(&format!("движок упал: the repeated stop is released — {reason}"));
                    Done(String::new(), String::new(), 0)
                }
            };
        }
        if self.name != "PreToolUse" && repeated {
            self.journal(&format!("движок упал: the repeated stop is released — {text}"));
            return Done(String::new(), String::new(), 0);
        }
        Done(String::new(), format!("{reason}\n"), 2)
    }

    /// Whether a merge, a rebase or a cherry-pick goes on in the repository of the hooks.
    fn merging(&self) -> bool {
        ["MERGE_HEAD", "REBASE_HEAD", "CHERRY_PICK_HEAD"].iter().any(|head| {
            Command::new("git").arg("-C").arg(&self.here).args(["rev-parse", "-q", "--verify", head])
                .stdout(Stdio::null()).stderr(Stdio::null()).status().is_ok_and(|s| s.success())
        })
    }

    fn parses(file: &Path) -> bool {
        Command::new("bash").arg("-n").arg(file).stdin(Stdio::null()).stderr(Stdio::null()).status().is_ok_and(|s| s.success())
    }

    /// A file of the hooks that does not parse, or a missing limiter.
    fn broken(&self) -> bool {
        let files = std::fs::read_dir(&self.here).map(|it| it.flatten().map(|e| e.path()).collect::<Vec<_>>()).unwrap_or_default();
        !self.here.join("time-limit.sh").is_file() || files.iter().any(|f| f.extension().is_some_and(|x| x == "sh") && !Self::parses(f))
    }
}

/// Runs the event; the store of the map lies in `cache`.
pub fn run(name: &str, here: &Path, cache: &Path, raw: &str) -> Done {
    match dispatch(name, here, cache, raw) {
        Ok(()) => Done(String::new(), String::new(), 0),
        Err(done) => done,
    }
}

/// The probe of a command the branches run on: not found and found running no code are listed
/// apart. With no facts only the presence is asked, with no limiter perl alone is probed.
fn note(command: &str, limit: Option<u64>, facts: bool, path: &str, store: &mut probes::Store, (absent, dead): &mut (Vec<String>, Vec<String>)) -> bool {
    let Some(found) = probes::which(command, path) else {
        absent.push(command.into());
        return false;
    };
    let Some(limit) = limit.filter(|_| facts).or((command == "perl" && facts).then_some(10)) else { return true };
    let (name, key) = (format!("starts {command}"), serde_json::json!([probes::file_key(&found), limit]));
    if store.get(&name, &key).is_some() {
        return true;
    }
    let why = match probes::starts(&found, limit, path) {
        Ok(_) => return { store.put(&name, key, Value::Bool(true)); true },
        Err(124) => format!("did not answer within {limit} s"),
        Err(_) => "runs no code".to_string(),
    };
    dead.push(format!("{command} at {} {why}", found.display()));
    false
}

/// The start and the exit of a branch, for the measurement of the overhead.
fn speed(branch: &str, what: &str) {
    let Some(file) = var("RT_KIT_SPEED_LOG") else { return };
    let now = SystemTime::now().duration_since(UNIX_EPOCH).map_or(0.0, |d| d.as_secs_f64());
    use std::io::Write;
    let _ = std::fs::OpenOptions::new().create(true).append(true).open(file).and_then(|mut f| writeln!(f, "{branch}\t{what}\t{now:.6}"));
}

fn dispatch(name: &str, here: &Path, cache: &Path, raw: &str) -> Step {
    if name.is_empty() || raw.trim_end_matches('\n').is_empty() || !here.is_dir() {
        return Ok(());
    }
    let map = hook_map::load(here, cache);
    let mut ev = Event { name: name.into(), input: input::fields(raw), here: here.into(), started: Instant::now(), tail: map.tail_ok, limiter: map.limiter_ok, journal: None };
    if ev.input.text.is_empty() {
        return Ok(());
    }
    let mut store = probes::Store::load(cache, name == "SessionStart");
    let mut env = ev.input.env();
    if let Some(locale) = probes::locale(&mut store) {
        env.push(("LC_ALL".into(), locale));
    }
    let mut path = var("PATH").unwrap_or_default();
    let prompt = name == "UserPromptSubmit";
    let mut probe_limit = map.limiter_ok.then(|| whole(var("RT_HOOK_LIMIT_PROBE"), if prompt { 8 } else { 10 }, if prompt { 8 } else { 30 }));
    let mut lists = (Vec::<String>::new(), Vec::<String>::new());
    let perl_ok = note("perl", probe_limit, map.facts_ok, &path, &mut store, &mut lists) && probe_limit.is_some() && map.facts_ok;
    // With no `jq` that runs the shell read no command, and nothing passed by its words.
    let jq_ok = note("jq", probe_limit, map.facts_ok, &path, &mut store, &mut lists);
    let strict = var("CLAUDE_PROJECT_DIR").map_or_else(|| here.join("../.."), PathBuf::from);
    let (mut record, mut deadline) = (None, None);
    if perl_ok && lists.0.is_empty() && lists.1.is_empty() {
        let r = record_limit(name, &strict);
        let d = record_room(r, 0);
        let room = d - ev.elapsed();
        probe_limit = probe_limit.map(|l| if (l as i64) <= room { l } else { room.max(1) as u64 });
        (record, deadline) = (Some(r), Some(d));
    }
    let (mut unserved, mut node_said) = (false, (1, String::new()));
    if !perl_ok {
        if probes::which("node", &path).is_none() {
            note("node", probe_limit, map.facts_ok, &path, &mut store, &mut lists);
        }
    } else {
        let probe = probe_limit.unwrap_or(10);
        let (started, deadline) = (ev.started, deadline.unwrap_or(0));
        let left = move || probe.min((deadline - started.elapsed().as_secs() as i64).max(0) as u64);
        let mut roots = vec![here.join("../..")];
        if probes::pin(&strict).is_none() {
            let top = Command::new("git").arg("-C").arg(var("RT_HOOK_CWD").unwrap_or_else(|| ".".into())).args(["rev-parse", "--show-toplevel"]).stderr(Stdio::null()).output();
            roots.extend(top.ok().filter(|o| o.status.success()).map(|o| PathBuf::from(String::from_utf8_lossy(&o.stdout).trim_end())));
        }
        match probes::node(&strict, &roots, "20", (&left, probe), &path, &mut store) {
            Ok(Some(dir)) => path = format!("{}:{path}", dir.display()),
            Ok(None) => {}
            Err(said) => {
                (unserved, node_said) = (true, said);
                if !lists.0.is_empty() || !lists.1.is_empty() {
                    note("node", probe_limit, map.facts_ok, &path, &mut store, &mut lists);
                }
            }
        }
    }
    store.save();
    let root = std::fs::canonicalize(var("CLAUDE_PROJECT_DIR").or_else(|| var("RT_HOOK_CWD")).unwrap_or_else(|| ".".into())).unwrap_or_default();
    let rel = std::fs::canonicalize(here).ok().and_then(|h| h.strip_prefix(&root).ok().filter(|r| !r.as_os_str().is_empty()).map(Path::to_path_buf));
    let recovery = format!("git checkout --ours -- {}", rel.map_or(".claude/hooks".into(), |r| r.display().to_string()));
    let files_ok = map.limiter_ok && map.facts_ok;
    let mut cmd = String::new();
    if jq_ok && matches!(name, "PreToolUse" | "PermissionRequest") {
        cmd = ev.field("RT_HOOK_CMD").trim().to_string();
        if let Some(rest) = cmd.strip_prefix("git -C ").and_then(|r| r.find([' ', '\t']).map(|at| &r[at + 1..])) {
            if !cmd["git -C ".len()..].split([' ', '\t']).next().unwrap_or("").contains([';', '&', '|', '$', '`']) {
                cmd = format!("git {rest}");
            }
        }
        let tail = cmd.strip_prefix(&format!("{recovery}/")).map(String::from);
        if let Some(t) = tail.filter(|t| t.ends_with(".sh") && !cmd.contains("..") && t.chars().all(|c| c.is_ascii_alphanumeric() || "_./-".contains(c))) {
            let _ = t;
            cmd = recovery.clone();
        }
        let way_out = [recovery.as_str(), "git merge --abort", "git rebase --abort", "git cherry-pick --abort"].contains(&cmd.as_str());
        if way_out && (!lists.0.is_empty() || !lists.1.is_empty() || unserved || !files_ok || ev.broken()) && ev.merging() {
            return Ok(());
        }
    }
    if (!lists.1.is_empty() || unserved) && deadline.is_some_and(|d| ev.elapsed() >= d) {
        return Err(ev.refuse(&format!("the hooks judged nothing: {}", say::record(name, record.unwrap_or(0)))));
    }
    if !lists.0.is_empty() || !lists.1.is_empty() {
        return Err(ev.refuse(&format!("the hooks judged nothing: {}", say::listed(&lists.0, &lists.1, &path))));
    }
    for (ok, file) in [(map.limiter_ok, "time-limit.sh"), (map.facts_ok, "facts.sh")] {
        if !ok {
            return Err(ev.refuse(&format!("the hooks judged nothing: {}", say::lost(file, &recovery))));
        }
    }
    if unserved {
        return Err(unmet(&mut ev, &strict, node_said, probe_limit.unwrap_or(10), &cmd, &path));
    }
    let mut answers = Answers::default();
    if prompt {
        journal_read(&mut ev, &mut answers);
    }
    let branches = hook_map::places(&map, name);
    if branches.is_empty() && answers.count() == 0 {
        return Ok(());
    }
    let tmp = var("TMPDIR").unwrap_or_else(|| "/tmp".into());
    let unwritten = |ev: &mut Event, answers: &mut Answers| -> Done {
        let said = format!("the hooks judged nothing: {}", say::unwritten(&tmp));
        if answers::refusing(name) {
            return ev.refuse(&said);
        }
        answers.say(name, &format!("NOT JUDGED: {said}"));
        Done(answers.print(name), String::new(), 0)
    };
    let Some(scratch) = Scratch::make(&tmp).filter(|s| std::fs::write(s.0.join("in"), &ev.input.text).is_ok()) else {
        return Err(unwritten(&mut ev, &mut answers));
    };
    env.push(("PATH".into(), path.clone()));
    let subject = Some(ev.field("RT_HOOK_TOOL")).filter(|s| !s.is_empty()).unwrap_or_else(|| ev.field("RT_HOOK_SOURCE"));
    let bash_call = matches!(name, "PreToolUse" | "PermissionRequest") && subject == "Bash";
    let limit_vars = std::env::vars().any(|(k, _)| k.starts_with("RT_HOOK_LIMIT_"));
    let record = record.unwrap_or(0);
    let text = ev.field("RT_HOOK_CMD");
    let called: Vec<_> = branches.iter().filter(|b| b.declarations.iter().any(|d| {
        let (event, rest) = d.split_once(' ').unwrap_or((d, ""));
        let sample = rest.trim_start();
        event == name && (sample.is_empty() || sample == "*" || sample == ".*" || matches(sample, &subject))
    })).filter(|b| !bash_call || command_line::runs(&text, &b.commands)).collect();
    for (number, branch) in called.into_iter().enumerate() {
        let file = branch.path.file_name().map(|f| f.to_string_lossy().into_owned()).unwrap_or_default();
        let variable = format!("RT_HOOK_LIMIT_{}", file.trim_end_matches(".sh").to_ascii_uppercase().chars().map(|c| if c.is_ascii_alphanumeric() { c } else { '_' }).collect::<String>());
        let default = if prompt { 8 } else { 300 };
        let own = whole(branch.timeout.clone(), default, u64::MAX);
        let own = if limit_vars { whole(var(&variable), own, own + if prompt { 15 } else { 540 }) } else { own };
        let room = record_room(record, ev.elapsed());
        let (limit, cut) = if own as i64 > room { (room.max(0) as u64, Some(record as u64)) } else { (own, None) };
        let files = scratch.0.join((number + 1).to_string());
        let (mut code, mut out, mut err) = (branch_run::PAST_LIMIT, String::new(), String::new());
        if limit >= 1 {
            speed(&file, "start");
            code = branch_run::run(limit, &branch.path, &env, &scratch.0.join("in"), &files.with_extension("out"), &files.with_extension("err"));
            speed(&file, "exit");
            if code != branch_run::PAST_LIMIT {
                let read = |p: PathBuf| String::from_utf8_lossy(&std::fs::read(p).unwrap_or_default()).trim_end_matches('\n').to_string();
                (out, err) = (read(files.with_extension("out")), read(files.with_extension("err")));
                if !branch_run::room(&scratch.0.join("room"), 4 * out.chars().count() + 4096) {
                    return Err(unwritten(&mut ev, &mut answers));
                }
            }
        }
        if code == branch_run::PAST_LIMIT {
            let refusal = answers::limit_refused(name, &file, limit, &variable, cut);
            if !answers::refusing(name) {
                answers.say(name, &refusal);
            } else if let Some(answer) = answers::refusal_answer(name, &refusal, ev.input.stop_repeated()) {
                return Err(Done(answer, String::new(), 0));
            } else {
                ev.journal(&format!("движок упал: the repeated stop is released — {refusal}"));
            }
            continue;
        }
        if code == 127 {
            store.drop_entry("node");
            store.save();
        }
        if code != 0 && name == "Stop" {
            ev.journal(&format!("движок упал: {file} exited {code}"));
            continue;
        }
        if code != 0 {
            let refusal = if !Event::parses(&branch.path) {
                answers::unparsed(&file, &recovery, ev.merging())
            } else if !out.is_empty() {
                out
            } else if !err.is_empty() {
                err
            } else {
                format!("The guard {file} exited with code {code} and printed nothing: the file looks broken.")
            };
            if name == "PermissionRequest" {
                return Err(Done(answers::window_deny(&answers::escape(&refusal)), String::new(), 0));
            }
            return Err(Done(format!("{refusal}\n"), format!("{refusal}\n"), code));
        }
        if out.is_empty() {
            continue;
        }
        if answers::refused(&out) {
            return Err(Done(format!("{out}\n"), String::new(), 0));
        }
        answers.keep(out);
    }
    Err(Done(answers.print(name), String::new(), 0))
}

/// The refusal of a node that does not serve; the one command that installs it passes.
fn unmet(ev: &mut Event, strict: &Path, (code, have): (i32, String), limit: u64, cmd: &str, path: &str) -> Done {
    let pin = probes::pin(strict);
    if let Some(p) = pin.as_deref().filter(|p| probes::pin_old(Some(p))) {
        return ev.refuse(&format!("the hooks judged nothing: {}", say::pin_old(p)));
    }
    let home = probes::nvm_home();
    let version = pin.clone().unwrap_or_else(|| "20".into());
    let want = pin.as_ref().map_or("node 20 or newer is needed".to_string(), |p| format!("node v{p} is pinned in .nvmrc"));
    let said = match probes::which("node", path) {
        None => "PATH gives no node".to_string(),
        Some(found) if code == 0 => format!("PATH gives v{have} at {}", found.display()),
        Some(found) if code == 124 => format!("node at {} did not answer within {limit} s (RT_HOOK_LIMIT_PROBE raises that limit)", found.display()),
        Some(found) => format!("node at {} runs no script", found.display()),
    };
    let install = format!("source \"${{NVM_DIR:-$HOME/.nvm}}/nvm.sh\" --no-use && nvm install {version}");
    let way = if probes::which("node", &format!("{home}/versions/node/v{version}/bin")).is_some() {
        format!("node v{version} under {home} does not run: the owner reinstalls it in their own terminal (nvm uninstall {version}, then nvm install {version}).")
    } else {
        let mut way = if std::fs::metadata(format!("{home}/nvm.sh")).is_ok_and(|m| m.len() > 0) {
            if cmd == install {
                return Done(String::new(), String::new(), 0);
            }
            format!("Run this command alone in one call, then repeat the action: `{install}`.")
        } else {
            format!("The owner installs node {version} in their own terminal: nvm install {version}.")
        };
        if let Some(dead) = probes::installed_serving(pin.as_deref(), "20") {
            way.push_str(&format!(" Node v{dead} under {home} does not run: if the install answers that this version stands already, the owner reinstalls it (nvm uninstall {dead}, then nvm install {dead})."));
        }
        way
    };
    ev.refuse(&format!("the hooks judged nothing: {}", say::unmet(&want, &said, &home, &way, path)))
}

/// The lines of the journal of the turn exit written since the last prompt, said at this one.
fn journal_read(ev: &mut Event, answers: &mut Answers) {
    let Some(file) = ev.journal_file() else { return };
    let Ok(text) = std::fs::read_to_string(&file) else { return };
    let mark = file.with_extension("read");
    let seen: usize = std::fs::read_to_string(&mark).ok().and_then(|s| s.trim().parse().ok()).unwrap_or(0);
    let total = text.matches('\n').count();
    if total <= seen {
        return;
    }
    let lines: Vec<&str> = text.lines().skip(seen).filter(|l| l.contains("движок упал")).map(|l| l.split_once('\t').map_or(l, |(_, r)| r)).collect();
    let fresh = lines[lines.len().saturating_sub(3)..].join("\n");
    let _ = std::fs::write(&mark, format!("{total}\n"));
    if !fresh.is_empty() {
        answers.say(&ev.name, &format!("The previous turn was released by a failure of the exit check, not by the scenario: {fresh}. Measure the branch first — node tools/task-flow-script.mjs measure."));
    }
}
