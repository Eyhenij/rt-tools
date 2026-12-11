# The dispatcher runs in the binary and spends no more than 0.02 s of its own on an event

**Status:** in force · **Revision:** 2026-12-11 · **Scenario prefix:** `SC-AK`
**Depends on:** `dispatch` — the answers and refusals of the dispatcher; `rust-binary` — the binary,
its build and its layout
**Laws:** `verifiability`, `work-conduct`, `delivery`
**Procedures:** none

## Why

The shell dispatcher reads the declaration lines of every file of the hooks directory with one `sed`
per file on every event, parses the input with `jq`, probes node, `jq` and perl anew and asks git up
to four times. That alone costs about 0.6 s per event before the first branch runs: 0.60–1.12 s for
five runs of a tool call no narrow branch stands on, measured on 07.12. The owner pays it on every
tool call and every end of a turn. The agreement removes that cost at its cause: the dispatcher moves
into the binary `rt-kit`, reads the input once, and keeps the map of branches and the results of its
probes between events instead of building them anew. Source: the owner's word in RT-3988
«переписывать движок кита на что-то более быстрое, типа раста или любую другую альтернативу, так,
чтобы проверки и команды запускались максимально быстро», point B2 and the section «Как измеряется»
of `docs/plans/fast-kit-engine.md`.

What a branch judges, and how fast a branch that stays a shell or node script runs, the agreement
does not touch: tasks 3–11 of the epic move the branches.

## Terminology

- **The entry** — `.claude/hooks/dispatch.sh`, the file the settings of the agent call with the name
  of the event. After this agreement it checks the binary and hands the event over.
- **A branch** — a `*.sh` file of the hooks directory with at least one `# rt-hook:` line, as the
  domain spec `dispatch` defines it.
- **The map of branches** — for every branch: its event declarations, its call samples, its declared
  limit, its place at the start and its command line.
- **The sign of the directory** — for every `*.sh` file of the hooks directory: its name, size,
  change time in nanoseconds and inode; and the change time of the directory itself.
- **The probe store** — the stored results of the probes of node, `jq`, perl and of the locale.
- **The command line of a branch** — the header line `# rt-hook-command: <command>[, <command>…]`.
  A command is one word or several, such as `git push`; commands are separated by a comma and a space.
- **The overhead of the dispatcher** — the time of an event minus the time of its branches, each
  branch counted from the start of its limiter to its exit.
- **A stand-in program** — an executable named `node`, `jq` or `sed`, put first in `PATH` by the
  measurement, that records its start and runs the real program.

### What it is called in the interface

There is no interface: the agent gets the same answers and refusals as before, and the owner sees the
lines of `pnpm run check:kit-speed`.

## Rules

### The entry and the binary

- **The entry probes the binary by one start of `rt-kit dispatch --probe` and then runs
  `rt-kit dispatch <event>` in its own place, with the input stream untouched.** The settings of the
  agent keep calling the entry, and no record of the settings changes.
- **A binary that does not answer the probe counts as no runnable binary.** A binary of task 1 laid
  before an upgrade of the package knows `--version` and nothing else; it gets the refusal of task 1,
  not a silent pass.
- **With no runnable binary, the entry refuses as task 1 agreed, word for word.** It may read the
  input then, to let the install command and the way out of a merge pass. Scenarios SC-AK-2507,
  SC-AK-2508 and SC-AK-2509 stay green unedited.
- **`binary.sh` stays the helper of the entry, and an unusable `binary.sh` is refused as today:**
  the words about the file `binary.sh` next to the dispatcher.
- **With a runnable binary, the entry reads nothing of the input and starts no program besides the
  binary.**
- **A panic of the binary is caught by the binary itself and is never a silent pass.** A tool call,
  the permission window and the end of a helper's turn are refused, naming `rt-kit dispatch`, its
  version and the message of the panic, with the two moves of every refusal. On the end of a turn the
  binary writes «движок упал: rt-kit dispatch panicked — <message>» to the journal and releases the
  turn. Any other event is told what went unjudged.

### What stays word for word

