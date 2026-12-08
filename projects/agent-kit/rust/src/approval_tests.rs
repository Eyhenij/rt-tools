use super::*;
use serde_json::json;

fn typed(answer: &str) -> Option<String> { approval_of(&[(String::new(), answer.into())], "RT-4000") }
fn menu(question: &str, answer: &str) -> Option<String> { approval_of(&[(question.into(), answer.into())], "RT-4000") }

#[test]
fn an_approval_names_the_plan_of_this_task() {
    for line in ["Одобряю план RT-4000", "одобряю plan.md", "Одобряю RT-4000", "Одобряю эпик RT-3988 и план RT-4000", "ОДОБРЯЮ ПЛАН rt-4000", "нет, одобряю план RT-4000"] {
        assert_eq!(typed(line).as_deref(), Some(line), "{line}");
    }
}

#[test]
fn a_negation_a_condition_or_another_task_approves_nothing() {
    for line in ["Не одобряю план RT-4000", "не очень одобряю план RT-4000", "нет одобряю план RT-4000", "Одобряю план RT-3999", "Одобряю план", "Одобряю макет RT-4000", "Одобряю план RT-4000, но убери шаг", "Одобряю план RT-4000?", "> Одобряю план RT-4000", "«Одобряю план RT-4000»", "Одобряю план эпика RT-3988 и задачу RT-4000"] {
        assert_eq!(typed(line), None, "{line}");
    }
}

#[test]
fn a_menu_answer_takes_the_task_and_the_plan_from_its_question() {
    assert_eq!(menu("Одобряете план RT-4000?", "Одобряю").as_deref(), Some("Одобряю"));
    assert_eq!(menu("Одобряете RT-4000?", "Одобряю"), None);
    assert_eq!(menu("Одобряете план?", "Одобряю"), None);
}

#[test]
fn a_mark_without_an_answer_or_a_place_does_not_hold() {
    assert_eq!(approval_fault(None, "RT-4000").as_deref(), Some("there is no approval mark"));
    assert_eq!(approval_fault(Some(&json!({ "answer": "Не одобряю" })), "RT-4000").as_deref(), Some("the answer of the mark approves no plan of the task"));
    assert_eq!(approval_fault(Some(&json!({ "answer": "Одобряю план RT-4000", "place": {} })), "RT-4000").as_deref(), Some("the approval mark names no place of the answer"));
}

#[test]
fn the_fingerprint_is_the_one_node_takes() {
    assert_eq!(plan_hash("# Plan\r\nline  \n\n\n"), sha256::digest("# Plan\nline\n"));
}

#[test]
fn the_mark_of_this_branch_holds_as_the_engine_says() {
    let common = git(&["rev-parse", "--path-format=absolute", "--git-common-dir"]).unwrap_or_default();
    let branch = git(&["branch", "--show-current"]).unwrap_or_default();
    let Ok(text) = fs::read_to_string(Path::new(common.trim()).join("rt-kit/approval").join(format!("{}.json", branch.trim()))) else { return };
    let mut mark: Value = serde_json::from_str(&text).unwrap();
    let task = rx(r"^([A-Z]+-\d+)-").captures(branch.trim()).map(|c| c[1].to_string()).unwrap_or_default();
    assert_eq!(approval_fault(Some(&mark), &task), None);
    mark["planSha256"] = json!("0");
    assert_eq!(approval_fault(Some(&mark), &task).as_deref(), Some("the plan text changed after the approval: the roles read it again, then a window of the exact form"));
}

#[test]
fn plan_words_take_their_cases_and_skip_a_hyphen() {
    let found: Vec<&str> = { let t = "план, плане, планшет, plan-red, plan.md, замыслом"; plan_words(t).into_iter().map(|(a, b)| &t[a..b]).collect::<Vec<_>>().leak().to_vec() };
    assert_eq!(found, ["план", "плане", "plan", "замыслом"]);
    assert_eq!(plan_words("plan_md и замыслом").len(), 2);
}
