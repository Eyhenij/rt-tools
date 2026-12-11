# Scenarios — the dispatcher runs in the binary

The identifier stands at the start of the test title, followed by a dash. While a scenario is not
covered, it carries the mark "Not covered" with a reason. The prefix is shared by the domain.

### SC-AK-2511 — the branches get the same fields from the binary as from the shell dispatcher

Given the input `{"tool_name":"Bash","tool_input":{"command":"printf 'x'","file_path":"/w/a.ts"},"cwd":"/w"}`
When it comes to the entry as `PreToolUse`, and a branch prints its `RT_HOOK_*` variables
Then it prints `RT_HOOK_TOOL=Bash`, `RT_HOOK_CMD=printf 'x'`, `RT_HOOK_FILE=/w/a.ts`,
`RT_HOOK_CWD=/w`, an empty `RT_HOOK_SOURCE`, `RT_HOOK_PARSED=1` and `RT_HOOK_INPUT` equal to the
input byte for byte

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2512 — a large input reaches the branch by its stream only

Given an input of 30 001 characters
When it comes to the entry as a tool call
Then the branch gets the whole input on its stream, and `RT_HOOK_INPUT` and `RT_HOOK_CMD` are not set

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2513 — a branch added after the map was built is called on the next event

Given the map is built and stored
When a `*.sh` file declaring the event is put into the hooks directory and the event comes
Then the new branch is called on that event

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2514 — an edited declaration acts on the next event

Given a stored map and a branch declared on `Edit`
When its declaration line is changed to `Write` and a `Write` call comes
Then the branch is called, and on an `Edit` call it is not

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2515 — a removed branch is not called

Given a stored map that holds a branch
When its file is removed and the event comes
Then the event is judged by the other branches with no word about the removed one

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2516 — a broken map is rebuilt

Given the stored map is cut in half, or written by another version
When the event comes
Then the branches called and the answer are the same as with no map at all

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2517 — the map is replaced by a rename

Given a reader that reads the stored map in a loop
When twenty events rebuild a stale map at once
Then every read parses, and each event calls exactly the branches the directory declares

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2518 — a branch with a command line is not called on another command

Given a branch on `Bash` with `# rt-hook-command: git push`
When a tool call runs `ls`
Then the branch is not started

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2519 — a branch with a command line is called on its command inside a chain

Given a branch on `Bash` with `# rt-hook-command: git push`
When a tool call runs `cd x && git   push origin`, `git -C . push origin x`, `git -c core.x=y push`,
`git --no-pager push`, `git -C "my dir" push`, `/usr/bin/git -C . push` or `cd x;git -C . push`
Then the branch is called each time

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2520 — a branch without a command line is called on any command

Given a branch with no `# rt-hook-command:` line, declared on `Bash`
When a tool call runs `ls`
Then the branch is called

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2521 — a command whose file changed is probed again

Given an event passed with the probe of node stored
When the node of `PATH` is replaced by a file that runs no code and a tool call comes
Then the call is refused with the words of today's refusal about node

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2522 — a binary that does not answer the probe is refused as no binary

Given `RT_KIT_BIN` names a stub that answers `--version` and nothing else
When a tool call comes to the entry
Then it is refused with the platform and the install command, and no branch is called

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2523 — the measurement is red on a loaded machine

Given `RT_KIT_TEST` set, `RT_KIT_LOAD=12` and `RT_KIT_CORES=10`
When `pnpm run check:kit-speed` runs
Then it exits non-zero, names the load 12 and the 10 cores, and judges no time

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2524 — the dispatcher alone starts no node, `jq` or `sed`

Given stand-in programs first in `PATH`, branches that start nothing, and a stored map and probes
When `check:kit-speed --count` runs a tool call, the end of a turn and a session start
Then the stand-ins record no start besides the probes the session start runs anew, which the
command prints apart, and the command exits 0

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2525 — the command does not rewrite its thresholds

Given the threshold file with the rows of the epic table
When `pnpm run check:kit-speed` runs with any of its arguments
Then the file is byte for byte the same

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2526 — the input limit counts code points

Given an input of 30 000 characters, every one a two-byte letter
When it comes to the entry as a tool call
Then the branch gets `RT_HOOK_INPUT` set

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2527 — the command line ignores other events and tools

Given a branch declared on `Edit` and `Stop` with `# rt-hook-command: git push`
When an `Edit` call and the end of a turn come
Then the branch is called on both

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2528 — a whole-word command does not match a longer word

Given a branch on `Bash` with `# rt-hook-command: git push`
When a tool call runs `git pushx`
Then the branch is not started

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2529 — a panic of the binary refuses the call and releases the turn with a line

Given a binary made to panic in dispatching under `RT_KIT_TEST`
When a tool call comes, and then the end of a turn
Then the call is refused naming `rt-kit dispatch` and the message, and the turn is released with
«движок упал: rt-kit dispatch panicked» in the journal

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2530 — a probe past its limit is not stored

Given a node that hangs past the probe limit on one event
When the next tool call comes with a node that answers at the same path
Then node is probed again and the call is judged

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2531 — a session start probes anew

