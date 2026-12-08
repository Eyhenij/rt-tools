use super::*;

/// Whether the calling test runs its body here: in a child of the test binary started for it with no
/// `GIT_*`, `RT_*` and `CLAUDE_PROJECT_DIR` — a hook of git or a guard the run goes under sets them, and
/// they would point the code under test at the tree the run started in. The parent asserts the child
/// passed and returns false; the environment of this process is never written.
pub(crate) fn isolated(test: &str) -> bool {
    const CHILD: &str = "RT_KIT_TEST_CHILD";
    if std::env::var_os(CHILD).is_some() {
        return true;
    }
    let mut child = Command::new(std::env::current_exe().unwrap());
    child.args(["--exact", test, "--test-threads=1", "--include-ignored"]);
    for (name, _) in std::env::vars_os() {
        let text = name.to_string_lossy();
        if text.starts_with("GIT_") || text.starts_with("RT_") || text == "CLAUDE_PROJECT_DIR" {
            child.env_remove(&name);
        }
    }
    let out = child.env(CHILD, "1").output().unwrap();
    let said = String::from_utf8_lossy(&out.stdout);
    assert!(out.status.success() && said.contains("1 passed"), "{said}");
    false
}

fn dir(name: &str) -> PathBuf {
    let d = std::env::temp_dir().join(format!("rt-kit-places-{name}-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&d);
    std::fs::create_dir_all(&d).unwrap();
    d
}

#[test]
fn the_decider_beside_the_hooks_is_found_first() {
    if !isolated("places::tests::the_decider_beside_the_hooks_is_found_first") {
        return;
    }
    let root = dir("beside");
    std::fs::create_dir_all(root.join("hooks")).unwrap();
    std::fs::create_dir_all(root.join("checks")).unwrap();
    std::fs::write(root.join("checks/decide.mjs"), "").unwrap();
    assert_eq!(checks_dir(&root.join("hooks")), root.join("hooks/../checks"));
    assert_eq!(decider(&root.join("hooks")), Some(root.join("hooks/../checks/decide.mjs")));
    std::fs::remove_file(root.join("checks/decide.mjs")).unwrap();
    assert_eq!(decider(&root.join("hooks")), None);
    assert_eq!(table(&root.join("checks")), root.join("checks/decision-table.json"));
}

#[test]
fn the_tree_bans_need_a_pattern_and_a_fix() {
    let root = dir("bans");
    std::fs::create_dir_all(root.join("checks")).unwrap();
    std::fs::create_dir_all(root.join(".claude/rt-kit")).unwrap();
    std::fs::write(root.join(".claude/rt-kit/checks.json"), r#"{"prose":{"glossaryBans":[{"pattern":"a","fix":"b"},{"pattern":"c"},{"fix":"d"},7]}}"#).unwrap();
    assert_eq!(tree_bans(&root.join("checks")), ["a"]);
    assert!(tree_bans(&dir("nobans")).is_empty());
}

#[test]
fn the_branch_of_a_directory_outside_git_is_empty() {
    if !isolated("places::tests::the_branch_of_a_directory_outside_git_is_empty") {
        return;
    }
    assert_eq!(branch(&dir("nogit")), "");
}

#[test]
fn the_branch_is_read_by_git() {
    if !isolated("places::tests::the_branch_is_read_by_git") {
        return;
    }
    let repo = dir("git");
    let git = |args: &[&str]| Command::new("git").arg("-C").arg(&repo).args(args).output().unwrap();
    git(&["init", "-q", "-b", "RT-1-x"]);
    assert_eq!(branch(&repo), "RT-1-x");
}

#[test]
fn the_places_come_from_one_rev_parse() {
    if !isolated("places::tests::the_places_come_from_one_rev_parse") {
        return;
    }
    assert!(Places::at(&dir("noplaces")).is_none());
    let repo = dir("places");
    let git = |args: &[&str]| Command::new("git").arg("-C").arg(&repo).args(args).output().unwrap();
    git(&["init", "-q", "-b", "RT-1-x"]);
    let real = std::fs::canonicalize(&repo).unwrap();
    // No commit yet: `--abbrev-ref HEAD` fails, and the branch is empty.
    let unborn = Places::at(&repo).unwrap();
    assert_eq!((PathBuf::from(&unborn.root), unborn.git_dir.clone(), unborn.branch.as_str()), (real.clone(), real.join(".git"), ""));
    git(&["-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "--allow-empty", "-m", "x"]);
    std::fs::create_dir_all(repo.join("sub")).unwrap();
    let inner = Places::at(&repo.join("sub")).unwrap();
    assert_eq!((PathBuf::from(&inner.root), inner.branch.as_str()), (real.clone(), "RT-1-x"));
    assert_eq!(std::fs::canonicalize(&inner.common).unwrap(), real.join(".git"));
}
