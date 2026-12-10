use super::*;
use serde_json::json;

fn engine() -> PathBuf { Path::new(env!("CARGO_MANIFEST_DIR")).join("../assets/checks/task-flow-script.mjs") }

fn record(name: &str, lines: &[String]) -> String {
    let path = std::env::temp_dir().join(format!("rt-kit-flow-cli-{}-{name}.jsonl", std::process::id()));
    std::fs::write(&path, lines.join("\n")).unwrap();
    path.display().to_string()
}
fn said(text: &str) -> String { json!({ "type": "user", "message": { "content": text } }).to_string() }
fn input(path: &str) -> String { json!({ "transcript_path": path }).to_string() }

#[test]
fn a_stop_word_stands_and_a_line_that_is_not_json_is_skipped() {
    let path = record("word", &["{not json".into(), said("стоп")]);
    let Said(out, _, code) = stop(&engine(), &input(&path));
    assert_eq!((out.as_str(), code), ("{\"stands\":true,\"by\":\"word\"}\n", 0));
}

#[test]
fn a_working_order_lifts_the_stop() {
    let path = record("resume", &[said("стоп"), said("продолжай")]);
    assert_eq!(stop(&engine(), &input(&path)), Said("{\"stands\":false,\"by\":null}\n".into(), String::new(), 1));
}

#[test]
fn esc_stands_by_esc() {
    let path = record("esc", &[said("[Request interrupted by user]")]);
    assert_eq!(stop(&engine(), &input(&path)).0, "{\"stands\":true,\"by\":\"esc\"}\n");
}

#[test]
fn no_record_no_stop_and_no_json_no_answer() {
    assert_eq!(stop(&engine(), &input("/nonexistent/record.jsonl")), Said("{\"stands\":false,\"by\":null}\n".into(), String::new(), 1));
    assert_eq!(stop(&engine(), "{oops"), Said(String::new(), String::new(), 1));
}

#[test]
fn the_probe_and_the_usage() {
    assert_eq!(run("stop", &["--probe"], ""), Said("rt-kit stop\n".into(), String::new(), 0));
    assert_eq!(run("stop", &[], "").2, 2);
}
