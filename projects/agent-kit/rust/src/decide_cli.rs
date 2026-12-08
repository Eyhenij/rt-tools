//! The subcommand `decide`: the call of the decider from a hook, its probe, and `--each`, the answers
//! to a stream of queries the lasting parity compares with `decide.mjs`.
//!
//! `rt-kit decide <hooks dir> <hook> <action> <facts> <params> <event> [--window <params>]`, the hook
//! input on the input stream. An allowed call prints nothing and exits 0. A refusal or a question
//! exits 1 and prints its fields for `rt_decide`, split by the record separator U+001E: the decision,
//! whether the closing words follow, whether the numbers of the window are still due, whether the
//! input parsed, the param `bypass`, the param `after`, and the text.

use crate::action_of::{actions_of, Content};
use crate::decide_table::Table;
use crate::decide_walk::{truthy, Answer, Query, Walk};
use crate::places;
use crate::prose::Prose;
use serde_json::{json, Map, Value};
use std::{cell::OnceCell, collections::HashSet, path::{Path, PathBuf}};

/// What the subcommand says: the output, the error stream and the exit code.
#[derive(Debug, PartialEq)]
pub struct Said(pub String, pub String, pub i32);

const USAGE: &str = "usage: rt-kit decide --probe | rt-kit decide <hooks> <hook> <action> <facts> <params> <event> [--window <params>] | rt-kit decide --each [--table <path>] [--checks <dir>]\n";
const SEP: char = '\u{1E}';

fn str_of(q: &Map<String, Value>, key: &str) -> Option<String> { q.get(key).and_then(Value::as_str).map(String::from) }

/// A query of `decide.mjs`'s shape: `{hook, action, facts, params, input, fallback, base, night}`.
/// None where `decide.mjs` throws on it: facts given as null.
pub fn query_of(q: &Value) -> Option<Query> {
    let q = q.as_object()?;
    let facts = match q.get("facts") { Some(Value::Null) => return None, Some(Value::Object(m)) => m.clone(), _ => Map::new() };
    Some(Query {
        hook: str_of(q, "hook").unwrap_or_default(),
        action: str_of(q, "action"),
        facts,
        params: q.get("params").cloned(),
        input: q.get("input").cloned(),
        fallback: str_of(q, "fallback"),
        base: str_of(q, "base"),
        night: q.get("night").cloned(),
    })
}

/// The decider over one table and one checks directory; the tree's bans and the prose check are
/// read on the first dirty-document class a hook asks for.
pub struct Decider<'t> { walk: Walk<'t>, table: &'t Table, checks: PathBuf, prose: OnceCell<Prose> }

impl<'t> Decider<'t> {
    pub fn new(table: &'t Table, checks: &Path) -> Decider<'t> { Decider { walk: Walk::new(table), table, checks: checks.to_path_buf(), prose: OnceCell::new() } }

    fn known(&self, hook: &str) -> HashSet<&str> { self.table.rows.iter().filter(|r| r.hook == hook).map(|r| r.action.as_str()).collect() }

    /// Every class of the call; the content classes only for a class the hook has a row for.
    fn classes(&self, hook: &str, input: Option<&Value>) -> Result<Vec<String>, ()> {
        let known = self.known(hook);
        let wants = |c: &str| known.contains(c);
        let dirty = |t: &str| self.prose.get_or_init(|| Prose::new(&places::tree_bans(&self.checks))).dirty(t);
        actions_of(input, &Content { wants: &wants, dirty: &dirty })
    }

    /// The answer, or Err where `decide.mjs` throws and the hook lets the call through.
    pub fn decide(&self, q: &Query, flip: Option<&str>) -> Result<Option<Answer>, ()> {
        let failed = std::cell::Cell::new(false);
        let classes = |input: Option<&Value>| self.classes(&q.hook, input).unwrap_or_else(|_| { failed.set(true); Vec::new() });
        let answer = self.walk.decide(q, flip, &classes)?;
        if failed.get() { Err(()) } else { Ok(answer) }
    }

    /// The first class of the call the hook has a row for, as `actionOf` takes it.
    pub fn action_of(&self, hook: &str, input: &Value) -> Result<Option<String>, ()> {
        let known = self.known(hook);
        Ok(self.classes(hook, Some(input))?.into_iter().find(|c| known.contains(c.as_str())))
    }
}

fn answer_json(a: &Answer) -> Value { json!({"decision": a.decision, "move": a.moves_to, "text": a.text, "tail": a.tail}) }

/// One line of `--each`: the action of the call when it has an input, and the answer.
fn each_line(d: &Decider, line: &str) -> Value {
    let Ok(q) = serde_json::from_str::<Value>(line) else { return json!({"error": true}) };
    let flip = q.get("flip").and_then(Value::as_str);
    let action = match q.get("input") { Some(i) if truthy(i) => d.action_of(q.get("hook").and_then(Value::as_str).unwrap_or(""), i), _ => Ok(None) };
    let answer = query_of(&q).ok_or(()).and_then(|query| d.decide(&query, flip));
    match (action, answer) { (Ok(a), Ok(ans)) => json!({"action": a, "answer": ans.as_ref().map(answer_json)}), _ => json!({"error": true}) }
}

fn flag<'a>(args: &[&'a str], name: &str) -> Option<&'a str> { args.iter().position(|a| *a == name).and_then(|i| args.get(i + 1)).copied() }

