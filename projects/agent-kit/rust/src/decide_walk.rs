//! The walk of the decision table, as `decide.mjs` walks it: the row by the facts, the neighbours a
//! composing hook asks to the depth of three, the slots of the text and the night words.

use crate::decide_table::{Row, Table};
use serde_json::{Map, Value};
use std::collections::{HashMap, HashSet};

const JOIN: &str = "The named move is refused right now, and this comes first — ";
const GATE_HEAD: &str = "The named move is held by the rules gate: load the rule «";
const GATE_END: &str = "» by the tool Skill first.";
const MARKS: [&str; 2] = ["The named move is refused right now", "The named move is held by the rules gate"];
const TWO: &str = " Two moves from here:";
const FLOW_HEAD: &str = "BLOCKED by flow-step-guard: ";
const THEN: &str = " Then: ";

/// The neighbours a composing hook asks, in this order; `@gate` is the rules gate.
pub const ORDER: [&str; 8] = ["window-fill-guard.sh", "exam-guard.sh", "@gate", "handoff-entry-guard.sh", "task-flow-guard.sh", "task-flow-draft-guard.sh", "flow-step-guard.sh", "docs-guard.sh"];

/// A fact one hook owns: another hook's row is found without it.
fn owner_of(fact: &str) -> Option<&'static str> {
    match fact { "window_over_stop" => Some("window-fill-guard.sh"), "exam" => Some("exam-guard.sh"), "doc_pair" => Some("docs-guard.sh"), _ => None }
}

/// A fact a neighbour reads under another name.
const ALIASES: [(&str, &str, &str); 2] = [("window-fill-guard.sh", "rule_loaded", "task_flow_loaded"), ("handoff-entry-guard.sh", "rule_loaded", "task_flow_loaded")];

/// One query to the decider.
#[derive(Clone, Debug, Default)]
pub struct Query { pub hook: String, pub action: Option<String>, pub facts: Map<String, Value>, pub params: Option<Value>, pub input: Option<Value>, pub fallback: Option<String>, pub base: Option<String>, pub night: Option<Value> }

/// The answer: the decision, the move a refusal names and its text.
#[derive(Clone, Debug, PartialEq)]
pub struct Answer { pub decision: String, pub moves_to: Option<String>, pub text: String, pub hook: String, pub tail: bool, first: String }

/// JavaScript's truth of a value.
pub fn truthy(v: &Value) -> bool {
    match v { Value::Null => false, Value::Bool(b) => *b, Value::Number(n) => n.as_f64().is_some_and(|f| f != 0.0 && !f.is_nan()), Value::String(s) => !s.is_empty(), _ => true }
}

/// JavaScript's `String(value)`.
pub fn js_string(v: &Value) -> String {
    match v {
        Value::String(s) => s.clone(),
        Value::Null => "null".into(),
        Value::Bool(b) => b.to_string(),
        Value::Number(n) => match n.as_f64() { Some(f) if f.fract() == 0.0 && f.abs() < 1e21 => format!("{}", f as i128), _ => n.to_string() },
        Value::Array(a) => a.iter().map(|x| if x.is_null() { String::new() } else { js_string(x) }).collect::<Vec<_>>().join(","),
        Value::Object(_) => "[object Object]".into(),
    }
}

fn same(a: &Value, b: &Value) -> bool {
    match (a, b) { (Value::Number(x), Value::Number(y)) => x.as_f64() == y.as_f64(), (Value::Array(_) | Value::Object(_), _) => false, _ => a == b }
}
fn vals(v: &Value) -> Vec<&Value> { match v { Value::Array(a) => a.iter().collect(), _ => vec![v] } }
fn fits_fact(row: &Value, state: Option<&Value>) -> bool {
    state.is_some_and(|s| vals(s).iter().all(|x| vals(row).iter().any(|r| same(r, x))))
}
fn fits(row: &Row, facts: &Map<String, Value>, skip: impl Fn(&str) -> bool) -> bool {
    row.when.iter().all(|(k, v)| skip(k) || fits_fact(v, facts.get(k)))
}

