//! The native engine of `@rt-tools/agent-kit`: for now it answers its version, the checks move in later.

use std::process::ExitCode;

/// The answer to the arguments: the line to print and the exit code.
fn answer(args: &[String]) -> (String, u8) {
    match args.first().map(String::as_str) {
        Some("--version") | Some("-V") => (format!("rt-kit {}", env!("CARGO_PKG_VERSION")), 0),
        _ => ("usage: rt-kit --version".to_string(), 2),
    }
}

fn main() -> ExitCode {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let (line, code) = answer(&args);
    if code == 0 { println!("{line}") } else { eprintln!("{line}") }
    ExitCode::from(code)
}

#[cfg(test)]
mod tests {
    use super::answer;

    #[test]
    fn version_names_the_package_version() {
        assert_eq!(answer(&["--version".into()]), (format!("rt-kit {}", env!("CARGO_PKG_VERSION")), 0));
    }

    #[test]
    fn anything_else_is_refused_with_the_usage() {
        assert_eq!(answer(&[]).1, 2);
        assert_eq!(answer(&["check".into()]).1, 2);
    }
}
