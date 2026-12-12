use super::*;

fn re(p: &str, f: &str) -> JsRegex { JsRegex::new(p, f).unwrap_or_else(|| panic!("no expression for {p}")) }

#[test]
fn a_cyrillic_word_edge_is_a_look_at_letters() {
    let r = re("(?<![а-яёА-ЯЁ])является(?![а-яёА-ЯЁ])", "giu");
    assert!(r.is_match("это является"));
    assert!(r.is_match("Является."));
    assert!(!r.is_match("неявляется"));
    assert!(!r.is_match("являетсяли"));
}

#[test]
fn an_alternation_before_a_look_ahead_backtracks_as_javascript_does() {
    let r = re("(?<![а-яёА-ЯЁ])осуществля(ет|ется|ть)(?![а-яёА-ЯЁ])", "giu");
    assert!(r.is_match("работа осуществляется тут"));
    assert!(r.is_match("осуществлять"));
    assert!(!r.is_match("осуществляем"));
}

#[test]
fn backslash_b_is_an_ascii_edge() {
    let r = re(r"\bgit\s+push\b", "");
    assert!(r.is_match("cd x && git  push origin"));
    assert!(!r.is_match("legit push"));
    assert!(re(r"\bgit\s+push\b", "").is_match("жgit push"));
}

#[test]
fn backslash_s_is_javascript_white_space() {
    assert!(re(r"a\sb", "").is_match("a\u{FEFF}b"));
    assert!(!re(r"a\sb", "").is_match("a\u{85}b"));
    assert!(re(r"a[\s,]b", "").is_match("a,b"));
}

#[test]
fn the_empty_negated_class_matches_any_character() {
    let r = re(r"\bgit\s+push\b[^]*&&[^]*\bgit\s+push\b", "");
    assert!(r.is_match("git push a &&\n git push b"));
    assert!(!r.is_match("git push a"));
}

#[test]
fn a_dot_stops_at_a_line_break_unless_s() {
    assert!(!re("a.b", "").is_match("a\rb"));
    assert!(re("a.b", "s").is_match("a\rb"));
}

#[test]
fn groups_are_given_for_an_exact_expression() {
    let r = re(r"\bgit\s+(?:checkout\s+-b|switch\s+-c)\s+(\S+)(?:\s+([^\s;&|]+))?", "");
    let c = r.captures("git checkout -b RT-1-x origin/main; ls").unwrap();
    assert_eq!(c[1].as_deref(), Some("RT-1-x"));
    assert_eq!(c[2].as_deref(), Some("origin/main"));
    assert!(re("(?<![a-z])x", "").captures("x").is_none());
}

#[test]
fn a_lookaround_in_the_middle_and_a_back_reference_are_refused() {
    assert!(JsRegex::new(r"<(a)\b(?![^>]*qa)[^>]*>", "").is_none());
    assert!(JsRegex::new(r"(?<q>['])x\k<q>", "").is_none());
    assert!(JsRegex::new(r"(?<=(?<!не\s)делай\s+)без", "u").is_none());
}

#[test]
fn named_groups_and_case_flags_are_kept() {
    let r = re(r"(?<word>Ab)c", "i");
    assert!(r.is_match("xABC"));
    assert_eq!(r.captures("abc").unwrap()[1].as_deref(), Some("ab"));
}
