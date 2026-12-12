# Scenarios — the refusal line

The identifier stands at the start of the test title, followed by a dash. The prefix is shared by the
domain.

### SC-AK-2720 — every source gives its line

Given a journal with a call refused by a hook, a call refused by the permission mode, a refused end of
a turn, a step that did not match and a push set that ended red
When the journal is counted
Then the lines are five, two of them with the source `result`, and each carries the version, the moment,
the session, the branch, the source and the check

Covered: `projects/agent-kit/tests/refusal-line.test.sh`.

### SC-AK-2721 — what is no refusal gives no line

Given a step that matched, a step with nothing to measure before the PR, a set that ended with the code 0,
101, 102, 129 or 143, a command that failed, a verdict the permission mode did not give, and three kinds of
a command that prints the words of a mismatch without running a step: a heredoc, a `grep` and a `cat`
When the journal is counted
Then there are no lines

Covered: `projects/agent-kit/tests/refusal-line.test.sh`.

### SC-AK-2722 — a refusal of a role counts

Given a journal of a session and, in the directory of its roles, a journal with one hook refusal
When the command is given the journal of the session, and then its directory
Then both times the refusal is counted on the branch of the role, and a record that names no branch is
counted on the line «нет ветки»

Covered: `projects/agent-kit/tests/refusal-line.test.sh`.

### SC-AK-2723 — a repeated record counts once

Given two journals that hold the same records, and a notice of a red set written as `user`, `attachment` and
`queue-operation` entries
When both are counted
Then each refusal is counted once

Covered: `projects/agent-kit/tests/refusal-line.test.sh`.

### SC-AK-2724 — a line not by the schema is refused

Given written lines: one by the schema, one without a field, one with an unknown source, one of another
version, one with a field the schema does not know, and one that is not JSON
When the command is given each of them
Then the first is added to the count, the lines `--lines` printed are taken back whole, and for each of
the others the command ends with the code 1 and names the line and what is wrong

Covered: `projects/agent-kit/tests/refusal-line.test.sh`.

### SC-AK-2725 — a count with nothing to read is refused

Given no journal, or a journal that does not exist
When the command runs
Then it ends with the code 1 and prints no count; a journal with a broken row is counted, and the number
of such rows is named

Covered: `projects/agent-kit/tests/refusal-line.test.sh`.

### SC-AK-2727 — one call is one refusal

Given one command that ran three steps, two of which did not match
When the journal is counted
Then the line is one

Covered: `projects/agent-kit/tests/refusal-line.test.sh`.

### SC-AK-2726 — the day metrics stay as they were

Given the journal of the scenario SC-AK-2720 with a hook refusal of a role added
When the day metrics count it
Then they answer three refusals: the hook, the permission and the end of a turn of the main session

Covered: `projects/agent-kit/tests/refusal-line.test.sh`.

### SC-AK-2742 — the three sources of the series

Given a journal with refusals of `flow-step-guard`, `task-flow`, `plan-drift-stop` of the source `stop`,
`skill-gate`, `turn-exit-guard`, `dispatch-broken`, `prose-style-guard` and a red step
When `--sources` prints it
Then the plan drift, the entry from a handover and the stop calls stand with their checks, and the lines
`other:` and `three sources:` follow them

Covered: `projects/agent-kit/tests/refusal-line.test.sh`.

### SC-AK-2743 — the window by local days

Given the zone of Novosibirsk, UTC+7, and lines at 18:00 UTC on 09.12, at 16:00 UTC on 11.12 and at 18:00 UTC
on 11.12
When the window from 10.12 to 11.12 is read by `--lines`, by branch and by `--sources`
Then the first two lines stand in it and the third does not, in every print

Covered: `projects/agent-kit/tests/refusal-line.test.sh`.

### SC-AK-2744 — the divisor per branch

Given a named branch without refusals, a count without `--branches` and an empty window
When `--sources` prints them
Then the named branch stays in the divisor and stands on the line `without refusals:`, the count without
names divides by the branches with lines, and the empty window gives 0.00

Covered: `projects/agent-kit/tests/refusal-line.test.sh`.

### SC-AK-2745 — a refused input

Given a wrong date, a day past the end of its month, `--since` later than `--until`, an empty list of
branches, a key in the place of the list, a repeated branch, a key of the window named twice, and
`--sources` together with `--lines`
When the command runs
Then it ends with the code 1 and prints no count; a branch name with spaces around it is taken

Covered: `projects/agent-kit/tests/refusal-line.test.sh`.

### SC-AK-2746 — a refusal without a name gets one

Given the texts of a hook past its limit in both forms, for `flow-step-guard` and `plan-ask-guard`, the
text of the engine of the night past its limit for `night-ask-guard`, and the text of the start
requirement, all taken from the hooks themselves
When a journal with each of them is counted
Then the check is the name of the hook, or `skill-gate` for the start requirement, and the line carries
the version 2

Covered: `projects/agent-kit/tests/refusal-line.test.sh`.
