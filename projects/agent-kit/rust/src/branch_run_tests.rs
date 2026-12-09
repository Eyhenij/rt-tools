use super::*;
use std::time::Instant;

fn scratch(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("rt-kit-branch-run-{name}-{}", std::process::id()));
    let _ = fs::remove_dir_all(&dir);
    fs::create_dir_all(&dir).unwrap();
    dir
}

fn branch(dir: &Path, body: &str) -> PathBuf {
    let file = dir.join("branch.sh");
    fs::write(&file, format!("#!/usr/bin/env bash\n{body}\n")).unwrap();
    fs::write(dir.join("in"), "the input").unwrap();
    file
}

fn read(path: PathBuf) -> String {
    fs::read_to_string(path).unwrap_or_default()
}

#[test]
fn the_branch_gets_its_input_its_variables_and_its_code_comes_back() {
    let dir = scratch("io");
    let file = branch(&dir, "cat; printf ' %s' \"$RT_HOOK_TOOL\"; echo said >&2; exit 3");
    let env = vec![("RT_HOOK_TOOL".to_string(), "Bash".to_string())];
    let code = run(10, &file, &env, &dir.join("in"), &dir.join("out"), &dir.join("err"));
    assert_eq!((code, read(dir.join("out")), read(dir.join("err"))), (3, "the input Bash".into(), "said\n".into()));
}

#[test]
fn a_branch_past_its_limit_ends_with_124_and_its_children_with_it() {
    let dir = scratch("limit");
    let mark = dir.join("survived");
    let file = branch(&dir, &format!("(sleep 3; touch '{}') & sleep 30", mark.display()));
    let started = Instant::now();
    let code = run(1, &file, &[], &dir.join("in"), &dir.join("out"), &dir.join("err"));
    assert_eq!(code, PAST_LIMIT);
    assert!(started.elapsed() < Duration::from_secs(5));
    std::thread::sleep(Duration::from_secs(3));
    assert!(!mark.exists());
}

#[test]
fn a_child_left_running_does_not_hold_the_dispatcher() {
    let dir = scratch("child");
    let file = branch(&dir, "sleep 20 & echo done");
    let started = Instant::now();
    assert_eq!(run(10, &file, &[], &dir.join("in"), &dir.join("out"), &dir.join("err")), 0);
    assert!(started.elapsed() < Duration::from_secs(5));
    assert_eq!(read(dir.join("out")), "done\n");
}

#[test]
fn the_grace_inside_is_half_of_the_one_given() {
    let dir = scratch("grace");
    let file = branch(&dir, "printf '%s' \"$RT_LIMIT_GRACE\"");
    let env = vec![("RT_LIMIT_GRACE".to_string(), "0.5".to_string())];
    run(10, &file, &env, &dir.join("in"), &dir.join("out"), &dir.join("err"));
    assert_eq!(read(dir.join("out")), "0.25");
}

#[test]
fn no_room_and_no_temporary_directory_are_seen() {
    assert!(!room(Path::new("/nonexistent-rt-kit/room"), 10));
    assert!(room(&scratch("room").join("room"), 10));
    assert!(Scratch::make("/nonexistent-rt-kit/tmp").is_none());
    let made = Scratch::make(&std::env::temp_dir().to_string_lossy()).unwrap();
    let path = made.0.clone();
    drop(made);
    assert!(!path.exists());
}

#[test]
fn the_scratch_directory_is_closed_to_other_users() {
    use std::os::unix::fs::PermissionsExt;
    let base = scratch("closed");
    let made = Scratch::make(base.to_str().unwrap()).unwrap();
    assert_eq!(fs::metadata(&made.0).unwrap().permissions().mode() & 0o777, 0o700);
}
