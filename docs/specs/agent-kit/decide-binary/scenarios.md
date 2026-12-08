# Scenarios — the decider and the engine subcommands `stop` and `guard` run in the binary

The identifier stands at the start of the test title, followed by a dash. While a scenario is not
covered, it carries the mark "Not covered" with a reason. The prefix is shared by the domain.

### SC-AK-2453 — an allowed call of the decider starts no node, `jq` or `sed`

Given stand-in programs `node`, `jq`, `sed` and `git` first in `PATH`, and the facts of a hook that no
row refuses
When a hook calls `rt_decide` before a call, the stand-ins counting from its start to its return
Then nothing is printed, `rt_decide` returns 0, no stand-in records a start of node, `jq` or `sed`, and
git is started at most once

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2454 — a refusal before a call is today's answer, byte for byte

Given the facts of a refusal row of `git-guard-main.sh` and a hooks directory without `observe.sh`
When the hook calls `rt_decide` before a call, with stand-ins first in `PATH`
Then the output is the object `decide.mjs` and `decide.sh` printed on the commit this task starts
from, `rt_decide` returns 1, and no stand-in records a start of node, `jq` or `sed`

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2455 — a refusal at the end of a turn takes the block form

Given the facts of the refusal row of `conscience-guard.sh`
When `rt_decide` is called with the event `Stop`
Then it prints `{"decision":"block","reason":<the text>}` and returns 1

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2456 — the permission window gets only a refusal

Given a row that asks and a row that refuses under `PermissionRequest`
When `rt_decide` is called with the event `PermissionRequest` for each
Then the question prints nothing and the refusal prints the `behavior:"deny"` form, and both return 1

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2457 — a hook of git gets the bare text and the code 2

Given the facts of the refusal row of `pre-push.sh`
When `rt_decide` is called with the event `git`
Then the text goes to the error stream, the output stream is empty, and the code is 2

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2458 — a call no class fits is judged by the hook's own action

Given a hook with rows for `?edit_code` and an edit of a file no class of the call fits
When it calls `rt_decide` with the action `?edit_code` and the hook input
Then the answer is the row of `edit_code`, as `decide.mjs` gives it

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2459 — a class with no fitting row falls back to the base action

Given the delivery guard calls with `<class>><action>` and no row of the class fits the facts
When `rt_decide` runs
Then the answer is the row of the base action, as `decide.mjs` gives it

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2460 — an edit of the table acts on the next decision

Given `RT_DECISION_TABLE` names a copy of the table and a decision was taken by it
When the text of that row is changed in the file and the same call comes
Then the answer carries the changed text

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2461 — a table that does not parse lets the action through

Given `RT_DECISION_TABLE` names a file that is not JSON
When a hook calls `rt_decide` with the facts of a refusal row
Then nothing is printed and `rt_decide` returns 0

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2462 — with no binary the decider of today answers

Given `RT_KIT_BIN` names a missing file, no binary is laid, and `decide.sh` is sourced outside the
dispatcher
When a hook calls `rt_decide` with the facts of a refusal row
Then `decide.mjs` runs on node and the refusal is the same bytes as with the binary

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2463 — the flip of a row acts only under the harness

Given a refusal row and `RT_DECISION_FLIP` naming its key
When `rt_decide` runs with `RT_KIT_TEST=1`, and then without `RT_KIT_TEST`
Then the first call allows and the second refuses

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2464 — a question before a call is a refusal while the night runs

Given a row that asks before a call and `RT_FLOW_ENGINE` naming a stub whose `night-call` refuses
When `rt_decide` runs with the event `PreToolUse`
Then the answer is the refusal with the night words of the table, as SC-AK-2052 states

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2465 — a given night asks no engine

Given `RT_DECIDE_NIGHT` holding a list and an end, and stand-ins first in `PATH`
When the exit guard's refusal is decided through `rt_decide` with the event `Stop`
Then the refusal carries the night words, and no stand-in records a start of node, `jq` or `sed`

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2466 — every row and state answers as the live `decide.mjs`

Given the table of the package
When the binary and `decide.mjs` are each asked every row and every state of it
Then every decision, move, text and closing-words flag is equal byte for byte, and the check prints the
commit of the `decide.mjs` it compared against

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2467 — `stop` answers the owner's stop without node

