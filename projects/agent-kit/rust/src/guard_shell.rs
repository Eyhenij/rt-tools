//! The verdict on a shell command, simple command by simple command, as `judgeShell` of
//! `flow-guard.mjs`: what each one writes, and whether it lands in a file the course of work guards.
//! The lookbehinds of variable length and the back references of the engine's expressions are
//! checked by hand; everything else runs as the JavaScript expression in the crate.

use std::{cell::RefCell, collections::HashMap};

use regex::Regex;
use crate::{js_regex::JsRegex, shell_words::{self, Unit}};

/// The patterns of the description and the engine files, as `GUARD_SETTINGS.protectedPaths`.
pub const PROTECTED: [&str; 8] = [r"^projects/agent-kit/assets/task-flow/", r"^tools/task-flow/", r"(?:^|/)task-flow-script\.mjs$", r"^projects/agent-kit/assets/checks/flow-[\w-]+\.mjs$", r"^tools/flow-[\w-]+\.mjs$", r"(?:^projects/agent-kit/assets/checks/|^tools/)plan-[\w-]+\.mjs$", r"(?:^|/)rt-kit/approval-legacy\.json$", r"/subagents/agent-[\w-]+\.(?:jsonl|meta\.json)$"];

/// What the shell verdict reads of its tree.
pub struct ShellCtx<'a> {
    pub tasks_dir: String, pub plans_dir: String, pub marks_dir: String, pub override_path: String,
    pub plan_path: String,
    /// The task folder of the branch where its name holds a slash, empty for none; None — any folder under the tasks.
    pub own_folder: Option<String>,
    pub read: &'a dyn Fn(&str) -> Option<String>,
    pub chooses_side: &'a dyn Fn(&[Option<String>]) -> bool,
    pub protected: &'a dyn Fn(Option<&str>) -> String,
}

thread_local! { static CACHE: RefCell<HashMap<String, Regex>> = RefCell::new(HashMap::new()); }
/// A JavaScript expression with no lookaround, compiled once per flags.
fn rf(pattern: &str, flags: &str) -> Regex {
    CACHE.with(|c| c.borrow_mut().entry(format!("{flags}/{pattern}")).or_insert_with(|| JsRegex::new(pattern, flags).and_then(|r| r.exact().cloned()).unwrap_or_else(|| panic!("{pattern}"))).clone())
}
pub fn re(pattern: &str) -> Regex { rf(pattern, "") }
fn ri(pattern: &str) -> Regex { rf(pattern, "i") }
pub fn esc(s: &str) -> String { regex::escape(s) } // the engine's `escape`
fn ends_word(text: &str) -> bool { text.chars().next_back().is_some_and(|c| c.is_ascii_alphanumeric() || c == '_') }

pub fn normalize(path: &str) -> String {
    let abs = path.starts_with('/');
    let mut out: Vec<&str> = Vec::new();
    for part in path.split('/') {
        match part { "" | "." => {}, ".." if out.last().is_some_and(|l| *l != "..") => { out.pop(); }, ".." if abs => {}, p => out.push(p) }
    }
    let joined = out.join("/");
    let tail = if path.ends_with('/') && !joined.is_empty() { "/" } else { "" };
    match (abs, joined.is_empty()) { (true, _) => format!("/{joined}{tail}"), (false, true) => ".".into(), _ => format!("{joined}{tail}") }
}
pub fn join(a: &str, b: &str) -> String { normalize(&[a, b].iter().filter(|s| !s.is_empty()).copied().collect::<Vec<_>>().join("/")) }
pub fn basename(p: &str) -> String { p.trim_end_matches('/').rsplit('/').next().unwrap_or("").to_string() }
pub fn dirname(p: &str) -> String { let t = p.trim_end_matches('/'); match t.rfind('/') { Some(0) => "/".into(), Some(i) => t[..i].into(), None => ".".into() } }

const TEMP: &str = r"^/(?:private/)?(?:tmp|var/folders)(?:/|$)|^/dev/";
const DYNAMIC: &str = r#"[$`*?\[]|\{[^}"':\s]*(?:,|\.\.)[^}"':\s]*\}"#;
const STRINGS: &str = r#"'''[\s\S]*?'''|"""[\s\S]*?"""|`(?:\\[\s\S]|[^\\`])*`|'(?:\\.|[^\\'\n])*'|"(?:\\.|[^\\"\n])*""#;
const READERS: &str = "cat head tail less wc grep rg egrep fgrep jq diff cmp ls stat file test [ [[ echo printf awk gawk sed sort cut tr nl uniq column find gh mkdir cd pushd popd export local declare readonly for read true false : basename dirname realpath readlink pwd shasum sha256sum md5 md5sum xxd od cspell du tree chmod pgrep sleep which type date tsc";
const GIT_READERS: &str = "diff log show status add blame ls-files ls-tree grep rev-parse rev-list cat-file commit merge-base check-ignore diff-tree for-each-ref show-ref branch reflog shortlog describe";
const COPIES: [&str; 7] = ["cp", "mv", "install", "ln", "rsync", "tar", "unzip"];
const TEMP_PATH: &str = r#"\s*\(\s*(?:'/(?:private/)?(?:tmp|var/folders)/[^'"]*'|"/(?:private/)?(?:tmp|var/folders)/[^'"]*")"#;

