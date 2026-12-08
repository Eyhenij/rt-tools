//! The language of the description of the course of work, as `flow-syntax.mjs` reads it: one object
//! of values — strings, numbers, true, false, null, lists, objects and references into the six
//! sections, a reference with arguments a call. Nothing in it runs.

/// The six sections a reference starts with.
pub const SECTIONS: [&str; 6] = ["source", "measure", "state", "release", "words", "expect"];
const FORBIDDEN: [&str; 11] = ["function", "new", "require", "import", "export", "class", "this", "return", "await", "async", "eval"];

/// A value of the description; an object keeps the order its keys were written in.
#[derive(Clone, Debug, PartialEq)]
pub enum Flow { Str(String), Num(f64), Bool(bool), Null, List(Vec<Flow>), Obj(Vec<(String, Flow)>), Ref(Vec<String>), Call(Vec<String>, Vec<Flow>) }

impl Flow {
    /// The entries of an object, or None for any other value.
    pub fn entries(&self) -> Option<&Vec<(String, Flow)>> { if let Flow::Obj(e) = self { Some(e) } else { None } }
    /// The value of a key of an object.
    pub fn get(&self, key: &str) -> Option<&Flow> { self.entries()?.iter().find(|(k, _)| k == key).map(|(_, v)| v) }
    pub fn as_str(&self) -> Option<&str> { if let Flow::Str(s) = self { Some(s) } else { None } }
}

/// A fault of the text, named with its line and column.
#[derive(Debug, PartialEq)]
pub struct SyntaxError(pub String);

#[derive(Clone, Debug, PartialEq)]
enum Tok { Str(String), Num(f64), Name(String), Punct(char), End }

struct Token { tok: Tok, line: usize, column: usize }

fn is_name(word: &str) -> bool {
    let mut c = word.chars();
    c.next().is_some_and(|f| f.is_ascii_alphabetic()) && c.all(|x| x.is_ascii_alphanumeric())
}

/// The white space of JavaScript's `\s`.
fn js_space(c: char) -> bool {
    matches!(c, '\t' | '\n' | '\u{B}' | '\u{C}' | '\r' | ' ' | '\u{A0}' | '\u{1680}' | '\u{2000}'..='\u{200A}' | '\u{2028}' | '\u{2029}' | '\u{202F}' | '\u{205F}' | '\u{3000}' | '\u{FEFF}')
}

