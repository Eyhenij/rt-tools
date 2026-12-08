//! The answers of the branches of one event, gathered and given as one, and the words of the
//! dispatcher: its refusals in the form the app reads for each event.

use serde_json::{Map, Value, json};

/// The two moves every refusal of the dispatcher ends with.
pub const TAIL: &str = "Two moves from here: fix what is named and repeat the call, or bring the owner the price of a bypass and wait for their word. There is no lawful form of bypass for this refusal. An edit is not laid past the guard in silence: it refuses one call, and a bypassed one lifts the requirement from the whole tree and says nothing about it.";

/// The events the dispatcher refuses; any other event is told what went unjudged.
pub fn refusing(event: &str) -> bool {
    matches!(event, "PreToolUse" | "PermissionRequest" | "Stop" | "SubagentStop")
}

/// A text made fit for a JSON string by hand, as the shell did: control bytes become spaces.
pub fn escape(text: &str) -> String {
    let flat: String = text.chars().map(|c| if (c as u32) < 32 || c as u32 == 127 { ' ' } else { c }).collect();
    flat.replace('\\', "\\\\").replace('"', "\\\"")
}

/// The refusal of the permission window, the one form the app reads there; the text comes escaped.
pub fn window_deny(escaped: &str) -> String {
    format!("{{\"hookSpecificOutput\":{{\"hookEventName\":\"PermissionRequest\",\"decision\":{{\"behavior\":\"deny\",\"message\":\"{escaped}\"}}}}}}\n")
}

/// The answer of a refusal: a deny of a call or of the window, a block of the end of a turn, plain
/// text elsewhere. `None` for a repeated stop: it is released, and the caller writes the journal.
pub fn refusal_answer(event: &str, text: &str, repeated: bool) -> Option<String> {
    let json = escape(text);
    Some(match event {
        "PreToolUse" => format!("{{\"hookSpecificOutput\":{{\"hookEventName\":\"PreToolUse\",\"permissionDecision\":\"deny\",\"permissionDecisionReason\":\"{json}\"}}}}\n"),
        "PermissionRequest" => window_deny(&json),
        "Stop" | "SubagentStop" if repeated => return None,
        "Stop" | "SubagentStop" => format!("{{\"decision\":\"block\",\"reason\":\"{json}\"}}\n"),
        _ => format!("{text}\n"),
    })
}

/// The words of a branch past its limit; with the record named, the record cut the limit.
pub fn limit_refused(event: &str, hook: &str, seconds: u64, variable: &str, record: Option<u64>) -> String {
    let word = if refusing(event) { "BLOCKED" } else { "NOT JUDGED" };
    let why = match record {
        Some(r) => format!("{hook} got {seconds} s, all that was left of the timeout of the entry of this event ({r} s), so it judged nothing. Retry the action. If it runs out again, the owner raises \"timeout\" of the dispatcher entry of {event} in .claude/settings.json or .claude/settings.local.json in their own editor and restarts the session."),
        None => format!("{hook} ran past its limit of {seconds} s, so it judged nothing. Retry the action. If it runs past the limit again, the owner raises {variable} under \"env\" of .claude/settings.local.json in their own editor and restarts the session. A value far above the default is cut. The limits of the checks of one event add up: past the timeout of its entry in .claude/settings.json the app ends the hooks with no answer, so that number is raised too."),
    };
    format!("{word}: {why}")
}

/// The words about a branch that does not parse; the way out is named while a merge goes on.
pub fn unparsed(file: &str, recovery: &str, merging: bool) -> String {
    if merging {
        format!("The guard {file} does not parse, so it judged nothing: the merge left conflict markers in it. Take them off by one of two commands, alone in the call — {recovery}/{file} (the edit of the other side to a laid-out guard comes back with the layout, to one of the tree by hand), or git merge --abort. Both pass while a guard does not parse. A guard one side deleted has no version of this side, and the first command stops on it: the merge is undone.")
    } else {
        format!("The guard {file} does not parse, so it judged nothing, and no merge goes on. A laid-out guard is put back by the layout, one of the tree is fixed by the owner in the terminal: every call of the session is refused by the same file.")
    }
}