fn prefix_options(word: &str) -> Option<&'static [&'static str]> {
    Some(match word { "nice" => &["-n"], "sudo" => &["-u", "-g"], "timeout" => &["-s", "-k"], "env" => &["-u"], "stdbuf" => &["-o", "-e", "-i"], "xargs" => &["-n", "-I", "-L", "-P", "-d", "-s"], "npx" => &["-p"],
        "command" | "exec" | "time" | "nohup" | "builtin" | "if" | "then" | "else" | "elif" | "do" | "while" | "until" | "!" | "{" => &[], _ => return None })
}

/// A call of a script that runs a command, as `RUNS`.
fn runs(text: &str) -> bool {
    re(r"\bexec\w*\s*\(").find_iter(text).any(|m| !text[..m.start()].ends_with('.')) || re(r"\b(?:system|popen|spawn\w*)\s*\(|child_process|subprocess").is_match(text)
}

/// A write or a command run in the code of a script, as `WIDE`.
fn wide(code: &str) -> bool {
    if runs(code) || re(r"\b(?:writeFile|appendFile|createWriteStream)\w*\b|\bPath\([^)]*\)\.(?:replace|rename|unlink|write_\w+|\w+_to)\s*\(|\.touch\s*\(|\bgetattr\s*\(|\bopen\s+(?:my\s+)?[$\w]+\s*,").is_match(code) { return true; }
    let sync = ["readFile", "readdir", "readlink", "read", "exists", "stat", "lstat", "realpath", "access"];
    if re(r"Sync\s*\(").find_iter(code).any(|m| !sync.iter().any(|s| code[..m.start()].ends_with(s))) { return true; }
    if re(r"\bwrite\w*\s*\(").find_iter(code).any(|m| !code[..m.start()].ends_with("stdout.") && !code[..m.start()].ends_with("stderr.")) { return true; }
    let calls = re(r"^(?:rename|unlink|remove|copy|move|truncate|rmdir|rm|cp|symlink|link|replace)\w*\s*\(");
    code.char_indices().any(|(p, _)| calls.is_match(&code[p..]) && {
        let before = &code[..p];
        let module = ["os.", "shutil.", "fs.", "fsp.", "promises."].iter().any(|m| before.ends_with(m) && !ends_word(&before[..before.len() - m.len()]));
        module || !before.chars().next_back().is_some_and(|c| c == '.' || c.is_ascii_alphanumeric() || c == '_')
    })
}