- **Every answer, refusal, limit, journal line and exit code of the dispatcher stays as the domain spec
  `dispatch` states it, except what left with the shell dispatcher below.** The scenarios of the dispatcher and
  of the suites named under the measure pass on the binary with their expected answers unedited.
- **The refusals come in today's order.** No event or an empty input — exit 0. Then the way out of a
  merge passes when anything below would refuse. Then: probes that spent the record, naming its
  `timeout`; commands not found or running no code; `time-limit.sh` unusable; `facts.sh` unusable; a
  pin older than 18; a node that does not serve. Then per branch, in the order of the map: past its
  limit; failed; refused by a decision under the code 0. The one change of order: no runnable binary
  is now refused first, by the entry, because nothing else is probed without it.
- **A failed branch on the end of a turn releases it with «движок упал: <file> exited <code>» in the
  journal; on the end of a helper's turn it refuses like a tool call.** Only `Stop` releases.
- **The code 2 appears exactly where it appears today:** a refusal with no usable writer of the answer
  in `time-limit.sh`, and the code of a branch that returned 2. Every other refusal of the dispatcher
  leaves with 0 and a decision in the output; a failed branch leaves with its own code, its text on
  both streams.
- **The input is read once, and the branches get the same environment as today.**
  - `RT_HOOK_TOOL`, `RT_HOOK_CMD`, `RT_HOOK_FILE`, `RT_HOOK_CWD`, `RT_HOOK_SOURCE` — the tool name, the
    command line, the edit path, the working directory and the kind of the start;
  - `RT_HOOK_PARSED=1`;
  - `RT_HOOK_INPUT` — the input whole; it and `RT_HOOK_CMD` are left out of an input over 30 000
    characters, counted as code points, not bytes;
  - `LC_ALL` — set by the rules of `utf8.sh`: kept when the locale already names UTF-8, else the first
    of `C.UTF-8`, `en_US.UTF-8`, `ru_RU.UTF-8` the machine has, else not set;
  - `PATH` — with the directory of the nvm node put first when the node of `PATH` does not serve;
  - `RT_LIMIT_GRACE` — passed through as it came; the limiter of a branch halves it for what runs
    inside, as `rt_limited` does.
  Every branch gets the whole input on its stream.
- **The streams of a branch are files in a temporary directory of the event, removed on exit.** After
  each branch the directory must still take four bytes for a character of its answer and 4 KB more.
  With no temporary directory, or an answer cut by a full disk, the action is refused with today's
  words about `TMPDIR`. A process a branch left behind does not hold the dispatcher. Only the user
  reads the directory, as `mktemp -d` gave: the input holds commands and file text.
- **A single answer keeps its text and its trailing line breaks fold into one,** as today; several
  answers join into one object by the rules of the domain spec.
- **The dispatcher asks git at most once per event and reads `.git` only through git.** The
  `timeout` of the record is read from the settings on every event, so an edit of the settings acts on
  the next event.
- **On an event whose map and probes are stored, the dispatcher starts no node, `jq` or `sed`.** The
  parse of the input, the reading of the map, the check of a refusal decision and the joining of the
  answers happen in the binary.

### The probe store

- **node, `jq`, perl and the files the branches load are still refused with today's words when
  unusable.**
- **A stored probe result holds only while its key is the same.** The key is the path the command
  resolves to through symlinks, the size and change time of that file, the content of `.nvmrc` at the
  strict root and the chosen nvm directory. A change of any of them probes again on the same event.
- **A failed probe and a probe past its limit are never stored.** The next event probes again.
- **Every session start probes anew.**
- **A branch that exits with 127 drops the stored node result.** The next event probes node again.
- **The nvm node the dispatcher chose reaches the branches by `PATH`.**

### The map of branches

- **Only `*.sh` files with a `# rt-hook:` line enter the map.** A file of another kind with the same
  line is not called, as today.
- **The map is rebuilt on the event that finds the sign of the directory changed.** The change time
  of the directory is the quick check; the sign of the files decides. A branch added after the install,
  by the package or by the tree's hand, is called on the next event its declaration matches; an edited
  declaration acts on the next event; a removed file is never called; a file put back with its old
  change time is caught by its inode or size.
