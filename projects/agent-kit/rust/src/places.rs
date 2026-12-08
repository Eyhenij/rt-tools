//! Where the decider's files lie: the tree's check settings beside the checks directory.

use serde_json::Value;
use std::path::Path;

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
