//! The owner's stop, as `stopStands` of the measurer `owner` walks it over the owner's words: a stop
//! word or the mark of Esc sets it, a working order, a complaint about the stop or a menu answer
//! choosing work lifts it. The lookarounds the `regex` crate has not are checked by hand at the
//! place of each candidate, the rest of each expression runs in the crate.

use std::{cell::RefCell, collections::HashMap};

use regex::Regex;

use crate::{flow_syntax::Flow, js_regex::JsRegex, owner_words::{js_space, js_trim, Kind, Word}};

/// The word lists of the description the stop reads.
#[derive(Default)]
pub struct Words { pub stop: Vec<String>, pub hold_after: Vec<String>, pub resume: Vec<String>, pub complaint: Vec<String>, pub inside: Vec<String>, pub stay: Vec<String>, pub menu: Vec<String> }

impl Words {
    /// The lists of the section `words`; an absent list is empty.
    pub fn of(words: &Flow) -> Words {
        let list = |key: &str| match words.get(key) { Some(Flow::List(items)) => items.iter().filter_map(|i| i.as_str().map(String::from)).collect(), _ => Vec::new() };
        Words { stop: list("stop"), hold_after: list("holdAfter"), resume: list("resume"), complaint: list("stopComplaint"), inside: list("stopInside"), stay: list("stay"), menu: list("menu") }
    }
}

/// Who set a stop that stands.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum By { Word, Esc }

const S: &str = r"[\t\n\x0B\x0C\r \x{A0}\x{1680}\x{2000}-\x{200A}\x{2028}\x{2029}\x{202F}\x{205F}\x{3000}\x{FEFF}]";
const ESC_WINDOW: i64 = 2000;

thread_local! { static CACHE: RefCell<HashMap<String, Regex>> = RefCell::new(HashMap::new()); }

/// The crate expression, compiled once per pattern; `\s` stands for JavaScript's white space.
fn rx(pattern: &str) -> Regex {
    CACHE.with(|c| c.borrow_mut().entry(pattern.to_string()).or_insert_with(|| Regex::new(&pattern.replace(r"\s", S)).expect("a stop pattern")).clone())
}
fn js(pattern: &str) -> JsRegex { JsRegex::new(pattern, "iu").expect("a stop pattern") }

fn letter(c: char) -> bool { rx(r"^\p{L}$").is_match(c.encode_utf8(&mut [0; 4])) }
fn prev(text: &str, at: usize) -> Option<char> { text[..at].chars().next_back() }
fn same(a: char, b: char) -> bool { a == b || a.to_lowercase().eq(b.to_lowercase()) }
/// The text before `at` ends with `word` followed by one white space, in any case.
fn after_word(text: &str, at: usize, word: &str) -> bool {
    let mut back = text[..at].chars().rev();
    back.next().is_some_and(js_space) && word.chars().rev().all(|w| back.next().is_some_and(|c| same(c, w)))
}
/// The lookbehinds of a list word: no letter, no «не », «don't », «do not » before it.
fn free(text: &str, at: usize) -> bool { !prev(text, at).is_some_and(letter) && !["не", "don't", "do not"].iter().any(|w| after_word(text, at, w)) }
fn starts_ci(text: &str, word: &str) -> Option<usize> {
    let mut chars = text.char_indices();
    for w in word.chars() { let (_, c) = chars.next()?; if !same(c, w) { return None; } }
    Some(chars.next().map_or(text.len(), |(i, _)| i))
}
fn boundaries(text: &str) -> impl Iterator<Item = usize> + '_ { text.char_indices().map(|(i, _)| i).chain([text.len()]) }

/// The matches of a word list as `listRe` finds them: `[start, end)` in bytes.
fn list_matches(list: &[String], text: &str, prefix: bool) -> Vec<(usize, usize)> {
    let mut sorted: Vec<&String> = list.iter().collect();
    sorted.sort_by_key(|w| std::cmp::Reverse(w.encode_utf16().count()));
    let mut found = Vec::new();
    let mut i = 0;
    while i <= text.len() {
        let hit = free(text, i).then(|| sorted.iter().find_map(|w| starts_ci(&text[i..], w).map(|n| i + n).filter(|&e| prefix || !text[e..].chars().next().is_some_and(letter)))).flatten();
        match hit { Some(e) if e > i => { found.push((i, e)); i = e; } _ => i += text[i..].chars().next().map_or(1, char::len_utf8) }
    }
    found
}

