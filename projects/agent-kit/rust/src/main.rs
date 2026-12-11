//! The native engine of `@rt-tools/agent-kit`: its version, the event dispatcher, the decider, `stop` and `guard`.

mod action_of;
mod answers;
mod approval;
mod branch_run;
mod command_line;
mod decide_cli;
mod decide_table;
mod decide_walk;
mod dispatch;
mod flow_cli;
mod flow_model;
mod flow_override;
mod flow_syntax;
mod guard_rules;
mod guard_run;
mod guard_shell;
mod hook_map;
mod input;
mod js_regex;
mod journal;
mod merge_block;
mod owner_stop;
mod owner_words;
mod places;
mod plan_steps;
mod probes;
mod prose;
mod sha256;
mod shell_words;
mod tree_profile;

/// What the tests of several modules share.
#[cfg(test)]
mod test_support {
    /// Whether the calling test runs its body here: in a child of the test binary started for it with no
    /// `GIT_*`, `RT_*` and `CLAUDE_PROJECT_DIR` — a hook of git or a guard the run goes under sets them, and
    /// they would point the code under test at the tree the run started in. The parent asserts the child
    /// passed and returns false; the environment of this process is never written.
    pub fn isolated(test: &str) -> bool {
        const CHILD: &str = "RT_KIT_TEST_CHILD";
        if std::env::var_os(CHILD).is_some() {
            return true;
        }
        let mut child = std::process::Command::new(std::env::current_exe().unwrap());
        child.args(["--exact", test, "--test-threads=1"]);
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
}

use std::{io::{Read, Write}, path::PathBuf, process::ExitCode};

/// The words of a panic of the dispatcher: a refused call, a released turn with a journal line.
fn on_panic(event: String, input: String) {
    std::panic::set_hook(Box::new(move |info| {
        let message = info.payload().downcast_ref::<&str>().map(|s| s.to_string())
            .or_else(|| info.payload().downcast_ref::<String>().cloned()).unwrap_or_default();
        let text = format!("the hooks judged nothing: rt-kit dispatch {} panicked — {message}.", env!("CARGO_PKG_VERSION"));
        let said = match event.as_str() {
            "Stop" => {
                journal::line(&format!("движок упал: rt-kit dispatch panicked — {message}"));
                String::new()
            }
            e if answers::refusing(e) => answers::refusal_answer(e, &format!("BLOCKED: {text} {}", answers::TAIL), input::fields(&input).stop_repeated()).unwrap_or_default(),
            _ => format!("NOT JUDGED: {text}\n"),
        };
        print!("{said}");
        let _ = std::io::stdout().flush();
        std::process::exit(0);
    }));
}

fn main() -> ExitCode {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let words: Vec<&str> = args.iter().map(String::as_str).collect();
    let (out, err, code) = match words.as_slice() {
        ["--version"] | ["-V"] => (format!("rt-kit {}\n", env!("CARGO_PKG_VERSION")), String::new(), 0),
        // The entry asks this before it hands an event over: a binary of an earlier version refuses it.
        ["dispatch", "--probe"] => ("rt-kit dispatch\n".to_string(), String::new(), 0),
        ["dispatch", event] => {
            let mut raw = Vec::new();
            let _ = std::io::stdin().read_to_end(&mut raw);
            let raw = String::from_utf8_lossy(&raw).into_owned();
            let here = std::env::var("RT_KIT_HOOKS").map(PathBuf::from).unwrap_or_else(|_| PathBuf::from(".claude/hooks"));
            let cache = dispatch::cache_dir(&here);
            on_panic(event.to_string(), raw.clone());
            if std::env::var_os("RT_KIT_TEST").is_some() && std::env::var_os("RT_KIT_PANIC").is_some() {
                panic!("made to panic under RT_KIT_TEST");
            }
            let dispatch::Done(out, err, code) = dispatch::run(event, &here, &cache, &raw);
            (out, err, code)
        }
        ["decide", rest @ ..] => {
            let mut raw = String::new();
            if rest.first() != Some(&"--probe") { let _ = std::io::stdin().read_to_string(&mut raw); }
            // A decider that panics lets the call through: the suite proves it under the harness.
            // The probe answers even then: a panicking probe hands the call to node, and the suite would judge node.
            if rest.first() != Some(&"--probe") && std::env::var("RT_KIT_TEST").as_deref() == Ok("1") && std::env::var_os("RT_KIT_PANIC").is_some() {
                panic!("made to panic under RT_KIT_TEST");
            }
            let decide_cli::Said(out, err, code) = decide_cli::run(rest, &raw);
            (out, err, code)
        }
        [sub @ ("stop" | "guard"), rest @ ..] => {
            let mut raw = String::new();
            if rest.first() != Some(&"--probe") { let _ = std::io::stdin().read_to_string(&mut raw); }
            let decide_cli::Said(out, err, code) = flow_cli::run(sub, rest, &raw);
            (out, err, code)
        }
        _ => (String::new(), "usage: rt-kit --version | rt-kit dispatch --probe | rt-kit dispatch <event> | rt-kit decide --probe | rt-kit stop --probe | rt-kit guard --probe\n".into(), 2),
    };
    print!("{out}");
    eprint!("{err}");
    let _ = std::io::stdout().flush();
    ExitCode::from(u8::try_from(code).unwrap_or(1))
}
