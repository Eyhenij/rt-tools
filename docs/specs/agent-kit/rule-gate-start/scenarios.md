# Scenarios — the start rules and the rules of the step

The numbers continue the numbering of the package and did not change when the agreement merged. A
probe calls the gate with the input of a tool call and reads its decision; the gate judges the call
the same whether the dispatcher or the probe calls it.

## What comes by itself

### SC-AK-2579 — a call that went through brings the start rules

Given a task branch, a tree whose `RT_START_RULES` names `task-delivery-loop`, and a session with no
record of loaded rules
When a call of the session went through
Then its answer carries the whole texts of both rules, and the record holds them; a rule already in the
record does not come
And nothing comes after an edit, on the main branch, to a role, to a call with no session id and to the
second of two calls that end side by side

Covered: `projects/agent-kit/tests/step-rules.test.sh`.

### SC-AK-2580 — what does not fit the limit comes with the next call

Given two start rules that do not fit the limit of the host together
When two calls of the session went through one after the other
Then the first brings one rule, the second the other, and no answer is longer than the limit

Covered: `projects/agent-kit/tests/step-rules.test.sh`.

### SC-AK-2586 — a rule longer than the limit is named by its path, once

Given a start rule longer than the limit of the host
When two calls of the session went through
Then the first answer names the path of the rule, the record does not hold it, and the second is silent

Covered: `projects/agent-kit/tests/step-rules.test.sh`.

### SC-AK-2581 — the rules of the step come next, and a change of the step brings only new ones

Given a session with the start rules in the record and an engine that answered with a step
When calls of the session go through, and the step changes
Then the rules of the step come, then silence, then only the rules of the new step the record lacks

Covered: `projects/agent-kit/tests/step-rules.test.sh`.

### SC-AK-2582 — the step is measured in the background and only when it is due

Given a session on a task branch
When calls go through with no change, after a commit, after a command that talks to the server, after
an edit of the task folder and after five minutes
Then the engine is asked once, and again after each of the four, never while a measurement runs; a slow
engine holds no call

Covered: `projects/agent-kit/tests/step-rules.test.sh`.

### SC-AK-2584 — without an answer of the engine only the start rules come

Given an engine that is absent, broken, or answered for another branch
When calls of the session go through
Then the start rules come and no rule of a step does

Covered: `projects/agent-kit/tests/step-rules.test.sh`.

### SC-AK-2585 — each rule that came is written down

Given a session that got the start rules and a rule of the step
When the observations are read
Then each rule has a line `step-deliver` with its name, the step and the characters

Covered: `projects/agent-kit/tests/step-rules.test.sh`.

## What is refused

### SC-AK-2358 — the first read on a task branch passes

Given a task branch, a tree whose `RT_START_RULES` names `task-delivery-loop`, and a session with no
record of loaded rules
When the session calls the read tool
Then the start requirement lets the call pass

Covered: `projects/agent-kit/tests/skill-gate-start.test.sh`.

### SC-AK-2359 — a question, a search and the flow script pass the same

Given a task branch and a session with no start rule in the record
When the session asks the owner, searches or calls the flow script
Then each call passes

Covered: `projects/agent-kit/tests/skill-gate-start.test.sh`.

### SC-AK-2360 — with one start rule loaded the refusal names only the other

Given a task branch and a session with `task-flow` in the record and not `task-delivery-loop`
When the session makes an edit
Then the refusal names `task-delivery-loop` alone

Covered: `projects/agent-kit/tests/skill-gate-start.test.sh`.

### SC-AK-2361 — an edit is refused for the start rules before its area is delivered

Given a task branch, a session with no start rule in the record, and an edit whose area rule is not
loaded
When the session makes the edit
Then the edit is refused naming both start rules and the branch and saying they come by themselves, with
no area rule delivered

Covered: `projects/agent-kit/tests/skill-gate-start.test.sh`.

### SC-AK-2583 — a command with an area waits for the start rules

Given a task branch, a session with no start rule in the record, and a map that names a rule for a
command
When the session runs that command, then a command without an area, then the first one with the start
rules loaded
Then the first is refused naming the start rules, and the two others are not refused by the start
requirement

Covered: `projects/agent-kit/tests/skill-gate-start.test.sh`.

### SC-AK-2372 — every tool with an area stands in the list of the gate

Given the gate, which ends before the maps for a tool outside its list of tools with an area
When the branches of its tools are compared with the list
Then every branch stands in the list, and at least four branches were read

Covered: `projects/agent-kit/tests/skill-gate-start.test.sh`.

### SC-AK-2371 — with every start rule loaded an edit passes

Given a task branch and a session with every start rule in the record
When the session makes an edit
Then the start requirement lets it pass

Covered: `projects/agent-kit/tests/skill-gate-start.test.sh`.

### SC-AK-2377 — the start refusal is counted by its own reason

Given a session whose edit was refused by the start requirement
When the day count of the gate is taken
Then the refusal stands under the reason `start`, not under `none`

Covered: `projects/agent-kit/tests/record-count.test.sh`.

## What passes

### SC-AK-2362 — a load of a start rule passes

Given a task branch and a session with no start rule in the record
When the session loads `task-flow` by the rules tool
Then the call passes

Covered: `projects/agent-kit/tests/skill-gate-start.test.sh`.

### SC-AK-2363 — the take-down tools and the write of the progress pass

Given a task branch and a session with no start rule in the record
When the session calls `TaskStop`, `KillShell`, `KillBash`, `CronDelete`, `CronList`, `ToolSearch`
or `TaskOutput`, or writes the progress of the current branch
Then the start requirement refuses none of these calls, and a write of the plan of the same folder is
refused

