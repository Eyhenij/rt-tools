use super::*;
use serde_json::json;

fn of(config: Value) -> TreeProfile { TreeProfile::of(&config, None) }

#[test]
fn a_tree_without_the_block_takes_the_defaults() {
    let plain = TreeProfile { base: "main".into(), typed: false, workcopy: false };
    for config in [Value::Null, json!({}), json!({ "flow": {} }), json!({ "flow": { "base": " ", "branch": "any", "taskFolder": "disk" } }), json!({ "flow": { "taskFolder": "history" } })] {
        assert_eq!(of(config.clone()), plain, "{config}");
    }
}

#[test]
fn the_block_names_the_base_the_branch_form_and_the_folder() {
    let named = of(json!({ "flow": { "base": " develop ", "branch": "type/key-number", "taskFolder": "workcopy" } }));
    assert_eq!(named, TreeProfile { base: "develop".into(), typed: true, workcopy: true });
    assert_eq!(named.remote_base(), "refs/remotes/origin/develop");
}

#[test]
fn the_environment_wins_over_the_base_of_the_block() {
    let config = json!({ "flow": { "base": "develop" } });
    assert_eq!(TreeProfile::of(&config, Some("trunk")).base, "trunk");
    assert_eq!(TreeProfile::of(&config, Some("")).base, "develop");
}

#[test]
fn a_task_key_is_read_in_the_form_of_the_tree() {
    let (slug, typed) = (of(json!({})), of(json!({ "flow": { "branch": "type/key-number" } })));
    assert_eq!(slug.task_key("RT-7-fix-menu").as_deref(), Some("RT-7"));
    assert_eq!(slug.task_key("RT-7-Fix").as_deref(), Some("RT-7"));
    assert_eq!(typed.task_key("fix/AB-1").as_deref(), Some("AB-1"));
    for branch in ["fix/AB-1", "RT-7", "main", ""] { assert_eq!(slug.task_key(branch), None, "{branch}"); }
    for branch in ["RT-7-fix-menu", "fix/ab-1", "any/AB-1", "fix/AB-1-x", "develop"] { assert_eq!(typed.task_key(branch), None, "{branch}"); }
}

#[test]
fn a_config_that_does_not_read_is_no_block() {
    let dir = std::env::temp_dir().join(format!("rt-kit-profile-{}", std::process::id()));
    fs::create_dir_all(dir.join(".claude")).unwrap();
    fs::write(dir.join(".claude/rt-kit.json"), "{ not json").unwrap();
    assert!(!TreeProfile::read(&dir).workcopy);
    fs::write(dir.join(".claude/rt-kit.json"), r#"{"flow":{"taskFolder":"workcopy"}}"#).unwrap();
    assert!(TreeProfile::read(&dir).workcopy);
    fs::remove_dir_all(&dir).unwrap();
}
