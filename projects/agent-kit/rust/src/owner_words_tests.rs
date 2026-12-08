use super::*;
use serde_json::json;

fn line(v: Value) -> String { v.to_string() }

#[test]
fn typed_words_and_wrappers() {
    assert_eq!(typed_of(&json!({ "type": "user", "message": { "content": "привет" } })), Some(("привет".into(), Kind::Typed)));
    assert_eq!(typed_of(&json!({ "type": "user", "message": { "content": [{ "type": "text", "text": "а" }, { "type": "text", "text": "б" }] } })), Some(("а\nб".into(), Kind::Typed)));
    assert_eq!(typed_of(&json!({ "type": "user", "message": { "content": "<system-reminder>x" } })), None);
    assert_eq!(typed_of(&json!({ "type": "user", "message": { "content": "<pasted_content id=1>x</pasted_content>" } })).map(|t| t.1), Some(Kind::Typed));
    assert_eq!(typed_of(&json!({ "type": "user", "message": { "content": "  Caveat: x" } })), None);
    assert_eq!(typed_of(&json!({ "type": "user", "isMeta": true, "message": { "content": "x" } })), None);
    assert_eq!(typed_of(&json!({ "type": "user", "origin": { "kind": "agent" }, "message": { "content": "x" } })), None);
    assert_eq!(typed_of(&json!({ "type": "attachment", "attachment": { "type": "queued_command", "origin": { "kind": "human" }, "prompt": "дальше" } })), Some(("дальше".into(), Kind::Queued)));
    assert_eq!(typed_of(&json!({ "type": "attachment", "attachment": { "type": "queued_command", "prompt": "дальше" } })), None);
}

#[test]
fn menu_answers_esc_and_refusals() {
    assert_eq!(word_of(&json!({ "type": "user", "toolUseResult": { "answers": { "q": "Да", "r": "Нет" } }, "message": { "content": [{ "type": "tool_result", "content": "x" }] } })), Some("Да\nНет".into()));
    let answered = json!({ "type": "user", "message": { "content": [{ "type": "tool_result", "content": "The user answered: \"Как?\"=\"Так\", \"Где?\"= \"Там\"" }] } });
    assert_eq!(word_of(&answered), Some("Так\nТам".into()));
    assert_eq!(word_of(&json!({ "type": "user", "message": { "content": [{ "type": "text", "text": "[Request interrupted by user]" }] } })), Some("[Request interrupted by user]".into()));
    let refused = json!({ "type": "user", "timestamp": "2026-12-08T10:00:00.500Z", "message": { "content": [{ "type": "tool_result", "content": "The user doesn't want to proceed with this tool use. The tool use was rejected. To tell you how to proceed, the user said:\n  не трогай  " }] } });
    let words = words_of(&[refused]);
    assert_eq!(words, [Word { text: "не трогай".into(), at: Some(1_796_724_000_500), kind: Kind::Refusal, index: 0 }]);
}

#[test]
fn queued_words_skip_notices() {
    let q = |c: &str| json!({ "type": "queue-operation", "operation": "enqueue", "content": c });
    let words = words_of(&[q(" стоп "), q("<task-notification>x"), q("Another Claude session sent a message")]);
    assert_eq!(words.iter().map(|w| (w.text.as_str(), w.kind, w.index)).collect::<Vec<_>>(), [("стоп", Kind::Queued, 0)]);
}

#[test]
fn times_are_read_as_date_parse_reads_them() {
    assert_eq!(time_ms("1970-01-01T00:00:00Z"), Some(0));
    assert_eq!(time_ms("2000-03-01T12:30:15.25+02:00"), Some(951_906_615_250));
    assert_eq!(time_ms("not a time"), None);
}

#[test]
fn the_file_keeps_only_entries_that_may_carry_a_word() {
    let text = [line(json!({ "type": "user", "message": { "content": "да" } })), line(json!({ "type": "assistant", "message": { "content": "x" } })), line(json!({ "type": "user", "message": { "content": [{ "type": "tool_result", "content": "ok" }] } })), "{broken".into()].join("\n");
    assert_eq!(entries_of(&text).len(), 1);
}

#[test]
fn a_message_with_a_tool_result_is_no_typed_word() {
    let entry = json!({ "type": "user", "message": { "content": [{ "type": "text", "text": "да" }, { "type": "tool_result", "content": "ok" }] } });
    assert_eq!(typed_of(&entry), None);
    assert_eq!(word_of(&entry), None);
}

#[test]
fn the_mark_of_esc_is_a_word_of_its_own_kind() {
    let esc = json!({ "type": "user", "timestamp": "1970-01-01T00:00:01Z", "message": { "content": "[Request interrupted by user for tool use]" } });
    assert_eq!(words_of(&[esc]), [Word { text: "[Request interrupted by user for tool use]".into(), at: Some(1000), kind: Kind::Interrupt, index: 0 }]);
}
