use super::*;
use crate::owner_words::{read_entries, words_of};
use serde_json::Value;
use std::path::Path;

fn words() -> Words {
    let flow = Path::new(env!("CARGO_MANIFEST_DIR")).join("../assets/task-flow/flow.js");
    Words::of(&crate::flow_model::build(&flow, None).unwrap().words)
}
fn typed(text: &str, index: usize) -> Word { Word { text: text.into(), at: None, kind: Kind::Typed, index } }
fn stands(list: &[Word]) -> Option<By> { stop_stands(list, &words()).map(|(by, _)| by) }
fn signal(text: &str) -> &'static str {
    let w = words();
    if stop_stands(&[typed(text, 0)], &w).is_some() { return "stop"; }
    if stop_stands(&[typed("стоп", 0), typed(text, 1)], &w).is_none() { "resume" } else { "none" }
}

#[test]
fn a_stop_word_opens_and_a_hold_word_lifts_it() {
    assert_eq!(signal("стоп"), "stop");
    assert_eq!(signal("Стоп, хватит стоять"), "resume");
    assert_eq!(signal("хватит останавливаться"), "resume");
    assert_eq!(signal("сделай паузу"), "stop");
}

#[test]
fn a_ban_on_questions_is_no_stop() {
    assert_eq!(signal("хватит уже мне задавать тупые вопросы"), "none");
    assert_eq!(signal("работай дальше без вопросов"), "resume");
    assert_eq!(signal("без вопросов"), "none");
    assert_eq!(signal("делай без вопросов, стоп"), "stop");
}

#[test]
fn asking_another_is_no_ban() {
    assert_eq!(signal("не спрашивай базу в цикле"), "none");
    assert_eq!(signal("хватит спрашивать Bob"), "none");
}

#[test]
fn a_quoted_or_asked_stop_stops_nothing() {
    assert_eq!(signal("Ожидание и убрать «стоп»"), "none");
    assert_eq!(signal("как работает стоп?"), "none");
    assert_eq!(signal("чини стоп-хук"), "resume");
}

#[test]
fn task_keys_order_work_alone() {
    assert_eq!(signal("давай RT-3673"), "resume");
    assert_eq!(signal("ты сломал RT-3602"), "none");
}

#[test]
fn a_put_off_order_holds_the_stop() {
    assert_eq!(signal("жди, пока я не скажу продолжай"), "stop");
    assert_eq!(signal("почему ты всё бросил и не остановил набор?"), "none");
}

#[test]
fn esc_stands_unless_a_word_follows_within_two_seconds() {
    let esc = Word { text: "[Request interrupted by user]".into(), at: Some(1000), kind: Kind::Interrupt, index: 0 };
    assert_eq!(stands(&[esc.clone()]), Some(By::Esc));
    let soon = Word { text: "посмотри лог".into(), at: Some(2500), kind: Kind::Typed, index: 1 };
    assert_eq!(stands(&[esc.clone(), soon.clone()]), None);
    let late = Word { at: Some(4000), ..soon };
    assert_eq!(stands(&[esc, late]), Some(By::Esc));
}

#[test]
fn a_menu_answer_lifts_the_stop_only_by_choosing_work() {
    let menu = |text: &str| Word { text: text.into(), at: None, kind: Kind::Menu, index: 1 };
    assert_eq!(stands(&[typed("стоп", 0), menu("Без предпочтения")]), Some(By::Word));
    assert_eq!(stands(&[typed("стоп", 0), menu("RT-4000")]), None);
    assert_eq!(stands(&[typed("стоп", 0), menu("12345")]), None);
}

/// `RT_STOP_PARITY=<dir> cargo test owner_stop -- --ignored`: the words and signals node wrote.
#[test]
#[ignore]
fn parity_with_the_engine() {
    let dir = std::env::var("RT_STOP_PARITY").expect("RT_STOP_PARITY");
    let (w, mut bad, mut count) = (words(), 0, 0);
    for line in std::fs::read_to_string(format!("{dir}/signals.jsonl")).unwrap().lines() {
        let v: Value = serde_json::from_str(line).unwrap();
        let text = v["text"].as_str().unwrap();
        let menu = Word { kind: Kind::Menu, ..typed(text, 1) };
        let got = [stop_stands(&[typed(text, 0)], &w).is_some(), stop_stands(&[typed("стоп", 0), typed(text, 1)], &w).is_some(), stop_stands(&[typed("стоп", 0), menu], &w).is_some()];
        let want = [v["a"].as_bool().unwrap(), v["b"].as_bool().unwrap(), v["c"].as_bool().unwrap()];
        count += 1;
        if got != want { bad += 1; eprintln!("signal {got:?} want {want:?}: {text:?}"); }
    }
    for line in std::fs::read_to_string(format!("{dir}/words.jsonl")).unwrap().lines() {
        let v: Value = serde_json::from_str(line).unwrap();
        let got: Vec<Value> = words_of(&read_entries(v["file"].as_str().unwrap())).into_iter().map(|w| serde_json::json!({ "text": w.text, "at": w.at, "kind": format!("{:?}", w.kind).to_lowercase(), "index": w.index })).collect();
        let want = v["words"].as_array().unwrap();
        count += want.len();
        for (i, want) in want.iter().enumerate() {
            if got.get(i) != Some(want) { bad += 1; eprintln!("word {i} of {}: {:?} want {want}", v["file"], got.get(i)); break; }
        }
        if got.len() != want.len() { bad += 1; eprintln!("{}: {} words, want {}", v["file"], got.len(), want.len()); }
    }
    eprintln!("parity: {count} compared, {bad} diverging");
    assert_eq!(bad, 0);
}

#[test]
fn a_quoted_stop_and_a_repeated_stop_keep_their_place() {
    assert_eq!(signal("«стоп»"), "none");
    let first = typed("стоп", 0);
    let again = Word { index: 1, ..typed(" стоп ", 1) };
    assert_eq!(stop_stands(&[first.clone(), again], &words()).map(|(_, w)| w.index), Some(0));
}

#[test]
fn an_order_after_a_stop_in_one_message_wins_by_its_place() {
    assert_eq!(signal("не стоп, продолжай"), "resume");
    assert_eq!(signal("продолжай работать, стоп"), "stop");
    assert_eq!(signal("подожди. потом продолжай"), "resume");
}
