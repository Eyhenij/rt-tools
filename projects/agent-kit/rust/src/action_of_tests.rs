use super::*;
use serde_json::json;

fn all(_: &str) -> bool { true }
fn clean(_: &str) -> bool { false }
fn classes(input: Value) -> Vec<String> { actions_of(Some(&input), &Content { wants: &all, dirty: &clean }).unwrap() }
fn bash(cmd: &str) -> Vec<String> { classes(json!({"tool_name": "Bash", "tool_input": {"command": cmd}})) }

#[test]
fn a_stop_is_the_end_of_a_turn() {
    assert_eq!(classes(json!({"hook_event_name": "Stop"})), ["end_turn"]);
    assert_eq!(actions_of(None, &Content { wants: &all, dirty: &clean }).unwrap(), ["work_call"]);
}

#[test]
fn shell_classes_come_in_order() {
    assert_eq!(bash("git add docs/tasks/RT-1/x && git commit -m y"), ["commit_folder", "commit", "work_call"]);
    assert_eq!(bash("git push a && git push b"), ["push_multi", "push", "work_call"]);
    assert_eq!(bash("npm run task:new -- x"), ["new_task", "task_new", "work_call"]);
    assert_eq!(bash("sed -i s/a/b/ docs/tasks/RT-1/progress.md"), ["shell_write_progress", "work_call"]);
}

#[test]
fn a_created_branch_is_judged_by_its_name_and_base() {
    assert_eq!(bash("git checkout -b RT-1-Bad origin/main"), ["branch_create_bad_name", "branch_create", "work_call"]);
    assert_eq!(bash("git checkout -b RT-1-good main"), ["branch_create_stale_base", "branch_create", "work_call"]);
    assert_eq!(bash("git switch -c scratch"), ["branch_create_local", "branch_create", "work_call"]);
}

#[test]
fn edit_classes_read_the_path_and_the_change() {
    let edit = |path: &str, new: &str| classes(json!({"tool_name": "Edit", "cwd": "/w", "tool_input": {"file_path": path, "old_string": "", "new_string": new}}));
    assert_eq!(edit("/w/docs/tasks/RT-1-x/progress.md", "- [x] 1.1 `этап-идёт`"), ["mark_step_done", "set_state", "edit_progress", "edit_doc", "work_call"]);
    assert_eq!(edit("docs/plans/epic.md", "отложено"), ["defer_task", "edit_doc", "work_call"]);
    assert_eq!(edit("/w/a.html", "<button (click)=\"x\">"), ["template_no_anchor", "edit_template", "work_call"]);
    assert_eq!(edit("/w/a.html", "<button qa-dataid=\"x\">"), ["edit_template", "work_call"]);
    assert_eq!(edit("/w/src/a.ts", "x"), ["edit_code", "work_call"]);
}

#[test]
fn a_dirty_document_is_a_class_only_when_the_hook_wants_it() {
    let input = json!({"tool_name": "Write", "tool_input": {"file_path": "/w/a.md", "content": "x"}});
    let dirty = |_: &str| true;
    assert_eq!(actions_of(Some(&input), &Content { wants: &all, dirty: &dirty }).unwrap(), ["write_dirty_md", "edit_doc", "work_call"]);
    let none = |c: &str| c != "write_dirty_md";
    assert_eq!(actions_of(Some(&input), &Content { wants: &none, dirty: &dirty }).unwrap(), ["edit_doc", "work_call"]);
}

#[test]
fn browsers_and_drivers_have_their_classes() {
    assert_eq!(classes(json!({"tool_name": "mcp__claude-in-chrome__select_browser"})), ["select_pinned", "select_other", "browser_call", "work_call"]);
    assert_eq!(classes(json!({"tool_name": "mcp__Claude_Browser__navigate"})), ["other_driver", "work_call"]);
    assert_eq!(classes(json!({"tool_name": "Agent", "tool_input": {"subagent_type": "strict-teacher"}})), ["call_teacher", "work_call"]);
}

#[test]
fn a_malformed_input_throws_as_javascript_does() {
    let content = Content { wants: &all, dirty: &clean };
    assert!(actions_of(Some(&json!({"tool_name": 3})), &content).is_err());
    assert!(actions_of(Some(&json!({"tool_name": "MultiEdit", "tool_input": {"file_path": "/a.ts", "edits": "x"}})), &content).is_err());
}

#[test]
fn a_relative_path_is_joined_to_the_working_directory() {
    assert_eq!(join("/w/x", "../docs/./a.md"), "/w/docs/a.md");
    assert_eq!(after_task_key("RT-12-name"), Some("name"));
    assert_eq!(after_task_key("main"), None);
}
