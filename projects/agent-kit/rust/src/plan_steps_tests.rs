use super::*;
use std::path::Path;

/// The plan and the progress of RT-4000 as its folder held them before it was taken apart: a live task
/// folder leaves the tree with its task, and a test that read it would turn red on the epic branch.
fn task(file: &str) -> String { std::fs::read_to_string(Path::new(env!("CARGO_MANIFEST_DIR")).join("src/testdata").join(format!("rt-4000-{}", file.replace(".md", ".txt")))).unwrap() }
const FOLDER: &str = "docs/tasks/RT-4000-decide-in-binary";

#[test]
fn the_plan_of_this_task_has_its_sixteen_steps() {
    let steps = steps_of_plan(&task("plan.md"));
    assert_eq!(steps.len(), 16);
    assert_eq!(steps[0].number, "1.1");
    assert!(steps[0].command.as_deref().unwrap().starts_with("bash -c 'out=$("));
    assert_eq!(steps.last().unwrap().number, "5.3");
}

#[test]
fn the_progress_mirrors_them_and_the_sign_names_seven() {
    assert_eq!(steps_of_progress(&task("progress.md")).len(), 16);
    assert_eq!(sign_steps(&task("plan.md")), ["1.3", "1.4", "2.3", "3.3", "4.3", "5.1", "5.2"]);
}

#[test]
fn a_check_line_belongs_to_the_step_above() {
    let plan = "## Stages\n\n### 1. A\n\n- **Steps:**\n    1. first\n       Check: `true` → exit 0\n    2. second\n- **Readiness sign:** x\n    3. outside\n";
    let steps = steps_of_plan(plan);
    assert_eq!(steps.len(), 2);
    assert_eq!((steps[0].command.as_deref(), steps[0].expected.as_deref()), (Some("true"), Some("exit 0")));
    assert_eq!(steps[1].command, None);
}

#[test]
fn marks_go_in_order_and_new_done_marks_are_found() {
    let p = |marks: &str| format!("## Steps\n\n{}", marks.chars().enumerate().map(|(i, m)| format!("- [{m}] 1.{} s\n", i + 1)).collect::<String>());
    assert_eq!(marks_out_of_order(&p("xx> ")), None);
    assert_eq!(marks_out_of_order(&p("x x")).as_deref(), Some("step 1.3 is marked done after a step that is not done"));
    assert_eq!(marks_out_of_order(&p(" >")).as_deref(), Some("step 1.2 is marked current after a step that is not done"));
    assert_eq!(newly_done(&p("x> "), &p("xx>")), ["1.2"]);
}

#[test]
fn scenario_ranges_are_spelled_out() {
    assert_eq!(scenarios_of("SC-AK-12…SC-AK-14, SC-AK-3 и SC-AK-2491 — SC-AK-2489, SC-AK-1–SC-XY-2"), ["SC-AK-12", "SC-AK-13", "SC-AK-14", "SC-AK-3", "SC-AK-2491", "SC-AK-2489", "SC-AK-1", "SC-XY-2"]);
}

#[test]
fn the_owner_decides_what_touches_the_sign() {
    let lines: Vec<String> = ["- **Проверка шага 2.3 заменена:** `bash x docs/tasks/RT-4000-decide-in-binary/y` → 1", "- отказ от шага 2.1: причина", "- превышение `decide-binary.test.sh` 300 строк", "- слово владельца: «да»", "- обычная строка"].map(String::from).to_vec();
    assert_eq!(owner_revisions(&task("plan.md"), &lines, FOLDER), [
        "«- **Проверка шага 2.3 заменена:** `bash x docs/tasks/RT-4000-decide-in-binary/y` → 1» replaces the check of step 2.3, which stands in the Sign line",
        "«- отказ от шага 2.1: причина» waives a step or a stage",
        "«- превышение `decide-binary.test.sh` 300 строк» lifts a suite or a number of the Sign line",
        "«- слово владельца: «да»» carries the owner's word",
    ]);
}

#[test]
fn new_items_fold_their_continuations() {
    assert_eq!(new_items("- a\n- b\n  c\n", "- a\n- b\n  c\n- d\n  e\n\n# h\n- f"), ["- d e", "- f"]);
}