/// JSON that `jq -e .` accepts: it parses and is neither null nor false.
fn given(text: &str) -> Option<Value> { serde_json::from_str::<Value>(text).ok().filter(|v| !matches!(v, Value::Null | Value::Bool(false))) }

/// `$low + $high` of jq for params: two objects merge, the right one winning; else the right one.
fn over(low: Value, high: Value) -> Value {
    match (low, high) { (Value::Object(mut l), Value::Object(h)) => { l.extend(h); Value::Object(l) } (_, h) => h }
}

/// `jq -r '.<key> // empty'`: a string as it is, null and false as nothing, the rest as JSON.
fn jq_raw(v: Option<&Value>) -> String {
    match v { None | Some(Value::Null | Value::Bool(false)) => String::new(), Some(Value::String(s)) => s.clone(), Some(v) => serde_json::to_string_pretty(v).unwrap_or_default() }
}

/// How an answer is said to the host: the form and the return code, by the event.
#[derive(Clone, Copy, PartialEq)]
enum Form { Json, Block, Permission, Bare }

/// The form and the code of each event; any other event takes the `PreToolUse` form with code 1.
const FORMS: [(&str, Form, i32); 5] = [("git", Form::Bare, 2), ("stderr", Form::Bare, 2), ("Stop", Form::Block, 1), ("SubagentStop", Form::Block, 1), ("PermissionRequest", Form::Permission, 1)];

/// A string as `jq -c` writes it: `\b \f \n \r \t`, other control characters and DEL as `\u00xx`.
pub fn jq_string(s: &str) -> String {
    let mut out = String::from("\"");
    for c in s.chars() {
        match c {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\t' => out.push_str("\\t"),
            '\r' => out.push_str("\\r"),
            '\u{8}' => out.push_str("\\b"),
            '\u{C}' => out.push_str("\\f"),
            c if (c as u32) < 0x20 || c == '\u{7F}' => out.push_str(&format!("\\u{:04x}", c as u32)),
            c => out.push(c),
        }
    }
    out.push('"');
    out
}

/// `$(…)` of the shell: the trailing line breaks dropped.
fn stripped(s: &str) -> &str { s.trim_end_matches('\n') }

/// The answer in its form: the text, the mark U+001F where `rt_deny_tail` goes, then `after`.
fn said(event: &str, decision: &str, text: &str, tail: bool, after: &str) -> (String, i32) {
    let (form, code) = FORMS.iter().find(|(e, _, _)| *e == event).map_or((Form::Json, 1), |(_, f, c)| (*f, *c));
    let mark = if tail { "\u{1F}" } else { "" };
    let after_said = if after.is_empty() { String::new() } else { format!("\n\n{after}") };
    let inner = |s: &str| { let q = jq_string(s); q[1..q.len() - 1].to_string() };
    let reason = format!("\"{}{mark}{}\"", inner(text), inner(&after_said));
    let body = match form {
        Form::Bare => format!("{text}{mark}{after_said}"),
        Form::Block => format!("{{\"decision\":\"block\",\"reason\":{reason}}}"),
        Form::Permission if decision != "deny" => String::new(),
        Form::Permission => format!("{{\"hookSpecificOutput\":{{\"hookEventName\":{},\"decision\":{{\"behavior\":\"deny\",\"message\":{reason}}}}}}}", jq_string(event)),
        Form::Json => format!("{{\"hookSpecificOutput\":{{\"hookEventName\":{},\"permissionDecision\":{},\"permissionDecisionReason\":{reason}}}}}", jq_string(event), jq_string(decision)),
    };
    (body, code)
}

