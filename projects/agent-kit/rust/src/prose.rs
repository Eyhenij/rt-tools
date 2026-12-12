//! The prose check for the class `write_dirty_md`, as `check-prose-style.mjs` judges a text: the
//! signs of officialese in Russian and English, the words of the glossary and of the tree, and a
//! sentence over forty words. Only whether there is a finding is answered.

use crate::js_regex::JsRegex;

const RU: &str = "(?<![а-яёА-ЯЁ])";
const RU_END: &str = "(?![а-яёА-ЯЁ])";
const EN: &str = "(?<![A-Za-z])";
const EN_END: &str = "(?![A-Za-z])";
const WORDS_LIMIT: usize = 40;

const MARKS_RU: [&str; 19] = [
    "является", "осуществля(ет|ется|ть)", "производится", "в целях", "с целью", "в случае, если", "при условии, что", "в рамках",
    "на основании", "посредством", "данн(ый|ая|ое)", "соответствующ(ий|ая|ее|ие)", "необходимо", "должен быть (выполнен|произведён|осуществлён)",
    "имеет место", "в дальнейшем", "таким образом", "следует отметить", "как уже было сказано",
];
/// «данные» as a pronoun: checked by the word after it.
const DATA: &str = r"(?<![а-яёА-ЯЁ])данные\s+(требовани|услови|значени|обстоятельств|сведени|фактор|параметр|вопрос|правил|подход|принцип|случа)[а-яё]*";
const MARKS_EN: [&str; 20] = [
    "in order to", "for the purpose of", "in the event that", "due to the fact that", "at this point in time", "prior to", "subsequent to",
    "with regard to", "in terms of", "utili[sz](e|es|ed|ing|ation)", "leverag(e|es|ed|ing)", "facilitat(e|es|ed|ing)", "(is|are|was|were) able to",
    "(has|have|had) the ability to", "it should be noted that", "it is (important|worth) (to note|noting) that",
    "as (previously|already) (mentioned|stated|noted)", "the aforementioned", "in a timely manner", "a number of",
];
const GLOSSARY: [&str; 8] = ["таск[аиуе]", "тикет[а-яё]*", "пул-реквест[а-яё]*", "джоб[аыуе]", "пайплайн[а-яё]*", "хендофф[а-яё]*", "бэклог[а-яё]*", "скилл[а-яё]*"];

/// The compiled signs: the package ones and the tree's own words.
pub struct Prose { signs: Vec<JsRegex>, fence: JsRegex, quote: JsRegex, law: JsRegex, heading: JsRegex }

/// The space JavaScript's `trim` and `\s` take.
fn js_space(c: char) -> bool {
    matches!(c, '\t' | '\n' | '\u{B}' | '\u{C}' | '\r' | ' ' | '\u{A0}' | '\u{1680}' | '\u{2000}'..='\u{200A}' | '\u{2028}' | '\u{2029}' | '\u{202F}' | '\u{205F}' | '\u{3000}' | '\u{FEFF}')
}

impl Prose {
    /// The check with the tree's words, `pattern` strings of `prose.glossaryBans`; a word whose
    /// pattern does not compile is left out, as the JavaScript check leaves it.
    pub fn new(tree_bans: &[String]) -> Prose {
        let mut src: Vec<String> = MARKS_RU.iter().map(|m| format!("{RU}{m}{RU_END}")).collect();
        src.push(DATA.to_string());
        src.extend(MARKS_EN.iter().map(|m| format!("{EN}{m}{EN_END}")));
        src.extend(GLOSSARY.iter().map(|m| format!("{RU}{m}{RU_END}")));
        let mut signs: Vec<JsRegex> = src.iter().filter_map(|p| JsRegex::new(p, "giu")).collect();
        signs.extend(tree_bans.iter().filter_map(|p| JsRegex::new(p, "giu")));
        let re = |p: &str| JsRegex::new(p, "").expect("a fixed expression of the prose check");
        Prose { signs, fence: re(r"^\s*```"), quote: re(r"^\s*>"), law: re(r"docs\/constitution\/[A-Za-z0-9_./-]+\.md"), heading: re(r"^\s*#{1,6}\s+(.+?)\s*$") }
    }

    /// The lines style is judged on: outside code blocks, law quotations and named headings.
    fn prose_lines<'a>(&self, text: &'a str) -> Vec<&'a str> {
        let (mut out, mut in_fence, mut introduces_law, mut in_law_quote) = (Vec::new(), false, false, false);
        for line in text.split('\n') {
            if self.fence.is_match(line) { in_fence = !in_fence; continue; }
            if in_fence { continue; }
            if self.quote.is_match(line) {
                if !in_law_quote && (introduces_law || self.law.is_match(line)) { in_law_quote = true; }
                if in_law_quote { continue; }
            } else {
                in_law_quote = false;
                if !line.trim_matches(js_space).is_empty() { introduces_law = self.law.is_match(line); }
            }
            let exempt = self.heading.captures(line).and_then(|c| c.get(1).cloned().flatten()).is_some_and(|h| h == "Данные");
            if !exempt { out.push(line); }
        }
        out
    }

    /// Whether the text has a finding of the check.
    pub fn dirty(&self, text: &str) -> bool {
        self.prose_lines(text).iter().any(|line| self.signs.iter().any(|s| s.is_match(line)) || long_sentence(line))
    }
}

fn words(s: &str) -> usize { s.trim_matches(js_space).split(js_space).filter(|w| !w.is_empty()).count().max(1) }

/// A sentence over the limit: the line splits at a space run after `[.!?]` and any `*` or `_`.
fn long_sentence(line: &str) -> bool {
    let chars: Vec<(usize, char)> = line.char_indices().collect();
    let (mut start, mut i) = (0, 0);
    while i < chars.len() {
        if js_space(chars[i].1) && i > 0 && !js_space(chars[i - 1].1) {
            let mut j = i;
            while j > 0 && matches!(chars[j - 1].1, '*' | '_') { j -= 1; }
            let ends = j > 0 && matches!(chars[j - 1].1, '.' | '!' | '?');
            let mut k = i;
            while k < chars.len() && js_space(chars[k].1) { k += 1; }
            if ends {
                if words(&line[start..chars[i].0]) > WORDS_LIMIT { return true; }
                start = chars.get(k).map_or(line.len(), |c| c.0);
            }
            i = k;
            continue;
        }
        i += 1;
    }
    words(&line[start..]) > WORDS_LIMIT
}

#[cfg(test)]
#[path = "prose_tests.rs"]
mod tests;
