use super::*;
use serde_json::json;

fn table(v: Value) -> Table { Table::from_text(&v.to_string(), true).unwrap() }
fn facts(v: Value) -> Map<String, Value> { v.as_object().cloned().unwrap_or_default() }
fn no_classes(_: Option<&Value>) -> Vec<String> { vec!["work_call".into()] }
fn ask(t: &Table, hook: &str, action: &str, f: Value) -> Option<Answer> {
    Walk::new(t).decide(&Query { hook: hook.into(), action: Some(action.into()), facts: facts(f), ..Query::default() }, None, &no_classes).unwrap()
}

#[test]
fn the_row_fitting_the_facts_decides() {
    let t = table(json!({"rows": [
        {"area": "a", "hook": "h.sh", "action": "edit", "when": {"k": "yes"}, "decision": "allow"},
        {"area": "a", "hook": "h.sh", "action": "edit", "when": {"k": "no"}, "decision": "deny", "move": "m", "text": "BLOCKED: no", "tail": true}]}));
    let d = ask(&t, "h.sh", "edit", json!({"k": "no"})).unwrap();
    assert_eq!((d.decision.as_str(), d.moves_to.as_deref(), d.text.as_str(), d.tail), ("deny", Some("m"), "BLOCKED: no", true));
    assert_eq!(ask(&t, "h.sh", "edit", json!({"k": "yes"})).unwrap().decision, "allow");
    assert!(ask(&t, "h.sh", "edit", json!({})).is_none());
    assert!(ask(&t, "h.sh", "push", json!({"k": "no"})).is_none());
}

#[test]
fn a_fact_value_list_fits_every_value_it_names() {
    let t = table(json!({"rows": [{"area": "a", "hook": "h.sh", "action": "x", "when": {"k": ["a", "b"]}, "decision": "deny", "text": "t"}]}));
    assert!(ask(&t, "h.sh", "x", json!({"k": "b"})).is_some());
    assert!(ask(&t, "h.sh", "x", json!({"k": ["a", "b"]})).is_some());
    assert!(ask(&t, "h.sh", "x", json!({"k": ["a", "c"]})).is_none());
}

#[test]
fn the_most_specific_row_wins() {
    let t = table(json!({"rows": [
        {"area": "a", "hook": "h.sh", "action": "x", "when": {"k": "y"}, "decision": "deny", "text": "wide"},
        {"area": "a", "hook": "h.sh", "action": "x", "when": {"k": "y", "j": "y"}, "decision": "deny", "text": "narrow"}]}));
    assert_eq!(ask(&t, "h.sh", "x", json!({"k": "y", "j": "y"})).unwrap().text, "narrow");
    assert_eq!(ask(&t, "h.sh", "x", json!({"k": "y"})).unwrap().text, "wide");
}

#[test]
fn a_fact_another_hook_owns_is_let_go_when_no_row_fits() {
    let t = table(json!({"rows": [{"area": "a", "hook": "h.sh", "action": "x", "when": {"k": "y", "exam": "passed"}, "decision": "deny", "text": "t"}]}));
    assert!(ask(&t, "h.sh", "x", json!({"k": "y"})).is_some());
    let own = table(json!({"rows": [{"area": "a", "hook": "exam-guard.sh", "action": "x", "when": {"exam": "passed"}, "decision": "deny", "text": "t"}]}));
    assert!(ask(&own, "exam-guard.sh", "x", json!({})).is_none());
}

#[test]
fn a_composing_hook_puts_the_gate_word_before_its_rule() {
    let t = table(json!({"hooks": [{"file": "c.sh", "asks": "commit"}], "rows": [
        {"area": "a", "hook": "c.sh", "action": "x", "when": {"rule_loaded": "yes"}, "decision": "deny", "move": "commit", "text": "BLOCKED by c: own words. The rule is git-workflow."},
        {"area": "a", "hook": "c.sh", "action": "x", "when": {"rule_loaded": "no"}, "decision": "deny", "move": "commit", "text": "BLOCKED by c: own words. The named move is held by the rules gate: load the rule «git-workflow» by the tool Skill first. The rule is git-workflow."}]}));
    let d = ask(&t, "c.sh", "x", json!({"rule_loaded": "no"})).unwrap();
    assert_eq!(d.text, "BLOCKED by c: own words. The named move is held by the rules gate: load the rule «git-workflow» by the tool Skill first. The rule is git-workflow.");
    assert_eq!(d.moves_to.as_deref(), Some("load_rule"));
    let d = ask(&t, "c.sh", "x", json!({"rule_loaded": "no", "gate_rule": "testing"})).unwrap();
    assert!(d.text.contains("load the rule «testing»"));
}

#[test]
fn a_neighbour_refusal_comes_first() {
    let t = table(json!({"hooks": [{"file": "c.sh", "asks": "commit"}], "rows": [
        {"area": "a", "hook": "c.sh", "action": "x", "when": {}, "decision": "deny", "move": "commit", "text": "BLOCKED by c: own. Two moves from here: tail"},
        {"area": "a", "hook": "window-fill-guard.sh", "action": "commit", "when": {"full": "yes"}, "decision": "deny", "move": "handover", "text": "BLOCKED by window: full. Two moves from here: x"}]}));
    let d = ask(&t, "c.sh", "x", json!({"full": "yes"})).unwrap();
    assert_eq!(d.text, "BLOCKED by c: own. The named move is refused right now, and this comes first — BLOCKED by window: full. Two moves from here: tail");
    assert_eq!(d.moves_to.as_deref(), Some("handover"));
    assert_eq!(ask(&t, "c.sh", "x", json!({"full": "no"})).unwrap().text, "BLOCKED by c: own. Two moves from here: tail");
}

