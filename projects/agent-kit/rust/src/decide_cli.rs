//! The subcommand `decide`: the probe, and `--each`, the answers to a stream of queries the lasting
//! parity compares with `decide.mjs`.

use crate::action_of::{actions_of, Content};
use crate::decide_table::Table;
use crate::decide_walk::{Answer, Query, Walk};
use crate::places;
use crate::prose::Prose;
use serde_json::{json, Map, Value};
use std::{cell::OnceCell, collections::HashSet, path::PathBuf};

/// What the subcommand says: the output, the error stream and the exit code.
pub struct Said(pub String, pub String, pub i32);

const USAGE: &str = "usage: rt-kit decide --probe | rt-kit decide --each [--table <path>] [--checks <dir>]\n";

fn str_of(q: &Map<String, Value>, key: &str) -> Option<String> { q.get(key).and_then(Value::as_str).map(String::from) }

/// A query of `decide.mjs`'s shape: `{hook, action, facts, params, input, fallback, base, night}`.
pub fn query_of(q: &Value) -> Option<Query> {
    let q = q.as_object()?;
    let facts = match q.get("facts") { None => Map::new(), Some(Value::Object(m)) => m.clone(), Some(_) => return None };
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

/// The decider over one table and one checks directory, its prose check built on first use.
pub struct Decider<'t> { walk: Walk<'t>, table: &'t Table, bans: Vec<String>, prose: OnceCell<Prose> }

impl<'t> Decider<'t> {
    pub fn new(table: &'t Table, checks_dir: &std::path::Path) -> Decider<'t> {
        Decider { walk: Walk::new(table), table, bans: places::tree_bans(checks_dir), prose: OnceCell::new() }
    }

    fn known(&self, hook: &str) -> HashSet<&str> { self.table.rows.iter().filter(|r| r.hook == hook).map(|r| r.action.as_str()).collect() }

    /// Every class of the call; the content classes only for a class the hook has a row for.
    fn classes(&self, hook: &str, input: Option<&Value>) -> Result<Vec<String>, ()> {
        let known = self.known(hook);
        let wants = |c: &str| known.contains(c);
        let dirty = |t: &str| self.prose.get_or_init(|| Prose::new(&self.bans)).dirty(t);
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
    let action = match q.get("input") { Some(i) if crate::decide_walk::truthy(i) => d.action_of(q.get("hook").and_then(Value::as_str).unwrap_or(""), i), _ => Ok(None) };
    let answer = query_of(&q).ok_or(()).and_then(|query| d.decide(&query, flip));
    match (action, answer) { (Ok(a), Ok(ans)) => json!({"action": a, "answer": ans.as_ref().map(answer_json)}), _ => json!({"error": true}) }
}

fn flag(args: &[&str], name: &str) -> Option<PathBuf> { args.iter().position(|a| *a == name).and_then(|i| args.get(i + 1)).map(PathBuf::from) }

/// `rt-kit decide <args>` with the given input stream.
pub fn run(args: &[&str], stdin: &str) -> Said {
    match args.first().copied() {
        Some("--probe") => Said("rt-kit decide\n".into(), String::new(), 0),
        Some("--each") => {
            let Some(table_path) = flag(args, "--table").or_else(|| std::env::var_os("RT_DECISION_TABLE").map(PathBuf::from)) else { return Said(String::new(), USAGE.into(), 2) };
            let checks = flag(args, "--checks").unwrap_or_else(|| table_path.parent().map(PathBuf::from).unwrap_or_default());
            let Some(table) = Table::load(&table_path, true) else { return Said(String::new(), "rt-kit decide: the table does not parse\n".into(), 1) };
            let d = Decider::new(&table, &checks);
            let out: String = stdin.lines().filter(|l| !l.trim().is_empty()).map(|l| format!("{}\n", each_line(&d, l))).collect();
            Said(out, String::new(), 0)
        }
        _ => Said(String::new(), USAGE.into(), 2),
    }
}
