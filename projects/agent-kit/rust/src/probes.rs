//! The probes of node, `jq`, perl and the locale, and the store that keeps what passed between events.

use serde_json::{Value, json};
use std::{io::Read, path::{Path, PathBuf}, process::{Command, Stdio}, sync::mpsc, time::Duration};
use std::os::unix::{fs::MetadataExt, process::CommandExt};

unsafe extern "C" {
    fn kill(pid: i32, sig: i32) -> i32;
}

/// A pin of `.nvmrc` under this version is refused: the checks of the hooks do not run on it.
pub const PIN_FLOOR: &str = "18";

/// The first executable file of the name in `PATH`, as `command -v` finds it.
pub fn which(name: &str, path: &str) -> Option<PathBuf> {
    path.split(':').map(|d| Path::new(if d.is_empty() { "." } else { d }).join(name)).find(|p| {
        std::fs::metadata(p).is_ok_and(|m| m.is_file() && m.mode() & 0o111 != 0)
    })
}

/// Runs a command with no input under a limit, the process group killed past it: the code (124
/// past the limit) and what it printed.
pub fn limited(program: &Path, args: &[&str], limit: u64, path: &str) -> (i32, String) {
    let mut command = Command::new(program);
    // `RT_KIT_PROBE` marks the start as a probe for the count of `check:kit-speed`.
    command.args(args).env("PATH", path).env("RT_KIT_PROBE", "1").stdin(Stdio::null()).stdout(Stdio::piped()).stderr(Stdio::null()).process_group(0);
    let Ok(mut child) = command.spawn() else { return (127, String::new()) };
    let group = child.id() as i32;
    let mut out = child.stdout.take();
    let (tx, rx) = mpsc::channel();
    std::thread::spawn(move || {
        let mut said = String::new();
        if let Some(o) = out.as_mut() {
            let _ = o.read_to_string(&mut said);
        }
        let code = child.wait().ok().and_then(|s| s.code()).unwrap_or(1);
        let _ = tx.send((code, said));
    });
    rx.recv_timeout(Duration::from_secs(limit)).unwrap_or_else(|_| {
        // SAFETY: a signal to the process group the probe was started in.
        unsafe { kill(-group, 9) };
        (124, String::new())
    })
}

/// Whether node, `jq` or perl at the path runs code: its answer (node gives its version), else the
/// code — 124 past the limit, 1 otherwise.
pub fn starts(found: &Path, limit: u64, path: &str) -> Result<String, i32> {
    let name = found.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
    let args: &[&str] = match name.as_str() {
        "node" => &["-e", "process.stdout.write(\"rt \" + process.versions.node)"],
        "jq" => &["-nr", "\"rt \\(1 + 1)\""],
        "perl" => &["-e", "print \"rt \", 1 + 1"],
        _ => return Err(1),
    };
    match limited(found, args, limit, path) {
        (124, _) => Err(124),
        (0, said) => said.trim_end_matches('\n').strip_prefix("rt ").filter(|v| v.starts_with(|c: char| c.is_ascii_digit())).map(String::from).ok_or(1),
        _ => Err(1),
    }
}

/// The version `.nvmrc` of the root pins, without the `v`; an alias or no file gives nothing.
pub fn pin(root: &Path) -> Option<String> {
    let text = std::fs::read(root.join(".nvmrc")).ok()?;
    let text = String::from_utf8_lossy(&text);
    let text = text.strip_prefix('\u{feff}').unwrap_or(&text);
    let line = text.lines().map(|l| l.split('#').next().unwrap_or("").split_whitespace().collect::<String>()).find(|l| !l.is_empty())?;
    let pin = line.strip_prefix('v').unwrap_or(&line).to_string();
    let valid = pin.chars().all(|c| c.is_ascii_digit() || c == '.') && !pin.starts_with('.') && !pin.ends_with('.') && !pin.contains("..");
    valid.then_some(pin)
}

/// Whether version `a` is not lower than `b`, part by part as numbers.
pub fn at_least(a: &str, b: &str) -> bool {
    let part = |v: &str, i: usize| v.split('.').nth(i).and_then(|p| p.parse::<u64>().ok()).unwrap_or(0);
    let n = a.split('.').count().max(b.split('.').count());
    (0..n).map(|i| part(a, i).cmp(&part(b, i))).find(|o| o.is_ne()).is_none_or(|o| o.is_gt())
}

pub fn pin_old(pin: Option<&str>) -> bool {
    pin.is_some_and(|p| !at_least(p, PIN_FLOOR))
}

