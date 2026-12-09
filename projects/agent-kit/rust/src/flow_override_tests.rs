use super::*;
use crate::flow_syntax::parse;

fn base() -> Flow { parse("({ source: { git: { open: {} } }, measure: {}, state: { a: { title: 'A' }, b: { title: 'B' } }, release: {}, words: { stop: ['стоп'] }, expect: {} });").unwrap() }
fn over(text: &str) -> Result<Merged, String> { merge(&base(), &parse(text).unwrap()) }
fn state_keys(m: &Merged) -> Vec<String> { m.description.get("state").unwrap().entries().unwrap().iter().map(|(k, _)| k.clone()).collect() }

#[test]
fn states_go_in_place_after_and_at_the_end() {
    let m = over("({ state: { b: { title: 'B2' }, x: { title: 'X', after: state.a }, y: { title: 'Y', after: 'a' }, z: { title: 'Z' } } });").unwrap();
    assert_eq!(state_keys(&m), ["a", "x", "y", "b", "z"]);
    assert_eq!(m.description.get("state").unwrap().get("b").unwrap().get("title"), Some(&Flow::Str("B2".into())));
    assert_eq!(m.description.get("state").unwrap().get("x").unwrap().get("after"), None);
}

#[test]
fn a_null_with_a_reason_removes_a_key() {
    let m = over("({ words: { stop: null, reason: 'не нужно' } });").unwrap();
    assert_eq!(m.description.get("words").unwrap().entries().unwrap().len(), 0);
    assert!(m.own.is_empty());
}

#[test]
fn own_components_are_named() {
    let m = over("({ source: { extra: { open: {} } }, measure: { mine: { ok: {} } } });").unwrap();
    assert_eq!(m.own, ["source.extra", "measure.mine"]);
}

#[test]
fn refusals_say_what_the_engine_says() {
    assert_eq!(over("({ flow: {} });").err().unwrap(), "override: «flow» is not one of the six sections");
    assert_eq!(over("({ words: [] });").err().unwrap(), "override words: a section is an object of entries");
    assert_eq!(over("({ words: { stop: null } });").err().unwrap(), "override words.stop: null removes a key of the package only with a reason next to it — reason: '…'");
    assert_eq!(over("({ words: { nope: null, reason: 'x' } });").err().unwrap(), "override words.nope: null removes nothing — the package has no «nope»");
    assert_eq!(over("({ words: { reason: 'x' } });").err().unwrap(), "override words.reason: a reason stands only next to a null that removes a key");
    assert_eq!(over("({ words: { stop: null, reason: ' ' } });").err().unwrap(), "override words.reason: the reason is a non-empty string");
    assert_eq!(over("({ state: { x: { title: 'X', after: 'q' } } });").err().unwrap(), "override state.x.after: «q» names no state of the description");
    assert_eq!(over("({ state: { x: { title: 'X', after: 1 } } });").err().unwrap(), "override state.x: «after» names a state — «state.<key>» or its key as a string");
    assert_eq!(over("({ state: { x: 1 } });").err().unwrap(), "override state.x: a state is an object");
}
