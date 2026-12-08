use super::*;
use crate::test_support::isolated;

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
