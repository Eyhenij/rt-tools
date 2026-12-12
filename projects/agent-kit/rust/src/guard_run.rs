//! The reading half of `rt-kit guard`, as `flow-guard-run.mjs`: the hook input as a call with its path
//! relative to the root, and the context the decisions of `guard_rules` take — the branch, its key,
//! the marks, the files and commits of the tree, the session records, the owner's last word and the
//! merge of a reviewed base.

use std::{cell::OnceCell, fs, path::{Path, PathBuf}, process::{Command, Stdio}};

use regex::Regex;
use serde_json::Value;

use crate::{approval, flow_model::Model, flow_syntax::Flow, guard_rules::{self, Call, Ctx, Verdict}, merge_block::{self, Merge}, owner_words, places::Places, tree_profile::TreeProfile};

const OVERRIDE: &str = ".claude/rt-kit/overrides/task-flow/flow.js";

/// git in `root`: its trimmed output, or None when it fails.
fn git(root: &str, args: &[&str]) -> Option<String> {
    let out = Command::new("git").arg("-C").arg(root).args(args).stderr(Stdio::null()).output().ok()?;
    out.status.success().then(|| owner_words::js_trim(&String::from_utf8_lossy(&out.stdout)).to_string())
}

fn ok(root: &str, args: &[&str]) -> bool { Command::new("git").arg("-C").arg(root).args(args).stdout(Stdio::null()).stderr(Stdio::null()).status().is_ok_and(|s| s.success()) }

/// The path with `.` and `..` folded, as `path.resolve` and `path.join` leave it.
fn normal(path: &Path) -> PathBuf {
    let mut out = PathBuf::from("/");
    for part in path.components() {
        match part { std::path::Component::ParentDir => { out.pop(); } std::path::Component::Normal(p) => out.push(p), _ => {} }
    }
    out
}

/// The path with its links resolved, the part that does not exist yet kept as written, as `realPath`.
pub fn real_path(path: &Path) -> PathBuf {
    let path = normal(path);
    if let Ok(real) = fs::canonicalize(&path) { return real; }
    match (path.parent(), path.file_name()) { (Some(parent), Some(name)) if parent != path => real_path(parent).join(name), _ => path }
}

fn text(v: &Value, key: &str) -> String { v.get(key).and_then(Value::as_str).unwrap_or("").to_string() }

/// The call of the hook input, as `callOf`; None for a tool the guard does not judge.
pub fn call_of(input: &Value, root: &str) -> Option<Call> {
    let tool = text(input, "tool_name");
    let args = input.get("tool_input").cloned().unwrap_or(Value::Null);
    let raw = args.get("file_path").or_else(|| args.get("notebook_path")).and_then(Value::as_str).unwrap_or("");
    let cwd = input.get("cwd").and_then(Value::as_str).unwrap_or(root);
    let full = if raw.starts_with('/') { PathBuf::from(raw) } else { Path::new(cwd).join(raw) };
    let path = if raw.is_empty() { String::new() } else { merge_block::relative(&real_path(Path::new(root)).to_string_lossy(), &real_path(&full).to_string_lossy()).unwrap_or_default() };
    let edit = |e: &Value| (text(e, "old_string"), text(e, "new_string"), e.get("replace_all").is_some_and(crate::decide_walk::truthy));
    let call = Call { tool: tool.clone(), path, ..Call::default() };
    match tool.as_str() {
        "Bash" => Some(Call { command: text(&args, "command"), path: String::new(), ..call }),
        "Write" => Some(Call { content: text(&args, "content"), ..call }),
        "Edit" => Some(Call { edits: vec![edit(&args)], ..call }),
        "MultiEdit" => Some(Call { edits: args.get("edits").and_then(Value::as_array).map(|a| a.iter().map(edit).collect()).unwrap_or_default(), ..call }),
        _ => None,
    }
}

