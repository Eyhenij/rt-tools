//! The owner's words from the record of the conversation, as the source `owner` of the engine reads
//! them: `typedOf` of `record-count.mjs` for a typed or queued message, the mark of Esc, the options
//! chosen in a menu and the text typed into a refused call, oldest first.

use std::fs;

use regex::Regex;
use serde_json::Value;

use crate::{decide_walk::{js_string, truthy}, js_regex::JsRegex};

/// What kind of word an entry carries.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Kind { Typed, Queued, Interrupt, Menu, Refusal }

/// One word of the owner: its text, its time in ms, its kind and the place of its entry.
#[derive(Clone, Debug, PartialEq)]
pub struct Word { pub text: String, pub at: Option<i64>, pub kind: Kind, pub index: usize }

const WRAPPER: &str = r"^(?:\[Request interrupted|\[Cross-session idle notice\]|Stop hook feedback:|PreToolUse:|PostToolUse:|Caveat:|This session is being continued|(?:Background|Task) \(from the session|The app was quit|Another Claude session sent a message)";
const HARNESS_TAG: &str = r"^<[a-z][\w-]*[\s>/]";
const NOT_A_QUEUED_WORD: &str = r"^<(?:task-notification|agent-message|cross-session-message|teammate-message|ci-monitor-event|command-|local-command|system-reminder|bash-)";
const ANSWERED: &str = r"^(?:The user answered|Your questions have been answered):";
const INTERRUPT_MARK: &str = r"^\[Request interrupted by user";
const REFUSED_WITH_TEXT: &str = r"^The user doesn't want to proceed with this tool use\.[\s\S]*?the user said:\s*\n([\s\S]+)$";

fn re(pattern: &str) -> JsRegex { JsRegex::new(pattern, "").expect("a pattern of the owner's words") }

/// White space as JavaScript's `trim` takes it.
pub fn js_space(c: char) -> bool {
    matches!(c, '\t' | '\n' | '\u{B}' | '\u{C}' | '\r' | ' ' | '\u{A0}' | '\u{1680}' | '\u{2000}'..='\u{200A}' | '\u{2028}' | '\u{2029}' | '\u{202F}' | '\u{205F}' | '\u{3000}' | '\u{FEFF}')
}
pub fn js_trim(s: &str) -> &str { s.trim_matches(js_space) }

fn is_wrapper(text: &str) -> bool {
    let text = text.trim_start_matches(js_space);
    re(WRAPPER).is_match(text) || (re(HARNESS_TAG).is_match(text) && !text.strip_prefix("<pasted_content").is_some_and(|r| !r.starts_with(|c: char| c.is_ascii_alphanumeric() || c == '_')))
}

fn text_of(content: Option<&Value>) -> Option<String> {
    match content? {
        Value::String(s) => Some(s.clone()),
        Value::Array(parts) => {
            if parts.iter().any(|p| p.get("type").and_then(Value::as_str) == Some("tool_result")) { return None; }
            let text = parts.iter().filter(|p| p.get("type").and_then(Value::as_str) == Some("text")).map(|p| p.get("text").map(join_part).unwrap_or_default()).collect::<Vec<_>>().join("\n");
            (!text.is_empty()).then_some(text)
        }
        _ => None,
    }
}

/// An element as `Array.join` writes it: null and undefined are empty.
fn join_part(v: &Value) -> String { if v.is_null() { String::new() } else { js_string(v) } }

fn human(origin: Option<&Value>) -> bool {
    match origin.and_then(|o| o.get("kind")) { None | Some(Value::Null) => true, Some(kind) => kind.as_str() == Some("human") }
}

fn flag(entry: &Value, key: &str) -> bool { entry.get(key).is_some_and(truthy) }

/// The text a person typed in this entry, as `typedOf` reads it.
pub fn typed_of(entry: &Value) -> Option<(String, Kind)> {
    if !entry.is_object() || flag(entry, "isMeta") || flag(entry, "isCompactSummary") { return None; }
    if entry.get("type").and_then(Value::as_str) == Some("user") {
        if !human(entry.get("origin")) { return None; }
        let text = text_of(entry.get("message").and_then(|m| m.get("content")))?;
        return (!is_wrapper(&text)).then_some((text, Kind::Typed));
    }
    let queued = entry.get("attachment").filter(|_| entry.get("type").and_then(Value::as_str) == Some("attachment"))?;
    let kind = queued.get("origin").and_then(|o| o.get("kind")).and_then(Value::as_str);
    if queued.get("type").and_then(Value::as_str) != Some("queued_command") || kind != Some("human") { return None; }
    let text = text_of(queued.get("prompt"))?;
    (!is_wrapper(&text)).then_some((text, Kind::Queued))
}