/// The words of the dispatcher's own refusals, after «the hooks judged nothing: ».
pub mod say {
    pub fn listed(absent: &[String], dead: &[String], path: &str) -> String {
        let mut listed = if absent.is_empty() { String::new() } else { format!("not found in PATH — {}", absent.join(", ")) };
        if !dead.is_empty() {
            listed = [listed, dead.join("; ")].into_iter().filter(|s| !s.is_empty()).collect::<Vec<_>>().join("; ");
        }
        if dead.iter().any(|d| d.contains("did not answer")) {
            listed.push_str(" (a command that is only slow gets time by RT_HOOK_LIMIT_PROBE)");
        }
        format!("{listed}. The owner installs it in their own terminal (node: nvm install; jq and perl: the package manager of the machine). If it is installed already, the owner adds its directory to PATH — the full value under \"env\" of .claude/settings.local.json — and restarts the session. PATH seen: {path}")
    }

    pub fn lost(file: &str, recovery: &str) -> String {
        format!("the file {file} next to the dispatcher is missing, does not load or is of another version. The owner restores it in their own terminal: removes the file or takes it back from git, then agent-kit sync. During a merge one of two commands passes here, alone in the call: {recovery}, or git merge --abort.")
    }

    pub fn record(event: &str, record: i64) -> String {
        format!("the probes of the commands took all that the timeout of the entry of {event} ({record} s) leaves. The owner raises \"timeout\" of the dispatcher entry of {event} in .claude/settings.json or settings.local.json in their own editor and restarts the session; a command that hangs is named then.")
    }

    pub fn unwritten(tmp: &str) -> String {
        format!("no temporary file could be written whole under {tmp}. The owner frees the disk or fixes TMPDIR in their own terminal, then the action is repeated.")
    }

    pub fn pin_old(pin: &str) -> String {
        format!("node v{pin} is pinned in .nvmrc, and the checks of the hooks do not run on a node older than 18. The owner raises the pin to 18 or newer in their own editor.")
    }

    /// The node that does not serve: what is wanted, what `PATH` gave, and the way to one.
    pub fn unmet(want: &str, said: &str, home: &str, way: &str, path: &str) -> String {
        format!("{want}; {said}, and {home}/versions/node holds none that serves it and runs. {way} Or the owner adds the directory of such a node to PATH — the full value under \"env\" of .claude/settings.local.json — and restarts the session. PATH seen: {path}")
    }
}

/// Whether the output of a branch is a refusal under the code 0: the block of a turn, the deny of a
/// call or of the window. Every value must parse; the last one decides.
pub fn refused(output: &str) -> bool {
    let mut last = None;
    for value in serde_json::Deserializer::from_str(output).into_iter::<Value>() {
        match value {
            Ok(v) => last = Some(v),
            Err(_) => return false,
        }
    }
    let Some(Value::Object(o)) = last else { return false };
    if o.get("decision").is_some_and(|d| d == "block") {
        return true;
    }
    match o.get("hookSpecificOutput") {
        Some(Value::Object(h)) => {
            h.get("permissionDecision").is_some_and(|d| d == "deny")
                || matches!(h.get("decision"), Some(Value::Object(d)) if d.get("behavior").is_some_and(|b| b == "deny"))
        }
        _ => false,
    }
}

/// The answers kept on an event that no branch refused.
#[derive(Debug, Default)]
pub struct Answers {
    kept: Vec<String>,
}

/// An answer read as the merge reads it: an object, or a text with its trailing blanks dropped.
enum Kept {
    Object(Map<String, Value>),
    Text(String),
}

fn read(answer: &str) -> Kept {
    match serde_json::from_str::<Value>(answer) {
        Ok(Value::Object(o)) => Kept::Object(o),
        _ => Kept::Text(answer.trim_end().to_string()),
    }
}

/// `a * b` of jq: objects merged key by key, deeper objects merged too, the right side winning.
fn deep_merge(a: &mut Map<String, Value>, b: Map<String, Value>) {
    for (key, value) in b {
        match (a.get_mut(&key), value) {
            (Some(Value::Object(left)), Value::Object(right)) => deep_merge(left, right),
            (_, value) => {
                a.insert(key, value);
            }
        }
    }
}

