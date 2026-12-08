//! The native engine of `@rt-tools/agent-kit`: its version, and the dispatcher of agent events.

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
            if std::env::var("RT_KIT_TEST").as_deref() == Ok("1") && std::env::var_os("RT_KIT_PANIC").is_some() {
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