Given stored probes
When a session start comes
Then node, `jq` and perl are each started once by the probe

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2532 — a branch exiting with 127 drops the stored node

Given a stored node probe and a branch that exits with 127
When the next tool call comes
Then node is probed again

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2437 — a branch put back with its old change time is caught

Given a stored map and a branch declared on `Edit`
When the file is replaced by one declared on `Write` with the same size and change time
Then a `Write` call calls the branch

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2438 — a file that is not `*.sh` is not a branch

Given a file `zz.txt` with a `# rt-hook: PreToolUse` line
When a tool call comes
Then it is not called

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2439 — an invalid call sample calls nothing

Given a branch with `# rt-hook: PreToolUse (Bash`
When a `Bash` call comes
Then the branch is not called, and the call is judged by the others

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2440 — a copy that cannot write the cache judges the same

Given `.claude/rt-kit/cache/` cannot be written
When the same tool call comes twice
Then both answers equal those of a copy with a writable cache

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2441 — a row asked and not measured is red

Given no recorded run of the package hook suite
When `check:kit-speed --row` names that row
Then the row prints as not measured and the command exits non-zero

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2442 — the count ignores the load

Given `RT_KIT_TEST` set, `RT_KIT_LOAD=12` and `RT_KIT_CORES=10`
When `check:kit-speed --count` runs over the dispatcher alone
Then it exits 0 with the count 0

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2443 — the speed log holds every branch

Given `RT_KIT_SPEED_LOG` names a file and an event calls two branches
When the event runs
Then the file holds a start and an exit time for each of the two

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2444 — a suite row reads the last recorded run

Given a recorded run of the tree hook suite of 35 s with its time stamp
When `check:kit-speed --row` names that row
Then the row prints 35 s with the time stamp against 40 s, and no suite is started

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2445 — `sync` names the retired `answers.sh`

Given a consumer tree with `.claude/hooks/answers.sh` laid by an earlier version
When `agent-kit sync` runs
Then it names `answers.sh` as retired once and leaves the file to the tree

Covered: `projects/agent-kit/src/lib/retired.spec.ts`, `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2446 — an unusable `binary.sh` is refused as today

Given `binary.sh` is missing next to the entry
When a tool call comes
Then it is refused with today's words about the file `binary.sh` next to the dispatcher

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2447 — trailing line breaks of a single answer fold into one

Given the one branch of a completed call prints a text and three line breaks
When the event runs
Then the answer ends with one line break

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2448 — git is started at most once per event

Given a stand-in `git` first in `PATH` that counts its starts
And a branch of the end of a turn that exits with 3
When a tool call, the end of a turn, a session start and a prompt of the owner come
Then each event started git at most once, and the failed branch is written to the journal

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2449 — the nvm node reaches the branches

Given the node of `PATH` does not serve the pin and nvm holds one that does
When a branch prints `command -v node`
Then it prints the node under nvm

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2450 — the locale reaches the branches

Given an empty locale and a machine that has `C.UTF-8`
When a branch prints `LC_ALL`
Then it prints `C.UTF-8`

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2451 — a failed branch refuses the end of a helper's turn

Given a branch on `SubagentStop` that exits with 1 and prints `broken`
When the end of a helper's turn comes
Then it is refused with `broken` and the code 1, and the journal gets no line

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2452 — `time-limit.sh` without a function branches source is refused

Given `time-limit.sh` with no `rt_limited`
When a tool call comes
Then it is refused with today's words about the file `time-limit.sh` next to the dispatcher

Covered: `projects/agent-kit/tests/dispatch-binary.test.sh`.

### SC-AK-2713 — the binary is built once per run of the suites

Given a package with three suites and a cargo that counts its calls
When the run starts the three
Then cargo was called once, and every suite names the binary of its own package; a suite called by
itself, a copy of the package in another directory and a path with no file call cargo themselves; a
run started with a binary named by its environment builds its own

Covered: `projects/agent-kit/tests/suites-run-time.test.sh`.

### SC-AK-2714 — the longest suite starts first, and git is called without its wrapper

Given the kept seconds of two suites of three, and a `git` that is the wrapper of the system
When the run goes one suite at a time
Then the suite with no seconds goes first, the longest next, the output stands in the former order,
and the suites see the program the wrapper would start; a suite marked as waiting starts at once,
while the one place is taken

Covered: `projects/agent-kit/tests/suites-run-time.test.sh`.

### SC-AK-2716 — the shared files of the hooks start no spare program

Given stand-in programs that write their names
When an observation value is cleaned and a field of the tree config is asked where the config does
not name it
Then the answers are the former ones, and no stand-in was started; a shared file sourced by a bare
name from its own folder still loads its neighbours, and an unreadable config gives the default
without a word on stderr

Covered: `projects/agent-kit/tests/suites-run-time.test.sh`.

### SC-AK-2717 — a suite that is a part of another runs once

Given a suite that names its elder, and the elder that runs it
When the run takes both, and then the part alone
Then each time the part runs once; every part of the package is sourced by the elder it names

Covered: `projects/agent-kit/tests/suites-run-time.test.sh`.