impl Answers {
    pub fn keep(&mut self, answer: String) {
        self.kept.push(answer);
    }

    pub fn count(&self) -> usize {
        self.kept.len()
    }

    /// Words of the dispatcher on an event it does not refuse, in the form the app reads for it.
    pub fn say(&mut self, event: &str, text: &str) {
        let answer = match event {
            "SessionStart" | "UserPromptSubmit" | "PostToolUse" => json!({"hookSpecificOutput": {"hookEventName": event, "additionalContext": text}}),
            _ => json!({"systemMessage": text}),
        };
        self.keep(answer.to_string());
    }

    /// The texts of the answers before a compaction: plain text, the order to load the rules first.
    fn plain(&self) -> String {
        let first = "First, before any other call";
        let texts: Vec<String> = self.kept.iter().map(|a| match read(a) {
            Kept::Object(o) => {
                let text = o.get("systemMessage").filter(|v| !v.is_null() && **v != json!(false)).or_else(|| o.get("hookSpecificOutput").and_then(|h| h.get("additionalContext")));
                text.and_then(Value::as_str).unwrap_or("").trim_end().to_string()
            }
            Kept::Text(t) => t,
        }).filter(|t| !t.is_empty()).collect();
        let (lead, rest): (Vec<String>, Vec<String>) = texts.into_iter().partition(|t| t.starts_with(first));
        lead.into_iter().chain(rest).collect::<Vec<_>>().join("\n\n")
    }

    /// Several answers merged into one object: the texts of the context and of the system message
    /// joined by an empty line, the plain text of a branch in the place of its branch.
    fn merge(&self, event: &str) -> String {
        let with_context = matches!(event, "SessionStart" | "UserPromptSubmit" | "PreToolUse" | "PostToolUse");
        let (mut base, mut texts, mut sys) = (Map::new(), Vec::new(), Vec::new());
        for answer in &self.kept {
            match read(answer) {
                Kept::Text(t) if !t.is_empty() => texts.push(t),
                Kept::Text(_) => {}
                Kept::Object(mut o) => {
                    let hook = o.get_mut("hookSpecificOutput").and_then(Value::as_object_mut);
                    if let Some(Value::String(c)) = hook.and_then(|h| h.shift_remove("additionalContext")).filter(|c| c.as_str().is_some_and(|s| !s.is_empty())) {
                        texts.push(c);
                    }
                    if let Some(m) = o.shift_remove("systemMessage").filter(|m| !m.is_null() && *m != json!(false)) {
                        sys.push(m.as_str().map(String::from).unwrap_or_else(|| m.to_string()));
                    }
                    deep_merge(&mut base, o);
                }
            }
        }
        if with_context {
            if !texts.is_empty() {
                let hook = base.entry("hookSpecificOutput").or_insert_with(|| json!({}));
                if !hook.is_object() {
                    *hook = json!({});
                }
                if let Value::Object(h) = hook {
                    h.insert("hookEventName".into(), json!(event));
                    h.insert("additionalContext".into(), json!(texts.join("\n\n")));
                }
            }
            if !sys.is_empty() {
                base.insert("systemMessage".into(), json!(sys.join("\n\n")));
            }
        } else {
            base.shift_remove("hookSpecificOutput");
            let all: Vec<String> = sys.into_iter().chain(texts).collect();
            if !all.is_empty() {
                base.insert("systemMessage".into(), json!(all.join("\n\n")));
            }
        }
        Value::Object(base).to_string()
    }

    /// What is printed: one answer as it is, several merged into one; at the start of a session even
    /// one answer becomes an object with the context field.
    pub fn print(&self, event: &str) -> String {
        let least = if event == "SessionStart" { 1 } else { 2 };
        let merged = if event == "PreCompact" && self.count() >= 2 {
            self.plain()
        } else if self.count() >= least {
            self.merge(event)
        } else {
            String::new()
        };
        if !merged.is_empty() {
            return format!("{merged}\n");
        }
        self.kept.iter().map(|a| format!("{a}\n")).collect()
    }
}

#[cfg(test)]
#[path = "answers_tests.rs"]
mod tests;