- **The map reads the lines the shell dispatcher read.** Every `# rt-hook:` line of a file, its
  `# rt-hook-timeout:` and its `# rt-start:` give the same branches, limits and start order as before.
- **A call sample is a POSIX extended regular expression matched against the whole subject.** The
  subject is the tool name, or the kind of the start where there is none. A sample that is not a valid
  expression matches nothing, and the branch is not called, as in bash today.
- **A map that cannot be read, does not parse or was written by another version of the binary is
  rebuilt, never trusted.** Removing the map changes no answer: it costs one rebuild.
- **A stored map is replaced whole by a rename, never written in place.** Two sessions rebuilding at
  once never let an event read a half-written map.
- **A map or probe store that cannot be written does not stop the event.** The event is dispatched
  from what was built in memory, and the next event builds it again.
- **A store directory is trusted only when it is the user's own and closed to others.** The map names
  the files the binary runs, and a map planted in a shared temporary directory would run any file.
  A directory of the user's own left open is closed; one of another user is never read or written.

### The command line of a branch

- **The command line filters only `PreToolUse` and `PermissionRequest` on `Bash`.** On any other event
  or tool the branch is called as its call sample says.
- **A branch with the line is skipped only when none of its commands appears anywhere in the command
  text.** The text and the command are compared with runs of whitespace folded to one space, as a
  sequence of whole words: `git push` appears in `cd x && git   push origin`, not in `git pushx`.
  A command that appears anywhere, in a chain, a subshell or a quoted string, calls the branch. Its
  program is found by its name or the last part of a path, and the rest of its words may stand
  anywhere after it: `git -C "my dir" push`, `/usr/bin/git -c k=v push` and `cd x;git push` all call
  a branch of `git push`.
- **A branch without the line is called on any command, as today.** Several lines of one file add up,
  and a line naming no command counts as no line.

### Measuring the speed of the kit

- **`pnpm run check:kit-speed` measures this tree's laid entry and binary.** An event is run once
  unmeasured, then five times; its time is the median of the five, with the input of the event on the
  stream.
- **The overhead of the dispatcher is a row of its own, and it is the sign of this task: no more than
  0.02 s.** The binary writes the start and exit time of every branch to the file named by
  `RT_KIT_SPEED_LOG` when it is set, and the command subtracts them from the event.
- **On a machine whose load average of the last minute is not below the number of its logical cores,
  the measurement of time is red and names the load and the number of cores.** No time is judged on
  such a machine, and the measurement is never skipped in silence.
- **The thresholds stand in the threshold file of the command from the first day, as the epic plan
  writes them, and the command never rewrites them.** It has no mode that writes the file; a
  threshold changes only by a hand edit under a plan the owner approved.
- **`--row <id>`, given once or more, judges the named rows only.** With no `--row` every row is
  judged. A row not measured is printed as not measured, and a run that judges it never exits 0.
- **The two rows of the hook suites' times read the last recorded run of the suite with its time
  stamp.** With no recorded run the row is not measured. The command never runs a suite.
- **`--count` only counts the node, `jq` and `sed` processes of an event, through stand-in programs in
  `PATH`, and ignores the load.**
- **The push set runs `check:kit-speed --count` over the dispatcher alone, with the threshold 0.** The
  event goes over branches that start nothing, with the map and probes stored. The probes a session
  start runs anew are what SC-AK-2531 asks, not an overhead: the command prints their number apart
  and does not judge it. The count over the tree's own branches is printed against the epic row as the sign of the milestone and holds no push.
  `check:all` does not call the command.

### The suites

- **The suites of the package run against a real binary.** `tests/lib.sh` builds it once per run with
  `${CARGO:-$HOME/.cargo/bin/cargo}` and names it by `RT_KIT_BIN`; a fixture that needs a stub sets its
  own. The pipeline of a request gets Rust from this task.
