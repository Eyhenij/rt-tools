use super::*;
use serde_json::{json, Value};

fn shape(units: &[Unit]) -> Value {
    Value::Array(units.iter().map(|u| json!({ "words": u.words, "redirects": u.redirects, "stdin": u.stdin, "subs": u.subs, "piped": u.piped, "depth": u.depth })).collect())
}

#[test]
fn words_quotes_and_pipes() {
    let units = commands("FOO=1 git -C 'a b' log | grep \"x\\\"y\" && echo $(date) > out.txt 2>&1");
    assert_eq!(units.len(), 3);
    assert_eq!(units[0].words, ["FOO=1", "git", "-C", "a b", "log"]);
    assert_eq!((units[1].words.clone(), units[1].piped), (vec!["grep".to_string(), "x\"y".into()], true));
    assert_eq!((units[2].redirects.clone(), units[2].subs.clone()), (vec!["out.txt".to_string()], vec!["date".to_string()]));
}

#[test]
fn here_documents_and_here_strings_are_the_input() {
    let units = commands("cat > f <<'EOF'\nline 1\n\tline 2\nEOF\nwc -l <<< \"x y\"\n");
    assert_eq!(units[0].stdin.as_deref(), Some("line 1\n\tline 2"));
    assert_eq!(units[0].redirects, ["f"]);
    assert_eq!((units[1].words.clone(), units[1].stdin.as_deref()), (vec!["wc".to_string(), "-l".into()], Some("x y")));
}

#[test]
fn parentheses_set_the_depth_and_comments_end_a_line() {
    let units = commands("(cd a && rm -r b) # gone\nls");
    assert_eq!(units.iter().map(|u| (u.words[0].as_str(), u.depth)).collect::<Vec<_>>(), [("cd", 1), ("rm", 1), ("ls", 0)]);
}

#[test]
fn redirects_take_their_target_and_descriptors_are_dropped() {
    let units = commands("cmd 2>&1 >> log.txt < in &> all");
    assert_eq!(units[0].words, ["cmd"]);
    assert_eq!(units[0].redirects, ["log.txt", "all"]);
}

#[test]
fn substitutions_in_double_quotes_and_backticks_are_kept() {
    let units = commands("echo \"a $(git rev-parse HEAD) b\" `date`; printf '%s' '$(no)'");
    assert_eq!(units[0].subs, ["git rev-parse HEAD", "date"]);
    assert!(units[1].subs.is_empty());
    assert_eq!(closing(&"(a (b) 'c)' d)".chars().collect::<Vec<_>>(), 0), 13);
}

/// `RT_SHELL_PARITY=<dir> cargo test shell_words -- --ignored`: every Bash command node split.
#[test]
#[ignore]
fn parity_with_the_engine() {
    let dir = std::env::var("RT_SHELL_PARITY").expect("RT_SHELL_PARITY");
    let (mut bad, mut count) = (0, 0);
    for line in std::fs::read_to_string(format!("{dir}/shell.jsonl")).unwrap().lines() {
        let v: Value = serde_json::from_str(line).unwrap();
        count += 1;
        let got = shape(&commands(v["command"].as_str().unwrap()));
        if got != v["units"] { bad += 1; if bad <= 5 { eprintln!("{}\n got {got}\nwant {}", v["command"], v["units"]); } }
    }
    eprintln!("parity: {count} commands, {bad} diverging");
    assert_eq!(bad, 0);
}