Given three conversation records: one ending in a stop word, one ending in Esc, one with neither,
and stand-ins first in `PATH`
When `rt-kit stop` reads each hook input
Then it prints `{"stands":true,"by":"word"}` and exits 0, `{"stands":true,"by":"esc"}` and exits 0,
`{"stands":false,"by":null}` and exits 1, and no stand-in records a start of node, `jq` or `sed`

Covered: `projects/agent-kit/tests/decide-binary-flow.test.sh`.

### SC-AK-2468 — `stop` past its limit refuses the end of a turn

Given `RT_KIT_BIN` names a stub whose `stop` hangs and `RT_CONSCIENCE_LIMIT=1`
When the conscience guard judges an end of a turn with a finding
Then the turn is refused with today's words naming `RT_CONSCIENCE_LIMIT`

Covered: `projects/agent-kit/tests/decide-binary-flow.test.sh`.

### SC-AK-2469 — `guard` refuses a done mark without node

Given a plan with checks, a step with no green mark and stand-ins first in `PATH`
When `rt-kit guard` reads an edit that marks the step done
Then it prints the reason the engine printed on the commit this task starts from, and no stand-in
records a start of node, `jq` or `sed`

Covered: `projects/agent-kit/tests/decide-binary-flow.test.sh`.

### SC-AK-2470 — the state-line edit is a hand-off

Given a progress whose state line is set ahead of the measured state
When `rt-kit guard` reads that edit
Then the engine's `guard` runs on node whole, and the reason «is ahead of the measured one» is printed
word for word, as SC-AK-1416 states

Covered: `projects/agent-kit/tests/decide-binary-flow.test.sh`.

### SC-AK-2471 — `guard` outside a repository prints one empty line

Given a directory that is not a git repository
When `rt-kit guard` reads an edit of a `progress.md` there
Then it prints one empty line and exits 0

Covered: `projects/agent-kit/tests/decide-binary-flow.test.sh`.

### SC-AK-2472 — a broken override leaves `guard` on the package description

Given a tree override of the description that does not build
When `rt-kit guard` reads an edit that marks a step done without a green mark
Then it refuses with the same reason as with no override

Covered: `projects/agent-kit/tests/decide-binary-flow.test.sh`.

### SC-AK-2473 — the class of an edit is the one `action-of.mjs` takes

Given every hook input of the probe fixtures of the table
When the binary takes the action of each call for its hook
Then every action equals the one `action-of.mjs` takes on the commit this task starts from

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2474 — a refusal past the stop threshold names the window

Given facts with `window_over_stop` set to `yes` and a conversation record filled past the threshold
When `rt_decide` refuses a call
Then the text names the same percent, fill, window and threshold as `decide.sh` named on the commit
this task starts from

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2475 — the laid table is found in the tree's checks directory, its header skipped

Given no `RT_DECISION_TABLE` or `RT_DECIDE_CMD`, hooks laid in a tree, and the table in `tools/` with
its layout header line
When a hook calls `rt_decide` with the facts of a refusal row
Then the refusal is the row's text, read from that file

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2476 — the shared params take their defaults

Given a tree on a detached HEAD, and a hook input whose `cwd` is not a directory
When a row whose text holds `{branch}` refuses
Then the slot is filled with an empty branch, read from `CLAUDE_PROJECT_DIR`

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2477 — the event `stderr` takes the error stream and the code 2

Given the facts of a refusal row
When `rt_decide` is called with the event `stderr`
Then the text goes to the error stream, the output stream is empty, and the code is 2

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2478 — the end of a helper's turn takes the block form

Given the facts of a refusal row
When `rt_decide` is called with the event `SubagentStop`
Then it prints `{"decision":"block","reason":<the text>}` and returns 1

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2479 — a panic of the decider lets the action through

Given a binary made to panic in `decide` under `RT_KIT_TEST=1`
When a hook calls `rt_decide` with the facts of a refusal row
Then nothing is printed and `rt_decide` returns 0

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2480 — `stop` and `guard` fail with today's output

Given a description with a syntax error, and then a hook input that is not JSON
When `rt-kit stop` and `rt-kit guard` read each
Then the first prints `flow syntax: …` on the output stream and exits 1; the second exits 1 with
nothing on the output stream