/// The merge in progress of a reviewed base, as `reviewedMerge`: every merged head lies in the remote
/// base branch or in the remote branch of an epic a plan committed at HEAD names.
pub fn reviewed_merge(root: &str, git_dir: &Path, plans_dir: &str, base: &str) -> Option<Merge> {
    let heads: Vec<String> = fs::read_to_string(git_dir.join("MERGE_HEAD")).ok()?.split('\n').map(|l| l.trim().to_string()).filter(|l| !l.is_empty()).collect();
    if heads.is_empty() { return None; }
    let holds = |r: &str| heads.iter().all(|h| ok(root, &["merge-base", "--is-ancestor", h, r]));
    let mains: Vec<String> = git(root, &["symbolic-ref", "-q", "refs/remotes/origin/HEAD"]).filter(|s| !s.is_empty()).into_iter().chain([base.to_string()]).collect();
    let epics = || {
        let named = git(root, &["grep", "-h", "-E", r"\*\*(Ветка эпика|Epic branch):\*\*", "HEAD", "--", &format!("{plans_dir}/*.md")]).unwrap_or_default();
        Regex::new(r"\*\*(?:Ветка эпика|Epic branch):\*\*\s*`([^`]+)`").expect("epic").captures_iter(&named).map(|c| format!("refs/remotes/origin/{}", &c[1])).collect::<Vec<_>>()
    };
    if !mains.iter().any(|m| holds(m)) && !epics().iter().any(|e| holds(e)) { return None; }
    let mut unmerged: Vec<String> = Vec::new();
    for p in git(root, &["diff", "--name-only", "--diff-filter=U"]).unwrap_or_default().split('\n').filter(|p| !p.is_empty()) { if !unmerged.iter().any(|u| u == p) { unmerged.push(p.into()); } }
    let mut roots = vec![root.to_string()];
    let real = real_path(Path::new(root)).to_string_lossy().into_owned();
    if real != root { roots.push(real); }
    Some(Merge { unmerged, roots })
}

/// The directories of the session records of every working copy of the repository, as `openAt(root).dirs`.
pub fn record_dirs(root: &str) -> Vec<PathBuf> {
    let home = std::env::var("RT_FLOW_RECORDS_HOME").ok().filter(|h| !h.is_empty()).map(PathBuf::from).unwrap_or_else(|| PathBuf::from(std::env::var("HOME").unwrap_or_default()).join(".claude/projects"));
    let copies: Vec<String> = match git(root, &["worktree", "list", "--porcelain"]) {
        Some(out) => out.split('\n').filter_map(|l| l.strip_prefix("worktree ")).map(String::from).collect(),
        None => vec![normal(Path::new(root)).to_string_lossy().into_owned()],
    };
    copies.iter().map(|c| home.join(normal(Path::new(c)).to_string_lossy().replace(['/', '.'], "-"))).filter(|d| d.exists()).filter_map(|d| fs::canonicalize(d).ok()).collect()
}

/// The path is a session record: a `.jsonl` file directly in a record directory.
pub fn is_record(dirs: &[PathBuf], path: &Path) -> bool {
    if !path.to_string_lossy().ends_with(".jsonl") { return false; }
    let full = real_path(path);
    dirs.iter().any(|d| full.parent() == Some(d.as_path()))
}

/// The owner's last word in the record: typed, an interrupt or chosen options, as `last()` of `owner`.
pub fn owner_last(transcript: &str) -> Option<String> { owner_words::read_entries(transcript).iter().rev().find_map(owner_words::word_of) }