fn owner_entry(entry: &Value) -> bool {
    entry.get("type").and_then(Value::as_str) == Some("user") && !flag(entry, "isMeta") && !flag(entry, "isCompactSummary") && human(entry.get("origin"))
}

fn result_text(content: Option<&Value>) -> String {
    match content {
        Some(Value::String(s)) => s.clone(),
        Some(Value::Array(parts)) => parts.iter().map(|p| if p.is_object() { p.get("text").map(join_part).unwrap_or_default() } else { String::new() }).collect::<Vec<_>>().join(" "),
        _ => String::new(),
    }
}

fn content(entry: &Value) -> Option<&Value> { entry.get("message").and_then(|m| m.get("content")) }

fn interrupt_of(entry: &Value) -> Option<String> {
    if !owner_entry(entry) { return None; }
    let text = match content(entry) {
        Some(Value::String(s)) => s.clone(),
        Some(Value::Array(parts)) => parts.iter().filter(|p| p.get("type").and_then(Value::as_str) == Some("text")).map(|p| p.get("text").map(join_part).unwrap_or_default()).collect::<Vec<_>>().join("\n"),
        _ => String::new(),
    };
    re(INTERRUPT_MARK).is_match(js_trim(&text)).then_some(text)
}

/// The word of one entry: typed text, the mark of Esc or chosen options, as `wordOf`.
pub fn word_of(entry: &Value) -> Option<String> {
    if let Some((text, _)) = typed_of(entry) { return Some(text); }
    if let Some(mark) = interrupt_of(entry) { return Some(mark); }
    if !owner_entry(entry) { return None; }
    if let Some(answers) = entry.get("toolUseResult").and_then(|r| r.get("answers")).filter(|a| truthy(a)) {
        return Some(match answers { Value::Object(m) => m.values().map(js_string).collect::<Vec<_>>().join("\n"), Value::Array(a) => a.iter().map(js_string).collect::<Vec<_>>().join("\n"), Value::String(s) => s.chars().map(String::from).collect::<Vec<_>>().join("\n"), _ => String::new() });
    }
    let Some(Value::Array(parts)) = content(entry) else { return None };
    let chosen = Regex::new(r#""=[\t\n\x0B\x0C\r \x{A0}\x{1680}\x{2000}-\x{200A}\x{2028}\x{2029}\x{202F}\x{205F}\x{3000}\x{FEFF}]*"([^"]*)""#).expect("chosen");
    let answers: Vec<String> = parts.iter().filter(|p| p.get("type").and_then(Value::as_str) == Some("tool_result")).map(|p| result_text(p.get("content"))).filter(|t| re(ANSWERED).is_match(t))
        .map(|t| chosen.captures_iter(&t).map(|c| c[1].to_string()).collect::<Vec<_>>().join("\n")).collect();
    (!answers.is_empty()).then(|| answers.join("\n"))
}

fn refusal_of(entry: &Value) -> Option<String> {
    let Some(Value::Array(parts)) = content(entry).filter(|_| owner_entry(entry)) else { return None };
    parts.iter().filter(|p| p.get("type").and_then(Value::as_str) == Some("tool_result"))
        .filter_map(|p| re(REFUSED_WITH_TEXT).captures(js_trim(&result_text(p.get("content"))))?.get(1).cloned().flatten())
        .map(|t| js_trim(&t).to_string()).find(|t| !t.is_empty())
}

/// Milliseconds of an ISO time `YYYY-MM-DDTHH:MM:SS(.fff)?(Z|±HH:MM)`, as `Date.parse` gives them.
pub fn time_ms(text: &str) -> Option<i64> {
    let b = text.as_bytes();
    let num = |from: usize, len: usize| -> Option<i64> { text.get(from..from + len).filter(|s| s.bytes().all(|c| c.is_ascii_digit()))?.parse().ok() };
    if b.len() < 19 || b[4] != b'-' || b[7] != b'-' || b[10] != b'T' || b[13] != b':' || b[16] != b':' { return None; }
    let (y, mo, d, h, mi, s) = (num(0, 4)?, num(5, 2)?, num(8, 2)?, num(11, 2)?, num(14, 2)?, num(17, 2)?);
    let mut at = 19;
    let mut ms = 0;
    if b.get(at) == Some(&b'.') {
        let digits = text[at + 1..].bytes().take_while(u8::is_ascii_digit).count();
        if digits == 0 { return None; }
        ms = format!("{:0<3}", &text[at + 1..at + 1 + digits.min(3)]).parse().ok()?;
        at += 1 + digits;
    }
    let zone = match &text[at..] { "Z" => 0, z if z.len() == 6 && (z.starts_with('+') || z.starts_with('-')) && &z[3..4] == ":" => { let m = num(at + 1, 2)? * 60 + num(at + 4, 2)?; if z.starts_with('+') { m } else { -m } } _ => return None };
    if !(1..=12).contains(&mo) || !(1..=31).contains(&d) || h > 24 || mi > 59 || s > 59 { return None; }
    let (yy, mm) = if mo <= 2 { (y - 1, mo + 9) } else { (y, mo - 3) };
    let era = yy.div_euclid(400);
    let yoe = yy - era * 400;
    let doy = (153 * mm + 2) / 5 + d - 1;
    let days = era * 146097 + yoe * 365 + yoe / 4 - yoe / 100 + doy - 719468;
    Some(((days * 24 + h) * 60 + mi - zone) * 60_000 + s * 1000 + ms)
}

fn time_of(entry: &Value) -> Option<i64> {
    let stamp = entry.get("timestamp").filter(|v| !v.is_null()).or_else(|| entry.get("attachment").and_then(|a| a.get("timestamp")).filter(|v| !v.is_null()))?;
    time_ms(stamp.as_str()?)
}

fn enqueued(entry: &Value) -> Option<String> {
    let queue = entry.get("type").and_then(Value::as_str) == Some("queue-operation") && entry.get("operation").and_then(Value::as_str) == Some("enqueue");
    queue.then(|| js_trim(&entry.get("content").filter(|c| !c.is_null()).map(js_string).unwrap_or_default()).to_string())
}

fn queued_word(text: &str) -> bool { !text.is_empty() && !re(WRAPPER).is_match(text) && !re(NOT_A_QUEUED_WORD).is_match(text) }

/// The owner's words, oldest first, as `wordsOf`.
pub fn words_of(entries: &[Value]) -> Vec<Word> {
    entries.iter().enumerate().filter_map(|(index, entry)| {
        let at = time_of(entry);
        let typed = typed_of(entry).or_else(|| enqueued(entry).filter(|t| queued_word(t)).map(|t| (t, Kind::Queued)));
        if let Some((text, kind)) = typed { return Some(Word { text, at, kind, index }); }
        if let Some(text) = refusal_of(entry) { return Some(Word { text, at, kind: Kind::Refusal, index }); }
        let text = word_of(entry)?;
        let kind = if re(INTERRUPT_MARK).is_match(js_trim(&text)) { Kind::Interrupt } else { Kind::Menu };
        Some(Word { text, at, kind, index })
    }).collect()
}

/// The entries of a record that may carry a word, as the source reads the file.
pub fn entries_of(text: &str) -> Vec<Value> {
    let carries = Regex::new(r#""type":"(?:user|queue-operation)"|"queued_command""#).expect("carries");
    text.split('\n')
        .filter(|line| carries.is_match(line) && !(line.contains("\"tool_result\"") && !(line.contains("\"answers\"") || line.contains("doesn't want to proceed"))))
        .filter_map(|line| serde_json::from_str(line).ok()).collect()
}

/// The entries of the record at `path`; none when it is absent.
pub fn read_entries(path: &str) -> Vec<Value> { fs::read_to_string(path).map(|t| entries_of(&t)).unwrap_or_default() }

#[cfg(test)]
#[path = "owner_words_tests.rs"]
mod tests;
