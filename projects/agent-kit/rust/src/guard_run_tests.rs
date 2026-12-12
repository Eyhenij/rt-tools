use super::*;
use serde_json::json;

fn scratch(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("rt-kit-guard-run-{name}-{}", std::process::id()));
    let _ = fs::remove_dir_all(&dir);
    fs::create_dir_all(&dir).unwrap();
    fs::canonicalize(dir).unwrap()
}

#[test]
fn a_call_takes_its_path_relative_to_the_root_and_its_edits() {
    let root = scratch("call");
    let r = root.to_string_lossy();
    let edit = json!({ "tool_name": "MultiEdit", "cwd": format!("{r}/docs"), "tool_input": { "file_path": "tasks/a.md", "edits": [{ "old_string": "a", "new_string": "b", "replace_all": true }] } });
    let call = call_of(&edit, &r).unwrap();
    assert_eq!((call.path.as_str(), call.edits.clone()), ("docs/tasks/a.md", vec![("a".to_string(), "b".to_string(), true)]));
    let outside = json!({ "tool_name": "Write", "tool_input": { "file_path": "/elsewhere/x.md", "content": "x" } });
    assert!(call_of(&outside, &r).unwrap().path.starts_with("../"));
    assert_eq!(call_of(&json!({ "tool_name": "Bash", "tool_input": { "command": "ls" } }), &r).unwrap().command, "ls");
    assert_eq!(call_of(&json!({ "tool_name": "Read", "tool_input": { "file_path": "a" } }), &r), None);
}

#[test]
fn a_record_lies_directly_in_a_record_directory() {
    let dir = scratch("records");
    fs::create_dir_all(dir.join("s/subagents")).unwrap();
    let dirs = vec![dir.join("s")];
    assert!(is_record(&dirs, &dir.join("s/one.jsonl")));
    assert!(!is_record(&dirs, &dir.join("s/subagents/agent-1.jsonl")));
    assert!(!is_record(&dirs, &dir.join("s/one.json")));
    assert!(is_record(&dirs, &dir.join("s/x/../two.jsonl")));
}

#[test]
fn the_owners_last_word_is_the_newest_entry_that_carries_one() {
    let dir = scratch("owner");
    let file = dir.join("r.jsonl");
    let lines = [json!({ "type": "user", "message": { "content": "первое" } }), json!({ "type": "user", "message": { "content": "второе" } }), json!({ "type": "assistant", "message": { "content": "ответ" } })];
    fs::write(&file, lines.iter().map(|l| format!("{l}\n")).collect::<String>()).unwrap();
    assert_eq!(owner_last(&file.to_string_lossy()).as_deref(), Some("второе"));
    assert_eq!(owner_last("/nonexistent/r.jsonl"), None);
}

#[test]
fn a_missing_tail_keeps_its_name_under_a_resolved_parent() {
    let dir = scratch("real");
    assert_eq!(real_path(&dir.join("a/../b/c")), dir.join("b/c"));
    assert_eq!(normal(Path::new("/x/./y/../z")), PathBuf::from("/x/z"));
}
