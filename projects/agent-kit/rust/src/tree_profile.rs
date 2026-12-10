//! What kind of tree the binary judges, as `flow-profile.mjs`: the block `flow` of `.claude/rt-kit.json`
//! names the base of the task branches, the form of their names and where the task folder lives. A field
//! that is absent or not known takes its default, and a tree without the block is judged as before.

use std::{fs, path::Path};

use regex::Regex;
use serde_json::Value;

/// The kinds of edit a branch of the form `type/key-number` opens with, as `BRANCH_TYPES`.
const BRANCH_TYPES: &str = "feat|feature|fix|bugfix|refactor|docs|chore|style|perf|test|build|ci|hotfix|release";

#[derive(Clone, Debug, PartialEq)]
pub struct TreeProfile {
    /// The branch tasks are taken from, `main` by default.
    pub base: String,
    /// A task branch is named `fix/RT-7`, not `RT-7-fix-menu`.
    pub typed: bool,
    /// The task folder lives in the working copy only.
    pub workcopy: bool,
}

impl TreeProfile {
    /// The profile of the tree at `root`; `RT_MAIN_BRANCH` of the environment wins over `flow.base`.
    pub fn read(root: &Path) -> TreeProfile {
        let config = fs::read_to_string(root.join(".claude/rt-kit.json")).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or(Value::Null);
        TreeProfile::of(&config, std::env::var("RT_MAIN_BRANCH").ok().as_deref())
    }

    /// The profile of a parsed config.
    pub fn of(config: &Value, main_branch: Option<&str>) -> TreeProfile {
        let field = |name: &str| config.pointer(&format!("/flow/{name}")).and_then(Value::as_str).unwrap_or("");
        let base = [main_branch.unwrap_or(""), field("base").trim()].into_iter().find(|b| !b.is_empty()).unwrap_or("main");
        TreeProfile { base: base.into(), typed: field("branch") == "type/key-number", workcopy: field("taskFolder") == "workcopy" }
    }

    /// The task key with its number a branch carries in the form of the tree, `RT-7`.
    pub fn task_key(&self, branch: &str) -> Option<String> { if self.typed { typed_key(branch) } else { slug_key(branch) } }

    /// The base of the tree on the server, as a full ref.
    pub fn remote_base(&self) -> String { format!("refs/remotes/origin/{}", self.base) }
}

/// The key of a branch `fix/RT-7`.
pub fn typed_key(branch: &str) -> Option<String> { first(&format!(r"\A(?:{BRANCH_TYPES})/([A-Z]+-[0-9]+)\z"), branch) }

/// The key a branch `RT-7-fix-menu` opens with; its tail may break the form, `RT-7-Fix`.
fn slug_key(branch: &str) -> Option<String> { first(r"\A([A-Z]+-[0-9]+)-", branch) }

fn first(pattern: &str, text: &str) -> Option<String> { Regex::new(pattern).expect("a branch form").captures(text).map(|c| c[1].to_string()) }

#[cfg(test)]
#[path = "tree_profile_tests.rs"]
mod tests;