fn tokenize(text: &str) -> Result<Vec<Token>, SyntaxError> {
    let chars: Vec<char> = text.chars().collect();
    let (mut at, mut line, mut column) = (0usize, 1usize, 1usize);
    let mut tokens = Vec::new();
    let advance = |at: &mut usize, line: &mut usize, column: &mut usize, count: usize| {
        for _ in 0..count {
            if chars.get(*at) == Some(&'\n') { *line += 1; *column = 1; } else if let Some(c) = chars.get(*at) { *column += c.len_utf16(); }
            *at += 1;
        }
    };
    let fail = |what: String, line: usize, column: usize| Err(SyntaxError(format!("{what} at {line}:{column}")));
    while at < chars.len() {
        let (ch, next) = (chars[at], chars.get(at + 1).copied());
        if js_space(ch) { advance(&mut at, &mut line, &mut column, 1); continue; }
        if ch == '/' && next == Some('/') { while at < chars.len() && chars[at] != '\n' { advance(&mut at, &mut line, &mut column, 1); } continue; }
        if ch == '/' && next == Some('*') {
            let end = (at + 2..chars.len().saturating_sub(1)).find(|&i| chars[i] == '*' && chars[i + 1] == '/');
            let Some(end) = end else { return fail("an unclosed comment".into(), line, column) };
            let n = end + 2 - at;
            advance(&mut at, &mut line, &mut column, n);
            continue;
        }
        let (sl, sc) = (line, column);
        if ch == '\'' || ch == '"' {
            let mut value = String::new();
            advance(&mut at, &mut line, &mut column, 1);
            loop {
                if at >= chars.len() || chars[at] == '\n' { return fail("an unclosed string".into(), line, column); }
                let c = chars[at];
                if c == ch { advance(&mut at, &mut line, &mut column, 1); break; }
                if c == '\\' {
                    let e = chars.get(at + 1).copied();
                    let mapped = match e { Some('n') => '\n', Some('t') => '\t', Some('\\') => '\\', Some('\'') => '\'', Some('"') => '"', _ => return fail(format!("an unknown escape \\{} in a string", e.map(String::from).unwrap_or_default()), line, column) };
                    value.push(mapped);
                    advance(&mut at, &mut line, &mut column, 2);
                    continue;
                }
                value.push(c);
                advance(&mut at, &mut line, &mut column, 1);
            }
            tokens.push(Token { tok: Tok::Str(value), line: sl, column: sc });
            continue;
        }
        if ch.is_ascii_digit() || (ch == '-' && next.is_some_and(|n| n.is_ascii_digit())) {
            let mut end = at + 1;
            while end < chars.len() && chars[end].is_ascii_digit() { end += 1; }
            if chars.get(end) == Some(&'.') && chars.get(end + 1).is_some_and(|c| c.is_ascii_digit()) {
                end += 1;
                while end < chars.len() && chars[end].is_ascii_digit() { end += 1; }
            }
            let number: String = chars[at..end].iter().collect();
            let n = end - at;
            advance(&mut at, &mut line, &mut column, n);
            if chars.get(at).is_some_and(|c| c.is_ascii_alphabetic() || *c == '_' || *c == '$') { return fail("a name glued to a number".into(), line, column); }
            tokens.push(Token { tok: Tok::Num(number.parse().unwrap_or(0.0)), line: sl, column: sc });
            continue;
        }
        if ch.is_ascii_alphabetic() || ch == '_' || ch == '$' {
            let mut end = at + 1;
            while end < chars.len() && (chars[end].is_ascii_alphanumeric() || chars[end] == '_' || chars[end] == '$') { end += 1; }
            let word: String = chars[at..end].iter().collect();
            if FORBIDDEN.contains(&word.as_str()) { return fail(format!("«{word}» is not allowed: the description executes nothing"), line, column); }
            if !is_name(&word) { return fail(format!("the name «{word}» is outside [A-Za-z][A-Za-z0-9]*"), line, column); }
            let n = end - at;
            advance(&mut at, &mut line, &mut column, n);
            tokens.push(Token { tok: Tok::Name(word), line: sl, column: sc });
            continue;
        }
        if "(){}[],:;.".contains(ch) {
            advance(&mut at, &mut line, &mut column, 1);
            tokens.push(Token { tok: Tok::Punct(ch), line: sl, column: sc });
            continue;
        }
        if ch == '=' && next == Some('>') { return fail("an arrow function is not allowed: the description executes nothing".into(), line, column); }
        if ch == '`' { return fail("a template string is not allowed: the description executes nothing".into(), line, column); }
        return fail(format!("«{ch}» is an operator: an expression is not allowed, only values"), line, column);
    }
    tokens.push(Token { tok: Tok::End, line, column });
    Ok(tokens)
}

struct Parser { tokens: Vec<Token>, at: usize }

