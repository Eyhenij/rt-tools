use super::*;
use std::path::PathBuf;

const SOURCE: &str = "export function open() { return {}; }\n";
const MEASURE: &str = "// a measurer: process lives only in a comment\nimport { x } from './text.mjs';\nexport const ok = ({ git }) => true;\nexport async function no({ git, tree }) { return false; }\n";
const FLOW: &str = "({ source: { git: { open: {} }, tree: { open: {} } }, measure: { m: { ok: { git: source.git }, no: { git: source.git, tree: source.tree } } }, state: { a: { title: 'A', exit: measure.m.ok }, b: { title: 'B', exit: { all: [measure.m.ok, { not: measure.m.no }] } } }, release: { late: { when: measure.m.no, order: 2 }, early: { when: measure.m.ok, order: 1 } }, words: { stop: ['стоп'], nudge: '^да$' }, expect: { line: { pattern: '^→ (.+)$', compare: 'line' } } });";

fn fixture(name: &str, flow: &str, measure: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("rt-kit-flow-model-{}-{name}", std::process::id()));
    let _ = fs::remove_dir_all(&dir);
    for sub in ["source", "measure"] { fs::create_dir_all(dir.join(sub)).unwrap(); }
    fs::write(dir.join("source/git.mjs"), SOURCE).unwrap();
    fs::write(dir.join("source/tree.mjs"), SOURCE).unwrap();
    fs::write(dir.join("measure/m.mjs"), measure).unwrap();
    fs::write(dir.join("measure/text.mjs"), "export const x = 1;\n").unwrap();
    fs::write(dir.join("flow.js"), flow).unwrap();
    dir
}

fn refusal(name: &str, flow: &str, measure: &str) -> String {
    match build(&fixture(name, flow, measure).join("flow.js"), None) { Err(Fault::Refused(s)) => s, other => panic!("{other:?}") }
}

#[test]
fn builds_the_package_description() {
    let flow = Path::new(env!("CARGO_MANIFEST_DIR")).join("../assets/task-flow/flow.js");
    let model = build(&flow, None).unwrap();
    assert!(model.states.len() >= 10);
    assert!(model.words.get("stop").is_some());
}

#[test]
fn builds_a_fixture_with_release_in_order() {
    let model = build(&fixture("good", FLOW, MEASURE).join("flow.js"), None).unwrap();
    let order: Vec<&str> = model.release.iter().map(|(k, _)| k.as_str()).collect();
    assert_eq!(order, ["early", "late"]);
    assert_eq!(model.states.len(), 2);
}

#[test]
fn signatures_are_read_as_the_engine_reads_them() {
    assert_eq!(signature_of("export function a() {}", "a", "w").unwrap(), Vec::<String>::new());
    assert_eq!(signature_of("export const a = async ({ b, c, }) => 1", "a", "w").unwrap(), ["b", "c"]);
    assert_eq!(signature_of("export function a({ b = 1 }) {}", "a", "w"), Err(Fault::Refused("flow model: w: the port «b = 1» of «a» carries a default, a renaming or a pattern".into())));
    assert_eq!(signature_of("export function a(b) {}", "a", "w"), Err(Fault::Refused("flow model: w: the signature of «a» is not «()» or «({ a, b })»: (b)".into())));
    assert_eq!(signature_of("/* export function a() {} */", "a", "w"), Err(Fault::Refused("flow model: w: the file exports no capability «a»".into())));
}

#[test]
fn refuses_sections_ports_and_cycles() {
    assert_eq!(refusal("six", "({ source: {} });", MEASURE), "flow model: the description has exactly six sections — «measure», «state», «release», «words», «expect» is missing");
    assert_eq!(refusal("ports", &FLOW.replace("ok: { git: source.git }", "ok: {}"), MEASURE), "flow model: measure.m.ok: the ports {} are not the signature ({ git })");
    assert_eq!(refusal("wire", &FLOW.replace("ok: { git: source.git }", "ok: { git: source.nope }"), MEASURE), "flow model: measure.m.ok: «source.nope» points at no component");
    let cycle = FLOW.replace("source: { git: { open: {} }", "source: { git: { open: { m: measure.m } }").replace("export function open() {", "export function open() {");
    let dir = fixture("cycle", &cycle, MEASURE);
    fs::write(dir.join("source/git.mjs"), "export function open({ m }) {}\n").unwrap();
    assert_eq!(build(&dir.join("flow.js"), None), Err(Fault::Refused("flow model: the references form a cycle: source.git → measure.m → source.git".into())));
}

#[test]
fn refuses_states_release_words_and_expect() {
    assert_eq!(refusal("exit", &FLOW.replace("exit: measure.m.ok }", "exit: measure.m.gone }"), MEASURE), "flow model: state.a.exit: «measure.m.gone» names no measurer of the description");
    assert_eq!(refusal("op", &FLOW.replace("{ not: measure.m.no }", "{ nor: measure.m.no }"), MEASURE), "flow model: state.b.exit.all[1]: a condition object has exactly one key of all, any, not, it has «nor»");
    assert_eq!(refusal("title", &FLOW.replace("title: 'B'", "title: 'A'"), MEASURE), "flow model: state.b: the title «A» repeats");
    assert_eq!(refusal("order", &FLOW.replace("order: 2", "order: 1"), MEASURE), "flow model: release.early: the order 1 repeats — release.late has it");
    assert_eq!(refusal("words", &FLOW.replace("stop: ['стоп']", "halt: ['стоп']"), MEASURE), "flow model: words.halt: not a word list of the description — stop, stopExcept, holdAfter, resume, stopComplaint, stopInside, stay, nudge, write, menu, legacyBranches");
    assert_eq!(refusal("compare", &FLOW.replace("compare: 'line'", "compare: 3"), MEASURE), "flow model: expect.line: the compare «3» is not one of exit, line, regex, number");
}

#[test]
fn refuses_a_measurer_past_its_ports() {
    assert_eq!(refusal("ban", FLOW, &format!("{MEASURE}const p = process.env;\n")), "flow model: measure/m.mjs: «process» is not allowed — a measurer gets its data through its ports");
    assert_eq!(refusal("import", FLOW, &format!("import {{ y }} from '../x.mjs';\n{MEASURE}")), "flow model: measure/m.mjs: the import «../x.mjs» leaves the directory — only «./<file>» is allowed");
}

#[test]
fn hands_off_what_the_engine_must_judge() {
    let dir = fixture("over", FLOW, MEASURE);
    let over = dir.join("over");
    fs::create_dir_all(&over).unwrap();
    fs::write(over.join("flow.js"), "({ measure: { mine: { ok: {} } } });").unwrap();
    assert!(matches!(build(&dir.join("flow.js"), Some(&over.join("flow.js"))), Err(Fault::HandOff(_))));
    fs::write(over.join("flow.js"), "({ words: { stay: ['жди'] } });").unwrap();
    assert!(build(&dir.join("flow.js"), Some(&over.join("flow.js"))).is_ok());
    fs::create_dir_all(over.join("measure")).unwrap();
    assert!(matches!(build(&dir.join("flow.js"), Some(&over.join("flow.js"))), Err(Fault::HandOff(_))));
    assert_eq!(build(&dir.join("flow.js"), Some(&dir.join("none.js"))).err(), Some(Fault::Refused(format!("flow model: the override {} is absent", dir.join("none.js").display()))));
}
