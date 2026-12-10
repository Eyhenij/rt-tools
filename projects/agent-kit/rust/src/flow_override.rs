//! The tree's override over the package description, as `mergeOverride` and `placeStates` of
//! `flow-override.mjs` lay it: a section's entries replace or add by key, a null with a reason removes
//! one, a state may name the state it goes after.

use crate::flow_syntax::{Flow, SECTIONS};

/// The override of the tree, relative to its root.
pub const OVERRIDE_PATH: &str = ".claude/rt-kit/overrides/task-flow/flow.js";
const REASON: &str = "reason";

/// The merged description and the entries of `source` and `measure` the override brought.
pub struct Merged { pub description: Flow, pub own: Vec<String> }

fn after_key(value: &Flow, key: &str) -> Result<String, String> {
    match value {
        Flow::Str(s) if !s.is_empty() => Ok(s.clone()),
        Flow::Ref(path) if path.len() == 2 && path[0] == "state" => Ok(path[1].clone()),
        _ => Err(format!("override state.{key}: «after» names a state — «state.<key>» or its key as a string")),
    }
}

fn place_states(base: Vec<(String, Flow)>, over: Vec<(String, Flow)>) -> Result<Vec<(String, Flow)>, String> {
    let mut list = base;
    let mut behind: Vec<(String, usize)> = Vec::new();
    for (key, value) in over {
        if value == Flow::Null { continue; }
        let Flow::Obj(entries) = value else { return Err(format!("override state.{key}: a state is an object")) };
        let after = entries.iter().find(|(k, _)| k == "after").map(|(_, v)| v.clone());
        let state = Flow::Obj(entries.into_iter().filter(|(k, _)| k != "after").collect());
        let at = list.iter().position(|(k, _)| *k == key);
        let Some(after) = after else {
            match at { Some(i) => list[i] = (key, state), None => list.push((key, state)) }
            continue;
        };
        let target = after_key(&after, &key)?;
        if let Some(i) = at { list.remove(i); }
        let Some(index) = list.iter().position(|(k, _)| *k == target) else { return Err(format!("override state.{key}.after: «{target}» names no state of the description")) };
        let shift = behind.iter().find(|(t, _)| *t == target).map_or(0, |(_, s)| *s);
        list.insert(index + 1 + shift, (key, state));
        match behind.iter_mut().find(|(t, _)| *t == target) { Some(entry) => entry.1 += 1, None => behind.push((target, 1)) }
    }
    Ok(list)
}

/// The package description with the override laid over it; Err names why the override does not build.
pub fn merge(base: &Flow, over: &Flow) -> Result<Merged, String> {
    let Flow::Obj(sections) = over else { return Err("override: the override is one object of sections".into()) };
    let Flow::Obj(mut description) = base.clone() else { return Err("the description is one object".into()) };
    let mut own_entries = Vec::new();
    for (section, entries) in sections {
        if !SECTIONS.contains(&section.as_str()) { return Err(format!("override: «{section}» is not one of the six sections")); }
        let Flow::Obj(entries) = entries else { return Err(format!("override {section}: a section is an object of entries")) };
        let removed: Vec<&String> = entries.iter().filter(|(k, v)| k != REASON && *v == Flow::Null).map(|(k, _)| k).collect();
        let reason = entries.iter().find(|(k, _)| k == REASON).map(|(_, v)| v);
        if let Some(r) = reason {
            if !matches!(r, Flow::Str(s) if !s.trim().is_empty()) { return Err(format!("override {section}.{REASON}: the reason is a non-empty string")); }
            if removed.is_empty() { return Err(format!("override {section}.{REASON}: a reason stands only next to a null that removes a key")); }
        }
        let at = description.iter().position(|(k, _)| k == section);
        let mut own: Vec<(String, Flow)> = at.and_then(|i| description[i].1.entries().cloned()).unwrap_or_default();
        for key in &removed {
            if reason.is_none() { return Err(format!("override {section}.{key}: null removes a key of the package only with a reason next to it — {REASON}: '…'")); }
            let Some(i) = own.iter().position(|(k, _)| k == *key) else { return Err(format!("override {section}.{key}: null removes nothing — the package has no «{key}»")) };
            own.remove(i);
        }
        let kept: Vec<(String, Flow)> = entries.iter().filter(|(k, v)| k != REASON && *v != Flow::Null).cloned().collect();
        let merged = if section == "state" { place_states(own, kept)? } else {
            for (key, value) in kept {
                if section == "source" || section == "measure" { own_entries.push(format!("{section}.{key}")); }
                match own.iter().position(|(k, _)| *k == key) { Some(i) => own[i].1 = value, None => own.push((key, value)) }
            }
            own
        };
        match at { Some(i) => description[i].1 = Flow::Obj(merged), None => description.push((section.clone(), Flow::Obj(merged))) }
    }
    Ok(Merged { description: Flow::Obj(description), own: own_entries })
}

#[cfg(test)]
#[path = "flow_override_tests.rs"]
mod tests;
