//! The steps of a plan and of a progress, the marks an edit sets, the lines of the course of work the
//! owner decides and the scenario numbers of a text: `work-steps-lib.mjs`, `plan-revised.mjs` and
//! `scenariosOf` of `flow-decision.mjs`, as the guard of the course of work reads them.

use regex::Regex;

use crate::js_regex::JsRegex;

/// A step of the plan: «stage.step», its name and its check, when it has one.
#[derive(Clone, Debug, PartialEq)]
pub struct PlanStep { pub number: String, pub name: String, pub command: Option<String>, pub expected: Option<String> }

/// A step of the progress: its mark (`x`, `>` or a blank), its number and its name.
#[derive(Clone, Debug, PartialEq)]
pub struct ProgressStep { pub mark: char, pub number: String, pub name: String }

/// A step pattern with `\d` and `\w` in the ASCII sense of JS; `\s` is Unicode in both.
fn rx(pattern: &str) -> Regex { Regex::new(&pattern.replace(r"\d", "[0-9]").replace(r"\w", "[A-Za-z0-9_]")).expect("a step pattern") }
fn js(pattern: &str, flags: &str) -> JsRegex { JsRegex::new(pattern, flags).expect("a step pattern") }

/// The steps of the plan under «Stages», as `stepsOfPlan`.
pub fn steps_of_plan(text: &str) -> Vec<PlanStep> {
    let (stages, stage_heading, opening, step_re, check_re) = (rx(r"^##\s+(?:Stages|Этапы)\s*$"), rx(r"^###\s+(\d+)\.\s+(.+?)\s*$"), rx(r"^-\s+\*\*(?:Steps|Шаги):\*\*\s*$"), rx(r"^\s+(\d+)\.\s+(.+?)\s*$"), rx(r"^\s+(?:Проверка|Check):\s+`(.+)`\s+→\s+(.+?)\s*$"));
    let (mut steps, mut stage, mut inside, mut listing): (Vec<PlanStep>, String, bool, bool) = (Vec::new(), "null".into(), false, false);
    for line in text.split('\n') {
        if stages.is_match(line) { inside = true; continue; }
        if inside && rx(r"^##\s+").is_match(line) { break; }
        if !inside { continue; }
        if let Some(h) = stage_heading.captures(line) { stage = h[1].to_string(); listing = false; continue; }
        if opening.is_match(line) { listing = true; continue; }
        if !listing { continue; }
        if let Some(c) = check_re.captures(line) {
            if let Some(last) = steps.last_mut().filter(|l| l.number.starts_with(&format!("{stage}.")) && l.command.is_none()) {
                last.command = Some(c[1].to_string());
                last.expected = Some(c[2].to_string());
            }
            continue;
        }
        if let Some(s) = step_re.captures(line) { steps.push(PlanStep { number: format!("{stage}.{}", &s[1]), name: s[2].to_string(), command: None, expected: None }); continue; }
        if rx(r"^-\s+\*\*").is_match(line) || line.trim().is_empty() { listing = line.trim().is_empty() && listing; }
    }
    steps
}

/// The steps of the progress under «Steps», as `stepsOfProgress`.
pub fn steps_of_progress(text: &str) -> Vec<ProgressStep> {
    let (heading, step) = (rx(r"^##\s+(?:Steps|Шаги)\s*$"), rx(r"^-\s+\[([x>\s])\]\s+(\d+)\.(\d+)\s+(.+?)\s*$"));
    let (mut steps, mut inside) = (Vec::new(), false);
    for line in text.split('\n') {
        if heading.is_match(line) { inside = true; continue; }
        if inside && rx(r"^##\s+").is_match(line) { break; }
        if !inside { continue; }
        if let Some(s) = step.captures(line) {
            let mark = s[1].trim().chars().next().unwrap_or(' ');
            steps.push(ProgressStep { mark, number: format!("{}.{}", &s[2], &s[3]), name: s[4].to_string() });
        }
    }
    steps
}

/// Done steps first, the current right after them: the reason when not, as `marksOutOfOrder`.
pub fn marks_out_of_order(progress: &str) -> Option<String> {
    let mut open = false;
    for step in steps_of_progress(progress) {
        if open && (step.mark == 'x' || step.mark == '>') { return Some(format!("step {} is marked {} after a step that is not done", step.number, if step.mark == 'x' { "done" } else { "current" })); }
        if step.mark != 'x' { open = true; }
    }
    None
}

/// The steps the edit marks done that were not done before.
pub fn newly_done(before: &str, after: &str) -> Vec<String> {
    let was: Vec<String> = steps_of_progress(before).into_iter().filter(|s| s.mark == 'x').map(|s| s.number).collect();
    steps_of_progress(after).into_iter().filter(|s| s.mark == 'x' && !was.contains(&s.number)).map(|s| s.number).collect()
}