/// The sentence from `from` is a question: «?» before «.», «!» or a new line; «0.40» is no end.
fn asked(text: &str, from: usize) -> bool {
    let mut chars = text[from..].chars().peekable();
    while let Some(c) = chars.next() {
        match c { '?' => return true, '!' | '\n' => return false, '.' if !chars.peek().is_some_and(char::is_ascii_digit) => return false, _ => {} }
    }
    false
}

/// A quoted word is named, not said: quotes become blanks, positions kept.
fn unquoted(text: &str) -> String { rx(r#"«[^«»]*»|"[^"]*"|“[^”]*”"#).replace_all(text, |c: &regex::Captures| " ".repeat(c[0].len())).into_owned() }

const PUT_OFF: &str = r"(?<![\p{L}])(?:пока\s+(?:я\s+)?|я\s+)?не\s+(?:скаж|говор|сказал|велел|просил|разреш)";
const QUESTION: &str = r"(?<![\p{L}])(?:что|кто|почему|зачем|где|откуда|разве)(?![\p{L}])";
const FILL: &str = r"(?:\s+(?:уже|мне|меня|нам|тут|больше|вообще|пожалуйста|блять|бля|тебе|вам|никаких|любые|любых|лишние|лишних|тупые|тупых|дурацкие|дурацких|глупые|глупых|эти|этих|свои|своих|одни|и|те|же)){0,4}?";

/// The bans on questions, as `ASK_BAN` finds them: `[start, end)` in bytes.
fn ban_matches(text: &str) -> Vec<(usize, usize)> {
    let lead = r"(?:хватит|прекрати(?:те)?|перестань(?:те)?|запрещаю|запрещено|не\s+(?:смей(?:те)?|вздумай(?:те)?|надо|нужно))";
    let bans = [
        format!(r"(?i)^(?:{lead}{FILL}\s+(?:(?P<ask>спрашивать)|задавать{FILL}\s+вопрос(?:ы|ов)?|вопрос(?:ы|ов)))(?:\z|[^\p{{L}}])"),
        format!(r"(?i)^(?:не\s+(?:(?P<ask>спрашивай(?:те)?)|задавай(?:те)?{FILL}\s+вопрос(?:ы|ов)?))(?:\z|[^\p{{L}}])"),
        r"(?i)^(?:вопросов\s+не\s+задавай(?:те)?)(?:\z|[^\p{L}])".to_string(),
    ];
    let mut found = Vec::new();
    let mut i = 0;
    while i <= text.len() {
        let rest = &text[i..];
        let end = |c: &regex::Captures| trimmed(&rest[..c.get(0).map_or(0, |m| m.end())]);
        let mut hit = None;
        if free(text, i) {
            for ban in &bans {
                let Some(c) = rx(ban).captures(rest) else { continue };
                if c.name("ask").is_some_and(|a| !other_free(&rest[a.end()..])) { continue; }
                hit = Some(end(&c));
                break;
            }
            if hit.is_none() {
                if let Some(c) = rx(r"(?i)^без\s+вопросов(?:\z|[^\p{L}])").captures(rest) {
                    if ordered_before(text, i) { hit = Some(end(&c)); }
                }
            }
        }
        if hit.is_none() && i == 0 { hit = rx(r"(?i)^((?:без|никаких)\s+вопросов)[\s.!]*\z").captures(rest).map(|c| c[1].len()); }
        match hit { Some(n) if n > 0 => { found.push((i, i + n)); i += n; } _ => i += rest.chars().next().map_or(1, char::len_utf8) }
    }
    found
}

/// The length of a match whose last character is the consumed stand-in of `(?![\p{L}])`.
fn trimmed(body: &str) -> usize {
    match body.chars().next_back() { Some(c) if !letter(c) => body.len() - c.len_utf8(), _ => body.len() }
}

/// After «спрашивать»: no address of another than the owner follows, as `OTHER` says.
fn other_free(rest: &str) -> bool {
    let run = rest.len() - rest.trim_start_matches(js_space).len();
    if run == 0 { return true; }
    let next = &rest[run..];
    if next.chars().next().is_some_and(|c| c.is_ascii_alphabetic() || c == 'ſ' || c == '\u{212A}') { return false; }
    if ["базу", "сервер", "приёмник", "приемник"].iter().any(|w| starts_ci(next, w).is_some()) { return false; }
    if let Some(n) = starts_ci(next, "у") {
        let after = &next[n..];
        let w2 = after.len() - after.trim_start_matches(js_space).len();
        if w2 > 0 && (after[..w2].chars().count() >= 2 || starts_ci(&after[w2..], "меня").is_none()) { return false; }
    }
    true
}

/// «без вопросов» is a ban right after an order: the lookbehind of the fourth ban.
fn ordered_before(text: &str, at: usize) -> bool {
    let order = rx(r"(?i)^(?:работай|делай|сделай|продолжай)(?:те)?(?:\s+(?:дальше|всё|все)){0,2}\s+\z");
    boundaries(&text[..at]).any(|j| j < at && free(text, j) && order.is_match(&text[j..at]))
}

/// The bans of an unquoted text; one asked about or put off is none.
fn bans_of(text: &str) -> Vec<(usize, usize)> {
    ban_matches(text).into_iter().filter(|&(index, _)| {
        let before = text[..index].rsplit(['.', '!', '?', '…', '\n']).next().unwrap_or("");
        !js(PUT_OFF).is_match(before) && !(asked(text, index) && js(QUESTION).is_match(before))
    }).collect()
}

fn unbanned(text: &str) -> String {
    bans_of(text).into_iter().fold(text.to_string(), |out, (from, to)| format!("{}{}{}", &out[..from], " ".repeat(to - from), &out[to..]))
}

/// A complaint that work was not stopped keeps the stop in its sentence.
fn not_stopped(sentence: &str) -> bool {
    js(r"(?<![\p{L}])(?:не\s+остановил|не\s+снял|не\s+был[оа]?\s+запрещ|не\s+(?:говорил|сказал)а?[,\s]+что\s+запрещ|без\s+присмотра)").is_match(sentence)
        || rx(r"(?i)продолжаешь\s+работать").find_iter(sentence).any(|m| free(sentence, m.start()) && !after_word(sentence, m.start(), "не"))
}

fn sentence_of(text: &str, index: usize) -> &str {
    const MARKS: [char; 5] = ['.', '!', '?', '…', '\n'];
    let start = MARKS.iter().filter_map(|m| text[..index].rfind(*m).or_else(|| (index == 0 && text.starts_with(*m)).then_some(0)).map(|p| p + m.len_utf8())).max().unwrap_or(0);
    let end = text[index..].find(MARKS).map_or(text.len(), |to| index + to);
    if start > end { "" } else { &text[start..end] }
}

fn complaints_at(text: &str, words: &Words) -> Vec<usize> {
    list_matches(&words.complaint, text, true).into_iter().map(|(i, _)| i).filter(|&i| !not_stopped(sentence_of(text, i))).collect()
}

fn alternatives(list: &[String]) -> String { list.iter().map(|w| regex::escape(w)).collect::<Vec<_>>().join("|") }

/// The task keys of a part, as `TASK` finds them.
fn task_keys(part: &str) -> Vec<(usize, usize)> {
    rx(r"(?:\A|[^\p{L}0-9])([A-Z]+-[0-9]+)").captures_iter(part).map(|c| { let m = c.get(1).unwrap(); (m.start(), m.end()) }).collect()
}

/// A task key orders work alone or after one word.
fn keyed(part: &str) -> Vec<usize> {
    let keys = task_keys(part);
    let blanked = keys.iter().rev().fold(part.to_string(), |out, &(a, b)| format!("{} {}", &out[..a], &out[b..]));
    if rx(r"\p{L}+").find_iter(&blanked).count() <= 1 { keys.into_iter().map(|(a, _)| a).collect() } else { Vec::new() }
}

#[derive(Clone, Copy, PartialEq)]
enum Signal { Resume, Stop }

/// The last signal of a message, as `signalOf`.
fn signal_of(message: &str, words: &Words) -> Option<Signal> {
    let text = unbanned(&unquoted(js_trim(message)));
    let mut signals: Vec<(usize, Signal)> = Vec::new();
    let lead = rx(r"^[\s\p{P}]+").find(&text).map_or(0, |m| m.end());
    let head = &text[lead..];
    let single: Vec<String> = words.stop.iter().chain(words.inside.iter().filter(|w| !w.contains(' '))).cloned().collect();
    let stops = if single.is_empty() { "[^\\s\\S]".to_string() } else { alternatives(&single) };
    let opening = (!words.stop.is_empty()).then(|| rx(&format!(r"(?i)^({})(?:\z|[^\p{{L}}])", alternatives(&words.stop))).captures(head).map(|c| c[1].len())).flatten();
    let held = |from: usize| -> bool {
        if words.hold_after.is_empty() { return false; }
        let hold = alternatives(&words.hold_after);
        let odd: Vec<String> = words.hold_after.iter().filter(|w| !w.chars().next().is_some_and(letter)).cloned().collect();
        let tail = if odd.is_empty() { String::new() } else { format!("|(?:{stops})(?:{})", alternatives(&odd)) };
        rx(&format!(r"(?i)^[\s\p{{P}}]*(?:(?:(?:{stops})[\s\p{{P}}]+)?(?:{hold}){tail})")).is_match(&text[from..])
    };
    if let Some(n) = opening { if !held(lead + n) { signals.push((lead, Signal::Stop)); } }
    for index in complaints_at(&text, words) { signals.push((index, Signal::Resume)); }
    let mut offset = 0;
    for part in rx(r"(?i)[.,;]+|\s(?:и|затем|потом)\s").split(&text) {
        let start = text[offset..].find(part).map_or(offset, |p| offset + p);
        offset = start + part.len();
        for (a, b) in list_matches(&words.inside, part, false) {
            let closes = part[a..b].contains(' ') || (rx(r"^[\s!?…)]*\z").is_match(&part[b..]) && !asked(&text, start + a));
            if closes && !held(start + b) { signals.push((start + a, Signal::Stop)); }
        }
        if !list_matches(&words.stay, part, true).is_empty() || js(PUT_OFF).is_match(part) { continue; }
        for index in list_matches(&words.resume, part, false).into_iter().map(|(a, _)| a).chain(keyed(part)) {
            if !asked(&text, start + index) { signals.push((start + index, Signal::Resume)); }
        }
    }
    signals.sort_by_key(|&(at, kind)| (at, kind == Signal::Stop));
    signals.last().map(|&(_, kind)| kind)
}

/// A menu answer chooses work: it names a task or is an option of `words.menu`.
fn chooses_work(answer: &str, words: &Words) -> bool {
    if !list_matches(&words.stay, answer, true).is_empty() { return false; }
    if rx(r"(?:\A|[^\p{L}0-9])(?:[A-Z]+-[0-9]+|[0-9]{4,5}(?:\z|[^0-9]))").is_match(answer) { return true; }
    words.menu.iter().any(|option| {
        let pattern = match option.split_once("RT-N") { Some((a, b)) => format!("{}[A-Z]+-[0-9]+{}", regex::escape(a), regex::escape(b)), None => regex::escape(option) };
        rx(&format!("(?i)^{pattern}")).is_match(js_trim(answer))
    })
}

/// The stop after the owner's words, as `stopStands`: who set it, and the word that did.
pub fn stop_stands(list: &[Word], words: &Words) -> Option<(By, Word)> {
    let mut state: Option<(By, Word)> = None;
    for (index, word) in list.iter().enumerate() {
        if word.kind == Kind::Interrupt {
            let next = list.get(index + 1).filter(|n| n.kind != Kind::Interrupt);
            let gap = next.and_then(|n| Some(n.at? - word.at?));
            if !gap.is_some_and(|g| (0..ESC_WINDOW).contains(&g)) { state = Some((By::Esc, word.clone())); }
            continue;
        }
        match signal_of(&word.text, words) {
            Some(Signal::Stop) => if !state.as_ref().is_some_and(|(_, w)| js_trim(&w.text) == js_trim(&word.text)) { state = Some((By::Word, word.clone())); },
            Some(Signal::Resume) => state = None,
            None => if word.kind == Kind::Menu && state.is_some() && chooses_work(&word.text, words) { state = None; },
        }
    }
    state
}

#[cfg(test)]
#[path = "owner_stop_tests.rs"]
mod tests;
