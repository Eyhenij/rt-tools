//! The decision table read from its file: the rows, the hooks and the night words. The probes and
//! the `says` of a row are skipped unparsed, and the states are read only for the mutation sweep.

use serde::Deserialize;
use serde_json::{Map, Value};
use std::path::Path;

/// One row of the table: a hook, an action and the facts it was written for, with its decision.
#[derive(Deserialize, Clone, Debug, Default)]
pub struct Row {
    #[serde(default)]
    pub area: String,
    #[serde(default)]
    pub hook: String,
    #[serde(default)]
    pub action: String,
    #[serde(default)]
    pub when: Map<String, Value>,
    #[serde(default)]
    pub decision: String,
    #[serde(default, rename = "move")]
    pub moves_to: Option<String>,
    #[serde(default)]
    pub text: Option<String>,
    #[serde(default)]
    pub tail: Option<bool>,
}

/// A hook of the table; `asks` names the action a composing hook asks its neighbours about.
#[derive(Deserialize, Clone, Debug, Default)]
pub struct Hook {
    #[serde(default)]
    pub file: String,
    #[serde(default)]
    pub asks: Option<String>,
}

/// The words a refusal and a question take at night.
#[derive(Deserialize, Clone, Debug, Default)]
pub struct Night {
    #[serde(default)]
    pub ask: Option<String>,
    #[serde(default)]
    pub tail: Option<String>,
}

#[derive(Deserialize, Default)]
struct Core {
    #[serde(default)]
    rows: Vec<Row>,
    #[serde(default)]
    hooks: Vec<Hook>,
    #[serde(default)]
    night: Option<Night>,
}

#[derive(Deserialize, Default)]
struct WithStates {
    #[serde(default)]
    states: Vec<Row>,
}

/// The table the decider walks.
#[derive(Clone, Debug, Default)]
pub struct Table {
    pub rows: Vec<Row>,
    pub hooks: Vec<Hook>,
    pub night: Option<Night>,
    /// Read only when the mutation sweep asks: the states the table was walked in.
    pub states: Vec<Row>,
}

/// The copy laid out in a tree carries the layout header on its first line.
fn body(text: &str) -> &str {
    match (text.starts_with('#'), text.find('\n')) {
        (true, Some(end)) => &text[end + 1..],
        _ => text,
    }
}

impl Table {
    /// The table from its text; `with_states` reads the states too. None: the text is not a table.
    pub fn from_text(text: &str, with_states: bool) -> Option<Table> {
        let text = body(text);
        let core: Core = serde_json::from_str(text).ok()?;
        let states = if with_states { serde_json::from_str::<WithStates>(text).ok()?.states } else { Vec::new() };
        Some(Table { rows: core.rows, hooks: core.hooks, night: core.night, states })
    }

    /// The table from its file; None when the file is missing or does not parse.
    pub fn load(path: &Path, with_states: bool) -> Option<Table> {
        Table::from_text(&std::fs::read_to_string(path).ok()?, with_states)
    }
}

#[cfg(test)]
#[path = "decide_table_tests.rs"]
mod tests;
