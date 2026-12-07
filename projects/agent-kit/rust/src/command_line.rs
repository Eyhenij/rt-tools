//! The command line of a branch, `# rt-hook-command: <command>[, <command>…]`: a branch with it is
//! started on a Bash call only when the command text names one of its commands.

/// The commands of one header line: separated by a comma and a space, blanks folded.
pub fn parse(line: &str) -> Vec<String> {
    line.split(", ").map(fold).filter(|c| !c.is_empty()).collect()
}

/// Runs of whitespace folded to one space, the ends trimmed.
fn fold(text: &str) -> String {
    text.split_whitespace().collect::<Vec<_>>().join(" ")
}

/// A character that continues a word: `git push` is not found in `git pushx` or `git push-all`.
fn word(c: char) -> bool {
    c.is_alphanumeric() || c == '_' || c == '-'
}

/// Whether the command text calls the branch: with no commands always; else when one of them
/// stands in the text as whole words, anywhere — in a chain, a subshell or a quoted string.
pub fn runs(text: &str, commands: &[String]) -> bool {
    if commands.is_empty() {
        return true;
    }
    let text = fold(text);
    let bare = without_git_options(&text);
    commands.iter().any(|command| {
        [&text, &bare].iter().any(|text| {
            text.match_indices(command.as_str()).any(|(at, found)| {
                let before = text[..at].chars().next_back();
                let after = text[at + found.len()..].chars().next();
                !before.is_some_and(word) && !after.is_some_and(word)
            })
        })
    })
}

/// The text with the global options of git dropped between `git` and its subcommand: `git -C x push`,
/// `git -c k=v push` and `git --no-pager push` all call `git push`. An option that takes the next
/// word takes it along.
fn without_git_options(text: &str) -> String {
    let mut out: Vec<&str> = Vec::new();
    let mut words = text.split(' ').peekable();
    while let Some(w) = words.next() {
        out.push(w);
        if w.trim_start_matches(['(', '`', '"', '\'', '$', '{']) != "git" {
            continue;
        }
        while let Some(option) = words.next_if(|o| o.starts_with('-')) {
            if ["-C", "-c", "--git-dir", "--work-tree", "--namespace", "--exec-path", "--config-env"].contains(&option) {
                words.next();
            }
        }
    }
    out.join(" ")
}

#[cfg(test)]
#[path = "command_line_tests.rs"]
mod tests;
