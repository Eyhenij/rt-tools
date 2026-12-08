# Scenarios — the release journal of a package

The identifier stands at the start of the test title, followed by a dash. The prefix is shared by
the domain; SC-AK-680 moved here from the scenarios of the checks with its number.

### SC-AK-680 — the release journal is split by the move that grows it

Given the release journal outgrew the length limit of a document
When a new edition is released
Then the old releases leave into a separate file by the same commit that raised the edition:
measured at the push, the journal stopped the push of the whole tree — and not for whoever grew it.
The journal is counted formatted, and the split writes it formatted: the split of 0.23.1 counted
500 unformatted lines, and the formatter made them 501

Covered: `tools/tests/changelog-split.test.sh`.

### SC-AK-2282 — the release section holds one line per merged task

Given the merges of PRs since the last tag of a package
When the release builds its section
Then each task whose own commits change the shipped files gives one line: its key, the PR title
and number. The title comes from the subject `[RT-N] <title> (#M)`, from the first line of the
body under the default merge subject of the host, or from the host when the body is empty; two PRs of one key
give one line with both numbers. A journal built from commits gave the reader six lines of one task

Covered: `tools/tests/changelog-release.test.sh`.

### SC-AK-2283 — what is no task of the release gives no line

Given a task branch that merged main into itself, an epic with a commit of its own, a task that
changed only tests, the code graphs and the showcase, a task that changed only the build settings,
and a commit outside any task PR
When the release builds its section
Then the task and the build-settings task get their lines, and the foreign commit, the epic, the
tests-only task and the direct commit give none

Covered: `tools/tests/changelog-release.test.sh`.

### SC-AK-2284 — a breaking task is marked, and a silent host stops the release

Given a task with `!` in the type of its own commit, and a merge whose title only the host knows
When the release builds its section
Then the breaking task carries ⚠, the heading keeps the form the release metric and the journal
split read, and a host that does not answer stops the release with the journal untouched

Covered: `tools/tests/changelog-release.test.sh`.
