use super::*;

fn var<'a>(vars: &'a [(String, String)], name: &str) -> Option<&'a str> {
    vars.iter().find(|(n, _)| n == name).map(|(_, v)| v.as_str())
}

#[test]
fn the_fields_come_from_the_input() {
    let raw = r#"{"tool_name":"Bash","tool_input":{"command":"printf 'x'","file_path":"/w/a.ts"},"cwd":"/w"}"#;
    let vars = fields(raw).env();
    assert_eq!(var(&vars, "RT_HOOK_TOOL"), Some("Bash"));
    assert_eq!(var(&vars, "RT_HOOK_CMD"), Some("printf 'x'"));
    assert_eq!(var(&vars, "RT_HOOK_FILE"), Some("/w/a.ts"));
    assert_eq!(var(&vars, "RT_HOOK_CWD"), Some("/w"));
    assert_eq!(var(&vars, "RT_HOOK_SOURCE"), Some(""));
    assert_eq!(var(&vars, "RT_HOOK_PARSED"), Some("1"));
    assert_eq!(var(&vars, "RT_HOOK_INPUT"), Some(raw));
}

#[test]
fn trailing_line_breaks_are_dropped_as_the_shell_drops_them() {
    let input = fields("{\"source\":\"startup\"}\n\n");
    assert_eq!(input.text, "{\"source\":\"startup\"}");
    assert_eq!(input.fields.unwrap().source, "startup");
}

#[test]
fn a_large_input_leaves_the_environment() {
    let raw = format!("{{\"tool_name\":\"Bash\",\"tool_input\":{{\"command\":\"{}\"}}}}", "a".repeat(30_001));
    let vars = fields(&raw).env();
    assert_eq!(var(&vars, "RT_HOOK_INPUT"), None);
    assert_eq!(var(&vars, "RT_HOOK_CMD"), None);
    assert_eq!(var(&vars, "RT_HOOK_TOOL"), Some("Bash"));
}

#[test]
fn the_limit_counts_code_points_not_bytes() {
    let raw = "ж".repeat(ENV_LIMIT);
    assert_eq!(var(&fields(&raw).env(), "RT_HOOK_INPUT"), Some(raw.as_str()));
}

#[test]
fn an_input_that_is_no_object_gives_no_fields() {
    let vars = fields("not json").env();
    assert_eq!(var(&vars, "RT_HOOK_PARSED"), None);
    assert_eq!(var(&vars, "RT_HOOK_INPUT"), Some("not json"));
    assert_eq!(var(&vars, "RT_HOOK_CMD"), None);
}

#[test]
fn null_and_false_read_as_empty() {
    let f = fields(r#"{"tool_name":null,"cwd":false,"source":7}"#).fields.unwrap();
    assert_eq!((f.tool.as_str(), f.cwd.as_str(), f.source.as_str()), ("", "", "7"));
}

#[test]
fn a_repeated_stop_is_seen() {
    assert!(fields(r#"{"stop_hook_active" : true}"#).stop_repeated());
    assert!(!fields(r#"{"stop_hook_active":false}"#).stop_repeated());
}