impl Parser {
    fn peek(&self) -> &Token { &self.tokens[self.at] }
    fn fail<T>(&self, what: String, token: Option<usize>) -> Result<T, SyntaxError> {
        let t = &self.tokens[token.unwrap_or(self.at)];
        Err(SyntaxError(format!("{what} at {}:{}", t.line, t.column)))
    }
    fn describe(&self) -> String {
        match &self.peek().tok { Tok::End => "the end".into(), Tok::Str(s) | Tok::Name(s) => format!("«{s}»"), Tok::Num(n) => format!("«{}»", crate::decide_walk::js_string(&serde_json::json!(n))), Tok::Punct(p) => format!("«{p}»") }
    }
    fn is(&self, p: char) -> bool { self.peek().tok == Tok::Punct(p) }
    fn expect(&mut self, p: char) -> Result<(), SyntaxError> {
        if !self.is(p) { return self.fail(format!("«{p}» expected, {} found", self.describe()), None); }
        self.at += 1;
        Ok(())
    }
    fn items(&mut self, close: char) -> Result<Vec<Flow>, SyntaxError> {
        let mut items = Vec::new();
        while !self.is(close) {
            items.push(self.value()?);
            if self.is(',') { self.at += 1; } else if !self.is(close) { return self.fail(format!("«,» or «{close}» expected, {} found", self.describe()), None); }
        }
        self.at += 1;
        Ok(items)
    }
    fn reference(&mut self, first: String) -> Result<Flow, SyntaxError> {
        let first_at = self.at;
        self.at += 1;
        if !SECTIONS.contains(&first.as_str()) { return self.fail(format!("«{first}» is not a section: a reference starts with {}", SECTIONS.join(", ")), Some(first_at)); }
        let mut path = vec![first.clone()];
        while self.is('.') {
            self.at += 1;
            let Tok::Name(part) = self.peek().tok.clone() else { return self.fail(format!("a name expected after the dot, {} found", self.describe()), None) };
            path.push(part);
            self.at += 1;
        }
        if path.len() < 2 { return self.fail(format!("a reference names a section and an entry: «{first}.<name>»"), Some(first_at)); }
        if !self.is('(') { return Ok(Flow::Ref(path)); }
        self.at += 1;
        Ok(Flow::Call(path, self.items(')')?))
    }
    fn object(&mut self) -> Result<Flow, SyntaxError> {
        self.expect('{')?;
        let mut entries: Vec<(String, Flow)> = Vec::new();
        while !self.is('}') {
            let key_at = self.at;
            let key = match self.peek().tok.clone() {
                Tok::Name(k) if ["true", "false", "null"].contains(&k.as_str()) => return self.fail(format!("«{k}» cannot be a key"), None),
                Tok::Name(k) | Tok::Str(k) => k,
                _ => return self.fail(format!("a key expected, {} found", self.describe()), None),
            };
            if entries.iter().any(|(k, _)| *k == key) { return self.fail(format!("the key «{key}» repeats"), Some(key_at)); }
            self.at += 1;
            self.expect(':')?;
            let value = self.value()?;
            entries.push((key, value));
            if self.is(',') { self.at += 1; } else if !self.is('}') { return self.fail(format!("«,» or «}}» expected, {} found", self.describe()), None); }
        }
        self.at += 1;
        Ok(Flow::Obj(entries))
    }
    fn value(&mut self) -> Result<Flow, SyntaxError> {
        match self.peek().tok.clone() {
            Tok::Str(s) => { self.at += 1; Ok(Flow::Str(s)) }
            Tok::Num(n) => { self.at += 1; Ok(Flow::Num(n)) }
            Tok::Name(n) if n == "true" || n == "false" => { self.at += 1; Ok(Flow::Bool(n == "true")) }
            Tok::Name(n) if n == "null" => { self.at += 1; Ok(Flow::Null) }
            Tok::Name(n) => self.reference(n),
            Tok::Punct('[') => { self.at += 1; Ok(Flow::List(self.items(']')?)) }
            Tok::Punct('{') => self.object(),
            _ => self.fail(format!("a value expected, {} found", self.describe()), None),
        }
    }
}

/// The description from its text: `({ … });` and nothing after it.
pub fn parse(text: &str) -> Result<Flow, SyntaxError> {
    let mut p = Parser { tokens: tokenize(text)?, at: 0 };
    p.expect('(')?;
    if !p.is('{') { return p.fail(format!("the description is one object: «({{» expected, {} found", p.describe()), None); }
    let model = p.object()?;
    p.expect(')')?;
    p.expect(';')?;
    if p.peek().tok != Tok::End { return p.fail(format!("nothing may follow «);», {} found", p.describe()), None); }
    Ok(model)
}

#[cfg(test)]
#[path = "flow_syntax_tests.rs"]
mod tests;