Covered: `projects/agent-kit/tests/skill-gate-start.test.sh`.

### SC-AK-2387 — the take-down list is one for the start requirement and the stop of the owner

Given a tool in the shared take-down list, and `Bash` outside it
When the stop guard asks the list
Then the tool is a take-down and `Bash` is a call, by the same function the start requirement asks

Covered: `projects/agent-kit/tests/owner-stop-call-guard.test.sh`.

### SC-AK-2364 — a call of a role is not judged

Given a task branch and a tool call input that carries `agent_id`
When the role makes an edit
Then the call passes, and the record of the main session is not touched

Covered: `projects/agent-kit/tests/skill-gate-start.test.sh`.

### SC-AK-2365 — a call with no session id is not judged

Given a task branch and a tool call input without a session id
When the session makes an edit
Then the start requirement does not judge it

Covered: `projects/agent-kit/tests/skill-gate-start.test.sh`.

### SC-AK-2370 — a start rule the tree does not lay out is not demanded

Given a tree whose `RT_START_RULES` names a rule that is not laid out
When the session makes an edit on a task branch
Then the refusal names `task-flow` alone, and the re-arming line does not name the rule either

Covered: `projects/agent-kit/tests/skill-gate-start.test.sh`.

### SC-AK-2379 — a tree with no start rule laid out gets no start requirement

Given a tree that lays out no start rule
When the session makes an edit on a task branch
Then the call passes

Covered: `projects/agent-kit/tests/skill-gate-start.test.sh`.

## The record

### SC-AK-2366 — a record that cannot be written lets the call pass and names the fault

Given a task branch and a directory of the record that cannot be written
When the session makes an edit, and a new session is launched afterwards
Then the call passes, the mark of an unwritten record is left, and the start output of the new
session holds one line about the fault

Covered: `projects/agent-kit/tests/skill-gate-start.test.sh`.

### SC-AK-2388 — a record that becomes writable brings the requirement back

Given a task branch and a directory of the record that could not be written at the previous call
When the directory becomes writable and the session makes an edit
Then the call is refused naming the start rules

Covered: `projects/agent-kit/tests/skill-gate-start.test.sh`.

### SC-AK-2367 — after compaction the start rules are required again

Given a task branch and a session with every start rule in the record
When the context is compacted or cleared and the session makes an edit first
Then the re-arming line opened with the start rules and said they come by themselves, and the edit is
refused naming them

Covered: `projects/agent-kit/tests/skill-gate-rearm.test.sh`.

### SC-AK-2368 — a new session id starts with no record

Given a session with every start rule in the record
When another session is launched with a new id on the same branch
Then the new session's first edit is refused

Covered: `projects/agent-kit/tests/skill-gate-start.test.sh`.

### SC-AK-2378 — the guard of a session from a handover reads the record alone

Given a session started from a handover whose transcript holds a load of `task-flow` that the record
does not
When the session edits a file
Then the guard of a session from a handover refuses the edit, and with every start rule in the
record it lets the edit pass

Covered: `projects/agent-kit/tests/handoff-entry-guard.test.sh`.

## The names and the branch

### SC-AK-2369 — the tree adds its start rules by `RT_START_RULES`

Given a tree with no `RT_START_RULES`, and the same tree with `RT_START_RULES` naming
`task-delivery-loop`
When the session makes an edit on a task branch
Then the refusal names `task-flow` alone in the first, and both rules in the second

Covered: `projects/agent-kit/tests/skill-gate-start.test.sh`.

### SC-AK-2389 — the start rule names are read from the environment alone

Given `RT_START_RULES` and `RT_TASK_FLOW_RULE` in the settings `env`, and a gate map and a tree profile
that fail when they are loaded
When the hook of the order line runs and the gate judges an edit on a task branch
Then both read the two names, and neither loaded the map or the profile

Not covered: no suite lays out a gate map or a profile that fails on load; the start check reads
`facts-start.sh` and `gate-record.sh` alone, by its code.

### SC-AK-2390 — a local setting overrides the shared one from the next call

Given `RT_START_RULES` in `.claude/settings.json` and another value in `.claude/settings.local.json`
written in the middle of a session
When the session makes an edit on a task branch
Then the refusal names the rules of the local value, with no restart of the session

Not covered: the host merges the two settings files into the environment, and a suite has no host to
start; confirmed by a live probe on host 2.1.325.

### SC-AK-2373 — on the main branch the start requirement refuses nothing

Given the main branch and a session with no start rule in the record
When the session makes an edit
Then no call is refused by the start requirement

Covered: `projects/agent-kit/tests/skill-gate-start.test.sh`.

### SC-AK-2374 — the main branch is the one the environment names, then the profile

Given a tree whose environment names a branch as `RT_MAIN_BRANCH`, and a copy whose profile names
another
When a session on the branch of the environment makes an edit, and a commit runs on the branch
of the profile with no environment value
Then the edit passes, the environment wins over the profile, and the profile is read as text, never
run

Covered: `projects/agent-kit/tests/skill-gate-start.test.sh`, `projects/agent-kit/tests/git-guard-main.test.sh`.

### SC-AK-2375 — the branch of the copy the call runs in is judged

Given a session started in a copy on a task branch and a copy on the main branch
When the session makes an edit with `cwd` in the copy on the main branch
Then the call passes

Covered: `projects/agent-kit/tests/skill-gate-start.test.sh`.

### SC-AK-2376 — a branch the gate cannot read refuses nothing

Given a detached head
When the session makes an edit with no start rule loaded
Then the call passes

Covered: `projects/agent-kit/tests/skill-gate-start.test.sh`.
