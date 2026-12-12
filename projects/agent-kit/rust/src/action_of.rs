//! The classes of a call, as `action-of.mjs` gives them: every class the call fits, the most specific
//! first, `work_call` last. A class read from the content — a template's button with no anchor, a
//! dirty document, a laid-out file — is computed only when the hook has a row for it.

use crate::decide_walk::js_string;
use crate::{js_regex::JsRegex, tree_profile};
use serde_json::{Map, Value};
use std::{cell::RefCell, collections::HashMap};

thread_local! { static CACHE: RefCell<HashMap<&'static str, Option<JsRegex>>> = RefCell::new(HashMap::new()); }

/// Whether the expression matches; one compilation per expression and process.
fn test(pattern: &'static str, text: &str) -> bool {
    CACHE.with(|c| c.borrow_mut().entry(pattern).or_insert_with(|| JsRegex::new(pattern, "")).as_ref().is_some_and(|r| r.is_match(text)))
}

/// What the content classes ask of the world: whether the hook wants a class, whether a text is dirty.
pub struct Content<'a> { pub wants: &'a dyn Fn(&str) -> bool, pub dirty: &'a dyn Fn(&str) -> bool }

fn shell_classes(c: &str) -> Vec<&'static str> {
    let mut out = Vec::new();
    let has = |p: &'static str| test(p, c);
    let when = |p: &'static str, class: &'static str, out: &mut Vec<&'static str>| if has(p) { out.push(class); };
    when(r"\bgh\s+run\s+rerun\b", "rerun_run", &mut out);
    when(r"\bgit\s+(reset\s+--hard|checkout\s+--\s|clean\s+-[a-z]*f|restore\b)", "discard", &mut out);
    if has(r"\bgit\s+add\s+[^;&|]*docs\/tasks\/") && has(r"\bgit\s+commit\b") { out.push("commit_folder"); }
    for (p, class) in [(r"\bgit\s+commit\b[^;&|]*--amend\b", "amend_signature"), (r"\bgit\s+commit\b[^;&|]*--no-verify\b", "commit_skip_hooks"), (r"\bgit\s+commit\b", "commit"),
        (r"\bgit\s+push\b[^;&|]*--no-verify\b", "push_skip_hooks"), (r"\bgit\s+push\b[^]*&&[^]*\bgit\s+push\b", "push_multi"), (r"\bgit\s+(checkout|switch)\s+[^&;|]*&&\s*git\s+push\b", "push_switch"),
        (r"\bcd\s+[^&;|]*&&\s*git\s+push\b", "push_second_copy"), (r"\bgit\s+push\b", "push")] { when(p, class, &mut out); }
    let created = CACHE.with(|cache| cache.borrow_mut().entry("created").or_insert_with(|| JsRegex::new(r"\bgit\s+(?:checkout\s+-b|switch\s+-c)\s+(\S+)(?:\s+([^\s;&|]+))?", "")).as_ref().and_then(|r| r.captures(c)));
    if let Some(groups) = created {
        let name = groups[1].clone().unwrap_or_default();
        let base = groups.get(2).cloned().flatten().unwrap_or_default();
        let rest = after_task_key(&name);
        // A task branch in either form of the tree profile: `RT-7-x` or `fix/RT-7`; the second has no tail.
        let task = rest.is_some() || tree_profile::typed_key(&name).is_some();
        if rest.is_some_and(|r| r.chars().any(|ch| ch.is_ascii_uppercase())) { out.push("branch_create_bad_name"); }
        if task && !base.starts_with("origin/") { out.push("branch_create_stale_base"); }
        if !task { out.push("branch_create_local"); }
    }
    for (p, class) in [(r"\bgit\s+(checkout\s+-b|switch\s+-c|branch\s+[^-])", "branch_create"), (r"\bgh\s+pr\s+create\b", "pr_create"), (r"\bgh\s+pr\s+ready\b", "pr_ready"), (r"\bgh\s+pr\s+merge\b|\baz\s+repos\s+pr\s+update\b[^;&|]*(--status[\s=]+completed\b|--auto-complete[\s=]+true\b)", "pr_merge"),
        (r"\bgh\s+pr\s+edit\b[^;&|]*reviewer", "set_reviewer")] { when(p, class, &mut out); }
    if has(r"\btask:new\b") { out.extend(["new_task", "task_new"]); }
    for (p, class) in [(r"\btask:move\b|\bboard\.mjs\s+move\b", "task_move"), (r"\bgit\s+merge\b", "merge_base")] { when(p, class, &mut out); }
    if has(r"(progress|plan)\.md") && has(r"(>>?|\btee\b|\bsed\s+-i|\bperl\s+-[a-z]*i)") { out.push("shell_write_progress"); }
    for (p, class) in [(r"(^|[;&|]\s*)cp\s", "copy_template"), (r"\bprisma\s+migrate\s+reset\b", "db_reset"), (r"\bprisma\s+migrate\s+(deploy|dev)\b", "migrate"),
        (r"\bcurl\b[^;&|]*\b(localhost|127\.0\.0\.1)\b", "check_stand"), (r"\brun\s+serve:|\bnx\s+serve\b|\bng\s+serve\b", "raise_dev_server"), (r"\bhttp\.server\b|\bnpx\s+(serve|http-server)\b", "raise_static")] { when(p, class, &mut out); }
    out
}