fn sorted_json(when: &Map<String, Value>, keep: impl Fn(&str) -> bool) -> String {
    let mut keys: Vec<&String> = when.keys().filter(|k| keep(k)).collect();
    keys.sort();
    let m: Map<String, Value> = keys.into_iter().map(|k| (k.clone(), when[k].clone())).collect();
    serde_json::to_string(&Value::Object(m)).unwrap_or_default()
}

/// The key of a row — the same as `rowKey` of decision-table.mjs.
pub fn key_of(r: &Row) -> String { format!("{}|{}|{}|{}", r.area, r.hook, r.action, sorted_json(&r.when, |_| true)) }
fn bare_key(r: &Row) -> String {
    format!("{}\0{}\0{}", r.hook, r.action, sorted_json(&r.when, |k| owner_of(k).is_none_or(|o| o == r.hook)))
}

fn as_neighbour(hook: &str, facts: &Map<String, Value>) -> Map<String, Value> {
    let mut out = facts.clone();
    for (h, fact, from) in ALIASES { if h == hook { if let Some(v) = facts.get(from) { out.insert(fact.into(), v.clone()); } } }
    out
}

fn mark_at(t: &str) -> Option<usize> { MARKS.iter().filter_map(|m| t.find(m)).min() }
fn cut_two(t: &str) -> &str { t.find(TWO).map_or(t, |i| &t[..i]) }
/// ` The rule is …` closing the text: the leftmost match of `/ The rule is [^.]+\.$/`.
fn rule_tail(t: &str) -> Option<&str> {
    let body = t.strip_suffix('.')?;
    let head = " The rule is ";
    body.match_indices(head).map(|(i, _)| i).find(|&i| { let rest = &body[i + head.len()..]; !rest.is_empty() && !rest.contains('.') }).map(|i| &t[i..])
}
fn gate_rule(t: &str) -> Option<String> {
    t.match_indices(GATE_HEAD).find_map(|(i, _)| {
        let rest = &t[i + GATE_HEAD.len()..];
        let end = rest.find('»')?;
        (end > 0 && rest[end..].starts_with(GATE_END)).then(|| rest[..end].to_string())
    })
}
/// `s.slice(n)` counted in UTF-16 units, as JavaScript counts.
fn skip_units(s: &str, n: usize) -> &str {
    let mut seen = 0;
    for (i, c) in s.char_indices() { if seen >= n { return &s[i..]; } seen += c.len_utf16(); }
    ""
}

struct Parsed { flow: bool, core: String, suffix: String, gate: Option<String> }

/// The decider over one table: what its rows say once, then the answers.
pub struct Walk<'t> { table: &'t Table, asks: HashMap<&'t str, &'t str>, rule_of: HashMap<String, String>, own_move: HashMap<String, Option<String>> }

