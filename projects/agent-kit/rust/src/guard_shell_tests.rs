use super::*;
use serde_json::Value;

const WHY: &str = " — there is no approval mark: run `node tools/task-flow-script.mjs plan-red`, it finds the owner's answer in the record; ask the owner only when it finds none";

fn verdict(command: &str) -> Option<String> {
    let read = |_: &str| None;
    let side = |_: &[Option<String>]| false;
    let protected = |p: Option<&str>| format!("{} belongs to the description of the task flow and its engine: it is edited only in a task whose approved plan names it in a footprint row marked «(правится)»{WHY}", p.unwrap_or("undefined"));
    let ctx = ShellCtx { tasks_dir: "docs/tasks".into(), plans_dir: "docs/plans".into(), marks_dir: ".git/rt-kit".into(), override_path: ".claude/rt-kit/overrides/task-flow/flow.js".into(), plan_path: "docs/tasks/RT-1-x/plan.md".into(), own_folder: None, read: &read, chooses_side: &side, protected: &protected };
    judge_shell(command, &ctx, 0, HashMap::new(), Some(".".into()))
}

#[test]
fn readers_pass_and_writers_into_guarded_files_are_refused() {
    assert_eq!(verdict("git log --oneline -3 && cat docs/tasks/RT-1-x/plan.md"), None);
    assert!(verdict("echo x > docs/tasks/RT-1-x/progress.md").unwrap().starts_with("the progress and the plan are edited by the edit tool"));
    assert!(verdict("sed -i '' 's/a/b/' tools/task-flow-script.mjs").unwrap().starts_with("tools/task-flow-script.mjs belongs to the description"));
    assert!(verdict("rm -rf .git/rt-kit/steps").unwrap().starts_with("the marks of the steps"));
}

#[test]
fn own_plan_returned_from_head() {
    let rs = "git restore --source=HEAD --staged --worktree";
    assert_eq!(verdict(&format!("{rs} docs/tasks/RT-1-x/plan.md")), None);
    assert_eq!(verdict(&format!("{rs} ./docs/tasks/RT-1-x/plan.md")), None);
    assert!(verdict("git -C docs restore --source=HEAD --staged --worktree tasks/RT-1-x/plan.md").is_some());
    assert_eq!(verdict(&format!("cd docs && {rs} tasks/RT-1-x/plan.md")), None);
    assert!(verdict(&format!("{rs} \"$(echo docs/tasks/RT-1-x/plan.md)\"")).is_some());
    assert!(verdict("git restore --staged --worktree docs/tasks/RT-1-x/plan.md").is_some());
    assert!(verdict("git checkout HEAD -- docs/tasks/RT-1-x/plan.md").is_some());
    assert!(verdict("git restore --source=HEAD~1 --staged --worktree docs/tasks/RT-1-x/plan.md").is_some());
    assert!(verdict(&format!("{rs} docs/tasks/RT-2-y/plan.md")).is_some());
    assert!(verdict(&format!("{rs} docs/tasks/RT-1-x/plan.md && echo x >> docs/tasks/RT-1-x/plan.md")).is_some());
    assert!(verdict(&format!("{rs} docs/tasks/RT-1-x/plan.md > docs/tasks/RT-1-x/progress.md")).is_some());
    assert!(verdict(&format!("GIT_DIR=/tmp/other/.git {rs} docs/tasks/RT-1-x/plan.md")).is_some());
    assert!(verdict(&format!("export GIT_INDEX_FILE=/tmp/x; {rs} docs/tasks/RT-1-x/plan.md")).is_some());
}

#[test]
fn a_temporary_path_and_a_written_script_are_judged_as_the_engine_judges_them() {
    assert_eq!(verdict("cat > /tmp/x.sh <<'EOF'\necho hi\nEOF\nbash /tmp/x.sh"), None);
    assert!(verdict("cat > /tmp/x.sh <<'EOF'\necho x > docs/tasks/RT-1-x/plan.md\nEOF\nbash /tmp/x.sh").is_some());
    assert_eq!(verdict("python3 -c \"print(open('docs/tasks/RT-1-x/plan.md').read())\""), None);
}