/// Whether node `have` serves the pin: the version itself, any under a major or a major and a
/// minor, for a full version a newer one of the same major too.
pub fn serves(have: &str, pin: &str) -> bool {
    if have == pin || have.starts_with(&format!("{pin}.")) {
        return true;
    }
    pin.split('.').count() >= 3 && have.split('.').next() == pin.split('.').next() && at_least(have, pin)
}

/// The nvm directory: `NVM_DIR`, else `~/.nvm`.
pub fn nvm_home() -> String {
    std::env::var("NVM_DIR").ok().filter(|d| !d.is_empty()).unwrap_or_else(|| format!("{}/.nvm", std::env::var("HOME").unwrap_or_default()))
}

/// The versions installed under nvm with an executable node, the highest first.
pub fn installed() -> Vec<String> {
    let base = PathBuf::from(nvm_home()).join("versions/node");
    let mut versions: Vec<String> = std::fs::read_dir(&base)
        .map(|it| it.flatten().filter_map(|e| e.file_name().to_string_lossy().strip_prefix('v').map(String::from)).collect())
        .unwrap_or_default();
    versions.retain(|v| !v.is_empty() && v.split('.').all(|p| !p.is_empty() && p.chars().all(|c| c.is_ascii_digit())));
    versions.retain(|v| which("node", &base.join(format!("v{v}/bin")).to_string_lossy()).is_some());
    versions.sort_by(|a, b| if at_least(a, b) && a != b { std::cmp::Ordering::Less } else if a == b { std::cmp::Ordering::Equal } else { std::cmp::Ordering::Greater });
    versions
}

/// The highest installed version that serves the pin, with no pin one of `floor` or newer.
pub fn installed_serving(pin: Option<&str>, floor: &str) -> Option<String> {
    installed().into_iter().find(|v| match pin { Some(p) => serves(v, p), None => at_least(v, floor) })
}

fn bin_of(version: &str) -> PathBuf {
    PathBuf::from(nvm_home()).join(format!("versions/node/v{version}/bin"))
}

/// The limit of the next probe: what is left of the record for the probes of one event share it.
pub type Limit<'a> = &'a dyn Fn() -> u64;

/// `starts` under what is left; with nothing left the probe is not started and counts as past it.
fn starts_in(found: &Path, limit: Limit, path: &str) -> Result<String, i32> {
    match limit() {
        0 => Err(124),
        l => starts(found, l, path),
    }
}

/// The bin directory of the pinned node under nvm that runs code.
pub fn pinned_dir(root: &Path, limit: Limit, path: &str) -> Option<PathBuf> {
    let pin = pin(root)?;
    let runs = |v: &str| starts_in(&bin_of(v).join("node"), limit, path).is_ok();
    if bin_of(&pin).join("node").is_file() && runs(&pin) {
        return Some(bin_of(&pin));
    }
    installed().into_iter().find(|v| serves(v, &pin) && runs(v)).map(|v| bin_of(&v))
}

/// The bin directory of the highest node under nvm that runs code and is not lower than `floor`.
pub fn newest_dir(floor: &str, limit: Limit, path: &str) -> Option<PathBuf> {
    installed().into_iter().take_while(|v| at_least(v, floor)).find(|v| starts_in(&bin_of(v).join("node"), limit, path).is_ok()).map(|v| bin_of(&v))
}

