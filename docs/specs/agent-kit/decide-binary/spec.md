# The decider and the engine subcommands `stop` and `guard` run in the binary

**Status:** in force · **Revision:** 2026-12-08 · **Scenario prefix:** `SC-AK`
**Depends on:** `dispatch-binary` — the binary, the entry and `check:kit-speed`; `decision-table` — the
table, its rows and its walk
**Laws:** `verifiability`, `work-conduct`, `delivery`
**Procedures:** none

## Why

Every guard that decides through the table asks the decider, and every check of the course of work
asks the engine. Each such question starts node and a dozen `jq`: an allowed call costs 7 `jq`, 1 git
and 1 node in `rt_decide`; a refusal about 17 `jq`, 5 git, 1–3 node and 15 small programs. The decider
reads and parses the whole table of 4.1 MB on every call. A start of node alone is 0.04–0.05 s, the
whole budget of an event in the epic plan; 42 hooks call the decider, and `skill-gate-start.sh` reaches
it as a sourced file. The agreement removes that
cost at its cause: the decider with its call from a hook, and the engine subcommands `stop` and
`guard`, move into the binary `rt-kit`, so a question to them starts no node, `jq` or `sed`. Source:
the owner's word in RT-3988 «переписывать движок кита на что-то более быстрое, типа раста или любую
другую альтернативу, так, чтобы проверки и команды запускались максимально быстро», point B3 of
`docs/plans/fast-kit-engine.md` and the owner's choice «Без verdict» in the grill of RT-4000. What a
guard judges does not change: every answer stays word for word.

## Terminology

- **The decider** — the program that takes a hook, an action, the facts and the params and answers
  by the decision table: the decision, the named move, the text and whether the closing words follow.
  Today `decide.mjs` with `action-of.mjs`.
- **The call of the decider** — one run of `rt_decide` in `decide.sh` from its start to its return:
  the parse of the hook input, the branch, the query, the decision and the form of the answer.
- **The record of a refusal** — the guard note `rt_guard_note` and the hook's own observation named
  by `RT_DECIDE_NOTE`, written on a refusal and on a question.
- **The night of the engine** — the answer of `task-flow-script.mjs night-call`: whether a night runs
  and its list and end.
- **The state-line edit** — an edit of the progress that moves its state line; the guard judges it
  against the state the engine measures over every measure.
- **A stand-in program** — as in `dispatch-binary`: an executable named `node`, `jq`, `sed` or `git`,
  first in `PATH`, that records its start and runs the real program.
- **A hand-off** — the binary runs the node engine's subcommand whole and prints its answer and exit
  code word for word.

### What it is called in the interface

There is no interface: the agent gets the same refusals, questions and turn holds as before.

## Rules

### What moves and what stays

- **The decider, its call from a hook, and the subcommands `stop` and `guard` run in the binary
  `rt-kit`.** `rt_decide` stays the one function every hook calls, and it starts the binary once per
  decision; twice only when a question before a call is asked again with the night.
