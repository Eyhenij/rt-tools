use super::*;
use crate::places::tests::isolated;

/// A hooks directory with the decider and a table beside it, as the package source lays them.
fn tree(name: &str, table: Value) -> PathBuf {
    let root = std::env::temp_dir().join(format!("rt-kit-decide-cli-{name}-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&root);
    std::fs::create_dir_all(root.join("hooks")).unwrap();
    std::fs::create_dir_all(root.join("checks")).unwrap();
    std::fs::write(root.join("checks/decide.mjs"), "").unwrap();
    std::fs::write(root.join("checks/decision-table.json"), table.to_string()).unwrap();
    root.join("hooks")
}

fn table() -> Value {
    json!({"rows": [
        {"area": "a", "hook": "h.sh", "action": "push", "when": {"k": "yes"}, "decision": "allow"},
        {"area": "a", "hook": "h.sh", "action": "push", "when": {"k": "no"}, "decision": "deny", "move": "m", "text": "BLOCKED: {tasks_dir} \"q\"\n", "tail": true},
        {"area": "a", "hook": "h.sh", "action": "ask", "when": {}, "decision": "ask", "text": "may I?"}]})
}

fn decide(hooks: &Path, action: &str, facts: &str, params: &str, event: &str) -> Said {
    run(&[hooks.to_str().unwrap(), "h.sh", action, facts, params, event], "")
}

#[test]
fn the_probe_answers_its_name() {
    let Said(out, _, code) = run(&["--probe"], "");
    assert_eq!((out.as_str(), code), ("rt-kit decide\n", 0));
}

#[test]
fn an_allowed_call_prints_nothing() {
    if !isolated("decide_cli::tests::an_allowed_call_prints_nothing") {
        return;
    }
    let hooks = tree("allow", table());
    let Said(out, _, code) = decide(&hooks, "push", r#"{"k":"yes"}"#, "{}", "");
    assert_eq!((out.as_str(), code), ("", 0));
}

#[test]
fn a_refusal_carries_its_head_its_form_and_the_mark_of_the_tail() {
    if !isolated("decide_cli::tests::a_refusal_carries_its_head_its_form_and_the_mark_of_the_tail") {
        return;
    }
    let hooks = tree("deny", table());
    let Said(out, _, code) = decide(&hooks, "push", r#"{"k":"no"}"#, r#"{"bypass":"a line","after":"after\n"}"#, "");
    assert_eq!(code, 1);
    let (head, body) = out.trim_end_matches('\n').split_once(SEP).unwrap();
    assert_eq!(head, "deny\u{1D}no\u{1D}0\u{1D}a line");
    assert_eq!(body, "{\"hookSpecificOutput\":{\"hookEventName\":\"PreToolUse\",\"permissionDecision\":\"deny\",\"permissionDecisionReason\":\"BLOCKED: docs/tasks \\\"q\\\"\u{1F}\\n\\nafter\"}}");
}

#[test]
fn a_hook_of_git_gets_the_bare_text_and_code_two() {
    if !isolated("decide_cli::tests::a_hook_of_git_gets_the_bare_text_and_code_two") {
        return;
    }
    let hooks = tree("git", table());
    let Said(out, _, code) = decide(&hooks, "push", r#"{"k":"no"}"#, "{}", "git");
    assert_eq!(code, 2);
    assert!(out.ends_with("\u{1E}BLOCKED: docs/tasks \"q\"\u{1F}\n"));
}

#[test]
fn a_question_in_the_permission_window_says_nothing() {
    if !isolated("decide_cli::tests::a_question_in_the_permission_window_says_nothing") {
        return;
    }
    let hooks = tree("perm", table());
    let Said(out, _, code) = decide(&hooks, "ask", "{}", "{}", "PermissionRequest");
    assert_eq!(code, 1);
    assert!(out.starts_with("ask\u{1D}") && out.ends_with("\u{1E}\n"));
}

#[test]
fn a_stop_gets_the_block_form() {
    if !isolated("decide_cli::tests::a_stop_gets_the_block_form") {
        return;
    }
    let hooks = tree("stop", table());
    let Said(out, _, _) = decide(&hooks, "ask", "{}", "{}", "Stop");
    assert!(out.ends_with("\u{1E}{\"decision\":\"block\",\"reason\":\"may I?\"}\n"));
}

#[test]
fn facts_or_params_that_do_not_parse_let_the_call_through() {
    if !isolated("decide_cli::tests::facts_or_params_that_do_not_parse_let_the_call_through") {
        return;
    }
    let hooks = tree("broken", table());
    assert_eq!(decide(&hooks, "push", "{k", "{}", "").2, 0);
    assert_eq!(decide(&hooks, "push", r#"{"k":"no"}"#, "nope", "").2, 0);
    let none = tree("none", json!("not a table"));
    assert_eq!(decide(&none, "push", r#"{"k":"no"}"#, "{}", "").2, 0);
}

#[test]
fn the_window_numbers_are_due_only_without_them() {
    if !isolated("decide_cli::tests::the_window_numbers_are_due_only_without_them") {
        return;
    }
    let hooks = tree("window", table());
    let Said(out, _, _) = decide(&hooks, "push", r#"{"k":"no","window_over_stop":"yes"}"#, "{}", "");
    assert!(out.starts_with("deny\u{1D}yes\u{1D}"));
    let Said(out, _, _) = run(&[hooks.to_str().unwrap(), "h.sh", "push", r#"{"k":"no","window_over_stop":"yes"}"#, "{}", "", "--window", r#"{"tasks_dir":"low"}"#], "");
    assert!(out.starts_with("deny\u{1D}no\u{1D}") && out.contains("BLOCKED: docs/tasks"));
}

#[test]
fn the_input_on_the_stream_is_named_in_the_head() {
    if !isolated("decide_cli::tests::the_input_on_the_stream_is_named_in_the_head") {
        return;
    }
    let hooks = tree("input", table());
    let Said(out, _, _) = run(&[hooks.to_str().unwrap(), "h.sh", "push", r#"{"k":"no"}"#, "{}", ""], r#"{"cwd":"/nonexistent"}"#);
    assert!(out.starts_with("deny\u{1D}no\u{1D}1\u{1D}"));
}

#[test]
fn jq_writes_strings_so() {
    if !isolated("decide_cli::tests::jq_writes_strings_so") {
        return;
    }
    assert_eq!(jq_string("a\"b\\c\td\u{1}\u{7F}\u{8}\u{C}/ж\u{2028}"), "\"a\\\"b\\\\c\\td\\u0001\\u007f\\b\\f/ж\u{2028}\"");
    assert_eq!(jq_raw(Some(&json!(false))), "");
    assert_eq!(jq_raw(Some(&json!("x"))), "x");
    assert_eq!(over(json!({"a": 1, "b": 1}), json!({"b": 2})), json!({"a": 1, "b": 2}));
    assert_eq!(over(json!({"a": 1}), json!([1])), json!([1]));
    assert!(given("false").is_none() && given("null").is_none() && given("{").is_none() && given("0").is_some());
}

#[test]
fn facts_given_as_null_are_no_query() {
    if !isolated("decide_cli::tests::facts_given_as_null_are_no_query") {
        return;
    }
    assert!(query_of(&json!({"hook": "h", "facts": null})).is_none());
    assert!(query_of(&json!({"hook": "h", "facts": [1]})).unwrap().facts.is_empty());
}
