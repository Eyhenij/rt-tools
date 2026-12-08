//! The model of the description of the course of work, as `buildModel` of `flow-model.mjs` checks it:
//! six sections, names, component files and their signatures, ports without a cycle, states and
//! release cases over measurers, words and expected forms. Where the binary cannot answer as the
//! engine would, it hands the description to the engine on node.

use std::{fs, path::Path};

use regex::Regex;

use crate::{flow_override, flow_syntax::{self, Flow, SECTIONS}, js_regex::JsRegex};

const COMPONENT_SECTIONS: [&str; 2] = ["source", "measure"];
const OPERATORS: [&str; 3] = ["all", "any", "not"];
const WORD_KEYS: [&str; 11] = ["stop", "stopExcept", "holdAfter", "resume", "stopComplaint", "stopInside", "stay", "nudge", "write", "menu", "legacyBranches"];
const COMPARE: [&str; 4] = ["exit", "line", "regex", "number"];
const MEASURE_BANS: [(&str, &str); 5] = [(r"\bimport\s*\(", "import()"), (r"\bcreateRequire\b", "createRequire"), (r"\brequire\s*\(", "require"), (r"\bprocess\b", "process"), (r"\bglobalThis\b", "globalThis")];

/// Why no model: the engine's own line of refusal, or a reason to ask the engine itself.
#[derive(Debug, PartialEq)]
pub enum Fault { Refused(String), HandOff(String) }

/// The checked description: states in their order, release cases by their order, words, forms.
#[derive(Debug, PartialEq)]
pub struct Model { pub states: Vec<(String, Flow)>, pub release: Vec<(String, Flow)>, pub words: Flow, pub expect: Flow, pub measures: Vec<(String, Vec<String>)> }

fn fail<T>(what: impl Into<String>) -> Result<T, Fault> { Err(Fault::Refused(format!("flow model: {}", what.into()))) }

fn is_name(s: &str) -> bool { let mut c = s.chars(); c.next().is_some_and(|f| f.is_ascii_alphabetic()) && c.all(|x| x.is_ascii_alphanumeric()) }

/// A value as JavaScript's template string writes it.
fn shown(v: Option<&Flow>) -> String {
    match v {
        None => "undefined".into(),
        Some(Flow::Str(s)) => s.clone(),
        Some(Flow::Num(n)) => crate::decide_walk::js_string(&serde_json::json!(n)),
        Some(Flow::Bool(b)) => b.to_string(),
        Some(Flow::Null) => "null".into(),
        Some(Flow::List(items)) => items.iter().map(|i| if *i == Flow::Null { String::new() } else { shown(Some(i)) }).collect::<Vec<_>>().join(","),
        Some(_) => "[object Object]".into(),
    }
}

fn read(path: &Path) -> Result<String, Fault> { fs::read_to_string(path).map_err(|e| Fault::HandOff(format!("{}: {e}", path.display()))) }

/// The text of a module without its comments.
fn code(text: &str) -> String {
    let block = Regex::new(r"/\*[\s\S]*?\*/").expect("block comment");
    let line = Regex::new(r"(?m)(^|[^:])//[^\n\r\x{2028}\x{2029}]*$").expect("line comment");
    line.replace_all(&block.replace_all(text, ""), "$1").into_owned()
}

/// The ports the factory of a capability takes, as `signatureOf` reads them.
pub fn signature_of(text: &str, cap: &str, place: &str) -> Result<Vec<String>, Fault> {
    let body = code(text);
    let s = r"[\t\n\x0B\x0C\r \x{A0}\x{FEFF}\x{1680}\x{2000}-\x{200A}\x{2028}\x{2029}\x{202F}\x{205F}\x{3000}]";
    let function = Regex::new(&format!(r"export{s}+(?:async{s}+)?function{s}+{cap}{s}*\(([^)]*)\)")).expect("function");
    let arrow = Regex::new(&format!(r"export{s}+const{s}+{cap}{s}*={s}*(?:async{s}*)?\(([^)]*)\){s}*=>")).expect("arrow");
    let Some(found) = function.captures(&body).or_else(|| arrow.captures(&body)) else { return fail(format!("{place}: the file exports no capability «{cap}»")) };
    let params = found[1].trim();
    if params.is_empty() { return Ok(Vec::new()); }
    let pattern = Regex::new(&format!(r"^\{{{s}*([^{{}}]*?){s}*,?{s}*\}}$")).expect("pattern");
    let Some(inner) = pattern.captures(params) else { return fail(format!("{place}: the signature of «{cap}» is not «()» or «({{ a, b }})»: ({params})")) };
    let names: Vec<String> = inner[1].split(',').map(str::trim).filter(|s| !s.is_empty()).map(String::from).collect();
    if let Some(bad) = names.iter().find(|n| !is_name(n)) { return fail(format!("{place}: the port «{bad}» of «{cap}» carries a default, a renaming or a pattern")); }
    Ok(names)
}