impl<'t> Walk<'t> {
    pub fn new(table: &'t Table) -> Walk<'t> {
        let asks = table.hooks.iter().filter_map(|h| h.asks.as_deref().map(|a| (h.file.as_str(), a))).collect();
        let mut w = Walk { table, asks, rule_of: HashMap::new(), own_move: HashMap::new() };
        for r in &table.rows {
            let text = r.text.as_deref().unwrap_or("");
            if mark_at(text).is_some() { continue; }
            if let Some(m) = rule_tail(cut_two(text)) { w.rule_of.insert(r.hook.clone(), m.to_string()); }
        }
        for r in &table.rows {
            let text = r.text.as_deref().unwrap_or("");
            if mark_at(text).is_some() { continue; }
            let core = w.parse(text, &r.hook).core;
            w.own_move.insert(format!("{}\0{}", r.hook, core), r.moves_to.clone());
            w.own_move.insert(format!("{}\0{}\0{}", r.hook, r.action, core), r.moves_to.clone());
            w.own_move.insert(bare_key(r), r.moves_to.clone());
        }
        w
    }

    fn parse(&self, text: &str, hook: &str) -> Parsed {
        let (mut t, mut suffix) = match text.find(TWO) { Some(i) => (&text[..i], text[i..].to_string()), None => (text, String::new()) };
        if let Some(rule) = self.rule_of.get(hook) { if t.ends_with(rule.as_str()) { suffix = format!("{rule}{suffix}"); t = &t[..t.len() - rule.len()]; } }
        let gate = gate_rule(t);
        if hook == "flow-step-guard.sh" {
            let mut core = skip_units(t, FLOW_HEAD.len());
            if mark_at(core) == Some(0) { core = match core.find(THEN) { Some(i) => &core[i + THEN.len()..], None => skip_units(core, THEN.len() - 1) }; }
            return Parsed { flow: true, core: core.to_string(), suffix, gate };
        }
        let core = match mark_at(t) { Some(i) => t[..i].strip_suffix(' ').unwrap_or(&t[..i]), None => t };
        Parsed { flow: false, core: core.to_string(), suffix, gate }
    }

    fn own_row(&self, hook: &str, action: &str, facts: &Map<String, Value>) -> Option<&'t Row> {
        let rows: Vec<&Row> = self.table.rows.iter().filter(|r| r.hook == hook && r.action == action).collect();
        let mut found: Vec<&Row> = rows.iter().copied().filter(|r| fits(r, facts, |_| false)).collect();
        if found.is_empty() { found = rows.into_iter().filter(|r| fits(r, facts, |k| owner_of(k).is_some_and(|o| o != hook))).collect(); }
        found.sort_by(|a, b| b.when.len().cmp(&a.when.len()));
        found.first().copied()
    }

    fn first_for(&self, hook: &str, action: Option<&str>, gate: Option<&str>, facts: &Map<String, Value>, depth: usize, flip: Option<&str>) -> (String, Option<String>) {
        for h in ORDER {
            if h == "@gate" {
                if let Some(g) = gate { if facts.get("rule_loaded").and_then(Value::as_str) != Some("yes") {
                    let rule = facts.get("gate_rule").filter(|v| truthy(v)).map(js_string).unwrap_or_else(|| g.to_string());
                    return (format!("{GATE_HEAD}{rule}{GATE_END}"), Some("load_rule".into()));
                } }
                continue;
            }
            if h == hook { continue; }
            let Some(a) = action else { continue };
            if let Some(n) = self.run(h, a, &as_neighbour(h, facts), depth + 1, flip) {
                if n.decision == "deny" { return (format!("{JOIN}{}", cut_two(&n.text)), n.moves_to); }
            }
        }
        (String::new(), None)
    }