#[test]
fn a_target_the_shell_expands_is_named_in_the_refusal() {
    assert!(verdict("cp a.md $DIR docs/plans/").unwrap().ends_with("is not a literal path: write the path as a literal"));
}

const BY_EDIT: &str = "the progress and the plan are edited by the edit tool, not by a shell command: the guard judges an edit, and a shell write passes it unseen";

#[test]
fn a_checkout_of_a_guarded_file_is_judged_as_a_write() {
    assert!(verdict("git checkout --theirs tools/flow-guard.mjs").unwrap().starts_with("tools/flow-guard.mjs belongs to the description"));
    assert_eq!(verdict("git -C . checkout main -- docs/tasks/RT-1-x/plan.md").as_deref(), Some(BY_EDIT));
}

#[test]
fn a_write_through_a_variable_an_inner_shell_or_a_script_is_seen() {
    assert_eq!(verdict("D=docs/tasks/RT-1-x; echo x >> $D/plan.md").as_deref(), Some(BY_EDIT));
    assert!(verdict("bash -c 'echo x > docs/plans/RT-1-e.md'").unwrap().starts_with("the epic plan is edited by the edit tool"));
    assert_eq!(verdict("node -e \"require('fs').writeFileSync('docs/tasks/RT-1-x/progress.md','x')\"").as_deref(), Some(BY_EDIT));
}

#[test]
fn copies_and_moves_count_both_ends_and_readers_pass() {
    assert_eq!(verdict("cp /tmp/a docs/tasks/RT-1-x/progress.md").as_deref(), Some(BY_EDIT));
    assert_eq!(verdict("mv docs/tasks/RT-1-x/plan.md /tmp/p").as_deref(), Some(BY_EDIT));
    assert!(verdict("tee .claude/rt-kit/overrides/task-flow/flow.js < x").unwrap().starts_with("the override of the description is edited by the edit tool"));
    assert_eq!(verdict("sed -n 1,5p tools/task-flow-script.mjs"), None);
    assert_eq!(verdict("rm -f /tmp/scratch.txt"), None);
}

/// `RT_SHELL_PARITY=<dir> cargo test guard_shell -- --ignored`: the verdicts node gave every command.
#[test]
#[ignore]
fn parity_with_the_engine() {
    let dir = std::env::var("RT_SHELL_PARITY").expect("RT_SHELL_PARITY");
    let (mut bad, mut count) = (0, 0);
    for line in std::fs::read_to_string(format!("{dir}/shellv.jsonl")).unwrap().lines() {
        let v: Value = serde_json::from_str(line).unwrap();
        count += 1;
        let got = verdict(v["command"].as_str().unwrap());
        if got.as_deref() != v["verdict"].as_str() { bad += 1; if bad <= 8 { eprintln!("{}\n got {got:?}\nwant {}", v["command"].as_str().unwrap().chars().take(300).collect::<String>(), v["verdict"]); } }
    }
    eprintln!("parity: {count} commands, {bad} diverging");
    assert_eq!(bad, 0);
}

#[test]
fn plan_copy_written_by_shell_is_refused_with_the_window() {
    let window = |c: &str| verdict(c).is_some_and(|r| r.contains("plan window"));
    assert!(window("git show HEAD:docs/tasks/RT-1-x/plan.md > .claude/handoff/plan-abcdc0997a08.md"));
    assert!(window("cp /tmp/a.md .claude/handoff/plan-abcdc0997a08.md"));
    assert_eq!(verdict("cat .claude/handoff/plan-abcdc0997a08.md"), None);
    assert_eq!(verdict("echo x > .claude/handoff/plan-x.md"), None);
}
