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

/// The words of a command text: the marks of the shell — chains, subshells, quotes, substitutions,
/// redirections — and the backslash of an escaped blank split words like a blank.
fn words(text: &str) -> Vec<&str> {
    text.split(|c: char| c.is_whitespace() || ";&|()`\"'${}<>\\".contains(c)).filter(|w| !w.is_empty()).collect()
}

/// Whether the command text calls the branch: with no commands always; else when, for one of them,
/// a word names its program — by itself or as the last part of a path — and the rest of its words
/// follow later as whole words, in their order. Whatever stands between, as the options of git
/// before its subcommand or of `gh pr` before `create`, does not hide it: a doubt about the parts of
/// a call calls the branch.
pub fn runs(text: &str, commands: &[String]) -> bool {
    if commands.is_empty() {
        return true;
    }
    let said = words(text);
    commands.iter().any(|command| {
        let parts: Vec<&str> = command.split(' ').collect();
        let (program, rest) = parts.split_first().map_or(("", &[][..]), |(p, r)| (*p, r));
        said.iter().enumerate().any(|(at, w)| {
            let named = *w == program || w.rsplit('/').next() == Some(program);
            let mut after = said[at + 1..].iter();
            named && rest.iter().all(|part| after.any(|w| w == part))
        })
    })
}

#[cfg(test)]
#[path = "command_line_tests.rs"]
mod tests;
