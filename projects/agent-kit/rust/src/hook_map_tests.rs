use super::*;

fn dirs(name: &str) -> (PathBuf, PathBuf) {
    let base = std::env::temp_dir().join(format!("rt-kit-map-{name}-{}", std::process::id()));
    let _ = fs::remove_dir_all(&base);
    fs::create_dir_all(base.join("hooks")).unwrap();
    fs::create_dir_all(base.join("cache")).unwrap();
    (base.join("hooks"), base.join("cache"))
}

fn put(dir: &Path, name: &str, header: &str) {
    fs::write(dir.join(name), format!("#!/usr/bin/env bash\n{header}\nexit 0\n")).unwrap();
}

fn names(map: &Map) -> Vec<String> {
    map.branches.iter().map(|b| b.path.file_name().unwrap().to_string_lossy().into_owned()).collect()
}

#[test]
fn only_shell_files_that_declare_an_event_are_branches() {
    let (hooks, cache) = dirs("kinds");
    put(&hooks, "a.sh", "# rt-hook: PreToolUse Bash");
    put(&hooks, "zz.txt", "# rt-hook: PreToolUse");
    put(&hooks, "helper.sh", "# a helper");
    assert_eq!(names(&load(&hooks, &cache)), vec!["a.sh"]);
}

#[test]
fn the_header_lines_are_read() {
    let (hooks, cache) = dirs("header");
    put(&hooks, "a.sh", "# rt-hook: PreToolUse Bash\n# rt-hook: Stop\n# rt-hook-timeout: 45 s\n# rt-start: 3 2000\n# rt-hook-command: git push, gh pr create");
    let map = load(&hooks, &cache);
    let b = &map.branches[0];
    assert_eq!(b.declarations, vec!["PreToolUse Bash", "Stop"]);
    assert_eq!((b.timeout.as_deref(), b.start), (Some("45"), Some(3)));
    assert_eq!(b.commands, vec!["git push", "gh pr create"]);
}

#[test]
fn the_map_is_stored_and_read_back_whole() {
    let (hooks, cache) = dirs("stored");
    put(&hooks, "a.sh", "# rt-hook: PreToolUse");
    let built = load(&hooks, &cache);
    assert!(cache.join("map.json").is_file());
    assert_eq!(load(&hooks, &cache), built);
}

#[test]
fn a_branch_added_edited_or_removed_acts_on_the_next_load() {
    let (hooks, cache) = dirs("changed");
    put(&hooks, "a.sh", "# rt-hook: PreToolUse Edit");
    load(&hooks, &cache);
    put(&hooks, "b.sh", "# rt-hook: PreToolUse");
    put(&hooks, "a.sh", "# rt-hook: PreToolUse Writ");
    let map = load(&hooks, &cache);
    assert_eq!(names(&map), vec!["a.sh", "b.sh"]);
    assert_eq!(map.branches[0].declarations, vec!["PreToolUse Writ"]);
    fs::remove_file(hooks.join("b.sh")).unwrap();
    assert_eq!(names(&load(&hooks, &cache)), vec!["a.sh"]);
}

#[test]
fn a_file_put_back_with_its_old_times_and_size_is_caught() {
    let (hooks, cache) = dirs("putback");
    put(&hooks, "a.sh", "# rt-hook: PreToolUse Edit");
    load(&hooks, &cache);
    let old = fs::metadata(hooks.join("a.sh")).unwrap();
    put(&hooks, "new.tmp", "# rt-hook: PreToolUse Writ");
    let times = std::fs::FileTimes::new().set_modified(old.modified().unwrap()).set_accessed(old.accessed().unwrap());
    fs::File::options().write(true).open(hooks.join("new.tmp")).unwrap().set_times(times).unwrap();
    fs::rename(hooks.join("new.tmp"), hooks.join("a.sh")).unwrap();
    assert_eq!(load(&hooks, &cache).branches[0].declarations, vec!["PreToolUse Writ"]);
}

#[test]
fn a_broken_store_or_one_of_another_version_is_rebuilt() {
    let (hooks, cache) = dirs("broken");
    put(&hooks, "a.sh", "# rt-hook: PreToolUse");
    let built = load(&hooks, &cache);
    fs::write(cache.join("map.json"), "{\"version\":").unwrap();
    assert_eq!(load(&hooks, &cache), built);
    let stored = fs::read_to_string(cache.join("map.json")).unwrap().replace(VERSION, "rt-kit map 0");
    fs::write(cache.join("map.json"), stored).unwrap();
    assert_eq!(load(&hooks, &cache), built);
}

#[test]
fn a_store_that_cannot_be_written_leaves_the_map_in_memory() {
    let (hooks, _) = dirs("readonly");
    put(&hooks, "a.sh", "# rt-hook: PreToolUse");
    assert_eq!(names(&load(&hooks, Path::new("/nonexistent-rt-kit/cache"))), vec!["a.sh"]);
}

#[test]
fn the_start_orders_by_place_and_other_events_by_name() {
    let (hooks, cache) = dirs("places");
    put(&hooks, "a.sh", "# rt-hook: SessionStart");
    put(&hooks, "b.sh", "# rt-hook: SessionStart\n# rt-start: 2 100");
    put(&hooks, "c.sh", "# rt-hook: SessionStart\n# rt-start: 1 100");
    let map = load(&hooks, &cache);
    let order = |e: &str| places(&map, e).iter().map(|b| b.path.file_name().unwrap().to_string_lossy().into_owned()).collect::<Vec<_>>();
    assert_eq!(order("SessionStart"), vec!["c.sh", "b.sh", "a.sh"]);
    assert_eq!(order("PreToolUse"), vec!["a.sh", "b.sh", "c.sh"]);
}

#[test]
fn an_open_store_of_the_user_is_closed_and_trusted() {
    use std::os::unix::fs::PermissionsExt;
    let (_, cache) = dirs("private");
    fs::set_permissions(&cache, fs::Permissions::from_mode(0o755)).unwrap();
    assert!(private(&cache));
    assert_eq!(fs::metadata(&cache).unwrap().permissions().mode() & 0o777, 0o700);
    assert!(!private(&cache.join("absent")));
}