    fn run(&self, hook: &str, action: &str, facts: &Map<String, Value>, depth: usize, flip: Option<&str>) -> Option<Answer> {
        let row = self.own_row(hook, action, facts)?;
        let text = row.text.as_deref().unwrap_or("");
        let tail = row.tail.unwrap_or(false);
        let answer = |text: String, moves_to: Option<String>, first: String| Answer { decision: row.decision.clone(), moves_to, text, hook: hook.into(), tail, first };
        if flip.is_some_and(|f| key_of(row) == f) { return Some(Answer { decision: "allow".into(), moves_to: None, text: String::new(), hook: hook.into(), tail: false, first: String::new() }); }
        let Some(&asks) = self.asks.get(hook).filter(|_| row.decision == "deny" && depth < 3) else { return Some(answer(text.into(), row.moves_to.clone(), String::new())) };
        let p = self.parse(text, hook);
        let mark = mark_at(text);
        let own = if mark.is_none() { row.moves_to.clone() } else {
            [bare_key(row), format!("{hook}\0{}\0{}", row.action, p.core), format!("{hook}\0{}", p.core)].iter().find_map(|k| self.own_move.get(k).cloned()).unwrap_or_else(|| row.moves_to.clone())
        };
        let asked = if asks == "own" { own.clone() } else { Some(asks.to_string()) };
        let (first, now_move) = self.first_for(hook, asked.as_deref(), p.gate.as_deref(), facts, depth, flip);
        let moves_to = now_move.or(own);
        if let Some(at) = mark {
            let (was, _) = self.first_for(hook, asked.as_deref(), p.gate.as_deref(), &row.when, depth, None);
            if !was.is_empty() && text[at..].starts_with(&was) {
                let (before, after) = (&text[..at], &text[at + was.len()..]);
                let out = if p.flow { if first.is_empty() { format!("{before}{}", after.strip_prefix(THEN).unwrap_or(after)) } else { format!("{before}{first}{after}") } }
                    else if first.is_empty() { format!("{}{after}", before.strip_suffix(' ').unwrap_or(before)) } else { format!("{before}{first}{after}") };
                return Some(answer(out, moves_to, first));
            }
        }
        let out = if p.flow { format!("{FLOW_HEAD}{}{}{}", if first.is_empty() { String::new() } else { format!("{first}{THEN}") }, p.core, p.suffix) }
            else { format!("{}{}{}", p.core, if first.is_empty() { String::new() } else { format!(" {first}") }, p.suffix) };
        Some(answer(out, moves_to, first))
    }

    /// The answer for a query, or None when no row of the hook and action fits the facts. `flip` is
    /// the key of a row to decide «allow»; `classes` gives every class of a hook input, most specific
    /// first. Err: the text could not be filled, as JavaScript throws on a param that is no object.
    pub fn decide(&self, q: &Query, flip: Option<&str>, classes: &dyn Fn(Option<&Value>) -> Vec<String>) -> Result<Option<Answer>, ()> {
        let hook = q.hook.as_str();
        let known: HashSet<&str> = self.table.rows.iter().filter(|r| r.hook == hook).map(|r| r.action.as_str()).collect();
        let input = q.input.as_ref().filter(|v| truthy(v));
        let action = q.action.clone().filter(|a| !a.is_empty());
        let of_call: Vec<String> = if action.is_some() { Vec::new() } else { classes(q.input.as_ref()).into_iter().filter(|a| known.contains(a.as_str())).collect() };
        let named = action.clone().or_else(|| input.and_then(|_| of_call.first().cloned())).or_else(|| q.fallback.clone().filter(|f| known.contains(f.as_str())));
        let Some(named) = named else { return Ok(None) };
        let named_classes: Vec<String> = match &action { Some(a) => vec![a.clone()], None => of_call.iter().cloned().chain([named.clone()]).collect() };
        let own = self.run(hook, &named, &q.facts, 0, flip);
        let plain = own.is_none() && q.base.as_deref().is_some_and(|b| !b.is_empty() && b != named && known.contains(b));
        let classes_now = if plain { vec![q.base.clone().unwrap_or_default()] } else { named_classes };
        if let Some(f) = flip {
            let bare = |k: &str| k.split_once('|').map_or(k.to_string(), |(_, r)| r.to_string());
            let fits_any = |r: &Row| fits(r, &q.facts, |_| false) || ALIASES.iter().any(|(h, _, _)| fits(r, &as_neighbour(h, &q.facts), |_| false));
            if self.table.rows.iter().chain(&self.table.states).any(|r| r.hook == hook && classes_now.contains(&r.action) && bare(&key_of(r)) == bare(f) && fits_any(r)) {
                return Ok(Some(Answer { decision: "allow".into(), moves_to: None, text: String::new(), hook: hook.into(), tail: false, first: String::new() }));
            }
        }
        let answer = if plain { self.run(hook, q.base.as_deref().unwrap_or(""), &q.facts, 0, flip) } else { own };
        let Some(answer) = answer else { return Ok(None) };
        let params = q.params.clone().unwrap_or_else(|| Value::Object(Map::new()));
        let first = if answer.first.is_empty() { String::new() } else { fill(&answer.first, &params)? };
        let text = place_first(&fill(&answer.text, &params)?, &first);
        at_night(self.table.night.as_ref(), Answer { text, first: String::new(), ..answer }, q.night.as_ref())
    }
}

