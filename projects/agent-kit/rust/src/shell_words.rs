//! The simple commands of a shell text, quotes taken off, as `shellCommands` of `flow-guard.mjs` reads
//! them: words, redirects, the here-document or here-string as the input, the substitutions, whether
//! a pipe feeds the command and the depth of its parentheses.

/// One simple command.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct Unit { pub words: Vec<String>, pub redirects: Vec<String>, pub stdin: Option<String>, pub subs: Vec<String>, pub piped: bool, pub depth: usize }

fn find(t: &[char], c: char, from: usize) -> Option<usize> { (from..t.len()).find(|&k| t[k] == c) }
fn starts(t: &[char], at: usize, s: &str) -> bool { s.chars().enumerate().all(|(k, c)| t.get(at + k) == Some(&c)) }
fn text(t: &[char], a: usize, b: usize) -> String { t[a.min(t.len())..b.min(t.len()).max(a.min(t.len()))].iter().collect() }

/// The index of the bracket that closes the one at `at`, quotes skipped, as `closing`.
pub fn closing(t: &[char], at: usize) -> usize {
    let mut depth = 0i64;
    let mut i = at;
    while i < t.len() {
        match t[i] {
            '\\' => i += 1,
            q @ ('\'' | '"' | '`') => i = find(t, q, i + 1).unwrap_or(t.len()),
            '(' => depth += 1,
            ')' => { depth -= 1; if depth == 0 { return i; } }
            _ => {}
        }
        i += 1;
    }
    t.len()
}

struct Doc { delim: String, strip: bool, unit: Option<usize> }