- **A full run of the suites hands them the binary built once.** `run.sh` builds it before the first
  suite and names it by `KIT_SUITES_BIN`; a suite called by itself, a copy of the package in another
  directory and a path with no file behind it build their own.
- **The suite that went longest last time starts first.** The seconds of every suite are kept under
  `rt-kit-suites` of the temporary directory, and the output keeps the former order. Where `git` is the
  wrapper of macOS, the suites get the program it would start.
- **A suite that mostly sleeps through the time limits it checks takes no place of the run.** It is
  marked by the line `# rt-suite-waits: <reason>` and starts at once, beside the places.
- **A suite that runs inside another is not run again beside it.** It names its elder by the line
  `# rt-suite-part-of: <suite>`; where the elder is not picked, the part runs by itself.
- **The shared files of the hooks start no program for what the shell does itself.** The value of an
  observation is cleaned by the shell, and a key the tree config does not name is answered without `jq`.

### What left with the shell dispatcher

- **The shell body of the dispatcher and `answers.sh` leave the package.** The refusal over an
  unusable `answers.sh` is removed. `answers.sh` joins the list of retired names: `sync` names it once
  in a consumer tree, and the tree removes the file.
- **The functions of `time-limit.sh` that only the shell dispatcher reached leave it, with no second
  copy:** `rt_watched`, `rt_probe_run`, `rt_probe_limit_of`, `rt_record_limit`, `rt_record_room`,
  `rt_branch_variable`, `rt_branch_limit`, `rt_branch_run`, `rt_window_deny`. The refusal over a
  `time-limit.sh` that lacks one of them is removed. What branches still source — `rt_runs`,
  `rt_limited`, `rt_limit_of`, `rt_limit_refused`, `rt_refusal_journal`, `rt_refusal_answer` — stays
  and is still checked: a `time-limit.sh` without one of them is refused with today's words.
- **The refusals about a `jq` that hangs on the input or on the answer of a branch are removed.** The
  binary runs no `jq` of its own.
- **The scenarios SC-AK-2042, SC-AK-2067 and SC-AK-2070 of the domain spec keep their numbers and
  lost the clauses about `answers.sh`, the retired functions and a hung `jq`, with their test
  titles.** No scenario is wholly retired, so no number is left empty.

## What is out of scope

- What each branch judges, and the time of the branches that stay shell or node scripts: tasks 3–11.
- A binary ended by a signal from outside: the entry has handed its place to the binary and sees no
  code, the same as the app ending the dispatcher at the limit of its record.
- A process started by an absolute path, or by a node the dispatcher took from nvm past `PATH`: a
  stand-in in `PATH` does not see it.
- A command that stops running code while its file, its path and the pin stay the same: it passes
  until the next session start or a branch's exit 127.
- The time of the kit on a consumer's machine: only a release of the package shows it.
- The order of the branches inside an event other than the start: `Q-D-1` of the domain spec.
- Windows and platforms other than the four of task 1.

## Contract

- `rt-kit dispatch --probe` — reads no input, prints `rt-kit dispatch` and exits 0. The binary of
  task 1 refuses this call, so the entry tells it from a dispatcher.
- `rt-kit dispatch <event>` — the input on the stream; the answer and the exit code are the ones the
  domain spec `dispatch` names for the dispatcher.
- `RT_KIT_BIN` — names the binary the entry and the measurement use instead of the laid one.
- `RT_KIT_SPEED_LOG` — a file path; when set, the binary appends the start and exit time of every
  branch of the event.
- `RT_KIT_LOAD`, `RT_KIT_CORES` — the load and the core count the measurement takes instead of the
  machine's; honoured only with `RT_KIT_TEST` set.
- `pnpm run check:kit-speed [--row <id>]… [--count]` — exit 0 when every judged row is measured and
  within its threshold; otherwise non-zero, naming the rows. A loaded machine is a named red line for
  every time row.

### Refusal codes

Not applicable: a refusal is the text of the hook, and the code 2 stands where today's spec puts it.

## Data