/// `{first}` marks the miss the named move belongs to: the neighbour's word goes there.
fn place_first(text: &str, first: &str) -> String {
    if !text.contains("{first}") { return text.to_string(); }
    let said = if first.is_empty() { String::new() } else { format!(" {first}") };
    let rest = match (!said.is_empty()).then(|| text.rfind(&said)).flatten() { Some(at) => format!("{}{}", &text[..at], &text[at + said.len()..]), None => text.to_string() };
    js_replace_first(&rest, "{first}", &said)
}

/// `s.replace(pattern, with)` for a string pattern: the first match, `$` sequences as JavaScript reads them.
fn js_replace_first(s: &str, pattern: &str, with: &str) -> String {
    let Some(at) = s.find(pattern) else { return s.to_string() };
    let (before, after) = (&s[..at], &s[at + pattern.len()..]);
    let mut out = String::from(before);
    let mut chars = with.chars().peekable();
    while let Some(c) = chars.next() {
        if c != '$' { out.push(c); continue; }
        match chars.peek() {
            Some('$') => { out.push('$'); chars.next(); }
            Some('&') => { out.push_str(pattern); chars.next(); }
            Some('`') => { out.push_str(before); chars.next(); }
            Some('\'') => { out.push_str(after); chars.next(); }
            _ => out.push('$'),
        }
    }
    out.push_str(after);
    out
}

/// Fills `{name}` from the params; a slot with no param stays as written. Err where JavaScript throws.
pub fn fill(text: &str, params: &Value) -> Result<String, ()> {
    let mut out = String::new();
    let mut rest = text;
    while let Some(open) = rest.find('{') {
        out.push_str(&rest[..open]);
        let after = &rest[open + 1..];
        let name_len = after.find(|c: char| !(c.is_ascii_lowercase() || c == '_')).unwrap_or(after.len());
        if name_len == 0 || !after[name_len..].starts_with('}') { out.push('{'); rest = after; continue; }
        let name = &after[..name_len];
        let value = match params {
            Value::Object(m) => m.get(name).map(js_string),
            Value::Array(a) => (name == "length").then(|| a.len().to_string()),
            _ => return Err(()),
        };
        match value { Some(v) => out.push_str(&v), None => { out.push('{'); out.push_str(name); out.push('}'); } }
        rest = &after[name_len + 1..];
    }
    out.push_str(rest);
    Ok(out)
}

/// At night a question turns into a refusal by the night words, and a refusal's closing words give way.
fn at_night(words: Option<&crate::decide_table::Night>, answer: Answer, night: Option<&Value>) -> Result<Option<Answer>, ()> {
    let (Some(words), Some(night)) = (words, night.filter(|n| truthy(n))) else { return Ok(Some(answer)) };
    let set = |s: &Option<String>| s.clone().filter(|w| !w.is_empty());
    if answer.decision == "ask" { if let Some(ask) = set(&words.ask) {
        return Ok(Some(Answer { decision: "deny".into(), text: format!("{}\n\n{}", fill(&ask, night)?, answer.text), tail: false, ..answer }));
    } }
    if answer.decision == "deny" && answer.tail { if let Some(tail) = set(&words.tail) {
        return Ok(Some(Answer { text: format!("{}\n\n{}", answer.text, fill(&tail, night)?), tail: false, ..answer }));
    } }
    Ok(Some(answer))
}

#[cfg(test)]
#[path = "decide_walk_tests.rs"]
mod tests;