#[test]
fn a_written_neighbour_word_is_recomputed_in_place() {
    let t = table(json!({"hooks": [{"file": "flow-step-guard.sh", "asks": "own"}], "rows": [
        {"area": "a", "hook": "flow-step-guard.sh", "action": "x", "when": {"s": "a"}, "decision": "deny", "move": "plan", "text": "BLOCKED by flow-step-guard: write the plan."},
        {"area": "a", "hook": "flow-step-guard.sh", "action": "x", "when": {"s": "a", "rule_loaded": "no"}, "decision": "deny", "move": "load_rule", "text": "BLOCKED by flow-step-guard: The named move is held by the rules gate: load the rule «task-flow» by the tool Skill first. Then: write the plan."}]}));
    let d = ask(&t, "flow-step-guard.sh", "x", json!({"s": "a", "rule_loaded": "no"})).unwrap();
    assert_eq!(d.text, "BLOCKED by flow-step-guard: The named move is held by the rules gate: load the rule «task-flow» by the tool Skill first. Then: write the plan.");
}

#[test]
fn the_slots_are_filled_from_the_params() {
    let t = table(json!({"rows": [{"area": "a", "hook": "h.sh", "action": "x", "when": {}, "decision": "deny", "text": "branch {branch}, kept {missing}, $& stays"}]}));
    let q = Query { hook: "h.sh".into(), action: Some("x".into()), params: Some(json!({"branch": "RT-1", "n": 2})), ..Query::default() };
    assert_eq!(Walk::new(&t).decide(&q, None, &no_classes).unwrap().unwrap().text, "branch RT-1, kept {missing}, $& stays");
    let bad = Query { params: Some(json!("text")), ..q };
    assert!(Walk::new(&t).decide(&bad, None, &no_classes).is_err());
}

#[test]
fn at_night_a_question_becomes_a_refusal() {
    let t = table(json!({"night": {"ask": "night by {list}", "tail": "morning {list}"}, "rows": [
        {"area": "a", "hook": "h.sh", "action": "q", "when": {}, "decision": "ask", "text": "may I?"},
        {"area": "a", "hook": "h.sh", "action": "d", "when": {}, "decision": "deny", "text": "no", "tail": true}]}));
    let night = Some(json!({"list": "L.md"}));
    let q = Query { hook: "h.sh".into(), action: Some("q".into()), night: night.clone(), ..Query::default() };
    let d = Walk::new(&t).decide(&q, None, &no_classes).unwrap().unwrap();
    assert_eq!((d.decision.as_str(), d.text.as_str(), d.tail), ("deny", "night by L.md\n\nmay I?", false));
    let q = Query { action: Some("d".into()), ..q };
    assert_eq!(Walk::new(&t).decide(&q, None, &no_classes).unwrap().unwrap().text, "no\n\nmorning L.md");
}

#[test]
fn a_flipped_row_decides_allow() {
    let t = table(json!({"rows": [{"area": "a", "hook": "h.sh", "action": "x", "when": {"k": "y"}, "decision": "deny", "text": "no"}]}));
    let key = key_of(&t.rows[0]);
    assert_eq!(key, r#"a|h.sh|x|{"k":"y"}"#);
    let q = Query { hook: "h.sh".into(), action: Some("x".into()), facts: facts(json!({"k": "y"})), ..Query::default() };
    assert_eq!(Walk::new(&t).decide(&q, Some(&key), &no_classes).unwrap().unwrap().decision, "allow");
    assert_eq!(Walk::new(&t).decide(&q, Some("b|h.sh|x|{\"k\":\"y\"}"), &no_classes).unwrap().unwrap().decision, "allow");
}

#[test]
fn the_action_comes_from_the_call_or_the_fallback_or_the_base() {
    let t = table(json!({"rows": [
        {"area": "a", "hook": "h.sh", "action": "edit_code", "when": {"k": "y"}, "decision": "deny", "text": "code"},
        {"area": "a", "hook": "h.sh", "action": "work_call", "when": {"k": "n"}, "decision": "deny", "text": "work"}]}));
    let classes = |_: Option<&Value>| vec!["edit_doc".to_string(), "edit_code".to_string(), "work_call".to_string()];
    let q = Query { hook: "h.sh".into(), facts: facts(json!({"k": "y"})), input: Some(json!({"tool_name": "Edit"})), ..Query::default() };
    assert_eq!(Walk::new(&t).decide(&q, None, &classes).unwrap().unwrap().text, "code");
    let q = Query { facts: facts(json!({"k": "n"})), base: Some("work_call".into()), ..q };
    assert_eq!(Walk::new(&t).decide(&q, None, &classes).unwrap().unwrap().text, "work");
    let q = Query { hook: "h.sh".into(), fallback: Some("edit_code".into()), facts: facts(json!({"k": "y"})), ..Query::default() };
    assert_eq!(Walk::new(&t).decide(&q, None, &no_classes).unwrap().unwrap().text, "code");
}

#[test]
fn the_javascript_forms_of_a_value() {
    assert_eq!(js_string(&json!(2.0)), "2");
    assert_eq!(js_string(&json!([1, null, "a"])), "1,,a");
    assert_eq!(js_string(&json!({"a": 1})), "[object Object]");
    assert!(!truthy(&json!("")) && truthy(&json!("x")) && !truthy(&json!(0)));
    assert_eq!(js_replace_first("a{first}b", "{first}", " $$x$'"), "a $xbb");
}