/// The simple commands of `source`.
#[allow(unused_assignments)] // the closing `end_command!` resets state nobody reads after it
pub fn commands(source: &str) -> Vec<Unit> {
    let t: Vec<char> = source.chars().collect();
    let (mut units, mut docs): (Vec<Unit>, Vec<Doc>) = (Vec::new(), Vec::new());
    let (mut word, mut pending): (Option<String>, Option<String>) = (None, None);
    let (mut piped, mut depth) = (false, 0usize);
    let mut cmd = Unit::default();
    macro_rules! end_word { () => {{
        if let Some(w) = word.take() {
            match pending.as_deref() {
                Some("<<") | Some("<<-") => docs.push(Doc { delim: w, strip: pending.as_deref() == Some("<<-"), unit: None }),
                Some("<<<") => cmd.stdin = Some(w),
                Some(">") => cmd.redirects.push(w),
                Some("<") => {}
                _ => cmd.words.push(w),
            }
            pending = None;
        }
    }}; }
    macro_rules! end_command { ($pipe:expr) => {{
        end_word!();
        let keep = !cmd.words.is_empty() || !cmd.redirects.is_empty() || !cmd.subs.is_empty();
        if keep { units.push(std::mem::take(&mut cmd)); }
        for doc in docs.iter_mut().filter(|d| d.unit.is_none()) { doc.unit = Some(if keep { units.len() - 1 } else { usize::MAX }); }
        piped = $pipe;
        cmd = Unit { piped, depth, ..Unit::default() };
    }}; }
    cmd.piped = piped;
    let mut i = 0;
    while i < t.len() {
        let c = t[i];
        if c == '\\' {
            if t.get(i + 1) != Some(&'\n') { word.get_or_insert_with(String::new).extend(t.get(i + 1)); }
            i += 2;
        } else if c == '\'' || c == '"' || (c == '$' && t.get(i + 1) == Some(&'\'')) {
            let from = if c == '$' { i + 2 } else { i + 1 };
            let quote = t[from - 1];
            let mut j = from;
            while j < t.len() && t[j] != quote {
                let end = if c != '"' { None } else if starts(&t, j, "$(") { Some(closing(&t, j + 1)) } else if t[j] == '`' { find(&t, '`', j + 1) } else { None };
                let end = end.filter(|&e| e > j);
                if let Some(e) = end { cmd.subs.push(text(&t, j + if t[j] == '`' { 1 } else { 2 }, e)); }
                j = if c == '"' && t[j] == '\\' { j + 2 } else if let Some(e) = end { e + 1 } else { j + 1 };
            }
            let inner = text(&t, from, j);
            let inner = if c == '"' { let mut out = String::new(); let mut k = inner.chars().peekable(); while let Some(ch) = k.next() { if ch == '\\' && k.peek().is_some_and(|n| matches!(n, '"' | '\\' | '$' | '`')) { out.push(k.next().unwrap()); } else { out.push(ch); } } out } else { inner };
            word.get_or_insert_with(String::new).push_str(&inner);
            i = j + 1;
        } else if starts(&t, i, "$(") || c == '`' {
            let end = if c == '`' { find(&t, '`', i + 1) } else { Some(closing(&t, i + 1)) };
            if let Some(e) = end.filter(|&e| e > i) { cmd.subs.push(text(&t, i + if c == '`' { 1 } else { 2 }, e)); }
            let stop = end.map_or(t.len(), |e| e + 1);
            word.get_or_insert_with(String::new).push_str(&text(&t, i, stop));
            i = stop;
        } else if c == '#' && word.is_none() {
            while i < t.len() && t[i] != '\n' { i += 1; }
        } else if c == '\n' {
            end_command!(false);
            i += 1;
            for doc in docs.drain(..).collect::<Vec<_>>() {
                let rest = &t[i.min(t.len())..];
                let (mut offset, mut found) = (0usize, None);
                for line in rest.split(|ch| *ch == '\n') {
                    let body: String = line.iter().collect();
                    let body = if doc.strip { body.trim_start_matches('\t').to_string() } else { body };
                    if body == doc.delim { found = Some((offset, line.len())); break; }
                    offset += line.len() + 1;
                }
                let (index, len) = found.unwrap_or((rest.len(), 0));
                if let Some(u) = doc.unit.filter(|&u| u != usize::MAX) {
                    let body = text(&t, i, i + index);
                    units[u].stdin = Some(body.strip_suffix('\n').map(String::from).unwrap_or(body));
                }
                i += index + len + 1;
            }
        } else if c == ' ' || c == '\t' {
            end_word!();
            i += 1;
        } else if ";|&()".contains(c) && !(c == '&' && t.get(i + 1) == Some(&'>')) {
            let pair = t.get(i + 1) == Some(&c) && c != '(' && c != ')';
            end_command!(c == '|' && !pair);
            depth = if c == '(' { depth + 1 } else if c == ')' { depth.saturating_sub(1) } else { depth };
            cmd.depth = depth;
            i += if pair { 2 } else { 1 };
        } else if c == '>' || c == '<' || c == '&' {
            if word.as_deref().is_some_and(|w| !w.is_empty() && w.chars().all(|d| d.is_ascii_digit())) { word = None; }
            end_word!();
            let op = ["<<<", "<<-", "<<", "<>", "<", "&>>", ">>", "&>|", "&>", ">|", ">"].iter().find(|op| starts(&t, i, op)).copied().unwrap_or("&");
            i += op.chars().count();
            if t.get(i) == Some(&'(') {
                let e = closing(&t, i);
                cmd.subs.push(text(&t, i + 1, e));
                i = e + 1;
            } else if op.ends_with('>') && t.get(i) == Some(&'&') && t.get(i + 1).is_some_and(|n| n.is_ascii_digit() || *n == '-') {
                i += 1;
                while t.get(i).is_some_and(|n| n.is_ascii_digit() || *n == '-') { i += 1; }
            } else {
                if matches!(t.get(i), Some('&') | Some('!')) { i += 1; }
                pending = Some(if op.contains('>') { ">".into() } else { op.into() });
            }
        } else {
            word.get_or_insert_with(String::new).push(c);
            i += 1;
        }
    }
    end_command!(false);
    units
}

#[cfg(test)]
#[path = "shell_words_tests.rs"]
mod tests;
