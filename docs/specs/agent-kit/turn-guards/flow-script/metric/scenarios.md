# Scenarios: the measures of the executable scenario

A subdomain of the task flow as an executable scenario. Here are the scenarios of the counter that
reads the metric and its counter-conditions from the session records.

### SC-AK-1541 — nudges are counted per hundred calls

Given a session with «ну что там?», «почему ты стоишь?», «не продолжай», «переработай план» and four calls
When the nudges are counted by the pattern of the package description
Then two nudges and four calls are counted, and the line reads 50.00 per hundred calls

Covered: `projects/agent-kit/tests/owner-nudges.test.sh`.

### SC-AK-1542 — only what the owner typed is a typed message

Given a typed line, text in parts, a meta entry, a compaction summary, a menu answer, a tool result, a stop feedback, a reminder, an interrupted turn, a task notification and a subagent entry
When each is read as a typed message
Then only the typed line and the text in parts are messages

Covered: `projects/agent-kit/tests/owner-nudges.test.sh`.

### SC-AK-1543 — every copy of the tree is read, a repeated entry once

Given the records of the main checkout, of its worktree, of a directory with a longer name and of a subagent, with one entry repeated in two copies
When the typed messages are counted
Then the main checkout and the worktree give three messages in two copies, and a window without records gives none

Covered: `projects/agent-kit/tests/owner-nudges.test.sh`.

### SC-AK-1544 — refusals are counted in four groups

Given ten calls, refusals of the exit check, of the guard of the course of work, of `grill-gate`, of `turn-judge` and of another guard, and the mark in a plain output
When the refusals are counted
Then five refusals are counted: one of the exit check, two of the base and two new ones

Covered: `projects/agent-kit/tests/owner-nudges.test.sh`.

### SC-AK-1545 — ten stop refusals in a row with one reason are a deadlock

Given series of stop refusals with calls between them
When the deadlocks are counted
Then ten in a row are a deadlock, nine are not; an owner message does not end the series, a passed stop and another reason do

Covered: `projects/agent-kit/tests/owner-nudges.test.sh`.

### SC-AK-1546 — the window ends with the day the caller names

Given the arguments `--days 7 --until 2026-11-15`, `--since 2026-10-13` and a moment with a time
When the window is built
Then it runs from 9 November to the end of 15 November, from the start of 13 October, and to the moment itself; a window without a length exits 2

Covered: `projects/agent-kit/tests/owner-nudges.test.sh`.

### SC-AK-1552 — a turn ended with open work is a missed stop

Given a session that wrote to a task branch, stopped with no refusal, and later stopped after the owner's mark of Esc or «стоп»
When the missed stops are counted
Then the first end is missed and the second is not
And a stop refused by a hook, in the summary or in the feedback, ends no turn
And a branch without the engine is not counted
And every stop on a branch with the engine counts among the stops of the line, held or not

Covered: `projects/agent-kit/tests/task-flow-script-forecast.test.sh`.

### SC-AK-1553 — the window of the last calls

Given three calls and a window of the last two
When the window is built
Then it starts at the second call, and a window larger than the calls starts where the records do
And `--missed` without `--last` exits 2, and a tree without the engine prints `0 of 0`

Covered: `projects/agent-kit/tests/owner-nudges.test.sh`.

### SC-AK-2260 — the owner events of a session

Given an Esc in a text and in a tool result, a refused call, a plain answer and three approving answers, two naming RT-1 and one RT-2
And a question that asks to approve RT-1 answered by a refusal, and a bare approval of a question about RT-2
When the owner events are read
Then two Esc, one refused call, six answers are counted, the refusal approves nothing, the bare approval approves RT-2
And two approvals again are counted — the second of RT-1 and the second of RT-2
And «Не одобряю», «Неодобряю» and «I don't approve» approve nothing, and «Одобряю RT-1, но не одобряю RT-2» approves RT-1 alone
And the Esc a refused call writes right after it is not counted as a second Esc, while an Esc after a turn of the agent and a typed word is

Covered: `projects/agent-kit/tests/owner-nudges.test.sh`.

### SC-AK-2261 — the kind of a session is read from its edits

Given sessions that edited only task folders and paths outside the copy, one of three edits under `.claude/` in a worktree, and one of four edits under `.claude/`
When the kind of each session is read
Then the first is talk, the second harness, the third product

Covered: `projects/agent-kit/tests/owner-nudges.test.sh`.

### SC-AK-2262 — a merged PR belongs to the last session on its branch

Given two sessions on the branch of RT-5, the second later, and a PR of RT-5 merged on the last day of the window at 23:00 UTC
And the same PR number merged again later, and a PR of RT-9 that no session worked on
When the PRs are read from the history and tied to sessions
Then the PR of RT-5 is counted once and belongs to the second session, and the coverage reads 1 of 2
And a stash made inside the window on a commit whose subject ends with `(#N)` adds no PR
And a tree whose history git cannot read exits 2

Covered: `projects/agent-kit/tests/owner-nudges.test.sh`.

### SC-AK-2263 — a label row counts when it matches an entry of the window

Given rows that match an entry, a row inside the window that matches none and a row after the window
When the labels are read and counted per merged PR
Then the matched rows give the interventions and the wrong results of their kind, and `META` counts as neither
And the row inside the window is without a record, and the row after it is outside the window
And a file without the header, with an unknown code or with a `sid` that begins two sessions exits 2
And so do a missing file, a folder in its place, a moment that is no date and one record labelled twice, by one prefix or by two

Covered: `projects/agent-kit/tests/owner-nudges.test.sh`.

### SC-AK-2264 — the measure prints numbers, and the extract stays outside the tree

Given a session whose owner typed a message with a marker word
When the measure per merged PR is printed and the records are extracted
Then the lines carry the kinds with two decimals, `per PR: none` for a kind without a PR, and no marker word
And the extract outside the tree holds the marker word, and an extract into the tree exits 2
And so does an extract into the tree by another case of letters, through a link or through a link whose target is missing, and the tree gets no file
And an extract into a folder that does not exist exits 2

Covered: `projects/agent-kit/tests/owner-nudges.test.sh`.