/// The node of the event: `Ok` with the nvm directory to put first in `PATH`, or `None` when the
/// node of `PATH` serves; `Err` with the code and the answer of the node of `PATH` when none serves.
/// The pin of the strict root judges; with none, the floor, and the pins of the other roots help:
/// they are asked only when the node of `PATH` does not serve, as one of them costs a start of git.
pub fn node(strict: &Path, roots: &dyn Fn() -> Vec<PathBuf>, floor: &str, (limit, probe): (Limit, u64), path: &str, store: &mut Store) -> Result<Option<PathBuf>, (i32, String)> {
    let pinned = pin(strict);
    if pin_old(pinned.as_deref()) {
        return Err((1, String::new()));
    }
    let own = which("node", path);
    let nvmrc = std::fs::read(strict.join(".nvmrc")).ok().map(|b| String::from_utf8_lossy(&b).into_owned());
    let key = |dir: &Value| json!([own.as_deref().map(file_key), nvmrc, nvm_home(), probe, dir, dir.as_str().map(|d| file_key(&Path::new(d).join("node")))]);
    if let Some(entry) = store.entries.get("node").cloned() {
        if entry["key"] == key(&entry["value"]) {
            return Ok(entry["value"].as_str().map(PathBuf::from));
        }
    }
    let said = own.as_deref().map_or(Err(1), |n| starts_in(n, limit, path));
    let fits = |have: &str| pinned.as_deref().map_or_else(|| at_least(have, floor), |p| serves(have, p));
    let chosen = match &said {
        Ok(have) if fits(have) => None,
        _ if pinned.is_some() => Some(pinned_dir(strict, limit, path).ok_or(())),
        _ => Some(roots().iter().filter_map(|r| pinned_dir(r, limit, path))
            .find(|d| d.parent().and_then(|v| v.file_name()).and_then(|v| v.to_string_lossy().strip_prefix('v').map(|v| at_least(v, floor))).unwrap_or(false))
            .or_else(|| newest_dir(floor, limit, path)).ok_or(())),
    };
    let dir = match chosen {
        None => None,
        Some(Ok(dir)) => Some(dir),
        Some(Err(())) => return Err(said.map_or_else(|c| (c, String::new()), |h| (0, h))),
    };
    let value = json!(dir);
    store.put("node", key(&value), value);
    Ok(dir)
}

/// The locale of the branches by the rules of `utf8.sh`: kept when it names UTF-8, else the first
/// of three the machine has; `None` leaves it as it is.
pub fn locale(store: &mut Store) -> Option<String> {
    let named = ["LC_ALL", "LC_CTYPE", "LANG"].iter().filter_map(|v| std::env::var(v).ok()).find(|v| !v.is_empty()).unwrap_or_default();
    if ["UTF-8", "utf-8", "UTF8", "utf8"].iter().any(|u| named.contains(u)) {
        return None;
    }
    if let Some(found) = store.get("locale", &json!(named)) {
        return found.as_str().map(String::from);
    }
    let out = Command::new("locale").arg("-a").stderr(Stdio::null()).output().ok()?;
    let available = String::from_utf8_lossy(&out.stdout).into_owned();
    let found = ["C.UTF-8", "en_US.UTF-8", "ru_RU.UTF-8"].into_iter().find(|c| available.lines().any(|l| l == *c)).map(String::from);
    store.put("locale", json!(named), json!(found));
    found
}

/// The key of a command file: the path it resolves to, its size and its change time.
pub fn file_key(found: &Path) -> Value {
    let real = std::fs::canonicalize(found).unwrap_or_else(|_| found.to_path_buf());
    let meta = std::fs::metadata(&real).ok();
    json!([real, meta.as_ref().map(|m| m.size()), meta.as_ref().map(|m| [m.mtime(), m.mtime_nsec()])])
}

/// The results of the probes kept between events, each under the key it was taken with.
pub struct Store {
    file: PathBuf,
    entries: serde_json::Map<String, Value>,
    changed: bool,
}

const VERSION: &str = concat!("rt-kit probes 1 ", env!("CARGO_PKG_VERSION"));

impl Store {
    /// The stored probes; a start of a session, a store of another binary or one that does not read
    /// starts empty.
    pub fn load(cache: &Path, fresh: bool) -> Store {
        let file = cache.join("probes.json");
        let stored = if fresh || !crate::hook_map::private(cache) { None } else { std::fs::read(&file).ok().and_then(|b| serde_json::from_slice::<Value>(&b).ok()) };
        let entries = stored.filter(|v| v["version"] == VERSION).and_then(|v| v["entries"].as_object().cloned()).unwrap_or_default();
        Store { file, entries, changed: fresh }
    }

    pub fn get(&self, name: &str, key: &Value) -> Option<Value> {
        let entry = self.entries.get(name)?;
        (entry["key"] == *key).then(|| entry["value"].clone())
    }

    pub fn put(&mut self, name: &str, key: Value, value: Value) {
        self.entries.insert(name.into(), json!({"key": key, "value": value}));
        self.changed = true;
    }

    pub fn drop_entry(&mut self, name: &str) {
        self.changed |= self.entries.shift_remove(name).is_some();
    }

    /// Writes the store whole by a rename; a store that cannot be written is left in memory.
    pub fn save(&mut self) {
        if self.changed {
            crate::hook_map::replace(&self.file, &json!({"version": VERSION, "entries": self.entries}).to_string());
            self.changed = false;
        }
    }
}

#[cfg(test)]
#[path = "probes_tests.rs"]
mod tests;