Covered: `projects/agent-kit/tests/decide-binary-flow.test.sh`.

### SC-AK-2481 — a refusal and a question are recorded as today

Given a hooks directory with `observe.sh` and a hook input with a session id
When `rt_decide` refuses one call and asks on another
Then the observations hold `guard-deny` and `guard-ask` with the hook's name, rule and session

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2482 — the binary is found in the laid tree

Given no `RT_KIT_BIN` and a binary at `<hooks dir>/../rt-kit/bin/rt-kit` that answers its probe
When a hook calls `rt_decide`, and the conscience guard asks `stop`
Then that binary answers both, and node is not started

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2483 — a binary that does not answer the probe is not used

Given `RT_KIT_BIN` names a binary of task 2 that knows no `decide --probe`
When a hook calls `rt_decide` with the facts of a refusal row, and the guard of the course of work
judges a done mark without a green mark
Then `decide.mjs` and `task-flow-script.mjs guard` run on node and give today's answers

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2484 — a measurer of the tree's own is a hand-off

Given a tree override that names a measurer under its own `measure/` directory
When `rt-kit stop` reads a hook input
Then the engine's `stop` runs on node whole and its line and code are printed word for word

Covered: `projects/agent-kit/tests/decide-binary-flow.test.sh`.

### SC-AK-2485 — the binary accepts and rejects the descriptions `buildModel` does

Given the package description and a sample of overrides, valid and broken
When the binary and `buildModel` read each
Then both accept and reject the same ones

Covered: `projects/agent-kit/tests/decide-binary-flow.test.sh`.

### SC-AK-2486 — the bans of this tree give the same classes

Given the `prose.glossaryBans` of this tree, one pattern the binary cannot compile among them
When the binary and `action-of.mjs` take the class of an edit of an `.md` file that hits each ban
Then both take the same class, and the pattern that does not compile is skipped by both

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2487 — a broken step run is a hand-off, and the binary removes nothing

Given the record of a broken step run with its folder put back
When `rt-kit guard` reads an edit
Then the engine runs on node and cleans the folder as today, and with the record absent the binary
judges without node

Covered: `projects/agent-kit/tests/decide-binary-flow.test.sh`.

### SC-AK-2488 — an input that is not JSON does not drop the query

Given a hook input argument and a `RT_DECIDE_NIGHT` that are not JSON
When `rt_decide` runs with the facts of a refusal row, and then with facts that are not JSON
Then the first refuses as with no input and no night, and the second prints nothing and returns 0

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2489 — an unlisted event takes the form before a call with its own name

Given the facts of a refusal row
When `rt_decide` is called with the event `Notification`
Then it prints the `PreToolUse` form with `hookEventName` `Notification` and returns 1

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2490 — the guard of the course of work honours `RT_FLOW_ENGINE` on a hand-off

Given `RT_FLOW_ENGINE` names a stub engine whose `guard` prints `stub`
When the guard of the course of work judges an edit that moves the state line
Then the refusal is built from the reason `stub`, and an edit that needs no hand-off is judged by the
binary

Covered: `projects/agent-kit/tests/decide-binary-flow.test.sh`.

### SC-AK-2491 — the conscience guard asks `stop` without node

Given stand-ins for `node`, `jq` and `sed` first in `PATH`, a finding of the conscience that stands,
and a conversation record where the owner's stop stands
When `conscience-guard.sh` judges the end of a turn
Then it exits 0 as today, and the stand-ins record no start of node inside the call of `stop`

Covered: `projects/agent-kit/tests/decide-binary-flow.test.sh`.

### SC-AK-2492 — the guard of the course of work judges a done mark without node

Given stand-ins for `node`, `jq` and `sed` first in `PATH`, and a plan with checks
When `flow-step-guard.sh` judges an edit that marks a step done without a green mark
Then the refusal carries today's reason word for word, and the stand-ins record no start of node

Covered: `projects/agent-kit/tests/decide-binary-flow.test.sh`.

### SC-AK-2493 — a laid tree decides and guards without node

Given a laid tree: the hooks in `.claude/hooks`, the table in `tools/decision-table.json` with its
layout header, and the description under `tools/task-flow/` with its header
When a hook that decides by the table refuses a call, and `guard` judges a done mark without a green
mark
Then the refusal is today's, `guard` judges with no hand-off, and no node is started

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2494 — a record line that is not JSON is skipped by `stop`