/// A script writes: a call of a write or of a command in its code, or `open` in a writing mode.
fn script_writes(text: &str) -> bool {
    let handle = re(&format!(r"(?:(\w+)\s*=\s*|with\s+)open{TEMP_PATH}[^)]*\)(?:\s+as\s+(\w+))?"));
    let handles: Vec<String> = handle.captures_iter(text).filter_map(|c| c.get(1).or(c.get(2)).map(|m| m.as_str().to_string())).collect();
    let script = re(&format!(r"\b(?:open|writeFile\w*|appendFile\w*|createWriteStream){TEMP_PATH}[^()]*(?:\((?:[^()]|\([^()]*\))*\)[^()]*)*\)(?:\.write\w*)?")).replace_all(text, "read()").into_owned();
    let script = if handles.is_empty() { script } else { re(&format!(r"\b(?:{})\.write\w*\s*\(", handles.join("|"))).replace_all(&script, "read(").into_owned() };
    let code = re(STRINGS).replace_all(&script, |c: &regex::Captures| c[0].chars().map(|ch| if ch == '\n' { "\n".to_string() } else { " ".repeat(ch.len_utf16()) }).collect::<String>()).into_owned();
    if wide(&code) || runs(&script) || ri(r#"shutil|\bIO\.|\bFile\.(?:open|write)|\[\s*['"]\w*(?:write|append|rename|unlink|rm|cp|copy|truncate|link)\w*['"]\s*\]"#).is_match(&script) { return true; }
    let (c, s): (Vec<u16>, Vec<u16>) = (code.encode_utf16().collect(), script.encode_utf16().collect());
    let cs: Vec<char> = c.iter().map(|u| char::from_u32(*u as u32).unwrap_or(' ')).collect();
    let slice = |a: usize, b: usize| String::from_utf16_lossy(&s[a.min(s.len())..b.min(s.len()).max(a.min(s.len()))]);
    re(r"(\.?)\bopen\s*\(").captures_iter(&code).any(|m| {
        let all = m.get(0).unwrap();
        let from = code[..all.end()].encode_utf16().count();
        let end = shell_words::closing(&cs, from - 1);
        let (mut k, mut depth) = (from, 0i64);
        while k < end && !(cs[k] == ',' && depth == 0) { depth += if "([{".contains(cs[k]) { 1 } else if ")]}".contains(cs[k]) { -1 } else { 0 }; k += 1; }
        let mode = if m[1].is_empty() { slice(k + 1, end) } else { slice(from, k) };
        let mode = mode.trim();
        !(mode.is_empty() || re(r#"^(?:['"][rbtU]*['"]|encoding\s*=|errors\s*=|newline\s*=)"#).is_match(mode)) || re(r#"mode\s*=\s*['"][^'"]*[wax+]"#).is_match(&slice(from, end))
    })
}

/// The word with the variables of the command put in, as `expand`.
fn expand(word: &str, vars: &HashMap<String, String>) -> String {
    let w = re(r"\$\(mktemp\b[^)]*\)").replace_all(word, "/tmp/mktemp").into_owned();
    let w = if w.starts_with('~') && (w.len() == 1 || w[1..].starts_with('/')) { format!("/HOME{}", &w[1..]) } else { w };
    re(r"\$(?:\{(\w+)[^}]*\}|(\w+))").replace_all(&w, |c: &regex::Captures| {
        let name = c.get(1).or(c.get(2)).map_or("", |m| m.as_str());
        match name { "TMPDIR" => "/tmp".into(), "HOME" => "/HOME".into(), n => vars.get(n).cloned().unwrap_or_else(|| c[0].to_string()) }
    }).into_owned()
}

fn tails(path: &str) -> Vec<String> { let parts: Vec<&str> = path.split('/').collect(); (0..parts.len()).map(|k| parts[k..].join("/")).filter(|t| !t.is_empty()).collect() }

/// A path lies in a guarded area, as `inArea`.
pub fn in_area(path: &str, area: &str, up: bool) -> bool {
    let (dir, deep) = (area.trim_end_matches('/'), area.ends_with('/'));
    let here = |tail: &str| (tail == dir && (deep || up)) || (deep && tail.starts_with(&format!("{dir}/")));
    if path.starts_with('/') { dir.contains('/') && tails(path).iter().any(|t| here(t)) } else { here(path) || (up && (path == "." || dir.starts_with(&format!("{path}/")))) }
}

/// The paths a script names, as `literals`.
fn literals(script: &str) -> String {
    let bare = re(r#"\b(?:from|import\s*\(|require\s*\()\s*(?:'[^'"`]*'|"[^'"`]*"|`[^'"`]*`)"#).replace_all(script, "");
    let globs = re(r"glob|readdir|listdir|walk|scandir|Dir\[").is_match(script);
    re(STRINGS).find_iter(&bare).map(|m| {
        let l = m.as_str();
        ["'''", "\"\"\""].iter().find(|q| l.len() >= 6 && l.starts_with(*q) && l.ends_with(*q)).map(|_| l[3..l.len() - 3].to_string())
            .or_else(|| l.chars().next().filter(|q| "'\"`".contains(*q) && l.chars().count() >= 2 && l.ends_with(*q)).map(|q| l[q.len_utf8()..l.len() - q.len_utf8()].to_string()))
            .unwrap_or_else(|| l.to_string())
    }).filter(|l| !l.is_empty() && !l.chars().any(crate::owner_words::js_space) && (!l.contains(['*', '?', '[']) || globs)).collect::<Vec<_>>().join(" ")
}

pub const PLAN_COPY_SIGN: &str = r"(?:^|[^\w.-])plan-[0-9a-f]{12}\.md"; pub const PLAN_COPY_REASON: &str = "the copy of the plan for the owner, plan-<12 characters of the fingerprint>.md, is laid out by the plan window itself on its first refusal: open the window by `node tools/task-flow-script.mjs plan-window` and hand the file it names";
type Sign<'c> = Box<dyn Fn(&str) -> Option<String> + 'c>;
type Reason<'c> = Box<dyn Fn(Option<&str>) -> String + 'c>;
struct Guard<'c> { sign: Sign<'c>, areas: Vec<String>, reason: Reason<'c> }

fn guards<'c>(ctx: &'c ShellCtx<'c>) -> Vec<Guard<'c>> {
    let marks = normalize(&ctx.marks_dir);
    let shell = "by the edit tool, not by a shell command";
    let found = |r: Regex| -> Sign<'c> { Box::new(move |t: &str| r.find(t).map(|m| m.as_str().to_string())) };
    let fixed = |s: String| -> Reason<'c> { Box::new(move |_| s.clone()) };
    let head = |source: &str| re(r"^[\w./-]*").find(&re(r"^\^|^\(\?:\^\|/\)").replace(source, "")).map_or(String::new(), |m| m.as_str().to_string());
    let area = |source: &str| { let h = head(source); if h.ends_with('/') { h } else { re(r"/?[^/]*$").replace(&h, "").into_owned() } };
    let progress = (ri(r#"(?:^|[^\w.-])(?:progress|plan)\.md"#), ri(&format!(r"{}/\S*[*?\[]", esc(&ctx.tasks_dir))));
    let override_dir = dirname(&ctx.override_path);
    vec![
        Guard { sign: found(re(&format!("rt-kit/(?:steps|approval|ready)|{}", esc(&marks)))), areas: vec![format!("{marks}/"), "rt-kit/steps/".into(), "rt-kit/approval/".into(), "rt-kit/ready/".into()], reason: fixed("the marks of the steps and of the approval and the ready record are written only by the engine `task-flow-script.mjs`, never by a shell command; a task folder lost from disk comes back from its frozen copy by the engine command `restore`".into()) },
        Guard { sign: found(re(r"\.claude/projects/\S*(?:\.jsonl\b|\*)")), areas: vec![".claude/projects/".into()], reason: fixed("the session records are written only by the harness, never by a shell command: an approval is read from them".into()) },
        Guard { sign: Box::new(|t: &str| re(PLAN_COPY_SIGN).find_iter(t).find(|m| !t[m.end()..].chars().next().is_some_and(|c| c.is_ascii_alphanumeric() || "_.-".contains(c))).map(|m| m.as_str().to_string())), areas: vec![".claude/handoff/".into()], reason: fixed(PLAN_COPY_REASON.into()) },
        Guard { sign: Box::new(move |t: &str| progress.0.find_iter(t).find(|m| !t[m.end()..].chars().next().is_some_and(|c| c.is_ascii_alphanumeric() || "_.-".contains(c))).or_else(|| progress.1.find(t)).map(|m| m.as_str().to_string())), areas: vec![format!("{}/", ctx.tasks_dir)], reason: fixed(format!("the progress and the plan are edited {shell}: the guard judges an edit, and a shell write passes it unseen")) },
        Guard { sign: found(re(&format!(r"(?:^|[^\w.-]){}/", esc(&ctx.plans_dir)))), areas: vec![format!("{}/", ctx.plans_dir)], reason: fixed(format!("the epic plan is edited {shell}: «отложено» in it needs the owner's word, and a shell write passes it unseen")) },
        Guard { sign: Box::new(|t: &str| re(r#"[\s;|&<>'"()=,`{}]+"#).split(t).flat_map(|tok| tails(tok.strip_prefix("./").unwrap_or(tok))).find(|tail| PROTECTED.iter().any(|p| re(p).is_match(tail)))), areas: PROTECTED.iter().map(|p| area(p)).filter(|a| !a.is_empty()).collect(), reason: Box::new(|p| (ctx.protected)(p)) },
        Guard { sign: found(re(&format!("{}/", esc(&override_dir)))), areas: vec![format!("{override_dir}/")], reason: fixed(format!("the override of the description is edited {shell}, and only by the owner's word naming the key")) },
    ]
}

fn flag(args: &[String], p: &str) -> bool { args.iter().any(|a| re(p).is_match(a)) }
fn split_ws(t: &str) -> Vec<String> { t.split(crate::owner_words::js_space).filter(|w| !w.is_empty()).map(String::from).collect() }

/// The verdict on a shell command: the reason of a refusal, or None, as `judgeShell`.
pub fn judge_shell(command: &str, ctx: &ShellCtx, level: usize, mut vars: HashMap<String, String>, cwd: Option<String>) -> Option<String> {
    let guards = guards(ctx); let mut written: HashMap<String, String> = HashMap::new();
    let defined: Vec<String> = re(r"(?:^|[\s;&|({])(?:function\s+)?([\w-]+)\s*\(\)\s*\{").captures_iter(command).map(|c| c[1].to_string()).collect();
    let mut cwds: Vec<Option<String>> = vec![cwd];
    let mut pipeline = String::new();
    for unit in shell_words::commands(command) {
        let Unit { words, redirects, stdin, subs, piped, depth } = unit;
        let raw = words.clone();
        cwds.truncate(depth + 1);
        while cwds.len() <= depth { cwds.push(cwds.last().cloned().flatten()); }
        let mut base = cwds[depth].clone();
        let at = |word: &str, base: &Option<String>, vars: &HashMap<String, String>| -> Option<String> {
            let text = expand(word, vars);
            let cut = re(DYNAMIC).find(&text).map(|m| m.start());
            let slash = cut.and_then(|c| text[..=c.min(text.len() - 1)].rfind('/'));
            if let Some(c) = cut { if text.contains("..") || (slash.is_none() && text[c..].starts_with(['$', '`'])) { return None; } }
            let path = match cut { None => text.clone(), Some(_) => text[..slash.map_or(0, |s| s + 1)].to_string() };
            if !path.starts_with('/') && base.is_none() { return None; }
            let joined = normalize(&join(if path.starts_with('/') { "/" } else { base.as_deref().unwrap_or(".") }, &path));
            Some(if joined.len() > 1 && joined.ends_with('/') { joined[..joined.len() - 1].to_string() } else { joined })
        };
        let spared = |word: &str, base: &Option<String>, vars: &HashMap<String, String>| at(word, base, vars).is_some_and(|p| re(TEMP).is_match(&p)) && (guards[1].sign)(&expand(word, vars)).is_none();
        let mut words: Vec<String> = words.iter().map(|w| expand(w, &vars)).collect();
        for word in words.clone() {
            if let Some(c) = re(r"^(\w+)=([\s\S]*)$").captures(&word) { vars.insert(c[1].to_string(), c[2].to_string()); } else if !["export", "local", "declare", "readonly"].contains(&word.as_str()) { break; }
        }
        if words.first().map(String::as_str) == Some("for") && words.get(2).map(String::as_str) == Some("in") { vars.insert(words[1].clone(), words[3..].join(" ")); }
        let mut fed = false;         while !words.is_empty() && (prefix_options(&basename(&words[0])).is_some() || re(r"^\w+=").is_match(&words[0]) || (re(r"^p?npm$").is_match(&words[0]) && words.get(1).is_some_and(|w| w == "exec" || w == "dlx"))) {
            let head = basename(&words.remove(0));
            if re(r"^p?npm$").is_match(&head) && !words.is_empty() { words.remove(0); }
            while words.first().is_some_and(|w| w.starts_with('-')) { let o = words.remove(0); if prefix_options(&head).unwrap_or(&[]).contains(&o.as_str()) && !words.is_empty() { words.remove(0); } }
            if head == "timeout" && !words.is_empty() { words.remove(0); }
            fed |= head == "xargs";
        }
        let name = basename(words.first().map_or("", String::as_str));
        let args: Vec<String> = words.iter().skip(1).cloned().collect();
        let operands: Vec<String> = args.iter().filter(|a| !a.starts_with('-')).cloned().collect();
        let from_pipe = if piped { pipeline.clone() } else { String::new() };
        pipeline = format!("{}{} {}", if piped { format!("{pipeline} ") } else { String::new() }, args.join(" "), stdin.clone().unwrap_or_default());
        if ["cd", "pushd", "popd"].contains(&name.as_str()) { cwds[depth] = if name == "popd" || operands.first().map(String::as_str) == Some("-") { None } else { at(operands.first().map_or("~", String::as_str), &base, &vars) }; }
        if name == "git" { if let Some(k) = args.iter().position(|a| a == "-C") { base = at(args.get(k + 1).map_or("", String::as_str), &base, &vars); } }
        // plan.md of the own folder put back from the head commit passes, with no redirect and no GIT_* variable; `checkout --` is a discard to `git-guard-discard`.
        if name == "git" && redirects.is_empty() && !raw.iter().chain(vars.keys()).any(|w| re(r"^GIT_\w*(?:=|$)").is_match(w)) && args.len() > 1 && args[..args.len() - 1].join(" ") == "restore --source=HEAD --staged --worktree" && at(&args[args.len() - 1], &base, &vars).as_deref() == Some(ctx.plan_path.as_str()) { continue; }
        let flag = |p: &str| flag(&args, p);         let first_at = at(words.first().map_or("", String::as_str), &base, &vars).unwrap_or_default();
        let runs_written = written.contains_key(&first_at);
        let shell_runner = re(r"^(?:bash|sh|zsh|source|\.|eval)$").is_match(&name) || runs_written;
        let interpreter = re(r"^(?:python[\d.]*|node|nodejs|ruby|perl|deno|bun)$").is_match(&name);
        let mut argv = args.clone();
        let (mut script, mut trusted, mut params): (Option<String>, bool, Vec<String>) = (None, false, Vec::new());
        if shell_runner || interpreter {
            let inline = args.iter().position(|a| re(r"^-[a-zA-Z]*[ce]$").is_match(a) || ["--eval", "-p", "--print"].contains(&a.as_str()));
            let file = if runs_written { words.first().cloned() } else { operands.first().cloned() };
            if name == "eval" { script = Some(args.join(" ")); }
            else if let Some(k) = inline {
                let taken = if k + 1 < argv.len() { argv.remove(k + 1) } else { String::new() };
                script = Some(taken.replace("{}", if fed { from_pipe.trim() } else { "{}" }));
                params = if shell_runner { args.iter().skip(k + 2).cloned().collect() } else { Vec::new() };
            } else if let Some(f) = file.filter(|f| !f.is_empty() && f != "-") {
                let key = at(&f, &base, &vars);
                script = key.as_ref().and_then(|k| written.get(k).cloned());
                trusted = !key.as_ref().is_some_and(|k| written.contains_key(k)) && !flag(r"^-m$");
                params = if runs_written { std::iter::once(words[0].clone()).chain(operands.clone()).collect() } else { operands.clone() };
            } else { script = stdin.clone().or_else(|| piped.then(|| from_pipe.clone())); }
        }
        let option = args.iter().position(|a| re(r"^[-(!]").is_match(a));
        let exec = if name == "find" { args.iter().position(|a| re(r"^-(?:exec|execdir|ok|okdir)$").is_match(a)) } else { None };
        let starts: Vec<String> = option.map_or(args.clone(), |o| args[..o].to_vec());
        let quote = |a: &str| if re(r"^[\w./=@%+:,-]*$").is_match(a) { a.to_string() } else { format!("'{}'", a.replace('\'', "'\\''")) };
        let found: Vec<String> = exec.map(|e| { let list = &args[e + 1..]; list.iter().enumerate().filter(|(k, _)| !list[..=*k].iter().any(|o| o == ";" || o == "+")).map(|(_, a)| quote(&a.replace("{}", &starts.iter().map(|s| format!("{s}/*")).collect::<Vec<_>>().join(" ")))).collect::<Vec<_>>().join(" ") }).into_iter().collect();
        let inner: Vec<String> = subs.iter().cloned().chain(found).chain(script.clone().filter(|_| shell_runner && level < 3)).collect();
        for one in inner {
            let mut scoped = vars.clone();
            for (k, v) in params.iter().enumerate() { scoped.insert(k.to_string(), v.clone()); }
            if let Some(v) = judge_shell(&one, ctx, level + 1, scoped, base.clone()) { return Some(v); }
        }
        let data = name == "echo" || name == "printf";         let content = stdin.clone().or_else(|| data.then(|| args.join(" ")));
        for target in redirects.iter().chain(if name == "tee" { operands.iter() } else { [].iter() }) { if let Some(p) = at(target, &base, &vars) { written.insert(p, content.clone().unwrap_or_else(|| from_pipe.clone())); } }
        let shown = if interpreter && script.as_deref().is_some_and(|s| !runs(s)) { script.as_deref().map(literals) } else { script.clone() };
        let target = args.iter().enumerate().find(|(k, _)| *k > 0 && ["-t", "-C", "-d", "--target-directory"].contains(&args[k - 1].as_str())).map(|(_, a)| a.clone()).or_else(|| args.iter().find(|a| a.starts_with("--target-directory=")).map(|a| a[19..].to_string()));
        let into = target.or_else(|| (operands.len() > 1 && !["tar", "unzip"].contains(&name.as_str())).then(|| operands[operands.len() - 1].clone()));
        let landed: Vec<String> = match (&into, COPIES.contains(&name.as_str())) { (Some(i), true) if !i.is_empty() => operands.iter().filter(|w| *w != i).map(|w| join(i, &basename(w))).collect(), _ => Vec::new() };
        let pieces: Vec<String> = (if data { Vec::new() } else { argv.clone() }).into_iter().chain(landed).chain(redirects.iter().map(|w| expand(w, &vars))).chain([if trusted { String::new() } else { shown.unwrap_or_default() }, if fed { from_pipe.clone() } else { String::new() }]).collect();
        let text = split_ws(&pieces.join(" ")).iter().flat_map(|tok| { if spared(tok, &base, &vars) { return vec![]; } match at(tok, &base, &vars) { Some(p) if p != *tok && !tok.starts_with('/') => vec![tok.clone(), p], _ => vec![tok.clone()] } }).collect::<Vec<_>>().join(" ");
        let named: Vec<&Guard> = guards.iter().filter(|g| (g.sign)(&text).is_some()).collect();
        let loose = redirects.iter().chain([into.clone().unwrap_or_default()].iter()).chain(argv.iter().filter(|a| !a.starts_with('-'))).map(|w| expand(w, &vars)).find(|w| re(DYNAMIC).is_match(w));
        let refuse = |g: &Guard, path: Option<&str>| { let reason = (g.reason)(path.map(String::from).or_else(|| (g.sign)(&text)).as_deref()); match &loose { Some(l) if !reason.is_empty() => format!("{reason} — `{l}` is not a literal path: write the path as a literal"), _ => reason } };
        let tasks = esc(&ctx.tasks_dir);         let place = |w: &str| { let e = expand(w, &vars); if re(DYNAMIC).is_match(&e) { Some(e) } else { at(w, &base, &vars) } };
        let one_folder = |w: &str| place(w).and_then(|p| re(&format!(r"(?:^|/){tasks}/([^/]+)$")).captures(&p).map(|c| &c[1] != "_template")).unwrap_or(false);
        let task_folder = |w: &str| match &ctx.own_folder { None => one_folder(w), Some(own) => !own.is_empty() && place(w).is_some_and(|p| re(&format!(r"(?:^|/){}/?$", esc(own))).is_match(&p)) };
        let template = |w: &str| place(w).is_some_and(|p| re(&format!(r"(?:^|/){tasks}/_template(?:/|$)")).is_match(&p));
        let sources: Vec<String> = operands.iter().filter(|w| Some(*w) != into.as_ref()).cloned().collect();
        if name == "cp" && into.as_deref().is_some_and(|i| !i.is_empty() && task_folder(i)) && sources.iter().all(|w| template(w)) && (ctx.read)(&format!("{}/progress.md", at(into.as_deref().unwrap_or(""), &base, &vars).unwrap_or_else(|| "null".into()))).is_none_or(|t| t.is_empty()) { continue; }
        let sub_owned = (name == "git").then(|| args.iter().enumerate().find(|(k, a)| !a.starts_with('-') && !(*k > 0 && ["-C", "-c"].contains(&args[k - 1].as_str()))).map(|(_, a)| a.clone())).flatten(); let sub = sub_owned.as_deref();
        let staged = flag(r"^(?:--staged|-S)$") && !flag(r"^(?:--worktree|-W)$");
        let recursive = flag(r"^-[a-zA-Z]*[rRa]|^--(?:recursive|archive)$") || ["rsync", "tar", "unzip"].contains(&name.as_str());
        let mode: String = if name == "tar" { args.iter().enumerate().filter(|(k, a)| re(r"^-[a-zA-Z]+$").is_match(a) || (*k == 0 && re(r"^[a-zA-Z]+$").is_match(a))).map(|(_, a)| a.as_str()).collect() } else { String::new() };
        let listing = (name == "tar" && mode.contains(['t', 'O'])) || (name == "unzip" && flag(r"^-[lpvZ]"));
        let folder = |w: &str| !re(r"\.\w+$").is_match(w);
        let mut dirs: Vec<(Option<String>, bool)> = Vec::new();
        let unnamed = recursive || sources.iter().any(|w| re(DYNAMIC).is_match(w) || (name == "mv" && folder(w))) || into.is_none();
        let moved = name == "mv" && !sources.is_empty() && sources.iter().all(|w| task_folder(w));
        if COPIES.contains(&name.as_str()) && unnamed && !listing && !moved && (name != "tar" || mode.contains('x')) { dirs.push((into.clone().or_else(|| ["tar", "unzip"].contains(&name.as_str()).then(|| ".".into())), recursive)); }
        if name == "mv" { dirs.extend(sources.iter().filter(|w| folder(w) && !task_folder(w)).map(|w| (Some(w.clone()), true))); }
        if name == "rm" && recursive { dirs.extend(operands.iter().filter(|w| !task_folder(w)).map(|w| (Some(w.clone()), true))); }
        if name == "find" && flag(r"^-(?:delete|fprint)") { dirs.extend(starts.iter().map(|w| (Some(w.clone()), true))); }
        let git_paths: Vec<String> = match args.iter().position(|a| a == "--") { Some(d) => args[d + 1..].to_vec(), None => operands[sub.and_then(|s| operands.iter().position(|o| o == s)).map_or(0, |k| k + 1)..].iter().filter(|a| !re(r"^[\w.~^@{}-]+$").is_match(a) || *a == "." || guards.iter().any(|g| g.areas.iter().any(|one| in_area(&at(a, &base, &vars).unwrap_or_default(), one, true)))).cloned().collect() };
        if sub == Some("checkout") || (sub == Some("restore") && !staged) || sub == Some("clean") { dirs.extend((if !git_paths.is_empty() || sub != Some("clean") { git_paths.clone() } else { vec![".".into()] }).into_iter().filter(|w| folder(w)).map(|w| (Some(w), true))); }
        if interpreter && script.as_deref().is_some_and(|s| re(r"\b(?:cp|copy|rename|rm|move|rmdir)\w*\s*\(|copytree|rmtree").is_match(&re(STRINGS).replace_all(s, "\"\""))) {
            let pat = re(&format!(r"{tasks}/[^/\s'\x22]+"));
            let mut pos = 0;
            while let Some(m) = pat.find_at(&text, pos) {
                let rest = &text[m.end()..];
                let rest = rest.strip_prefix('/').unwrap_or(rest);
                if rest.is_empty() || rest.starts_with(['\'', '"']) || rest.starts_with(crate::owner_words::js_space) { dirs.push((Some(m.as_str().to_string()), false)); pos = m.end(); } else { pos = m.start() + text[m.start()..].chars().next().map_or(1, char::len_utf8); }
            }
        }
        let in_place = re(r"^(?:g?sed|g?awk|perl|ruby)$").is_match(&name) && flag(r"^-[a-zA-Z0-9]*i|^--in-place|^inplace$");
        let expressions: Vec<&String> = args.iter().enumerate().filter(|(k, _)| *k > 0 && re(r"^-[a-zA-Z]*e$|^--expression$").is_match(&args[k - 1])).map(|(_, a)| a).collect();
        let kept: Vec<String> = operands.iter().filter(|a| !a.is_empty() && *a != "inplace" && !expressions.contains(a)).cloned().collect();
        let edited: Vec<String> = kept.into_iter().skip(if !expressions.is_empty() || interpreter { 0 } else { 1 }).chain(if fed { split_ws(&from_pipe) } else { Vec::new() }).collect();
        dirs.extend(redirects.iter().chain(if in_place { edited.iter() } else { [].iter() }).chain(if name == "rm" { operands.iter() } else { [].iter() }).filter(|w| re(DYNAMIC).is_match(&expand(w, &vars))).map(|w| (Some(w.clone()), false)));
        let scripted = (re(r"^g?awk$").is_match(&name) && flag(r#"printf?[^;}]*>|system\s*\(|\|\s*""#)) || (re(r"^g?sed$").is_match(&name) && flag(r"(?:^|[;{}\n]|/[gpiIme0-9]*)\s*w\s+\S"));
        let archive = args.get(args.iter().position(|a| re(r"^-?[a-zA-Z]*f$").is_match(a)).map_or(0, |k| k + 1)).cloned().unwrap_or_default();
        let s = |w: &str| spared(w, &base, &vars);         let reads = if READERS.split(' ').any(|r| r == name) { !scripted && !(name == "sort" && flag(r"^-o|^--output")) && !(name == "find" && flag(r"^-(?:delete|fprint)")) }
            else if name == "git" { sub.is_some_and(|s| GIT_READERS.split(' ').any(|r| r == s)) || (sub == Some("restore") && staged) || (sub == Some("reset") && !flag(r"^--(?:hard|merge|keep)$")) || (matches!(sub, Some("checkout") | Some("restore")) && flag(r"^--(?:ours|theirs)$") && !flag(r"^-c$|^--(?:config-env|git-dir|work-tree|namespace)") && !raw.iter().chain(vars.keys()).any(|w| re(r"^GIT_\w*(?:=|$)").is_match(w)) && (ctx.chooses_side)(&git_paths.iter().map(|g| at(g, &base, &vars)).collect::<Vec<_>>())) }
            else if ["cp", "install", "ln", "rsync"].contains(&name.as_str()) { into.as_deref().is_some_and(|i| s(i)) }
            else if name == "tar" || name == "unzip" { listing || (mode.contains('c') && s(&archive)) }
            else if ["prettier", "eslint", "markdownlint", "markdownlint-cli2", "iconv"].contains(&name.as_str()) { !flag(r"^(?:-w|--write|--fix\b.*|-o|--output\b.*)$") }
            else if shell_runner || interpreter { trusted || script.as_deref().is_some_and(|sc| shell_runner || !script_writes(sc)) }
            else { name.is_empty() || defined.contains(&name) };
        let reader = redirects.iter().all(|w| s(w)) && if in_place { edited.iter().all(|w| s(w)) } else { reads };
        if fed && !reader { dirs.extend(split_ws(&from_pipe).into_iter().map(|w| (Some(w), true))); }
        if !reader { if let Some(why) = named.iter().map(|g| refuse(g, None)).find(|r| !r.is_empty()) { return Some(why); } }
        for (dir, up) in dirs {
            let path = dir.as_deref().and_then(|d| at(d, &base, &vars));
            let areas: Vec<&Guard> = match &path { None => named.clone(), Some(p) if re(TEMP).is_match(p) => Vec::new(), Some(p) => guards.iter().filter(|g| g.areas.iter().any(|one| in_area(p, one, up))).collect() };
            if let Some(r) = areas.iter().map(|g| refuse(g, path.as_deref())).find(|r| !r.is_empty()) { return Some(r); }
        }
    }
    None
}

#[cfg(test)]
#[path = "guard_shell_tests.rs"]
mod tests;
