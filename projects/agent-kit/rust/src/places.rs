//! Where the decider's files lie and the shared facts it asks git for: the checks directory, the
//! table, the tree's check settings and the current branch.

use serde_json::Value;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};

fn env(name: &str) -> Option<String> { std::env::var(name).ok().filter(|v| !v.is_empty()) }

/// The checks directory of the decider, found as `rt_decide_cmd` finds `decide.mjs`: the directory
/// of `RT_DECIDE_CMD` when it is a file; the checks beside the hooks of the package source; the
/// checks directory `layout.checks` of `.claude/rt-kit.json` names, `tools` by default, under
/// `CLAUDE_PROJECT_DIR`, else the working directory.
pub fn checks_dir(hooks: &Path) -> PathBuf {
    if let Some(cmd) = env("RT_DECIDE_CMD").map(PathBuf::from).filter(|p| p.is_file()) {
        return cmd.parent().map(Path::to_path_buf).unwrap_or_default();
    }
    let beside = hooks.join("../checks");
    if beside.join("decide.mjs").is_file() { return beside; }
    let root = env("CLAUDE_PROJECT_DIR").map(PathBuf::from).unwrap_or_else(|| std::env::current_dir().unwrap_or_default());
    let named = std::fs::read_to_string(root.join(".claude/rt-kit.json")).ok()
        .and_then(|t| serde_json::from_str::<Value>(&t).ok())
        .and_then(|c| c.pointer("/layout/checks").and_then(Value::as_str).map(String::from))
        .filter(|c| !c.is_empty());
    root.join(named.unwrap_or_else(|| "tools".into()))
}

/// The table: `RT_DECISION_TABLE`, else the one beside the decider.
pub fn table(checks: &Path) -> PathBuf { env("RT_DECISION_TABLE").map(PathBuf::from).unwrap_or_else(|| checks.join("decision-table.json")) }

/// The tree's `prose.glossaryBans` patterns, read as `rt-kit-checks.config.mjs` reads them: from
/// `.claude/rt-kit/checks.json` under the parent of the checks directory. An entry needs a string
/// `pattern` and a string `fix`; a file that is missing or does not parse gives none.
pub fn tree_bans(checks_dir: &Path) -> Vec<String> {
    let path = checks_dir.join("..").join(".claude/rt-kit/checks.json");
    let Some(settings) = std::fs::read_to_string(path).ok().and_then(|t| serde_json::from_str::<Value>(&t).ok()) else { return Vec::new() };
    let bans = settings.get("prose").and_then(|p| p.get("glossaryBans")).and_then(Value::as_array);
    bans.into_iter().flatten()
        .filter(|b| b.get("fix").is_some_and(Value::is_string))
        .filter_map(|b| b.get("pattern").and_then(Value::as_str).map(String::from))
        .collect()
}

/// The current branch of the directory, as `rt_fact_branch` reads it: `git branch --show-current`;
/// a detached HEAD or no repository gives an empty branch.
pub fn branch(dir: &Path) -> String {
    let out = Command::new("git").arg("-C").arg(dir).args(["branch", "--show-current"]).stdin(Stdio::null()).stderr(Stdio::null()).output();
    out.ok().filter(|o| o.status.success()).map(|o| String::from_utf8_lossy(&o.stdout).trim_end_matches('\n').to_string()).unwrap_or_default()
}

#[cfg(test)]
#[path = "places_tests.rs"]
mod tests;