/// The numbers of a text, every range spelled out, as `scenariosOf`.
pub fn scenarios_of(text: &str) -> Vec<String> {
    let scenario = js(r"\bSC-([A-Z]{2,4})-(\d+)(?:\s*(?:…|\.\.\.?|–)\s*(?:SC-([A-Z]{2,4})-)?|\s+—\s+SC-([A-Z]{2,4})-)(\d+)\b|\bSC-([A-Z]{2,4})-(\d+)\b", "");
    scenario.all_captures(text).unwrap_or_default().into_iter().flat_map(|m| {
        if let (Some(p), Some(n)) = (&m[6], &m[7]) { return vec![format!("SC-{p}-{n}")]; }
        let prefix = m[1].clone().unwrap_or_default();
        let (from, to): (f64, f64) = (m[2].as_deref().unwrap_or("0").parse().unwrap_or(0.0), m[5].as_deref().unwrap_or("0").parse().unwrap_or(0.0));
        let other = m[3].clone().or_else(|| m[4].clone()).unwrap_or_else(|| prefix.clone());
        let show = |n: f64| crate::decide_walk::js_string(&serde_json::json!(n));
        if other != prefix || to < from || to - from > 100.0 { return vec![format!("SC-{prefix}-{}", show(from)), format!("SC-{other}-{}", show(to))]; }
        (0..=(to - from) as u64).map(|n| format!("SC-{prefix}-{}", show(from + n as f64))).collect()
    }).collect()
}

/// The Sign line of a plan with the lines that continue it.
fn sign_of(plan: &str) -> String {
    let lines: Vec<&str> = plan.split('\n').collect();
    let Some(at) = lines.iter().position(|l| rx(r"^\s*-\s+\*\*(?:Sign|Признак):\*\*").is_match(l)) else { return String::new() };
    let rest = &lines[at + 1..];
    let end = rest.iter().position(|l| !rx(r"^\s{2,}\S").is_match(l)).unwrap_or(rest.len());
    std::iter::once(lines[at]).chain(rest[..end].iter().copied()).collect::<Vec<_>>().join(" ")
}

/// The steps whose command stands in the Sign line, as `signSteps`.
pub fn sign_steps(plan: &str) -> Vec<String> {
    let commands: Vec<String> = rx(r"`([^`]+)`").captures_iter(&sign_of(plan)).map(|c| c[1].trim().to_string()).collect();
    let holds = |command: &str| commands.iter().any(|one| one == command || (one.contains(char::is_whitespace) && (one.contains(command) || command.contains(one.as_str()))));
    steps_of_plan(plan).into_iter().filter(|s| s.command.as_deref().is_some_and(|c| holds(c.trim()))).map(|s| s.number).collect()
}

/// The lines of a revision that go to the owner, each with its reason, as `ownerRevisions`.
pub fn owner_revisions(plan: &str, lines: &[String], folder: &str) -> Vec<String> {
    let sign = sign_of(plan);
    let numbers = scenarios_of(&sign);
    let suite = rx(r"(?:^|/)(?:tests?|__tests__)/\S+$|[._](?:test|spec|e2e)\.\w+$");
    let suites: Vec<String> = rx(r"[\s`,;()]+").split(&sign).filter(|w| suite.is_match(w)).map(|w| w.rsplit('/').next().unwrap_or(w).to_string()).collect();
    let signed = sign_steps(plan);
    let replaced = rx(r"^-\s+\*\*(?:Проверка шага|Check of step)\s+(\d+\.\d+)\s+(?:заменена|replaced):\*\*\s+`([^`]+)`");
    let step = |l: &str| js(r"(?<!\p{L})(?:шаг\p{L}*|этап\p{L}*|steps?|stages?)\s+\d+(?:\.\d+)?", "iu").is_match(l) || js(r"(?<![\d.\w])\d+\.\d+(?![\d.\w])", "iu").is_match(l);
    lines.iter().flat_map(|line| {
        if let Some(r) = replaced.captures(line.trim()) {
            if signed.contains(&r[1].to_string()) { return vec![format!("«{line}» replaces the check of step {}, which stands in the Sign line", &r[1])]; }
            return if !folder.is_empty() && r[2].contains(folder) { vec![format!("«{line}» replaces a check by one that reads the task folder")] } else { vec![] };
        }
        if rx(r"(?i)(?:слово владельца|the owner['’]s word)\s*:").is_match(line) { return vec![format!("«{line}» carries the owner's word")]; }
        if js(r"(?<!\p{L})(?:отказ от|waiv(?:ed?|ing))(?!\p{L})", "iu").is_match(line) && step(line) { return vec![format!("«{line}» waives a step or a stage")]; }
        let touches = scenarios_of(line).iter().any(|n| numbers.contains(n)) || suites.iter().any(|s| line.contains(s.as_str()));
        if js(r"(?<!\p{L})(?:превышени[ея]|отказ от|overruns?|waiv(?:ed?|ing))(?!\p{L})", "iu").is_match(line) && touches { vec![format!("«{line}» lifts a suite or a number of the Sign line")] } else { vec![] }
    }).collect()
}

/// The list items the edit adds, as `newItems`.
pub fn new_items(before: &str, after: &str) -> Vec<String> {
    let items = |text: &str| -> Vec<String> {
        let mut all: Vec<Option<String>> = Vec::new();
        for line in text.split('\n') {
            if rx(r"^\s*-\s").is_match(line) { all.push(Some(line.trim().to_string())); }
            else if line.trim().is_empty() || rx(r"^\s*#").is_match(line) { all.push(None); }
            else if let Some(Some(last)) = all.last_mut() { last.push(' '); last.push_str(line.trim()); }
        }
        all.into_iter().flatten().collect()
    };
    let was = items(before);
    items(after).into_iter().filter(|i| !was.contains(i)).collect()
}

#[cfg(test)]
#[path = "plan_steps_tests.rs"]
mod tests;