/// The name after `^[A-Z]+-\d+-`, the key of a task branch; None for another name.
fn after_task_key(name: &str) -> Option<&str> {
    let letters = name.find(|c: char| !c.is_ascii_uppercase()).filter(|&i| i > 0)?;
    let rest = name[letters..].strip_prefix('-')?;
    let digits = rest.find(|c: char| !c.is_ascii_digit()).filter(|&i| i > 0)?;
    rest[digits..].strip_prefix('-')
}

/// `path.join(cwd, raw)`: the parts joined and `.` and `..` resolved.
fn join(cwd: &str, raw: &str) -> String {
    let mut parts: Vec<&str> = Vec::new();
    let whole = format!("{cwd}/{raw}");
    for p in whole.split('/') {
        match p { "" | "." => {} ".." => { if parts.last().is_some_and(|l| *l != "..") { parts.pop(); } else if !cwd.starts_with('/') { parts.push(".."); } } p => parts.push(p) }
    }
    let joined = parts.join("/");
    let lead = if cwd.starts_with('/') { "/" } else { "" };
    let trail = if raw.ends_with('/') && !joined.is_empty() { "/" } else { "" };
    if joined.is_empty() && lead.is_empty() { ".".into() } else { format!("{lead}{joined}{trail}") }
}

/// The layout header within the first twelve lines of the file.
fn laid_out(path: &str) -> bool {
    let Ok(text) = std::fs::read_to_string(path) else { return false };
    let head: Vec<&str> = text.split('\n').take(12).collect();
    CACHE.with(|c| c.borrow_mut().entry("layout").or_insert_with(|| JsRegex::new(r"^\s*(<!--|\/\/|#|\/\*|\*)\s*rt-kit v\S+ · \S+ · [0-9a-f]+", "m")).as_ref().is_some_and(|r| r.is_match(&head.join("\n"))))
}

/// A `<button` or `<a` tag whose attributes up to the first `>` carry no `qa-dataid`.
fn button_without_anchor(added: &str) -> bool {
    added.match_indices('<').any(|(i, _)| {
        let rest = &added[i + 1..];
        let name = ["button", "a"].into_iter().find(|n| rest.starts_with(n) && !rest[n.len()..].starts_with(|c: char| c.is_ascii_alphanumeric() || c == '_'));
        name.is_some_and(|n| rest[n.len()..].find('>').is_some_and(|end| !rest[n.len()..n.len() + end].contains("qa-dataid")))
    })
}

fn text_of(v: Option<&Value>) -> String { v.filter(|x| !x.is_null()).map(js_string).unwrap_or_default() }

