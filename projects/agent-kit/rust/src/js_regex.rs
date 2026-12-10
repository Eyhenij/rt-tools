//! A JavaScript regular expression run by the `regex` crate. The JavaScript forms the crate reads
//! otherwise — `\s`, `\w`, `\b`, `\d` and `.` in the JavaScript sense, `[^]`, `\/` — are rewritten.
//! A lookaround the crate has not is taken where its truth needs no backtracking: a look behind at
//! the start or a look ahead at the end, of one class or one literal, becomes the character it
//! demands or the edge of the text. Such an expression answers whether it matches; the text of the
//! match is given only by an expression with no lookaround. Any other lookaround and a back
//! reference are refused here: their callers check them by hand.

use regex::Regex;

/// The white space of JavaScript's `\s`, as the body of a class.
const SPACE: &str = r"\t\n\x0B\x0C\r \x{A0}\x{1680}\x{2000}-\x{200A}\x{2028}\x{2029}\x{202F}\x{205F}\x{3000}\x{FEFF}";

/// A JavaScript regular expression, ready to run.
#[derive(Debug)]
pub struct JsRegex {
    re: Regex,
    /// No lookaround was rewritten: the match is the JavaScript match.
    exact: bool,
}

/// One atom of a lookaround: a class `[...]`, a property `\p{..}`, an escape or one character.
fn atom_len(s: &str) -> Option<usize> {
    let b = s.as_bytes();
    match b.first()? {
        b'[' => {
            let mut i = 1;
            if b.get(i) == Some(&b'^') { i += 1; }
            while i < b.len() {
                match b[i] { b'\\' => i += 2, b']' if i > 1 => return Some(i + 1), _ => i += 1 }
            }
            None
        }
        b'\\' if matches!(b.get(1), Some(b'p' | b'P')) => s.find('}').map(|e| e + 1),
        b'\\' => s.chars().nth(1).map(|c| 1 + c.len_utf8()),
        _ => s.chars().next().map(char::len_utf8),
    }
}

/// The class of the characters an atom does not match.
fn negated(atom: &str) -> String {
    if let Some(rest) = atom.strip_prefix("[^") { return format!("[{rest}"); }
    if let Some(rest) = atom.strip_prefix('[') { return format!("[^{rest}"); }
    if let Some(rest) = atom.strip_prefix("\\p") { return format!("\\P{rest}"); }
    if let Some(rest) = atom.strip_prefix("\\P") { return format!("\\p{rest}"); }
    format!("[^{atom}]")
}

/// The body of a JavaScript expression in the syntax of the crate; `in_class` inside brackets.
fn rewrite(src: &str, dot_all: bool) -> Option<String> {
    let mut out = String::new();
    let mut chars = src.chars().peekable();
    let mut in_class = false;
    while let Some(c) = chars.next() {
        match c {
            '\\' => {
                let e = chars.next()?;
                let class = |body: &str, neg: bool| match (in_class, neg) {
                    (true, false) => body.to_string(),
                    (_, true) => format!("[^{body}]"),
                    (false, false) => format!("[{body}]"),
                };
                match e {
                    's' => out.push_str(&class(SPACE, false)),
                    'S' => out.push_str(&class(SPACE, true)),
                    'w' => out.push_str(&class("A-Za-z0-9_", false)),
                    'W' => out.push_str(&class("A-Za-z0-9_", true)),
                    'd' => out.push_str(&class("0-9", false)),
                    'D' => out.push_str(&class("0-9", true)),
                    'b' if !in_class => out.push_str(r"(?-u:\b)"),
                    'B' if !in_class => out.push_str(r"(?-u:\B)"),
                    'k' | '1'..='9' => return None,
                    'p' | 'P' => { out.push('\\'); out.push(e); }
                    'u' => {
                        let hex: String = std::iter::from_fn(|| chars.next_if(|h| h.is_ascii_hexdigit())).take(4).collect();
                        out.push_str(&format!("\\x{{{hex}}}"));
                    }
                    e if e.is_ascii_alphanumeric() => { out.push('\\'); out.push(e); }
                    e => { out.push('\\'); out.push(e); }
                }
            }
            '[' if !in_class => {
                if chars.peek() == Some(&'^') {
                    chars.next();
                    if chars.peek() == Some(&']') { chars.next(); out.push_str("(?s:.)"); continue; }
                    out.push_str("[^");
                } else if chars.peek() == Some(&']') {
                    chars.next();
                    out.push_str("[^\\x{0}-\\x{10FFFF}]");
                    continue;
                } else {
                    out.push('[');
                }
                in_class = true;
            }
            ']' if in_class => { out.push(']'); in_class = false; }
            '[' | '&' | '~' if in_class => { out.push('\\'); out.push(c); }
            '.' if !in_class && !dot_all => out.push_str(r"[^\n\r\x{2028}\x{2029}]"),
            '(' if !in_class && chars.peek() == Some(&'?') => {
                out.push('(');
                out.push(chars.next()?);
                if chars.peek() == Some(&'<') {
                    chars.next();
                    match chars.peek() { Some('=' | '!') => return None, _ => out.push_str("P<") }
                } else if matches!(chars.peek(), Some('=' | '!')) {
                    return None;
                }
            }
            c => out.push(c),
        }
    }
    Some(out)
}