Given a conversation record with a line that is not JSON before the owner's stop word
When `rt-kit stop` reads the hook input
Then it prints `{"stands":true,"by":"word"}` and exits 0

Covered: `projects/agent-kit/tests/decide-binary-flow.test.sh`.

### SC-AK-2495 — with no conversation record the owner's stop does not stand

Given a hook input whose `transcript_path` names no file
When `rt-kit stop` reads it
Then it prints `{"stands":false,"by":null}` and exits 1

Covered: `projects/agent-kit/tests/decide-binary-flow.test.sh`.

### SC-AK-2496 — params that are not JSON let the action through

Given the facts of a refusal row and params that are not JSON
When a hook calls `rt_decide`
Then nothing is printed and `rt_decide` returns 0

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2497 — an override that does not build leaves `stop` on the package description

Given a tree override of the description that does not build, and a record where the owner's stop
stands
When `rt-kit stop` reads the hook input
Then it answers as with no override, and the error stream gets today's line about the override

Covered: `projects/agent-kit/tests/decide-binary-flow.test.sh`.

### SC-AK-2498 — a source that is not the package's is a hand-off under `guard`

Given a tree override that names a source the package does not have
When `rt-kit guard` reads an edit
Then the engine's `guard` runs on node whole and its answer is printed word for word

Covered: `projects/agent-kit/tests/decide-binary-flow.test.sh`.

### SC-AK-2499 — a broken step run is a hand-off under `stop`

Given the record of a broken step run with its folder put back
When `rt-kit stop` reads the hook input
Then the engine's `stop` runs on node whole and its line and code are printed word for word

Covered: `projects/agent-kit/tests/decide-binary-flow.test.sh`.

### SC-AK-2500 — the input of the decider falls back to `RT_HOOK_INPUT`

Given `RT_HOOK_INPUT` holds a hook input whose call fits a class of the hook
When a hook calls `rt_decide` with the action `?<action>` and no sixth argument
Then the decision is the one the same input gives as the sixth argument

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2501 — the probe is asked once per binary

Given a binary that answers its probe, and stand-ins counting its starts
When two decisions run one after the other, and then the binary is replaced by a newer file
Then the second decision starts the binary once, with no probe, and the first decision after the
replacement probes again

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2502 — a stale marker never makes a silent pass

Given a marker written for one binary, and `RT_KIT_BIN` naming another binary without `decide`
whose file is older than the marker, or the first binary replaced by one without `decide` with its
older time kept
When a hook that refuses calls `rt_decide`
Then the old binary answers by its usage line, the decision is taken by today's node program with
the same refusal, and the marker is dropped

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2503 — a binary that hangs on the probe is not used

Given a binary that does not answer `rt-kit decide --probe` and does not end, as macOS may hold a
fresh binary before its first line, and `RT_KIT_PROBE_LIMIT` of 1 second
When a hook that refuses calls `rt_decide`
Then the probe ends by the limit with its whole process group, the decision is taken by today's
node program with the same refusal, well within 10 seconds, and no marker is written

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.

### SC-AK-2504 — a binary that does not start on the call hands it to node

Given a binary that answers the probe, then is gone or replaced when it is started again, as a
build lays a new file over it, so that start ends with the code 127 and no output
When a hook that refuses calls `rt_decide` and the binary does not start for the decision, or for the
numbers of the window after a refusal; or the conscience guard asks `stop`; or the guard of the
course of work asks `guard`
Then the call is not taken for a pass: today's node program decides with the same answer, and the
marker is dropped

Covered: `projects/agent-kit/tests/decide-binary.test.sh`, `projects/agent-kit/tests/decide-binary-flow.test.sh`.

### SC-AK-2505 — a new binary is laid by a rename

Given a tree with the binary of one version laid
When `agent-kit sync` lays the binary of another version
Then the new bytes go into a new file under a temporary name that is renamed over the old one: a hook
that starts the binary meanwhile runs the old file or the new one, the laid path names a new file,
and no temporary file stays beside it

Covered: `projects/agent-kit/src/lib/binary.spec.ts`.
