use super::*;

fn err(text: &str) -> String { parse(text).unwrap_err().0 }

#[test]
fn reads_values_references_and_calls_in_order() {
    let flow = parse("// head\n({ b: 'x', a: [1, -2.5, true, null], c: { d: measure.plan.approved, e: source.git(1, 'y') } });").unwrap();
    let keys: Vec<&str> = flow.entries().unwrap().iter().map(|(k, _)| k.as_str()).collect();
    assert_eq!(keys, ["b", "a", "c"]);
    assert_eq!(flow.get("a"), Some(&Flow::List(vec![Flow::Num(1.0), Flow::Num(-2.5), Flow::Bool(true), Flow::Null])));
    let c = flow.get("c").unwrap();
    assert_eq!(c.get("d"), Some(&Flow::Ref(vec!["measure".into(), "plan".into(), "approved".into()])));
    assert_eq!(c.get("e"), Some(&Flow::Call(vec!["source".into(), "git".into()], vec![Flow::Num(1.0), Flow::Str("y".into())])));
}

#[test]
fn strings_take_their_escapes_and_trailing_commas_pass() {
    let flow = parse("({ 'a b': \"q\\\"\\n\\t\", c: [1,], });").unwrap();
    assert_eq!(flow.get("a b"), Some(&Flow::Str("q\"\n\t".into())));
}

#[test]
fn refuses_code_with_its_place() {
    assert_eq!(err("({ a: function });"), "«function» is not allowed: the description executes nothing at 1:7");
    assert_eq!(err("({ a: () => 1 });"), "an arrow function is not allowed: the description executes nothing at 1:10");
    assert_eq!(err("({\n  a: `x` });"), "a template string is not allowed: the description executes nothing at 2:6");
    assert_eq!(err("({ a: 1 + 2 });"), "«+» is an operator: an expression is not allowed, only values at 1:9");
}

#[test]
fn columns_count_utf16_units() {
    assert_eq!(err("({ a: '😀', b: % });"), "«%» is an operator: an expression is not allowed, only values at 1:16");
}

#[test]
fn refuses_bad_references_and_keys() {
    assert_eq!(err("({ a: plan.x });"), "«plan» is not a section: a reference starts with source, measure, state, release, words, expect at 1:7");
    assert_eq!(err("({ a: state });"), "a reference names a section and an entry: «state.<name>» at 1:7");
    assert_eq!(err("({ a: 1, a: 2 });"), "the key «a» repeats at 1:10");
    assert_eq!(err("({ null: 1 });"), "«null» cannot be a key at 1:4");
}

#[test]
fn refuses_bad_framing() {
    assert_eq!(err("({ a: 1 })"), "«;» expected, the end found at 1:11");
    assert_eq!(err("({ a: 1 }); x"), "nothing may follow «);», «x» found at 1:13");
    assert_eq!(err("[1];"), "«(» expected, «[» found at 1:1");
    assert_eq!(err("({ a: 'x\n' });"), "an unclosed string at 1:9");
    assert_eq!(err("({ a: 1 /* x"), "an unclosed comment at 1:9");
    assert_eq!(err("({ a: 1x });"), "a name glued to a number at 1:8");
    assert_eq!(err("({ a: 'q\\x' });"), "an unknown escape \\x in a string at 1:9");
}