impl JsRegex {
    /// The expression `/pattern/flags`; None where JavaScript's meaning cannot be kept.
    pub fn new(pattern: &str, flags: &str) -> Option<JsRegex> {
        let mut body = pattern;
        let (mut head, mut tail) = (String::new(), String::new());
        while let Some(rest) = body.strip_prefix("(?<!").or_else(|| body.strip_prefix("(?<=")) {
            let behind_not = body.starts_with("(?<!");
            let n = atom_len(rest)?;
            if !rest[n..].starts_with(')') { return None; }
            let atom = &rest[..n];
            head.push_str(&if behind_not { format!("(?:\\A|{})", rewrite(&negated(atom), true)?) } else { rewrite(atom, true)? });
            body = &rest[n + 1..];
        }
        loop {
            let Some(open) = body.rfind("(?!").into_iter().chain(body.rfind("(?=")).max() else { break };
            let inner = &body[open + 3..];
            let n = atom_len(inner)?;
            if inner.len() != n + 1 || !inner.ends_with(')') { break; }
            let atom = &inner[..n];
            let ahead_not = body[open..].starts_with("(?!");
            tail.insert_str(0, &if ahead_not { format!("(?:\\z|{})", rewrite(&negated(atom), true)?) } else { rewrite(atom, true)? });
            body = &body[..open];
        }
        let exact = head.is_empty() && tail.is_empty();
        let flags_on: String = flags.chars().filter(|f| matches!(f, 'i' | 'm' | 's')).collect();
        let core = rewrite(body, flags.contains('s'))?;
        let set = if flags_on.is_empty() { String::new() } else { format!("(?{flags_on})") };
        Regex::new(&format!("{set}{head}(?:{core}){tail}")).ok().map(|re| JsRegex { re, exact })
    }

    /// The crate expression itself, only for an exact one: its matches are the JavaScript matches.
    pub fn exact(&self) -> Option<&Regex> { self.exact.then_some(&self.re) }

    /// Whether the text has a match, as `re.test(text)` answers.
    pub fn is_match(&self, text: &str) -> bool { self.re.is_match(text) }

    /// The groups of the first match, as `text.match(re)` gives them; only for an exact expression.
    pub fn captures(&self, text: &str) -> Option<Vec<Option<String>>> {
        if !self.exact { return None; }
        let c = self.re.captures(text)?;
        Some(c.iter().map(|g| g.map(|m| m.as_str().to_string())).collect())
    }

    /// The groups of every match, as `text.matchAll(re)` gives them; only for an exact expression.
    pub fn all_captures(&self, text: &str) -> Option<Vec<Vec<Option<String>>>> {
        if !self.exact { return None; }
        Some(self.re.captures_iter(text).map(|c| c.iter().map(|g| g.map(|m| m.as_str().to_string())).collect()).collect())
    }
}

#[cfg(test)]
#[path = "js_regex_tests.rs"]
mod tests;
