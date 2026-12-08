//! Whether the approval mark holds the plan text, as `approvalFault` of the source `records`: the mark
//! carries an answer that approves the plan of the task (`approvalOf` of the source `owner`), names the
//! place of the answer, and the plan text is the one it was given for (`heldText` of `plan-text.mjs`).

use std::{fs, path::Path, process::{Command, Stdio}};

use regex::Regex;
use serde_json::Value;

use crate::{js_regex::JsRegex, owner_words::{js_space, js_trim, typed_of}, sha256};

fn rx(pattern: &str) -> Regex { Regex::new(pattern).expect("an approval pattern") }
fn js(pattern: &str) -> JsRegex { JsRegex::new(pattern, "iu").expect("an approval pattern") }
fn letter(c: char) -> bool { rx(r"^\p{L}$").is_match(c.encode_utf8(&mut [0; 4])) }
fn same(a: char, b: char) -> bool { a == b || a.to_lowercase().eq(b.to_lowercase()) }
fn ends_ci(text: &str, word: &str) -> bool { let mut t = text.chars().rev(); word.chars().rev().all(|w| t.next().is_some_and(|c| same(c, w))) }

const PLAN_WORDS: [&str; 14] = ["плана", "плану", "планом", "плане", "планы", "планов", "план", "plan_md", "plan", "замысел", "замысла", "замыслу", "замыслом", "замысле"];

/// The plan words of a text, as `PLAN_WORD` finds them: `(start, end)` in bytes.
fn plan_words(text: &str) -> Vec<(usize, usize)> {
    let mut found = Vec::new();
    let mut i = 0;
    while i < text.len() {
        let free = !text[..i].chars().next_back().is_some_and(letter);
        let hit = free.then(|| PLAN_WORDS.iter().find_map(|w| {
            let mut chars = text[i..].char_indices();
            for wc in w.chars() { let (_, c) = chars.next()?; if !same(c, wc) { return None; } }
            let end = chars.next().map_or(text.len(), |(k, _)| i + k);
            (!text[end..].chars().next().is_some_and(|c| letter(c) || c == '-')).then_some(end)
        })).flatten();
        match hit { Some(end) => { found.push((i, end)); i = end; } None => i += text[i..].chars().next().map_or(1, char::len_utf8) }
    }
    found
}

/// «одобряю» with no negation before it, as `APPROVING`.
fn approving(text: &str) -> bool {
    let word = "одобряю";
    text.char_indices().any(|(i, _)| {
        let Some(n) = word.chars().try_fold(0usize, |at, w| { let c = text[i + at..].chars().next()?; same(c, w).then_some(at + c.len_utf8()) }) else { return false };
        let (before, after) = (&text[..i], &text[i + n..]);
        if before.chars().next_back().is_some_and(letter) || after.chars().next().is_some_and(letter) { return false; }
        let spaced = before.trim_end_matches(js_space);
        if spaced.len() == before.len() { return true; }
        let negated = |t: &str| ends_ci(t, "не") || ends_ci(t, "нет");
        if negated(spaced) { return false; }
        let unworded = spaced.trim_end_matches(letter);
        let gap = unworded.trim_end_matches(js_space);
        !(unworded.len() < spaced.len() && gap.len() < unworded.len() && negated(gap))
    })
}

/// The task keys of a text, upper-cased, as `keysOf` finds them.
fn keys_of(text: &str, prefix: &str) -> Vec<String> {
    rx(&format!(r"(?i)(?:\A|[^\p{{L}}0-9-])({}-[0-9]+)", regex::escape(prefix))).captures_iter(text).map(|c| c[1].to_uppercase()).collect()
}

fn planned_keys(text: &str, prefix: &str) -> Vec<String> { plan_words(text).into_iter().filter_map(|(_, end)| keys_of(&text[end..], prefix).into_iter().next()).collect() }

fn clauses_of(line: &str) -> Vec<String> {
    let text = rx(r"(?i)plan\.md").replace_all(line, "plan_md");
    let text = rx(r"(\p{L})[–—](\d)").replace_all(&text, "$1-$2");
    rx(r"[^,;:.!?]+[,;:.!?]*").find_iter(&text).map(|m| m.as_str().to_string()).collect()
}