/// Every file of `measure/` imports only its neighbours and reaches no data past the ports.
fn check_measure_dir(dir: &Path) -> Result<(), Fault> {
    let Ok(list) = fs::read_dir(dir) else { return Ok(()) };
    let mut names: Vec<String> = list.filter_map(|e| e.ok()?.file_name().into_string().ok()).filter(|n| n.ends_with(".mjs") || n.ends_with(".js")).collect();
    names.sort();
    let import = JsRegex::new(r#"\bimport\s+(?:[^'";]*?\s+from\s+)?['"]([^'"]+)['"]"#, "").expect("import");
    for name in names {
        let body = code(&read(&dir.join(&name))?);
        for (ban, label) in MEASURE_BANS {
            if JsRegex::new(ban, "").expect("ban").is_match(&body) { return fail(format!("measure/{name}: «{label}» is not allowed — a measurer gets its data through its ports")); }
        }
        for groups in import.all_captures(&body).unwrap_or_default() {
            let spec = groups[1].clone().unwrap_or_default();
            if !spec.starts_with("./") || spec[2..].contains('/') { return fail(format!("measure/{name}: the import «{spec}» leaves the directory — only «./<file>» is allowed")); }
        }
    }
    Ok(())
}

/// Checks a condition over the measurers, as `validateCondition`.
fn condition(value: &Flow, measures: &[(String, Vec<String>)], place: &str) -> Result<(), Fault> {
    if let Flow::Ref(path) = value {
        let name = path.join(".");
        if path[0] != "measure" || path.len() != 3 { return fail(format!("{place}: «{name}» is not a measurer capability «measure.<entry>.<capability>»")); }
        let known = measures.iter().any(|(entry, caps)| *entry == path[1] && caps.contains(&path[2]));
        return if known { Ok(()) } else { fail(format!("{place}: «{name}» names no measurer of the description")) };
    }
    let Flow::Obj(entries) = value else { return fail(format!("{place}: a condition is a measurer reference or one of {}", OPERATORS.join(", "))) };
    if entries.len() != 1 || !OPERATORS.contains(&entries[0].0.as_str()) {
        let keys: Vec<&str> = entries.iter().map(|(k, _)| k.as_str()).collect();
        return fail(format!("{place}: a condition object has exactly one key of {}, it has «{}»", OPERATORS.join(", "), keys.join("», «")));
    }
    let (op, inner) = &entries[0];
    if op == "not" { return condition(inner, measures, &format!("{place}.not")); }
    let Flow::List(parts) = inner else { return fail(format!("{place}.{op}: a list of at least one condition")) };
    if parts.is_empty() { return fail(format!("{place}.{op}: a list of at least one condition")); }
    parts.iter().enumerate().try_for_each(|(i, part)| condition(part, measures, &format!("{place}.{op}[{i}]")))
}

/// Whether a pattern compiles: a lookaround is read as a group, since only its body can be wrong.
fn compiles(pattern: &str, flags: &str, place: &str) -> Result<(), Fault> {
    let groups = ["(?<!", "(?<=", "(?!", "(?="].iter().fold(pattern.to_string(), |p, look| p.replace(look, "(?:"));
    match JsRegex::new(&groups, flags) { Some(_) => Ok(()), None => Err(Fault::HandOff(format!("{place}: the pattern is beyond the binary"))) }
}

fn check_words(words: &[(String, Flow)]) -> Result<(), Fault> {
    for (key, value) in words {
        if !WORD_KEYS.contains(&key.as_str()) { return fail(format!("words.{key}: not a word list of the description — {}", WORD_KEYS.join(", "))); }
        if key == "nudge" {
            let Some(text) = value.as_str().filter(|s| !s.is_empty()) else { return fail("words.nudge: the pattern is a non-empty string") };
            compiles(text, "iu", "words.nudge")?;
            continue;
        }
        let good = matches!(value, Flow::List(items) if items.iter().all(|i| matches!(i, Flow::Str(s) if !s.is_empty())));
        if !good { return fail(format!("words.{key}: a list of non-empty strings")); }
    }
    Ok(())
}

fn check_expect(expect: &[(String, Flow)]) -> Result<(), Fault> {
    for (key, form) in expect {
        if !matches!(form, Flow::Obj(_)) { return fail(format!("expect.{key}: a form is an object of pattern and compare")); }
        let Some(pattern) = form.get("pattern").and_then(Flow::as_str).filter(|s| !s.is_empty()) else { return fail(format!("expect.{key}: the pattern is a non-empty string")) };
        compiles(pattern, "", &format!("expect.{key}"))?;
        let compare = form.get("compare");
        if !compare.and_then(Flow::as_str).is_some_and(|c| COMPARE.contains(&c)) { return fail(format!("expect.{key}: the compare «{}» is not one of {}", shown(compare), COMPARE.join(", "))); }
    }
    Ok(())
}

fn release_order(release: &[(String, Flow)]) -> Result<Vec<(String, Flow)>, Fault> {
    let mut taken: Vec<(i64, &str)> = Vec::new();
    for (key, case) in release {
        let order = case.get("order");
        let Some(Flow::Num(n)) = order.filter(|o| matches!(o, Flow::Num(n) if n.fract() == 0.0 && *n >= 1.0)) else { return fail(format!("release.{key}: the order is an integer from 1")) };
        let n = *n as i64;
        if let Some((_, other)) = taken.iter().find(|(o, _)| *o == n) { return fail(format!("release.{key}: the order {n} repeats — release.{other} has it")); }
        taken.push((n, key));
    }
    let mut list = release.to_vec();
    list.sort_by(|a, b| a.1.get("order").and_then(|o| if let Flow::Num(n) = o { Some(*n) } else { None }).partial_cmp(&b.1.get("order").and_then(|o| if let Flow::Num(n) = o { Some(*n) } else { None })).unwrap_or(std::cmp::Ordering::Equal));
    Ok(list)
}

struct Component { key: String, caps: Vec<(String, Vec<(String, Flow)>)> }

fn components(description: &Flow, base: &Path) -> Result<Vec<Component>, Fault> {
    let mut found = Vec::new();
    for section in COMPONENT_SECTIONS {
        for (entry, caps) in description.get(section).and_then(Flow::entries).into_iter().flatten() {
            let place = format!("{section}.{entry}");
            let Flow::Obj(caps) = caps else { return fail(format!("{place}: an entry is an object of capabilities")) };
            let file = base.join(section).join(format!("{entry}.mjs"));
            if !file.exists() { return fail(format!("{place}: the file {section}/{entry}.mjs is absent")); }
            let text = read(&file)?;
            let mut component = Component { key: place.clone(), caps: Vec::new() };
            for (cap, ports) in caps {
                if !is_name(cap) { return fail(format!("{place}: the name «{cap}» is outside [A-Za-z][A-Za-z0-9]*")); }
                let Flow::Obj(ports) = ports else { return fail(format!("{place}.{cap}: the ports are an object, «{{}}» when there are none")) };
                let signature = signature_of(&text, cap, &place)?;
                let named: Vec<&String> = ports.iter().map(|(k, _)| k).collect();
                if signature.iter().any(|p| !named.contains(&p)) || named.iter().any(|p| !signature.contains(p)) {
                    let named: Vec<&str> = named.iter().map(|s| s.as_str()).collect();
                    return fail(format!("{place}.{cap}: the ports {{{}}} are not the signature ({{ {} }})", named.join(", "), signature.join(", ")));
                }
                component.caps.push((cap.clone(), ports.clone()));
            }
            found.push(component);
        }
    }
    Ok(found)
}

/// The wires: every port points at a component, and the components form no cycle.
fn wires(found: &[Component]) -> Result<(), Fault> {
    let mut edges: Vec<Vec<usize>> = Vec::new();
    for component in found {
        let mut to: Vec<usize> = Vec::new();
        for (cap, ports) in &component.caps {
            let place = format!("{}.{cap}", component.key);
            for (port, value) in ports {
                let Flow::Ref(path) = value else { return fail(format!("{place}: the port «{port}» is a reference to a component")) };
                let name = path.join(".");
                if !COMPONENT_SECTIONS.contains(&path[0].as_str()) { return fail(format!("{place}: the port «{port}» points outside source and measure")); }
                let key = format!("{}.{}", path[0], path[1]);
                let Some(at) = found.iter().position(|c| c.key == key) else { return fail(format!("{place}: «{name}» points at no component")) };
                if let Some(c) = path.get(2) { if !found[at].caps.iter().any(|(k, _)| k == c) { return fail(format!("{place}: «{name}» names no capability of {key}")); } }
                if path.len() > 3 { return fail(format!("{place}: «{name}» goes deeper than a capability")); }
                if !to.contains(&at) { to.push(at); }
            }
        }
        edges.push(to);
    }
    let mut state = vec![0u8; found.len()];
    fn visit(node: usize, trail: &mut Vec<usize>, edges: &[Vec<usize>], state: &mut [u8], found: &[Component]) -> Result<(), Fault> {
        if state[node] == 2 { return Ok(()); }
        if state[node] == 1 {
            let path: Vec<&str> = trail.iter().chain([&node]).map(|&i| found[i].key.as_str()).collect();
            return fail(format!("the references form a cycle: {}", path.join(" → ")));
        }
        state[node] = 1;
        trail.push(node);
        for &next in &edges[node] { visit(next, trail, edges, state, found)?; }
        trail.pop();
        state[node] = 2;
        Ok(())
    }
    (0..found.len()).try_for_each(|n| visit(n, &mut Vec::new(), &edges, &mut state, found))
}

/// The model of the description at `path`, with the override at `over` laid over it.
pub fn build(path: &Path, over: Option<&Path>) -> Result<Model, Fault> {
    let parse = |p: &Path| -> Result<Flow, Fault> { flow_syntax::parse(&read(p)?).map_err(|e| Fault::Refused(format!("flow syntax: {}", e.0))) };
    let base = path.parent().unwrap_or(Path::new("."));
    let mut description = parse(path)?;
    if let Some(over) = over {
        if !over.exists() { return fail(format!("the override {} is absent", over.display())); }
        let merged = flow_override::merge(&description, &parse(over)?).map_err(|e| Fault::Refused(format!("flow model: {e}")))?;
        if let Some(own) = merged.own.first() { return Err(Fault::HandOff(format!("the override names {own}"))); }
        if over.parent().unwrap_or(Path::new(".")).join("measure").is_dir() { return Err(Fault::HandOff("the override has measure/".into())); }
        description = merged.description;
    }
    let keys: Vec<&str> = description.entries().into_iter().flatten().map(|(k, _)| k.as_str()).collect();
    let extra: Vec<&str> = keys.iter().copied().filter(|k| !SECTIONS.contains(k)).collect();
    let missing: Vec<&str> = SECTIONS.iter().copied().filter(|k| !keys.contains(k)).collect();
    if !extra.is_empty() { return fail(format!("the description has exactly six sections — «{}» is not one of them", extra.join("», «"))); }
    if !missing.is_empty() { return fail(format!("the description has exactly six sections — «{}» is missing", missing.join("», «"))); }
    for section in SECTIONS {
        let Some(Flow::Obj(entries)) = description.get(section) else { return fail(format!("the section «{section}» is an object of entries")) };
        if let Some((bad, _)) = entries.iter().find(|(k, _)| !is_name(k)) { return fail(format!("{section}: the name «{bad}» is outside [A-Za-z][A-Za-z0-9]*")); }
    }
    check_measure_dir(&base.join("measure"))?;
    let found = components(&description, base)?;
    wires(&found)?;
    let measures: Vec<(String, Vec<String>)> = found.iter().filter_map(|c| c.key.strip_prefix("measure.").map(|e| (e.to_string(), c.caps.iter().map(|(k, _)| k.clone()).collect()))).collect();
    let section = |name: &str| description.get(name).and_then(Flow::entries).cloned().unwrap_or_default();
    let states = section("state");
    let mut titles: Vec<&str> = Vec::new();
    for (key, s) in &states {
        if matches!(s, Flow::Null | Flow::Str(_) | Flow::Num(_) | Flow::Bool(_) | Flow::List(_)) { return fail(format!("state.{key}: a state is an object")); }
        let Some(title) = s.get("title").and_then(Flow::as_str).filter(|t| !t.is_empty()) else { return fail(format!("state.{key}: the title is a string")) };
        if titles.contains(&title) { return fail(format!("state.{key}: the title «{title}» repeats")); }
        titles.push(title);
        let Some(exit) = s.get("exit") else { return fail(format!("state.{key}: the exit is missing — a measurer reference or a condition")) };
        condition(exit, &measures, &format!("state.{key}.exit"))?;
    }
    let release = section("release");
    for (key, case) in &release {
        if !matches!(case, Flow::Obj(_)) { return fail(format!("release.{key}: a release case is an object")); }
        let Some(when) = case.get("when") else { return fail(format!("release.{key}: the when is missing — a measurer reference or a condition")) };
        condition(when, &measures, &format!("release.{key}.when"))?;
    }
    let release = release_order(&release)?;
    check_words(&section("words"))?;
    check_expect(&section("expect"))?;
    Ok(Model { states, release, words: Flow::Obj(section("words")), expect: Flow::Obj(section("expect")), measures })
}

#[cfg(test)]
#[path = "flow_model_tests.rs"]
mod tests;
