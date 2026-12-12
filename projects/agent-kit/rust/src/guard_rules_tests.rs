use super::*;

const BRANCH: &str = "RT-9-x";
const PROGRESS: &str = "docs/tasks/RT-9-x/progress.md";
const PLAN: &str = "docs/tasks/RT-9-x/plan.md";
const OVERRIDE: &str = ".claude/rt-kit/overrides/task-flow/flow.js";
const PLAN_TEXT: &str = "## Stages\n\n### 1. A\n\n- **Steps:**\n    1. first\n       Check: `true` → exit 0\n    2. second\n       Check: `true` → exit 0\n\n## След задачи\n\n| Что | Где |\n| --- | --- |\n| Code (правится) | `tools/task-flow-script.mjs` |\n";

fn progress(marks: &str, state: &str) -> String { format!("# Progress\n\n- **State:** `{state}`\n\n## Steps\n\n{}", marks.chars().enumerate().map(|(i, m)| format!("- [{m}] 1.{} s\n", i + 1)).collect::<String>()) }

struct World { files: Vec<(String, String)>, word: Option<String>, fault: Option<String>, resolves: bool }

impl World {
    fn new() -> Self { World { files: vec![(PLAN.into(), PLAN_TEXT.into())], word: None, fault: None, resolves: false } }
    fn file(mut self, path: &str, text: &str) -> Self { self.files.push((path.into(), text.into())); self }
    fn judge(&self, call: &Call) -> Verdict {
        let read = |p: &str| self.files.iter().rev().find(|(f, _)| f == p).map(|(_, t)| t.clone());
        let committed = |_: &str| None;
        let fault = || self.fault.clone();
        let record = |p: &str| p.ends_with(".jsonl");
        let last = || self.word.clone();
        let index = |s: &str| ["этап-идёт", "этапы-кончились"].iter().position(|k| *k == s).map_or(-1, |i| i as i64);
        let resolves = |_: &Call| self.resolves;
        let side = |_: &[Option<String>]| false;
        let ctx = Ctx {
            own_folder: None,
            branch: BRANCH.into(), key: Some("RT".into()), tasks_dir: "docs/tasks".into(), plans_dir: "docs/plans".into(), marks_dir: ".git/rt-kit".into(), override_path: OVERRIDE.into(), legacy: Vec::new(),
            read: &read, committed: &committed, approval_fault: &fault, is_record: &record, owner_last: &last, state_index: &index, resolves: &resolves, chooses_side: &side,
        };
        judge_call(call, &ctx)
    }
}

fn write(path: &str, content: &str) -> Call { Call { tool: "Write".into(), path: path.into(), content: content.into(), ..Call::default() } }
fn edit(path: &str, old: &str, new: &str) -> Call { Call { tool: "Edit".into(), path: path.into(), edits: vec![(old.into(), new.into(), false)], ..Call::default() } }
fn refusal(v: Verdict) -> String { match v { Verdict::Refuse(r) => r, other => panic!("expected a refusal, got {other:?}") } }

#[test]
fn a_hand_done_mark_and_marks_out_of_order_are_refused() {
    let w = World::new().file(PROGRESS, &progress("> ", "этап-идёт"));
    assert!(refusal(w.judge(&write(PROGRESS, &progress("x>", "этап-идёт")))).starts_with("step 1.1 is marked done after its check matched"));
    assert!(refusal(w.judge(&write(PROGRESS, &progress(" x", "этап-идёт")))).ends_with("done steps go first, and the one current step right after them"));
    assert_eq!(w.judge(&write(PROGRESS, &progress("> ", "этап-идёт").replace("# Progress", "# Progress\n\nnote"))), Verdict::Pass);
}

#[test]
fn a_moved_state_line_goes_to_the_engine_and_an_unknown_one_does_not() {
    let w = World::new().file(PROGRESS, &progress("> ", "этап-идёт"));
    assert_eq!(w.judge(&edit(PROGRESS, "`этап-идёт`", "`этапы-кончились`")), Verdict::HandOff);
    assert_eq!(w.judge(&edit(PROGRESS, "`этап-идёт`", "`чепуха`")), Verdict::Pass);
}

#[test]
fn the_marks_and_the_records_are_not_written_by_hand() {
    let w = World::new();
    assert!(refusal(w.judge(&write(".git/rt-kit/steps/1.1", "x"))).starts_with("the marks of the steps"));
    assert!(refusal(w.judge(&write(".git/rt-kit", "x"))).starts_with("the marks of the steps"));
    assert!(refusal(w.judge(&write("/home/a/.claude/projects/p/s.jsonl", "{}"))).starts_with("the session records"));
}

