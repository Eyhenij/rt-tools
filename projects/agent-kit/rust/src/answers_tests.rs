use super::*;

#[test]
fn one_answer_keeps_its_text_with_one_line_break() {
    let mut a = Answers::default();
    a.keep("hint".into());
    assert_eq!(a.print("PreToolUse"), "hint\n");
}

#[test]
fn several_answers_join_into_one_object_in_branch_order() {
    let mut a = Answers::default();
    a.keep(r#"{"hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"laws"},"x":1}"#.into());
    a.keep("plain\n\n".into());
    a.keep(r#"{"systemMessage":"seen"}"#.into());
    assert_eq!(a.print("SessionStart"), "{\"hookSpecificOutput\":{\"hookEventName\":\"SessionStart\",\"additionalContext\":\"laws\\n\\nplain\"},\"x\":1,\"systemMessage\":\"seen\"}\n");
    assert_eq!(a.print("Stop"), "{\"x\":1,\"systemMessage\":\"seen\\n\\nlaws\\n\\nplain\"}\n");
}

#[test]
fn before_a_compaction_the_answers_stay_plain_text_with_the_rules_first() {
    let mut a = Answers::default();
    a.keep(r#"{"systemMessage":"handover"}"#.into());
    a.keep("First, before any other call: load".into());
    assert_eq!(a.print("PreCompact"), "First, before any other call: load\n\nhandover\n");
}

#[test]
fn a_refusal_under_the_code_zero_is_seen_in_its_three_forms() {
    assert!(refused(r#"{"decision":"block","reason":"x"}"#));
    assert!(refused(r#"{"hookSpecificOutput":{"permissionDecision":"deny"}}"#));
    assert!(refused(r#"{"hookSpecificOutput":{"decision":{"behavior":"deny"}}}"#));
    assert!(!refused("text {\"decision\":\"block\"}"));
    assert!(!refused(r#"{"decision":"approve"}"#));
}

#[test]
fn a_refusal_is_escaped_by_hand_and_a_repeated_stop_is_released() {
    assert_eq!(refusal_answer("Stop", "a \"b\"\tc\\", false).unwrap(), "{\"decision\":\"block\",\"reason\":\"a \\\"b\\\" c\\\\\"}\n");
    assert_eq!(refusal_answer("Stop", "x", true), None);
    assert_eq!(refusal_answer("PostToolUse", "x", false).unwrap(), "x\n");
}
