//! The verdict on one call, as `judgeCall` of `flow-guard.mjs`: an edit of the progress, of the epic
//! plan, of the override and of a guarded file, and a shell command through `guard_shell`. An edit
//! that moves the state line needs the measured state: the binary hands it to the engine.

use std::collections::HashMap;

use regex::Regex;

use crate::{guard_shell::{self, ShellCtx, PROTECTED}, plan_steps};

/// The call of the hook input: the tool, the path relative to the root, and what it writes.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct Call { pub tool: String, pub path: String, pub content: String, pub edits: Vec<(String, String, bool)>, pub command: String }

/// What a verdict is: a pass, a refusal with its reason, or a call the engine judges.
#[derive(Debug, PartialEq)]
pub enum Verdict { Pass, Refuse(String), HandOff }

/// What the rules read of the tree and of the session.
pub struct Ctx<'a> {
    pub branch: String, pub key: Option<String>, pub tasks_dir: String, pub plans_dir: String, pub marks_dir: String, pub override_path: String, pub legacy: Vec<String>,
    /// The task folder of the branch in a tree of branches `fix/RT-7`, empty where the branch has none; None in another tree.
    pub own_folder: Option<String>,
    pub read: &'a dyn Fn(&str) -> Option<String>,
    pub committed: &'a dyn Fn(&str) -> Option<String>,
    pub approval_fault: &'a dyn Fn() -> Option<String>,
    pub is_record: &'a dyn Fn(&str) -> bool,
    pub owner_last: &'a dyn Fn() -> Option<String>,
    pub state_index: &'a dyn Fn(&str) -> i64,
    pub resolves: &'a dyn Fn(&Call) -> bool,
    pub chooses_side: &'a dyn Fn(&[Option<String>]) -> bool,
}

const EDITED_ROW: &str = "(правится)";
const DEFERRED: &str = "отложено";
const OWNER_STEP: &str = "шаг владельца";
/// A rule pattern with `\d` and `\w` in the ASCII sense of JS; `\s` is Unicode in both.
fn rx(p: &str) -> Regex { Regex::new(&p.replace(r"\d", "[0-9]").replace(r"\w", "[A-Za-z0-9_]")).expect("a rule pattern") }
fn esc(s: &str) -> String { regex::escape(s) }

/// The text an edit leaves, as `textAfter`.
pub fn text_after(call: &Call, before: Option<&str>) -> String {
    if call.tool == "Write" { return call.content.clone(); }
    call.edits.iter().fold(before.unwrap_or("").to_string(), |text, (old, new, all)| if *all { text.split(old.as_str()).collect::<Vec<_>>().join(new) } else { text.replacen(old.as_str(), new, 1) })
}

fn declared_state(text: Option<&str>) -> Option<String> { rx(r"(?m)^-\s+\*\*(?:State|Состояние):\*\*\s+`([^`]+)`").captures(text?).map(|c| c[1].to_string()) }

fn numbers(line: &str, key: &str) -> Vec<String> { rx(&format!(r"{}-(\d+)", esc(key))).captures_iter(line).map(|c| c[1].to_string()).collect() }

/// The task numbers whose «отложено» the edit sets or lifts, as `deferChanges`.
pub fn defer_changes(before: Option<&str>, after: &str, key: &str) -> Vec<String> {
    let tasks = |t: &str| -> Vec<String> { let mut v: Vec<String> = Vec::new(); for n in t.split('\n').filter(|l| l.contains(DEFERRED)).flat_map(|l| numbers(l, key)) { if !v.contains(&n) { v.push(n); } } v };
    let (was, now) = (tasks(before.unwrap_or("")), tasks(after));
    let mut all: Vec<String> = Vec::new();
    for n in was.iter().chain(&now) { if !all.contains(n) { all.push(n.clone()); } }
    all.into_iter().filter(|t| was.contains(t) != now.contains(t)).collect()
}

/// The tasks whose rows the edit newly marks «шаг владельца», as `ownerRowChanges`.
pub fn owner_row_changes(before: Option<&str>, after: &str, key: &str) -> Vec<String> {
    let marked = |l: &str| rx(&format!(r"\|\s*{OWNER_STEP}[^|]*\|?\s*$")).is_match(l);
    let legacy: Vec<String> = before.unwrap_or("").split('\n').filter(|l| marked(l)).flat_map(|l| numbers(l, key)).collect();
    let was: Vec<&str> = before.unwrap_or("").split('\n').map(str::trim).collect();
    let mut out: Vec<String> = Vec::new();
    for n in after.split('\n').filter(|l| marked(l) && !was.contains(&l.trim())).flat_map(|l| numbers(l, key)) { if !out.contains(&n) && !legacy.contains(&n) { out.push(n); } }
    out
}

