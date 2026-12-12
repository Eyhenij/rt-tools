use super::*;

const BLOCK: &str = "<<<<<<< HEAD\nours\n||||||| base\nold\n=======\ntheirs\n>>>>>>> main\n";
fn merge() -> Merge { Merge { unmerged: vec!["a.mjs".into(), "b.md".into()], roots: vec!["/r".into()] } }
fn edit(old: &str, new: &str) -> Vec<Replacement> { vec![(old.into(), new.into(), false)] }

#[test]
fn a_block_gives_its_two_sides_without_the_base() {
    assert_eq!(sides_of_block(BLOCK), Some((vec!["ours".to_string()], vec!["theirs".to_string()])));
    assert_eq!(sides_of_block("x\n<<<<<<< HEAD\n=======\n>>>>>>> m\n"), None);
    assert_eq!(sides_of_block("<<<<<<< HEAD\na\n=======\nb\n=======\nc\n>>>>>>> m"), None);
}

#[test]
fn a_side_resolves_a_whole_block_of_an_unmerged_path() {
    let text = format!("top\n{BLOCK}end\n");
    assert!(resolves_block("Edit", "a.mjs", &edit(BLOCK, "theirs\n"), Some(&merge()), Some(&text)));
    assert!(!resolves_block("Edit", "a.mjs", &edit(BLOCK, "ours\ntheirs\n"), Some(&merge()), Some(&text)));
    assert!(resolves_block("Edit", "b.md", &edit(BLOCK, "ours\ntheirs\n"), Some(&merge()), Some(&text)));
}

#[test]
fn anything_else_is_judged_by_the_guarded_rule() {
    let text = format!("top\n{BLOCK}end\n");
    assert!(!resolves_block("Write", "a.mjs", &edit(BLOCK, "ours\n"), Some(&merge()), Some(&text)));
    assert!(!resolves_block("Edit", "c.mjs", &edit(BLOCK, "ours\n"), Some(&merge()), Some(&text)));
    assert!(!resolves_block("Edit", "a.mjs", &edit(BLOCK, "ours\n"), None, Some(&text)));
    assert!(!resolves_block("Edit", "a.mjs", &edit(&BLOCK[1..], "ours\n"), Some(&merge()), Some(&text)));
    assert!(!resolves_block("Edit", "a.mjs", &[], Some(&merge()), Some(&text)));
}

#[test]
fn a_side_is_chosen_only_for_unmerged_paths() {
    assert!(chooses_side(&[Some("a.mjs".into()), Some("/r/b.md".into())], Some(&merge())));
    assert!(!chooses_side(&[Some("a.mjs".into()), None], Some(&merge())));
    assert!(!chooses_side(&[], Some(&merge())));
    assert!(!chooses_side(&[Some("a.mjs".into())], None));
}

#[test]
fn every_replacement_of_a_multi_edit_must_take_a_side_and_none_replaces_all() {
    let text = format!("top\n{BLOCK}mid\n{BLOCK}end\n");
    let two = vec![(BLOCK.to_string(), "ours\n".to_string(), false), (BLOCK.to_string(), "theirs\n".to_string(), false)];
    assert!(resolves_block("MultiEdit", "a.mjs", &two, Some(&merge()), Some(&text)));
    let all = vec![(BLOCK.to_string(), "ours\n".to_string(), true)];
    assert!(!resolves_block("Edit", "a.mjs", &all, Some(&merge()), Some(&text)));
}
