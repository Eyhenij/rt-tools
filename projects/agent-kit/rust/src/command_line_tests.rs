use super::*;

fn push() -> Vec<String> {
    parse("git push")
}

#[test]
fn another_command_does_not_call_the_branch() {
    assert!(!runs("ls", &push()));
}

#[test]
fn the_command_inside_a_chain_calls_the_branch() {
    assert!(runs("cd x && git   push origin", &push()));
}

#[test]
fn a_longer_word_is_not_the_command() {
    assert!(!runs("git pushx", &push()));
    assert!(!runs("xgit push", &push()));
}

#[test]
fn the_global_options_of_git_do_not_hide_the_command() {
    assert!(runs("git -C . push origin x", &push()));
    assert!(runs("git -c core.x=y push", &push()));
    assert!(runs("git --no-pager push", &push()));
    assert!(runs("cd x && git -C /a/b --git-dir=.g push", &push()));
    assert!(runs("git -C my\\ dir push", &push()));
    assert!(runs("git -C \"my dir\" push", &push()));
    assert!(runs("/usr/bin/git -C . push", &push()));
    assert!(runs("cd x;git -C . push", &push()));
    assert!(runs("cd x&&git -C . push", &push()));
    assert!(runs("true;git -c a=b push", &push()));
    assert!(runs("git \\\n  push origin", &push()));
    assert!(runs("git \"push\" origin", &push()));
    assert!(runs("git --attr-source HEAD push", &push()));
    assert!(!runs("git -C . pushx", &push()));
    assert!(!runs("git -C . status", &push()));
}

#[test]
fn a_subshell_and_a_quoted_string_call_the_branch() {
    assert!(runs("(git push)", &push()));
    assert!(runs("bash -c 'git\tpush'", &push()));
}

#[test]
fn no_commands_calls_the_branch_on_anything() {
    assert!(runs("ls", &[]));
    assert!(parse(" , ").is_empty());
}

#[test]
fn several_commands_are_split_by_a_comma_and_a_space() {
    let commands = parse("git push, gh pr   create");
    assert_eq!(commands, vec!["git push".to_string(), "gh pr create".to_string()]);
    assert!(runs("gh pr create --draft", &commands));
    assert!(runs("gh pr -R o/r create", &commands));
    assert!(!runs("gh create pr", &commands));
    assert!(!runs("gh pr list", &commands));
}