#[test]
fn deferred_is_set_only_by_the_owners_word_naming_the_task() {
    let plan = "docs/plans/RT-1-epic.md";
    let mut w = World::new().file(plan, "| RT-12 | a |\n| RT-13 | b |\n");
    let call = edit(plan, "| RT-12 | a |", "| RT-12 | a — отложено |");
    assert_eq!(refusal(w.judge(&call)), "«отложено» for RT-12 is set and lifted only by the owner's last word naming that task");
    w.word = Some("отложи RT-123".into());
    assert!(matches!(w.judge(&call), Verdict::Refuse(_)));
    w.word = Some("отложи RT-12, пожалуйста".into());
    assert_eq!(w.judge(&call), Verdict::Pass);
    let step = edit(plan, "| RT-13 | b |", "| RT-13 | b | шаг владельца |");
    assert!(refusal(w.judge(&step)).starts_with("«шаг владельца» for RT-13 is not written into a row"));
}

#[test]
fn the_override_needs_the_owners_word_naming_the_key_and_quoting_the_reason() {
    let mut w = World::new().file(OVERRIDE, "export default {\n  words: 1,\n};\n");
    let call = edit(OVERRIDE, "  words: 1,", "  words: 2,\n  reason: 'так сказал'");
    assert_eq!(refusal(w.judge(&call)), "the override of the description is edited only by the owner's last word naming the key it changes: words");
    w.word = Some("поменяй words".into());
    assert_eq!(refusal(w.judge(&call)), "the reason of a removed key is a quote of the owner's last word: «так сказал» is not in it");
    w.word = Some("поменяй words, так сказал".into());
    assert_eq!(w.judge(&call), Verdict::Pass);
}

#[test]
fn a_guarded_file_passes_when_the_plan_names_it_or_a_block_is_resolved() {
    let mut w = World::new();
    assert_eq!(w.judge(&write("tools/task-flow-script.mjs", "x")), Verdict::Pass);
    assert!(refusal(w.judge(&write("tools/flow-guard.mjs", "x"))).starts_with("tools/flow-guard.mjs belongs to the description"));
    w.fault = Some("there is no approval mark".into());
    assert!(refusal(w.judge(&write("tools/task-flow-script.mjs", "x"))).contains("there is no approval mark: run `node tools/task-flow-script.mjs plan-red`"));
    w.resolves = true;
    assert_eq!(w.judge(&write("tools/task-flow-script.mjs", "x")), Verdict::Pass);
    assert_eq!(w.judge(&write("src/app.ts", "x")), Verdict::Pass);
}

#[test]
fn a_shell_command_goes_through_the_shell_rules() {
    let w = World::new();
    assert_eq!(w.judge(&Call { tool: "Bash".into(), command: "git status".into(), ..Call::default() }), Verdict::Pass);
    assert!(refusal(w.judge(&Call { tool: "Bash".into(), command: "echo x > docs/tasks/RT-9-x/progress.md".into(), ..Call::default() })).starts_with("the progress and the plan are edited by the edit tool"));
}

#[test]
fn the_helpers_read_as_the_engine_reads() {
    assert_eq!(text_after(&Call { tool: "Edit".into(), edits: vec![("a".into(), "b".into(), true)], ..Call::default() }, Some("aXa")), "bXb");
    assert_eq!(defer_changes(Some("RT-1 отложено\n"), "RT-2 отложено\n", "RT"), ["1", "2"]);
    assert_eq!(edited_paths(Some(PLAN_TEXT)), ["tools/task-flow-script.mjs"]);
    assert!(named_by("a/b/c.mjs", &["a/b/".into()]) && named_by("x/c.mjs", &["c.mjs".into()]) && !named_by("x/c.mjs", &["y/c.mjs".into()]));
    assert_eq!(changed_keys(Some("a: 1\n"), "a: 2\nreason: 'r'\n"), (vec!["a".to_string()], vec!["r".to_string()]));
    // `\w` is ASCII as in JS: a key with a Cyrillic letter is no key.
    assert_eq!(changed_keys(None, "a_ключ: 1\n").0, Vec::<String>::new());
}

#[test]
fn plan_copy_written_by_hand_is_refused_with_the_window() {
    let w = World::new();
    let refused = |p: &str| matches!(w.judge(&write(p, "x")), Verdict::Refuse(r) if r.contains("plan window"));
    assert!(refused(".claude/handoff/plan-abcdc0997a08.md"));
    assert!(refused("other/dir/plan-0123456789ab.md"));
    assert!(matches!(w.judge(&edit(".claude/handoff/plan-abcdc0997a08.md", "a", "b")), Verdict::Refuse(_)));
    assert_eq!(w.judge(&write(".claude/handoff/RT-9-x.md", "x")), Verdict::Pass);
    assert_eq!(w.judge(&write(".claude/handoff/plan-x.md", "x")), Verdict::Pass);
    assert!(refused("x/plan-abcdc0997a08.md/y"));
    assert_eq!(w.judge(&write("x/plan-abcdc0997a08.md5", "x")), Verdict::Pass);
}