- **No hook's call of `rt_decide` changes.** The arguments `<hook> <action> <facts> [params] [event]
  [input]`, the action forms `?<action>` and `<class>><action>`, the variables `RT_DECIDE_NIGHT`,
  `RT_DECIDE_NOTE` and `RT_GUARD_NAME` keep their meaning.
- **Four paths stay where they run today, each until the task named:**
  - the record of a refusal — `guard-note.sh`, `observe.sh` and the observation `RT_DECIDE_NOTE` names —
    a shell helper, written on every refusal and question with the same event, name, rule and session;
    it moves with the rest of the engine the hooks call, RT-4008;
  - the night of the engine on a question before a call — node, RT-4008;
  - the state-line edit and the judgement of a plan write, `flow-plan.mjs written` — node, RT-4008 with
    the measures and `plan-check`;
  - the numbers of the window past the stop threshold, `rt_fact_window_params` from the tree profile —
    shell, with no task named yet. The binary reads the facts and the shell asks for the numbers only
    when the binary says `window_over_stop` is `yes`, so an allowed call never reads them.
- **`decide.mjs` and `action-of.mjs` stay in the package as the library of the table's walk.** No second
  unchecked copy: the lasting parity keeps them equal to the binary until RT-4010 takes the walk.
- **`verdict` does not move:** RT-4008 takes it with its measures, sources and GitHub.

### Finding the binary

- **`decide.sh`, `conscience-guard.sh`, `flow-step-guard.sh` and the hooks of git find the binary in
  this order:** `RT_KIT_BIN`; else `<hooks dir>/../rt-kit/bin/rt-kit`, the laid tree; else
  `${CLAUDE_PROJECT_DIR}/.claude/rt-kit/bin/rt-kit`, the root of the dispatcher.
- **A binary is used only when it answers `rt-kit <subcommand> --probe` with `rt-kit <subcommand>`.**
  The marker per binary path and subcommand, under the cache of the hooks' root, is trusted while
  newer than the binary. The probe exits 0 within `RT_KIT_PROBE_LIMIT` whole seconds, 10 by default.
  A usage line or no start (126, 127, no output) at any start of a call runs today's node program
  and drops the marker.
- **With no binary that answers, the caller runs today's node program exactly as today:** `decide.mjs`,
  `task-flow-script.mjs stop`, `task-flow-script.mjs guard`. A missing binary is never a silent pass.

### Every answer stays word for word

- **The decider answers as `decide.mjs` answers today, for every hook, action, facts and params.** The
  same row by the facts; the same neighbours asked in the same order to the depth of three; the same
  text with its slots filled; the same closing words; the same answer at night.
- **The action of a call is taken by the same classes as `action-of.mjs` takes it.** The first class
  of the call the hook has a row for, or the hook's own action after `?` when no class fits; a class
  that has no row fitting the facts falls back to the action after `>`. The classes of an edit judge
  the same text by the same expressions, the checks of prose style included, and read the same layout
  header of the edited file.
- **The tree's `prose.glossaryBans` of `.claude/rt-kit/checks.json` join the classes, as today.** The
  root is found as `rt-kit-checks.config.mjs` finds it. A pattern the binary cannot compile is skipped,
  as JS skips a pattern that does not compile.
- **The shared params are filled as today.** `branch` is the current branch of the directory `cwd`
  names when it is one, else of `CLAUDE_PROJECT_DIR`, else of `.`; a detached HEAD gives an empty
  branch. `tasks_dir` is `RT_TASKS_DIR`, else `docs/tasks`. The caller's params win.
- **The hook input is the sixth argument, else `RT_HOOK_INPUT`.** An input or a night that is not JSON
  becomes null and the decision goes on; only facts or params that do not parse drop the query.
- **A refusal past the stop threshold of the window names the same numbers as today.**
- **The output equals today's bytes: one line of `jq -c`, the trailing line breaks of the text
  stripped.** By the event:
  - `PreToolUse` — one object `{hookSpecificOutput:{hookEventName, permissionDecision,
    permissionDecisionReason}}` on the output stream, return 1;
  - `Stop` and `SubagentStop` — `{decision:"block", reason}`, return 1;
  - `PermissionRequest` — a refusal as `{hookSpecificOutput:{hookEventName, decision:{behavior:"deny",
    message}}}`; a question prints nothing; return 1 for both;
  - `git` and `stderr` — the bare text on the error stream, return 2;
  - any other event — the `PreToolUse` form with its own name, return 1;
  - an allowed action — nothing printed, return 0.
- **The closing words stay composed by `rt_deny_tail` in the shell.** The order: the text, the closing
  words with the bypass the param `bypass` names, the record, then the text of `after`.
- **A given night asks no engine only when the table holds `night.ask`.** With `RT_DECIDE_NIGHT`
  holding `list` and `end` and the table without it, the night is asked as today.
- **A question before a call asks the engine about the night once, under `RT_NIGHT_CALL_LIMIT`.** While
  the night runs, the question goes out as the refusal the table's night words make. An engine past the
  limit refuses the call with today's words naming `RT_NIGHT_CALL_LIMIT`.

### The decision table

- **The table stays a file read by its path; the binary never carries a copy of it.** A test that
  names another table and a tree whose laid table changed are both judged by that file.
- **The table is found where it is found today.** `RT_DECISION_TABLE` first; else the table beside the
  file `RT_DECIDE_CMD` names; else in the checks directory beside the hooks of the package source; else in
  the checks directory the tree names in `layout.checks` of `.claude/rt-kit.json`, `tools` by default,
  under the root `CLAUDE_PROJECT_DIR`, else `$PWD`.
- **The layout header line of a laid table is skipped, as today.**
- **An edit of the table acts on the next decision.** Nothing the binary keeps between calls answers by
  a table older than the file.

### Fail-open

- **A decider that cannot decide lets the action through: nothing is printed and `rt_decide` returns
  0.** No table, a table that does not parse, facts or params that do not parse, any error inside the
  decider and a panic of the decider all count so.
- **A hook of git keeps its own refusal with no decider.** `pre-push.sh` prints its own line and
  refuses the push, as today.
- **`stop` and `guard` that fail keep today's output and code:** `flow model: …` or `flow syntax: …` on
  the output stream with exit 1; an input that is not JSON exits 1 with nothing on the output stream.
  The conscience guard goes on to its own refusal; the guard of the course of work lets the call
  through.

### The test switches

- **`RT_DECISION_FLIP` turns the row of its key to «allow», only with `RT_KIT_TEST=1` exactly.**
- **`RT_DECISION_TABLE` names the table, and `RT_DECIDE_CMD` the checks directory of a hook copy apart
  from the package by a file in it.** The suites that set them pass with their values unedited.
- **`RT_FLOW_ENGINE` keeps today's meaning in each hook that reads it.** In `conscience-guard.sh` and
  the night call it names the engine run on node instead of the binary. `flow-step-guard.sh`, which
  ignores it today, starts honouring it only for its hand-offs.

### `stop`

- **`rt-kit stop` reads the hook input on its input stream and prints `{"stands":<bool>,"by":<"word" |
  "esc" | null>}`; it exits 0 while the owner's stop stands and 1 otherwise.**
- **The owner's stop stands by the same two measures as today.** A stop word of the owner, then Esc,
  read from the conversation record `transcript_path` names, with the same release by a working order
  after it.
- **The conscience guard runs `stop` under the same limiter and `RT_CONSCIENCE_LIMIT`.** Past the limit
  it refuses with today's words; the code 0 releases the turn; any other code goes on to the refusal
  of the finding.

### `guard`

- **`rt-kit guard` reads the hook input on its input stream and prints the reason of a refusal or an
  empty line, in the directory of the call, as `task-flow-script.mjs guard` does today.** Outside a
  repository it prints one empty line. The guard of the course of work keeps its mapping of a reason to
  an action by the same substrings, unedited.
- **The state-line edit is a hand-off.** The engine is found as `flow-step-guard.sh` finds it today:
  `RT_FLOW_ENGINE`, else the checks directory beside the hooks, else `tools/` of the tree; with no node
  the call passes, as today.
- **`flow-step-guard.sh` checks for node only on the paths that need it:** the state line, the
  judgement of `plan.md` and the hand-offs.
- **`guard` runs under the same limiter and `RT_FLOW_GUARD_LIMIT`.** Past the limit the call is refused
  with today's words naming the variable.

### The description of the course of work and the hand-offs

- **`stop` and `guard` judge by the package `flow.js` with the tree override merged, read by the
  binary itself.** The description builds when `buildModel` accepts it. An override that does not build
  leaves them judging by the package description, as today.
- **The binary judges only by the package's own measurers and sources.** When the merged description
  names a measurer or source that is not the package's, the tree brings its own `measure/` directory,
  or the description does not build in the binary, the subcommand is a hand-off.
- **A broken step run is cleaned by the engine, never by the binary.** With the record of a broken run
  present, `stop` and `guard` are a hand-off, and the engine cleans as today; with none, the binary
  judges itself.

### The sign of the task

- **An allowed call of the decider starts no node, `jq` or `sed`, and asks git at most once.** The window
  is `rt_decide` alone, the hot path the sign is counted on.
- **A refused call and a question start no node, `jq` or `sed` outside the record of a refusal, the
  night of the engine and the numbers of the window past its stop threshold.**
- **`rt-kit stop` starts no node, `jq` or `sed` outside a hand-off.**
- **The call of `guard` starts no node, `jq` or `sed` outside a hand-off and the judgement of a plan
  write.**
- **The sign is measured by scenarios with stand-ins for `node`, `jq`, `sed` and `git`.** `pnpm run
  check:kit-speed -- --count` over the tree's branches prints the count against the epic row and holds
  no push, as `dispatch-binary` states.

### Parity with the decider of today

- **Once, on the commit this task starts from, every row and state answers in the binary as in
  `decide.mjs`, byte for byte.** The decision, the move, the text and the closing-words flag; the result
  is recorded in the progress. On 08.12 the table holds 699 rows and 330 states.
- **A lasting check compares the binary with the live `decide.mjs` over the same table, every row and
  state.**
- **The binary accepts and rejects the same descriptions as `buildModel`,** over the package description
  and a sample of overrides.
- **`--conform` and `--mutate` of the table run through the hooks against the binary.** The reverse
  probe and the walk stay on `decide.mjs` until RT-4010.

## What is out of scope

- `verdict`, the measures, the sources and the measurers: RT-4008.
- The record of a refusal, the night of the engine, the state-line edit, a plan write: RT-4008.
- The numbers of the window past the stop threshold: they stay in the shell.
- The removal of `decide.mjs` and `action-of.mjs` with the walk of the table: RT-4010.
- Judging by a measurer or source of the tree's own: a hand-off, until RT-4008.
- The hook files around the call still parse their input with `jq` until the task that moves each
  branch, tasks 4–9 of the epic.
- The hooks of this tree that call `stop` on node, `cargo-mark-guard.sh` and `git-guard-draft-ready.sh`:
  task 11 of the epic.
- The other engine subcommands the hooks call: `stop-call`, `monitor-call`, `night-call`,
  `plan-ask-call`, `plan-drift-call`, `measure`, `step`, `plan-red`: RT-4008.
- The walk of the table, `decision-table.mjs --walk`: a check run by hand and by the suite, not by a
  hook.

## Contract

- `rt_decide <hook> <action> [facts] [params] [event] [input]` in `decide.sh` — unchanged: the answer
  and the return code by the event, as the rules state.
- `rt-kit decide` — called only by `decide.sh`; its arguments are an inner matter of that file.
- `rt-kit decide|stop|guard --probe` — reads no input, prints `rt-kit <subcommand>`, exits 0.
- `rt-kit stop <engine>` — the hook input on the stream; the line and the exit code of the rule on
  `stop`. `<engine>` is the path of `task-flow-script.mjs` the hook found: the description beside it
  is read, and a hand-off runs it. The argument is an inner matter of the hook.
- `rt-kit guard <engine>` — the same input and argument, run in the directory of the call; a judgement
  is a reason or an empty line with exit 0; a failure is as the rule on failure states.
- `RT_FLOW_TRANSCRIPT` — set from `transcript_path`, else taken from the environment, as today;
  `RT_FLOW_TASKS_DIR`, `RT_FLOW_PLANS_DIR`, `RT_FLOW_RECORDS_HOME` — read as the engine reads them;
  `RT_HOOK_INPUT` — the decider's input when no input argument is given; `RT_TASKS_DIR` — the shared
  param.
- `RT_DECISION_TABLE`, `RT_DECISION_FLIP` with `RT_KIT_TEST=1`, `RT_DECIDE_CMD`, `RT_DECIDE_NIGHT`,
  `RT_DECIDE_NOTE`, `RT_FLOW_ENGINE`, `RT_KIT_BIN`, `RT_NIGHT_CALL_LIMIT`, `RT_CONSCIENCE_LIMIT`,
  `RT_FLOW_GUARD_LIMIT` — as the rules state.

### Refusal codes

Not applicable: a refusal is the text of the hook, and the codes 1 and 2 stand where they stand today.

## Data

- **The decision table** — `decision-table.json` of the package, laid into the checks directory of the
  tree with its layout header; read on every decision by its path.
- **The description of the course of work** — `projects/agent-kit/assets/task-flow/flow.js` of the
  package and the tree override of it, in the overrides directory of the tree, when the tree has one.

## Screens and states

Not applicable: the harness of the agent has no screens.

## Cross-cutting requirements

### Locales

The texts come from the table and the engine as today: the rows in the language of the rules layer,
the night words and the engine lines as they are written.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

Several sessions on one working copy read the same table file; each decision reads it anew.

## Decisions

- **`verdict` moves to RT-4008** — the owner's word «Без verdict» in the grill. Rejected: moving the
  measures here, a task of several days instead of one.
- **The decider and its call from a hook become one binary subcommand behind `rt_decide`.** Rejected:
  moving `decide.mjs` alone — the `jq` around the call costs more than node itself.
- **The table is read from its file, as today.** Rejected: building it into the binary — the suites
  and the tree's laid table would stop being the table the hooks decide by.
- **`guard` moves without its state-line path.** Rejected: waiting for RT-4008 with the whole of
  `guard` — its other paths do not depend on the measures.
- **The decider stays fail-open, a panic included,** as the decision table spec states. A missing
  binary falls back to node instead: the dispatcher already refuses without one, and a git hook must
  not pass silently.
- **Parity is judged by bytes over every row and state, once against the start, then the live copy.**
- **`decide.mjs` and `action-of.mjs` stay as the library of the walk until RT-4010.** Rejected:
  rewriting the walk here, the work of point B7.
- **The record, `flow-plan.mjs written` and the night move with RT-4008; the sign is counted on the
  allowed call,** the hot path.
- **A tree's own measurer, a broken run and a state-line edit are hand-offs.** Rejected: porting the
  tree's code or the cleanup into the binary — node already judges them word for word.

## Open questions

None.

## Scenarios

The scenarios SC-AK-2453 to SC-AK-2459, SC-AK-2462 to SC-AK-2505, SC-AK-2533 and SC-AK-2534 lie in
`scenarios.md` next to it. The scenarios of the decider,
the guard of the course of work and the conscience guard already in the domain keep their numbers and
expected answers: SC-AK-1680, SC-AK-2052, SC-AK-2069, SC-AK-1414 to SC-AK-1426, SC-AK-2043, SC-AK-2045,
SC-AK-2013, SC-AK-2055.

## Measure

- The sign of the task: the scenarios SC-AK-2453, SC-AK-2454, SC-AK-2465, SC-AK-2467 and SC-AK-2469
  green, with the stand-ins recording no start of node, `jq` or `sed` outside the named exceptions;
  the base is 7 `jq` and 1 node on an allowed call.
- Parity: the one-time acceptance on the start commit recorded in the progress; SC-AK-2466,
  SC-AK-2485 and SC-AK-2486 green.
- These suites pass on the binary with no expected answer edited: `decide`, `decision-table`,
  `flow-step-guard`, `flow-step-guard-limits`, `conscience-guard`, the eight `task-flow-script*`, the
  five `turn-exit-guard*`, `night-ask-guard`, `night-permission-guard`, `hooks-silent-pass`,
  `dispatch`, `pre-push`, `browser-guard-drivers`, and the suite of every hook that calls `rt_decide`.

## History of changes

- 2026-12-08 — proposed by RT-4000, revised after review; merged with the argument `<engine>`.