/// The verdict of the guard on a call of the tree at `places`, as `runGuard` with the package sources.
/// The context of the decision is built here, beside the data its closures borrow.
pub fn judge(input: &Value, places: &Places, model: &Model) -> Option<Verdict> {
    let root = places.root.as_str();
    let call = call_of(input, root)?;
    let branch = places.branch.clone();
    let marks_abs = normal(&places.common).join("rt-kit");
    let marks_dir = merge_block::relative(&normal(Path::new(root)).to_string_lossy(), &marks_abs.to_string_lossy()).unwrap_or_default();
    let env = |k: &str, d: &str| std::env::var(k).ok().filter(|v| !v.is_empty()).unwrap_or_else(|| d.into());
    let (tasks_dir, plans_dir) = (env("RT_FLOW_TASKS_DIR", "docs/tasks"), env("RT_FLOW_PLANS_DIR", "docs/plans"));
    let transcript = input.get("transcript_path").and_then(Value::as_str).filter(|t| !t.is_empty()).map(String::from).or_else(|| std::env::var("RT_FLOW_TRANSCRIPT").ok()).unwrap_or_default();
    let profile = TreeProfile::read(Path::new(root));
    let own = profile.task_key(&branch);
    let task = own.clone().unwrap_or_else(|| branch.clone());
    // In a tree of branches `fix/RT-7` the folder of the branch is the one task folder, a level deeper.
    let own_folder = profile.typed.then(|| own.as_ref().map_or(String::new(), |_| format!("{tasks_dir}/{branch}")));
    let legacy = match model.words.get("legacyBranches") { Some(Flow::List(l)) => l.iter().filter_map(|b| b.as_str().map(String::from)).collect(), _ => Vec::new() };
    let states: Vec<String> = model.states.iter().filter_map(|(_, s)| s.get("title").and_then(Flow::as_str).map(String::from)).collect();
    let merge: OnceCell<Option<Merge>> = OnceCell::new();
    let merged = || merge.get_or_init(|| reviewed_merge(root, &places.git_dir, &plans_dir, &profile.remote_base())).as_ref();
    let dirs: OnceCell<Vec<PathBuf>> = OnceCell::new();
    let read = |p: &str| fs::read_to_string(Path::new(root).join(p)).ok();
    let history = |p: &str| git(root, &["log", "--diff-filter=AM", "--format=%H", "-1", "HEAD", "--", p]).filter(|s| !s.is_empty()).and_then(|sha| git(root, &["show", &format!("{sha}:{p}")]));
    // A folder in the working copy has no commit: the plan as approved is its frozen copy.
    let frozen = |p: &str| fs::read_to_string(marks_abs.join("approval").join(&branch).join(Path::new(p).file_name()?)).ok();
    let committed = |p: &str| if profile.workcopy { frozen(p) } else { history(p) };
    let mark = fs::read_to_string(marks_abs.join("approval").join(format!("{branch}.json"))).ok().and_then(|t| serde_json::from_str::<Value>(&t).ok());
    let fault = || approval::approval_fault(mark.as_ref(), &task);
    let record = |p: &str| is_record(dirs.get_or_init(|| record_dirs(root)), &if p.starts_with('/') { PathBuf::from(p) } else { real_path(Path::new(root)).join(p) });
    let last = || owner_last(&transcript);
    let index = |s: &str| states.iter().position(|t| t == s).map_or(-1, |i| i as i64 + 1);
    let resolves = |c: &Call| merge_block::resolves_block(&c.tool, &c.path, &c.edits, merged(), read(&c.path).as_deref());
    let side = |paths: &[Option<String>]| merge_block::chooses_side(paths, merged());
    let key = own.as_deref().or(Some(branch.as_str())).and_then(|b| Regex::new(r"^([A-Z]+)-\d+").expect("key").captures(b).map(|c| c[1].to_string()));
    let ctx = Ctx {
        branch: branch.clone(), key, tasks_dir, plans_dir: plans_dir.clone(), marks_dir, override_path: OVERRIDE.into(), legacy, own_folder,
        read: &read, committed: &committed, approval_fault: &fault, is_record: &record, owner_last: &last, state_index: &index, resolves: &resolves, chooses_side: &side,
    };
    Some(guard_rules::judge_call(&call, &ctx))
}

#[cfg(test)]
#[path = "guard_run_tests.rs"]
mod tests;