fn edit_classes(tool: &str, input: &Map<String, Value>, cwd: &str, content: &Content) -> Result<Vec<&'static str>, ()> {
    let raw = text_of(input.get("file_path").filter(|v| !v.is_null()).or_else(|| input.get("pathInProject")));
    let path = if !raw.is_empty() && !raw.starts_with('/') && !cwd.is_empty() { join(cwd, &raw) } else { raw };
    let edits: Vec<&Map<String, Value>> = match input.get("edits") { None | Some(Value::Null) => Vec::new(), Some(Value::Array(a)) => a.iter().map(|e| e.as_object().ok_or(())).collect::<Result<_, _>>()?, _ => return Err(()) };
    let side = |key: &str| edits.iter().map(|e| text_of(e.get(key))).collect::<Vec<_>>().join("\n");
    let added = format!("{}{}{}", text_of(input.get("new_string")), text_of(input.get("content")), side("new_string"));
    let removed = format!("{}{}", text_of(input.get("old_string")), side("old_string"));
    let write = tool == "Write" || tool == "mcp__webstorm__create_new_file";
    let both = format!("{added}{removed}");
    let at = |p: &'static str| test(p, &path);
    let mut out = Vec::new();
    if at(r"\.git\/rt-kit\/steps\/") { out.push("write_marks"); }
    if at(r"\/\.claude\/handoff\/") { out.push("write_handover"); }
    if at(r"\/docs\/tasks\/[^/]+\/progress\.md$") {
        if added.contains("- [x]") || removed.contains("- [x]") { out.push("mark_step_done"); }
        if test(r"`[а-яё]+(-[а-яё]+)+`", &both) { out.push("set_state"); }
        out.push("edit_progress");
    }
    if at(r"\/docs\/tasks\/[^/]+\/plan\.md$") { out.push("edit_plan"); }
    if at(r"\/docs\/plans\/[^/]+\.md$") { out.push(if both.contains("отложено") { "defer_task" } else { "edit_plan" }); }
    if at(r"\/assets\/task-flow\/|\/flow-[a-z-]+\.mjs$|\/task-flow-script\.mjs$") { out.push("edit_flow_description"); }
    if at(r"\/\.claude\/rt-kit\/observations\/") { out.push("edit_observations"); }
    if at(r"\/\.claude\/rt-kit\.json$") { out.push("edit_rtkit_send"); }
    if at(r"\/\.claude\/rt-kit\/overrides\/") { if write { out.push("write_override"); } out.push("edit_override"); }
    if write && at(r"\/docs\/specs\/.+\/proposed\/") { out.push("write_agreement"); }
    if at(r"\/projects\/[^/]+\/(src|assets)\/(laws|rules|patterns)\/") { out.push("edit_source"); }
    if (content.wants)("edit_laid_out") && laid_out(&path) { out.push("edit_laid_out"); }
    if at(r"\.html$") {
        if (content.wants)("template_no_anchor") && button_without_anchor(&added) { out.push("template_no_anchor"); }
        if test(r"<(input|select|textarea)\b", &added) { out.push("template_own_primitive"); }
        out.push("edit_template");
    }
    if at(r"\.md$") {
        if (content.wants)("write_dirty_md") && (content.dirty)(&added) { out.push("write_dirty_md"); }
        out.push("edit_doc");
    }
    if at(r"\.(ts|js|mjs|cjs|tsx|jsx|scss|css|json|sh)$") { out.push("edit_code"); }
    Ok(out)
}

/// Every class the call fits, the most specific first, and `work_call` last. Err where the
/// JavaScript classifier throws on a malformed input: the decider then lets the call through.
pub fn actions_of(hook_input: Option<&Value>, content: &Content) -> Result<Vec<String>, ()> {
    let obj = hook_input.and_then(Value::as_object);
    let field = |k: &str| obj.and_then(|o| o.get(k)).filter(|v| !v.is_null());
    let tool = match field("tool_name") { None => String::new(), Some(Value::String(s)) => s.clone(), Some(_) => return Err(()) };
    let empty = Map::new();
    let input = field("tool_input").and_then(Value::as_object).unwrap_or(&empty);
    let event = field("hook_event_name").map(js_string).unwrap_or_default();
    if event == "Stop" || event == "SubagentStop" { return Ok(vec!["end_turn".into()]); }
    let mut out: Vec<&'static str> = Vec::new();
    if tool == "EndConversation" { out.push("end_conversation"); }
    if tool == "Agent" && input.get("subagent_type").and_then(Value::as_str) == Some("strict-teacher") { out.push("call_teacher"); }
    if tool == "mcp__claude-in-chrome__select_browser" { out.extend(["select_pinned", "select_other"]); }
    if tool == "mcp__claude-in-chrome__list_connected_browsers" { out.push("list_browsers"); }
    if tool.starts_with("mcp__claude-in-chrome__") { out.push("browser_call"); }
    if test(r"^mcp__(playwright|puppeteer|chrome-devtools|Claude_Browser)__", &tool) { out.push("other_driver"); }
    if tool == "mcp__webstorm__execute_run_configuration" {
        out.push(if text_of(input.get("filePath")).ends_with("package.json") { "run_manifest_script" } else { "run_config_serve" });
    }
    if tool == "Bash" || tool == "mcp__webstorm__execute_terminal_command" { out.extend(shell_classes(&text_of(input.get("command")))); }
    if ["Edit", "Write", "MultiEdit", "mcp__webstorm__create_new_file"].contains(&tool.as_str()) {
        out.extend(edit_classes(&tool, input, &field("cwd").map(js_string).unwrap_or_default(), content)?);
    }
    out.push("work_call");
    Ok(out.into_iter().map(String::from).collect())
}

#[cfg(test)]
#[path = "action_of_tests.rs"]
mod tests;