/// The keys an edit of the override changes and the reasons it adds, as `changedKeys`.
pub fn changed_keys(before: Option<&str>, after: &str) -> (Vec<String>, Vec<String>) {
    let lines = |t: &str| { let mut v: Vec<String> = Vec::new(); for l in t.split('\n').map(str::trim).filter(|l| !l.is_empty()) { if !v.iter().any(|x| x == l) { v.push(l.to_string()); } } v };
    let (was, now) = (lines(before.unwrap_or("")), lines(after));
    let changed: Vec<&String> = now.iter().filter(|l| !was.contains(l)).chain(was.iter().filter(|l| !now.contains(l))).collect();
    let mut keys: Vec<String> = Vec::new();
    for k in changed.iter().filter_map(|l| rx(r#"^['"]?([A-Za-z_][\w-]*)['"]?\s*:"#).captures(l).map(|c| c[1].to_string())) { if k != "reason" && !keys.contains(&k) { keys.push(k); } }
    let reasons = changed.iter().filter(|l| now.contains(l)).filter_map(|l| rx(r#"^reason\s*:\s*['"](.+)['"],?$"#).captures(l).map(|c| c[1].to_string())).collect();
    (keys, reasons)
}

/// The paths of the footprint rows marked «(правится)», as `editedPaths`.
pub fn edited_paths(plan: Option<&str>) -> Vec<String> {
    plan.unwrap_or("").split('\n').filter(|l| l.starts_with('|') && l.split('|').nth(1).is_some_and(|c| c.contains(EDITED_ROW))).flat_map(|l| rx(r"`([^`\s]+)`").captures_iter(l).map(|c| c[1].to_string()).collect::<Vec<_>>()).collect()
}

/// The path is named by a footprint path, as `namedBy`.
pub fn named_by(path: &str, paths: &[String]) -> bool { paths.iter().any(|n| path == n || (n.ends_with('/') && path.starts_with(n.as_str())) || (!n.contains('/') && path.rsplit('/').next() == Some(n.as_str()))) }

fn judge_protected(path: Option<&str>, ctx: &Ctx, plan_path: &str) -> String {
    let fault = if ctx.legacy.contains(&ctx.branch) { None } else { (ctx.approval_fault)() };
    if fault.is_none() && path.is_some_and(|p| named_by(p, &edited_paths((ctx.read)(plan_path).as_deref()))) { return String::new(); }
    let why = fault.map(|f| format!(" — {f}: run `node tools/task-flow-script.mjs plan-red`, it finds the owner's answer in the record; ask the owner only when it finds none")).unwrap_or_default();
    format!("{} belongs to the description of the task flow and its engine: it is edited only in a task whose approved plan names it in a footprint row marked «{EDITED_ROW}»{why}", path.unwrap_or("undefined"))
}

fn judge_progress(call: &Call, ctx: &Ctx, plan_path: &str) -> Verdict {
    let before = (ctx.read)(&call.path);
    let after = text_after(call, before.as_deref());
    if let Some(order) = plan_steps::marks_out_of_order(&after) { return Verdict::Refuse(format!("{order}: done steps go first, and the one current step right after them")); }
    let plan = (ctx.committed)(plan_path).or_else(|| (ctx.read)(plan_path));
    let legacy = ctx.legacy.contains(&ctx.branch) || plan_steps::steps_of_plan(plan.as_deref().unwrap_or("")).iter().all(|s| s.command.is_none());
    let marked = if legacy { Vec::new() } else { plan_steps::newly_done(before.as_deref().unwrap_or(""), &after) };
    if let Some(first) = marked.first() { return Verdict::Refuse(format!("step {} is marked done after its check matched, by `node tools/task-flow-script.mjs step {first}` itself: a hand mark is refused whatever mark lies on disk", marked.join(", "))); }
    if let Some(state) = declared_state(Some(&after)).filter(|s| Some(s) != declared_state(before.as_deref()).as_ref()) { if (ctx.state_index)(&state) >= 0 { return Verdict::HandOff; } }
    let owner = plan_steps::owner_revisions(plan.as_deref().unwrap_or(""), &plan_steps::new_items(before.as_deref().unwrap_or(""), &after), &format!("{}/{}", ctx.tasks_dir, ctx.branch));
    if owner.is_empty() { Verdict::Pass } else { Verdict::Refuse(format!("the replacement of the check of step or the line of the course of work is the owner's decision: {} — the owner allows or forbids this edit in the window", owner.join("; "))) }
}

fn judge_defer(call: &Call, ctx: &Ctx) -> Option<String> {
    let key = ctx.key.clone().unwrap_or_else(|| "undefined".into());
    let before = (ctx.read)(&call.path);
    let after = text_after(call, before.as_deref());
    let changed = defer_changes(before.as_deref(), &after, &key);
    if changed.is_empty() {
        let steps = owner_row_changes(before.as_deref(), &after, &key);
        if steps.is_empty() { return None; }
        return Some(format!("«{OWNER_STEP}» for {} is not written into a row: the step is the executor's, and only the owner's word naming the task puts it off as «{DEFERRED}»", steps.iter().map(|t| format!("{key}-{t}")).collect::<Vec<_>>().join(", ")));
    }
    let word = (ctx.owner_last)().unwrap_or_default();
    let missing: Vec<String> = changed.into_iter().filter(|t| !rx(&format!(r"{}-{t}", esc(&key))).find_iter(&word).any(|m| !word[m.end()..].starts_with(|c: char| c.is_ascii_digit()))).collect();
    if missing.is_empty() { return None; }
    Some(format!("«{DEFERRED}» for {} is set and lifted only by the owner's last word naming that task", missing.iter().map(|t| format!("{key}-{t}")).collect::<Vec<_>>().join(", ")))
}

fn judge_override(call: &Call, ctx: &Ctx) -> Option<String> {
    let before = (ctx.read)(&call.path);
    let (keys, reasons) = changed_keys(before.as_deref(), &text_after(call, before.as_deref()));
    let word = (ctx.owner_last)().unwrap_or_default();
    let unnamed: Vec<&String> = keys.iter().filter(|k| !word.contains(k.as_str())).collect();
    if keys.is_empty() || !unnamed.is_empty() { return Some(format!("the override of the description is edited only by the owner's last word naming the key it changes{}", if unnamed.is_empty() { String::new() } else { format!(": {}", unnamed.iter().map(|s| s.as_str()).collect::<Vec<_>>().join(", ")) })); }
    reasons.iter().find(|r| !word.contains(r.as_str())).map(|r| format!("the reason of a removed key is a quote of the owner's last word: «{r}» is not in it"))
}

/// The verdict on one call, as `judgeCall`.
pub fn judge_call(call: &Call, ctx: &Ctx) -> Verdict {
    let (progress_path, plan_path) = (format!("{}/{}/progress.md", ctx.tasks_dir, ctx.branch), format!("{}/{}/plan.md", ctx.tasks_dir, ctx.branch));
    let some = |r: Option<String>| r.map_or(Verdict::Pass, Verdict::Refuse);
    if call.tool == "Bash" {
        let protected = |p: Option<&str>| judge_protected(p, ctx, &plan_path);
        let shell = ShellCtx { tasks_dir: ctx.tasks_dir.clone(), plans_dir: ctx.plans_dir.clone(), marks_dir: ctx.marks_dir.clone(), override_path: ctx.override_path.clone(), plan_path: plan_path.clone(), own_folder: ctx.own_folder.clone(), read: ctx.read, chooses_side: ctx.chooses_side, protected: &protected };
        return some(guard_shell::judge_shell(&call.command, &shell, 0, HashMap::new(), Some(".".into())));
    }
    let path = call.path.as_str();
    if path.starts_with(&format!("{}/", ctx.marks_dir)) || path == ctx.marks_dir { return Verdict::Refuse("the marks of the steps and of the approval are written only by the engine `task-flow-script.mjs`".into()); }
    if (ctx.is_record)(path) { return Verdict::Refuse("the session records are written only by the harness: an approval is read from them, and a hand write would forge it".into()); }
    if guard_shell::re(guard_shell::PLAN_COPY_SIGN).find_iter(path).any(|m| !path[m.end()..].chars().next().is_some_and(|c| c.is_ascii_alphanumeric() || "_.-".contains(c))) { return Verdict::Refuse(guard_shell::PLAN_COPY_REASON.into()); }
    if path == progress_path { return judge_progress(call, ctx, &plan_path); }
    if path.starts_with(&format!("{}/", ctx.plans_dir)) && path.ends_with(".md") { return some(judge_defer(call, ctx)); }
    if path == ctx.override_path { return some(judge_override(call, ctx)); }
    if PROTECTED.iter().any(|p| guard_shell::re(p).is_match(path)) { return if (ctx.resolves)(call) { Verdict::Pass } else { some(Some(judge_protected(Some(path), ctx, &plan_path)).filter(|r| !r.is_empty())) }; }
    Verdict::Pass
}

#[cfg(test)]
#[path = "guard_rules_tests.rs"]
mod tests;