/// The line by which the owner approves the plan of `task`, as `approvalOf`, over its answers: pairs
/// of a question and an answer, the question empty for a typed message.
pub fn approval_of(answers: &[(String, String)], task: &str) -> Option<String> {
    let own = task.to_uppercase();
    let prefix = task.split('-').next().unwrap_or("");
    let (holds, clause_holds) = (js(r"(?<![\p{L}])(?:если|когда|после|потом|позже|кроме|исключением|условии|частично|однако|хотя|переделай|переделать|перепиши|убери|исправь|сначала|напиши|написал|вариант)(?![\p{L}])"), js(r"(?<![\p{L}])(?:но|только)(?![\p{L}])"));
    let other = |t: &str| js(r"(?<![\p{L}])(?:макет|витрин|дизайн|mockup|showcase|разбор|мерж|merge|спек|договорённост|выпуск|релиз|release)").is_match(t) || js(r"(?<![\p{L}])pr(?![\p{L}])").is_match(t);
    for (question, answer) in answers {
        let asked = keys_of(question, prefix);
        let asked_own = (!asked.is_empty() && asked.iter().all(|k| *k == own)) || planned_keys(question, prefix).first() == Some(&own);
        for line in rx(r"<pasted_content[^>]*>[\s\S]*?</pasted_content>").replace_all(answer, "").split('\n') {
            if rx(r"^\s*>").is_match(line) || holds.is_match(line) { continue; }
            for clause in clauses_of(&rx(r#"«[^»]*»|„[^“”]*[“”]|"[^"]*"|“[^”]*”|`[^`]*`"#).replace_all(line, " ")) {
                if !approving(&clause) || clause.contains('?') || clause_holds.is_match(&clause) { continue; }
                let named = keys_of(&clause, prefix);
                let plan = !plan_words(&clause).is_empty();
                if !named.is_empty() {
                    let approves = if plan { planned_keys(&clause, prefix).contains(&own) } else { named.contains(&own) && !other(&clause) };
                    if approves { return Some(js_trim(line).to_string()); }
                    continue;
                }
                if other(&clause) && !plan { continue; }
                if asked_own && (plan || !plan_words(question).is_empty()) { return Some(js_trim(line).to_string()); }
                if asked.is_empty() && clause.to_lowercase().contains("plan_md") { return Some(js_trim(line).to_string()); }
            }
        }
    }
    None
}

fn git(args: &[&str]) -> Option<String> {
    let out = Command::new("git").arg("-c").arg("core.quotePath=false").args(args).stderr(Stdio::null()).output().ok()?;
    out.status.success().then(|| String::from_utf8_lossy(&out.stdout).into_owned())
}

/// The text a fingerprint is taken of: no `\r`, no trailing blanks on a line.
fn normalized(text: &str) -> String { text.replace('\r', "").split('\n').map(|l| l.trim_end_matches([' ', '\t'])).collect::<Vec<_>>().join("\n") }
/// The fingerprint of a plan text with no revisions, as `planHash(effectivePlan(text, '', []))`.
pub fn plan_hash(text: &str) -> String { sha256::digest(&format!("{}\n", normalized(text).trim_end_matches('\n'))) }

/// The commits of the branch over `origin/main`, oldest first: the sha and the paths it added and changed.
fn branch_commits() -> Vec<(String, Vec<String>, Vec<String>)> {
    let log = git(&["log", "--reverse", "--cc", "--no-renames", "--name-status", "--format=%x1e%H", "origin/main..HEAD"]).unwrap_or_default();
    log.split('\x1e').filter(|r| !r.trim().is_empty()).map(|record| {
        let mut lines = record.split('\n');
        let sha = lines.next().unwrap_or("").trim().to_string();
        let (mut added, mut changed) = (Vec::new(), Vec::new());
        for line in lines.filter(|l| !l.is_empty()) {
            let parts: Vec<&str> = line.split('\t').collect();
            match parts[0].chars().next() { Some('A') => added.push(parts[1].to_string()), Some('D') => {}, Some('R') => added.push(parts[2].to_string()), _ => changed.push(parts.last().unwrap_or(&"").to_string()) }
        }
        (sha, added, changed)
    }).collect()
}

/// The plan of a folder the mark holds: its text at the newest commit that changed it, its fingerprint,
/// whether the working copy edited it, and a way to read it at another commit.
struct Held { text: String, hash: String, edited: bool, file: String }

fn held_text(folder: &str) -> Option<Held> {
    let file = format!("{folder}/plan.md");
    let commits = branch_commits();
    let base = commits.iter().find(|c| c.1.contains(&file))?.0.clone();
    let sha = commits.iter().rev().find(|c| c.1.contains(&file) || c.2.contains(&file)).map_or(base, |c| c.0.clone());
    let text = git(&["show", &format!("{sha}:{file}")]).unwrap_or_default();
    let root = git(&["rev-parse", "--show-toplevel"]).map(|r| r.trim().to_string()).unwrap_or_default();
    let full = Path::new(&root).join(&file);
    let edited = match fs::read_to_string(&full) { Ok(now) => normalized(&now) != normalized(&text), Err(_) => full.parent().is_some_and(Path::exists) };
    Some(Held { hash: plan_hash(&text), text, edited, file })
}

/// Why the approval mark does not hold, as `approvalFault`; None when it holds.
pub fn approval_fault(mark: Option<&Value>, task: &str) -> Option<String> {
    let Some(mark) = mark.filter(|m| m.get("answer").is_some_and(Value::is_string)) else { return Some("there is no approval mark".into()) };
    let entry = serde_json::json!({ "type": "user", "message": { "role": "user", "content": mark["answer"] } });
    let answers: Vec<(String, String)> = typed_of(&entry).map(|(t, _)| (String::new(), t)).into_iter().collect();
    if approval_of(&answers, task).is_none() { return Some("the answer of the mark approves no plan of the task".into()); }
    let place = |k: &str| mark.get("place").and_then(|p| p.get(k)).is_some_and(crate::decide_walk::truthy);
    if !place("record") || !place("uuid") { return Some("the approval mark names no place of the answer".into()); }
    fingerprint_fault(mark, task)
}

fn fingerprint_fault(mark: &Value, task: &str) -> Option<String> {
    let again = "the roles read it again, then a window of the exact form";
    let sha = mark.get("planSha256").filter(|v| crate::decide_walk::truthy(v)).and_then(Value::as_str);
    let mut path = mark.get("planPath").filter(|v| crate::decide_walk::truthy(v)).and_then(Value::as_str).map(String::from);
    if sha.is_none() {
        let common = git(&["rev-parse", "--path-format=absolute", "--git-common-dir"]).unwrap_or_default();
        let legacy = Path::new(common.trim()).join("rt-kit").join("approval-legacy.json");
        let Ok(text) = fs::read_to_string(&legacy) else { return None };
        let list: Vec<Value> = serde_json::from_str::<Value>(&text).ok().and_then(|v| v.as_array().cloned()).unwrap_or_default();
        let held = list.iter().find(|one| one.get("plan") == mark.get("plan") && one.get("branch").and_then(Value::as_str).is_some_and(|b| b.starts_with(&format!("{task}-"))));
        let Some(held) = held else { return Some(format!("the approval mark has no fingerprint and is not in the legacy list: {again}")) };
        path = Some(held.get("planPath").and_then(Value::as_str).map(String::from).unwrap_or_else(|| format!("docs/tasks/{}/plan.md", held.get("branch").and_then(Value::as_str).unwrap_or(""))));
    }
    let Some(path) = path else { return Some("the approval mark names no path of the plan".into()) };
    let folder = Path::new(&path).parent().map(|p| p.to_string_lossy().into_owned()).filter(|p| !p.is_empty()).unwrap_or_else(|| ".".into());
    let Some(at) = held_text(&folder) else { return Some(format!("the branch holds no plan: {again}")) };
    if at.edited { return Some(format!("plan.md is edited after the approval: commit the edit of the plan, then {again}")); }
    if sha == Some(at.hash.as_str()) { return None; }
    let former = sha.is_none() || mark.get("grillSha256").is_some();
    let plan = mark.get("plan").filter(|v| crate::decide_walk::truthy(v)).map(crate::decide_walk::js_string);
    let raw = |t: &str| sha256::digest(&normalized(t));
    if former && plan.is_some_and(|p| raw(&git(&["show", &format!("{p}:{}", at.file)]).unwrap_or_else(|| "\0".into())) == raw(&at.text)) { return None; }
    Some(format!("the plan text changed after the approval: {again}"))
}

#[cfg(test)]
#[path = "approval_tests.rs"]
mod tests;
