//! The engine subcommands the hooks ask: `stop` judged by the binary itself, and the hand-off to the
//! node engine where the binary must not judge — a broken step run, a measurer or source of the tree's
//! own, a description the binary does not build.

use std::{io::Write, path::{Path, PathBuf}, process::{Command, Stdio}};

use serde_json::Value;

use crate::{decide_cli::Said, flow_model::{self, Fault, Model}, flow_override::OVERRIDE_PATH, guard_rules::Verdict, guard_run, owner_stop::{self, By, Words}, owner_words};

/// Why the binary does not answer itself.
enum Off { HandOff, Said(Said) }

fn git(args: &[&str]) -> Option<String> {
    let out = Command::new("git").args(args).stderr(Stdio::null()).output().ok()?;
    out.status.success().then(|| String::from_utf8_lossy(&out.stdout).trim().to_string())
}

/// The description beside the engine: laid out next to it, or in the package one level up.
pub fn flow_path(engine: &Path) -> PathBuf {
    let here = engine.parent().unwrap_or(Path::new("."));
    let laid = here.join("task-flow/flow.js");
    if laid.exists() { laid } else { here.join("../task-flow/flow.js") }
}

/// The tree's override, when it lies in the tree.
fn override_path() -> Option<PathBuf> {
    let root = git(&["rev-parse", "--show-toplevel"]).filter(|r| !r.is_empty()).map(PathBuf::from).or_else(|| std::env::current_dir().ok())?;
    Some(root.join(OVERRIDE_PATH)).filter(|p| p.exists())
}

/// A broken step run left its record: the engine cleans it, never the binary.
fn broken_run() -> bool { git(&["rev-parse", "--absolute-git-dir"]).is_some_and(|dir| Path::new(&dir).join("rt-kit-restored.json").exists()) }

/// The model the engine would judge by, or why the binary does not judge.
fn model_of(engine: &Path) -> Result<(Model, String), Off> {
    if broken_run() { return Err(Off::HandOff); }
    let flow = flow_path(engine);
    let fallback = |err: String| -> Result<(Model, String), Off> {
        match flow_model::build(&flow, None) { Ok(m) => Ok((m, err)), Err(Fault::HandOff(_)) => Err(Off::HandOff), Err(Fault::Refused(line)) => Err(Off::Said(Said(format!("{line}\n"), err, 1))) }
    };
    match override_path() {
        None => fallback(String::new()),
        Some(over) => match flow_model::build(&flow, Some(&over)) {
            Ok(m) => Ok((m, String::new())),
            Err(Fault::HandOff(_)) => Err(Off::HandOff),
            Err(Fault::Refused(line)) => {
                let message = line.strip_prefix("flow model: ").or_else(|| line.strip_prefix("flow syntax: ")).unwrap_or(&line);
                fallback(format!("task-flow-script: the override does not build, the hook judges by the package description — {message}\n"))
            }
        },
    }
}

/// The engine's own subcommand, run on node whole: its line and its code.
pub fn hand_off(engine: &Path, sub: &str, input: &str) -> Said {
    let Ok(mut child) = Command::new("node").arg(engine).arg(sub).stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::piped()).spawn() else { return Said(String::new(), String::new(), 1) };
    if let Some(mut stdin) = child.stdin.take() { let _ = stdin.write_all(input.as_bytes()); }
    match child.wait_with_output() {
        Ok(out) => Said(String::from_utf8_lossy(&out.stdout).into_owned(), String::from_utf8_lossy(&out.stderr).into_owned(), out.status.code().unwrap_or(1)),
        Err(_) => Said(String::new(), String::new(), 1),
    }
}

/// `rt-kit stop <engine>`: whether the owner's stop stands, as `task-flow-script.mjs stop`.
pub fn stop(engine: &Path, input: &str) -> Said {
    let Ok(hook) = serde_json::from_str::<Value>(if input.trim().is_empty() { "{}" } else { input }) else { return Said(String::new(), String::new(), 1) };
    let (model, err) = match model_of(engine) { Ok(m) => m, Err(Off::HandOff) => return hand_off(engine, "stop", input), Err(Off::Said(said)) => return said };
    let owner = model.measures.iter().find(|(entry, _)| entry == "owner");
    if !owner.is_some_and(|(_, caps)| caps.iter().any(|c| c == "saidStop") && caps.iter().any(|c| c == "interrupted")) { return hand_off(engine, "stop", input); }
    let transcript = hook.get("transcript_path").and_then(Value::as_str).filter(|p| !p.is_empty()).map(String::from).or_else(|| std::env::var("RT_FLOW_TRANSCRIPT").ok()).unwrap_or_default();
    let words = owner_words::words_of(&owner_words::read_entries(&transcript));
    let by = owner_stop::stop_stands(&words, &Words::of(&model.words)).map(|(by, _)| by);
    let shown = match by { Some(By::Word) => "\"word\"", Some(By::Esc) => "\"esc\"", None => "null" };
    Said(format!("{{\"stands\":{},\"by\":{shown}}}\n", by.is_some()), err, if by.is_some() { 0 } else { 1 })
}

/// `rt-kit guard <engine>`: the verdict of the guard of the course of work, as `task-flow-script.mjs
/// guard`. A hand-off goes to the engine `RT_FLOW_ENGINE` names, else to `<engine>`.
pub fn guard(engine: &Path, input: &str) -> Said {
    let named = std::env::var("RT_FLOW_ENGINE").ok().filter(|e| !e.is_empty() && Path::new(e).is_file()).map(PathBuf::from);
    let hand = || hand_off(named.as_deref().unwrap_or(engine), "guard", input);
    let Ok(hook) = serde_json::from_str::<Value>(if input.trim().is_empty() { "{}" } else { input }) else { return Said(String::new(), String::new(), 1) };
    let Some(root) = git(&["rev-parse", "--show-toplevel"]).filter(|r| !r.is_empty()) else { return Said("\n".into(), String::new(), 0) };
    let (model, err) = match model_of(engine) { Ok(m) => m, Err(Off::HandOff) => return hand(), Err(Off::Said(said)) => return said };
    match guard_run::judge(&hook, &root, &model) {
        Some(Verdict::HandOff) => hand(),
        Some(Verdict::Refuse(reason)) => Said(format!("{reason}\n"), err, 0),
        _ => Said("\n".into(), err, 0),
    }
}

/// The subcommands of the engine the binary answers: `stop` and `guard`, each with `--probe`.
pub fn run(sub: &str, args: &[&str], input: &str) -> Said {
    match (sub, args) {
        (_, ["--probe"]) => Said(format!("rt-kit {sub}\n"), String::new(), 0),
        ("stop", [engine]) => stop(Path::new(engine), input),
        ("guard", [engine]) => guard(Path::new(engine), input),
        _ => Said(String::new(), format!("usage: rt-kit {sub} --probe | rt-kit {sub} <task-flow-script.mjs>\n"), 2),
    }
}

#[cfg(test)]
#[path = "flow_cli_tests.rs"]
mod tests;
