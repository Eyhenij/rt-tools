//! The resolution of a merge conflict in a guarded file, as `flow-merge.mjs`: while a merge of a
//! reviewed base runs, an edit that replaces one whole conflict block by a side of it, and a checkout
//! of a side, pass. The merge comes from the caller; the decisions read no disk.

use regex::Regex;

/// The merge of a reviewed base in progress: its unmerged paths, relative to the root, and the roots.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct Merge { pub unmerged: Vec<String>, pub roots: Vec<String> }

/// One replacement of an edit: the old text, the new text, whether every occurrence goes.
pub type Replacement = (String, String, bool);

fn line_is(line: &str, pattern: &str) -> bool { Regex::new(pattern).expect("a marker").is_match(line) }
fn open(l: &str) -> bool { line_is(l, r"^<{7}(?: .*)?$") }
fn base(l: &str) -> bool { line_is(l, r"^\|{7}(?: .*)?$") }
fn mid(l: &str) -> bool { l == "=======" }
fn close(l: &str) -> bool { line_is(l, r"^>{7}(?: .*)?$") }

/// The two sides of a text that is exactly one conflict block, as `sidesOfBlock`.
pub fn sides_of_block(text: &str) -> Option<(Vec<String>, Vec<String>)> {
    let lines: Vec<&str> = text.strip_suffix('\n').unwrap_or(text).split('\n').collect();
    if lines.len() < 3 || !open(lines[0]) || !close(lines[lines.len() - 1]) { return None; }
    let inner = &lines[1..lines.len() - 1];
    let mids: Vec<usize> = inner.iter().enumerate().filter(|(_, l)| mid(l)).map(|(k, _)| k).collect();
    if mids.len() != 1 || inner.iter().any(|l| open(l) || close(l)) { return None; }
    let at = inner.iter().position(|l| base(l)).filter(|&b| b < mids[0]).unwrap_or(mids[0]);
    let own = |s: &[&str]| s.iter().map(|l| l.to_string()).collect();
    Some((own(&inner[..at]), own(&inner[mids[0] + 1..])))
}

/// The old text stands in the file from the start of a line to the end of one.
fn whole_lines(text: &str, old: &str) -> bool {
    let Some(at) = text.find(old) else { return false };
    (at == 0 || text.as_bytes()[at - 1] == b'\n') && (old.ends_with('\n') || at + old.len() == text.len() || text.as_bytes()[at + old.len()] == b'\n')
}

fn choice_of(old: &str, new: &str, code: bool) -> bool {
    let Some((ours, theirs)) = sides_of_block(old) else { return false };
    let tail = if old.ends_with('\n') { "\n" } else { "" };
    let mut choices = vec![ours.clone(), theirs.clone()];
    if !code { choices.push([ours.clone(), theirs.clone()].concat()); choices.push([theirs, ours].concat()); }
    choices.iter().any(|lines| new == if lines.is_empty() { String::new() } else { format!("{}{tail}", lines.join("\n")) })
}

/// Every replacement of an Edit or MultiEdit of an unmerged path replaces one whole block by a side.
pub fn resolves_block(tool: &str, path: &str, edits: &[Replacement], merge: Option<&Merge>, text: Option<&str>) -> bool {
    let (Some(merge), Some(text)) = (merge, text) else { return false };
    if !["Edit", "MultiEdit"].contains(&tool) || !merge.unmerged.iter().any(|p| p == path) { return false; }
    let mut now = text.to_string();
    for (old, new, all) in edits {
        if *all || !whole_lines(&now, old) || !choice_of(old, new, !path.ends_with(".md")) { return false; }
        now = now.replacen(old.as_str(), new, 1);
    }
    !edits.is_empty()
}

/// The paths a side is taken for are all unmerged; an absolute one counts from a root, as `choosesSide`.
pub fn chooses_side(paths: &[Option<String>], merge: Option<&Merge>) -> bool {
    let Some(merge) = merge else { return false };
    let own = |path: &str| -> String {
        if !path.starts_with('/') { return path.to_string(); }
        merge.roots.iter().filter_map(|root| relative(root, path)).find(|rel| merge.unmerged.contains(rel)).unwrap_or_else(|| path.to_string())
    };
    !paths.is_empty() && paths.iter().all(|p| p.as_deref().is_some_and(|p| merge.unmerged.contains(&own(p))))
}

/// `path.relative(root, path)` for two absolute paths.
pub fn relative(root: &str, path: &str) -> Option<String> {
    let parts = |p: &str| p.split('/').filter(|s| !s.is_empty()).map(String::from).collect::<Vec<_>>();
    let (r, p) = (parts(root), parts(path));
    let common = r.iter().zip(&p).take_while(|(a, b)| a == b).count();
    let up = vec!["..".to_string(); r.len() - common];
    Some([up, p[common..].to_vec()].concat().join("/"))
}

#[cfg(test)]
#[path = "merge_block_tests.rs"]
mod tests;
