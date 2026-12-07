use super::*;

#[test]
fn versions_compare_part_by_part_as_numbers() {
    assert!(at_least("22.01", "22.1"));
    assert!(at_least("22.10.0", "22.9"));
    assert!(!at_least("18.20.0", "20"));
    assert!(pin_old(Some("16")) && !pin_old(Some("18")) && !pin_old(None));
}

#[test]
fn a_node_serves_a_pin_by_its_rules() {
    assert!(serves("22.1.0", "22"));
    assert!(serves("22.5.0", "22.1.0"));
    assert!(!serves("23.0.0", "22.1.0"));
    assert!(!serves("22.1.0", "22.5"));
}

#[test]
fn the_pin_is_the_first_line_that_is_not_a_comment() {
    let dir = std::env::temp_dir().join(format!("rt-kit-pin-{}", std::process::id()));
    std::fs::create_dir_all(&dir).unwrap();
    std::fs::write(dir.join(".nvmrc"), "\u{feff}# the node\n v22.1 \n").unwrap();
    assert_eq!(pin(&dir).as_deref(), Some("22.1"));
    std::fs::write(dir.join(".nvmrc"), "lts/*\n").unwrap();
    assert_eq!(pin(&dir), None);
}

#[test]
fn a_command_that_prints_no_answer_runs_no_code() {
    assert_eq!(starts(Path::new("/bin/echo"), 5, "/bin"), Err(1));
    let perl = which("perl", &std::env::var("PATH").unwrap()).unwrap();
    assert_eq!(starts(&perl, 5, "/usr/bin:/bin"), Ok("2".to_string()));
}