/// The call of the decider from `rt_decide`: None for an allowed call or one the decider cannot judge;
/// else the fields of the head, the answer in its form and the code.
fn call(args: &[&str], stdin: &str) -> Option<(String, i32)> {
    let [hooks, hook, action, facts, params, event, ..] = args else { return None };
    let hooks = Path::new(hooks);
    let input = given(stdin);
    let facts: Value = serde_json::from_str(facts).ok()?;
    let params: Value = serde_json::from_str(params).ok()?;
    let window = flag(args, "--window").and_then(|w| serde_json::from_str::<Value>(w).ok());
    let event = if event.is_empty() { "PreToolUse" } else { event };
    let (mut action, mut fallback, mut base) = (action.to_string(), None, None);
    if let Some(f) = action.strip_prefix('?') { fallback = Some(f.to_string()); action.clear(); }
    if let Some((a, b)) = action.split_once('>') { base = Some(b.to_string()); action = a.to_string(); }
    let night = std::env::var("RT_DECIDE_NIGHT").ok().and_then(|n| given(&n));
    places::decider(hooks)?;
    let checks = places::checks_dir(hooks);
    let flip = (std::env::var("RT_KIT_TEST").as_deref() == Ok("1")).then(|| std::env::var("RT_DECISION_FLIP").ok()).flatten();
    // The states are read only for the mutation sweep: a decision needs the rows alone.
    let table = Table::load(&places::table(&checks), flip.is_some())?;
    let decider = Decider::new(&table, &checks);
    let shared = |branch: Option<String>| {
        let mut s = Map::new();
        if let Some(b) = branch { s.insert("branch".into(), Value::String(b)); }
        s.insert("tasks_dir".into(), Value::String(std::env::var("RT_TASKS_DIR").ok().filter(|t| !t.is_empty()).unwrap_or_else(|| "docs/tasks".into())));
        let p = over(Value::Object(s), params.clone());
        window.clone().map_or(p.clone(), |w| over(w, p))
    };
    let mut query = query_of(&json!({"hook": hook, "action": action, "facts": facts, "input": input, "night": night}))?;
    query.fallback = fallback.filter(|f| !f.is_empty());
    query.base = base.filter(|b| !b.is_empty());
    query.params = Some(shared(None));
    // The branch costs a start of git: it is read only for the text of a refusal or a question.
    let first = decider.decide(&query, flip.as_deref()).ok()??;
    if first.decision.is_empty() || first.decision == "allow" { return None; }
    let dir = input.as_ref().and_then(|i| i.get("cwd")).and_then(Value::as_str).map(PathBuf::from).filter(|d| !d.as_os_str().is_empty() && d.is_dir())
        .unwrap_or_else(|| PathBuf::from(std::env::var("CLAUDE_PROJECT_DIR").ok().filter(|d| !d.is_empty()).unwrap_or_else(|| ".".into())));
    let caller_branch = params.get("branch").is_some();
    query.params = Some(shared((!caller_branch).then(|| places::branch(&dir))));
    let answer = decider.decide(&query, flip.as_deref()).ok()??;
    if answer.decision.is_empty() || answer.decision == "allow" { return None; }
    let p = query.params.unwrap_or(Value::Null);
    let window_due = window.is_none() && facts.get("window_over_stop").and_then(Value::as_str) == Some("yes");
    let (body, code) = said(event, &answer.decision, stripped(&answer.text), answer.tail, stripped(&jq_raw(p.get("after"))));
    let head = [answer.decision.as_str(), if window_due { "yes" } else { "no" }, if input.is_some() { "1" } else { "0" }, stripped(&jq_raw(p.get("bypass")))].join("\u{1D}");
    Some((format!("{head}{SEP}{body}"), code))
}

/// `rt-kit decide <args>` with the given input stream.
pub fn run(args: &[&str], stdin: &str) -> Said {
    match args.first().copied() {
        Some("--probe") => Said("rt-kit decide\n".into(), String::new(), 0),
        Some("--each") => {
            let Some(table_path) = flag(args, "--table").map(PathBuf::from).or_else(|| std::env::var_os("RT_DECISION_TABLE").map(PathBuf::from)) else { return Said(String::new(), USAGE.into(), 2) };
            let checks = flag(args, "--checks").map(PathBuf::from).unwrap_or_else(|| table_path.parent().map(PathBuf::from).unwrap_or_default());
            let Some(table) = Table::load(&table_path, true) else { return Said(String::new(), "rt-kit decide: the table does not parse\n".into(), 1) };
            let d = Decider::new(&table, &checks);
            let out: String = stdin.lines().filter(|l| !l.trim().is_empty()).map(|l| format!("{}\n", each_line(&d, l))).collect();
            Said(out, String::new(), 0)
        }
        _ if args.len() >= 6 => match call(args, stdin) { Some((out, code)) => Said(format!("{out}\n"), String::new(), code), None => Said(String::new(), String::new(), 0) },
        _ => Said(String::new(), USAGE.into(), 2),
    }
}

#[cfg(test)]
#[path = "decide_cli_tests.rs"]
mod tests;
