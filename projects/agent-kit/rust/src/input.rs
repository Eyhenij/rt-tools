//! The input of an event: read once, its fields put into the environment of every branch.

use serde_json::Value;

/// An input longer than this, in code points, reaches the branches by their stream only: in the
/// environment it would pass the limit of one variable, and every command after it would fail.
pub const ENV_LIMIT: usize = 30_000;

/// The input of the event and what the branches get from it.
#[derive(Debug, Default, Clone, PartialEq)]
pub struct Input {
    /// The text as the stream gave it, its trailing line breaks dropped, as the shell read it.
    pub text: String,
    /// The parsed fields, `None` when the input is not a JSON object.
    pub fields: Option<Fields>,
}

/// The five fields the branches read, each empty when the input lacks it.
#[derive(Debug, Default, Clone, PartialEq)]
pub struct Fields {
    pub tool: String,
    pub command: String,
    pub file: String,
    pub cwd: String,
    pub source: String,
}

/// The text of a field as `jq -r '.x // ""'` gives it: a string as it is, null and false empty.
fn field(value: Option<&Value>) -> String {
    match value {
        None | Some(Value::Null) | Some(Value::Bool(false)) => String::new(),
        Some(Value::String(s)) => s.clone(),
        Some(other) => other.to_string(),
    }
}

/// Reads the input from its text: the trailing line breaks are dropped, the fields parsed.
pub fn fields(raw: &str) -> Input {
    let text = raw.trim_end_matches('\n').to_string();
    let fields = match serde_json::from_str::<Value>(&text) {
        Ok(Value::Object(map)) => {
            let input = map.get("tool_input");
            let inner = |key: &str| input.and_then(|i| i.get(key));
            Some(Fields {
                tool: field(map.get("tool_name")),
                command: field(inner("command")),
                file: field(inner("file_path")),
                cwd: field(map.get("cwd")),
                source: field(map.get("source")),
            })
        }
        _ => None,
    };
    Input { text, fields }
}

impl Input {
    /// The variables the branches get: the fields with the sign of parsing, and the input whole
    /// with the command line while the input fits the limit.
    pub fn env(&self) -> Vec<(String, String)> {
        let mut vars = Vec::new();
        if let Some(f) = &self.fields {
            for (name, value) in [
                ("RT_HOOK_TOOL", &f.tool),
                ("RT_HOOK_FILE", &f.file),
                ("RT_HOOK_CWD", &f.cwd),
                ("RT_HOOK_SOURCE", &f.source),
            ] {
                vars.push((name.to_string(), value.clone()));
            }
            vars.push(("RT_HOOK_PARSED".to_string(), "1".to_string()));
        }
        if self.text.chars().count() <= ENV_LIMIT {
            vars.push(("RT_HOOK_INPUT".to_string(), self.text.clone()));
            if let Some(f) = &self.fields {
                vars.push(("RT_HOOK_CMD".to_string(), f.command.clone()));
            }
        }
        vars
    }

    /// Whether the end of a turn was already refused once: the host repeats the stop then.
    pub fn stop_repeated(&self) -> bool {
        let mut rest = self.text.as_str();
        while let Some(at) = rest.find("\"stop_hook_active\"") {
            rest = &rest[at + "\"stop_hook_active\"".len()..];
            let after = rest.trim_start_matches([' ', '\t', '\n', '\r', '\x0b', '\x0c']);
            if let Some(value) = after.strip_prefix(':') {
                if value.trim_start_matches([' ', '\t', '\n', '\r', '\x0b', '\x0c']).starts_with("true") {
                    return true;
                }
            }
        }
        false
    }
}

#[cfg(test)]
#[path = "input_tests.rs"]
mod tests;