- **The map of branches and the probe store** — in `.claude/rt-kit/cache/`, outside history: `sync`
  writes the line `.claude/rt-kit/cache/` into the tree's `.gitignore` once. Their loss costs one
  rebuild and changes no answer; a copy where the directory cannot be written rebuilds them in memory
  on every event.
- **The temporary directory of an event** — the input and the streams of its branches, removed when
  the dispatcher exits.
- **The threshold file of `check:kit-speed`** — in history, the eight rows of the epic table with their
  thresholds.

## Screens and states

Not applicable: the harness of the agent has no screens.

## Cross-cutting requirements

### Locales

The dispatcher's refusals stay in the language of the rules layer, and the journal lines «движок
упал» stay as they are. The new refusal over a panic and the lines of `check:kit-speed` are in the
language of the rules layer.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

Several sessions on one working copy share one map and one probe store; several working copies on
one machine each keep their own.

## Decisions

- **The entry stays a shell file that probes the binary and hands the event over.** Rejected: calling
  the binary from the settings directly — with no binary the hooks would fail silently instead of
  refusing.
- **The entry hands over its place rather than waiting for the binary.** A waiting shell would cost
  every event to catch only a kill from outside, which the app's own limit already leaves out.
- **The map is rebuilt by the sign of the directory, not written by `sync`.** Rejected: building it at
  `sync` — a branch the tree adds by hand would never reach it. Inodes and sizes join names and times
  because a copy or an archive can restore an old change time.
- **The command line lives in the header of the branch.** Rejected: a list in the map of the package —
  a branch of the tree could not set it. A doubt about the parts of a call calls the branch: a skipped
  branch is an unjudged push, a called one costs milliseconds.
- **The probes are stored, not run on every event.** The start of node alone is 0.04–0.05 s, twice the
  overhead the task allows. Rejected: dropping the probes — the branches still run on node, `jq` and
  perl. The price is named under the scope.
- **The push set judges the processes of the dispatcher alone** — the owner's word of 07.12. A count
  over the whole event is red until task 11 and would hold every push.
- **The refusals over files and functions only the shell dispatcher used are removed, not kept in the
  binary.** The refusal over `answers.sh` goes by the owner's word of 07.12; the refusals over the
  retired functions of `time-limit.sh` and over a hung `jq` are the executor's decision by the same
  reason: the grill put the parse of the input and the joining of the answers into the binary.
- **`--row`, `--count` and the read suite rows.** The command stays red until the milestone over the
  whole table, so a task asks its own row; the suites take minutes and are not rerun by a measurement.

## Open questions

None.

## Scenarios

The scenarios SC-AK-2511 to SC-AK-2532, SC-AK-2437 to SC-AK-2452, SC-AK-2713, SC-AK-2714, SC-AK-2716
and SC-AK-2717 lie in `scenarios.md` next to it.

## Measure

- The sign of the task: the overhead row of `pnpm run check:kit-speed --row` on this machine without
  load — no more than 0.02 s; the base is 0.6 s.
- These suites pass on the binary with no expected answer edited beyond the retired clauses:
  `dispatch`, `hooks-silent-pass`, `hooks-time-limit`, `hooks-broken-command`, `hooks-branch-limit`,
  `hooks-kind`, `binary`, `turn-exit-guard`, `turn-exit-guard-foreign`, `turn-exit-guard-night`,
  `turn-exit-guard-stop`, `turn-exit-guard-wait`, `browser-guard-drivers`, `night-permission-guard`,
  `night-ask-guard`, `start-output`, `record-count`, `turn-capped-notice` and `plan-proof`.

## History of changes

- 2026-12-11 — a full run of the suites took 698 s against the limit of 540 s for one check of a step:
  the binary was asked of cargo at every sourcing, and fifteen suites ran twice (RT-3923).
- 2026-12-07 — in force with RT-3999: merged as the subdomain `dispatch-binary`; the probe answers
  `rt-kit dispatch`; the count of `--count` prints the probes of a session start apart.
- 2026-12-07 — proposed by RT-3999; revised after the review: the probe of the entry, the panic, the
  probe store, the environment, the map sign, the command line, the measurement flags, the suites and
  the amendment of the dispatch spec.
