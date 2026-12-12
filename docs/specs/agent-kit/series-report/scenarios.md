# Scenarios — the report of the series

The identifier stands at the start of the test title, followed by a dash. The prefix is shared by the
domain.

### SC-AK-2728 — a branch shows its numbers

Given two branches of the whole course. The first has refusals of several sources, one of them of a role,
priced answers, two messages of the owner and two sessions; the records of one session are repeated in
another journal, and one session worked on the second branch too. Each task has a commit with its own
version of the package, the first one a commit of its first review round. Refusals and a session of the
first branch lie before and after the window, and others stand on a branch that is not of the whole course. The built package answers the weight of the entry
When the report is asked
Then the line of the first branch holds the refusals by source as counted by hand, two sessions, its lines of
rework and its version, the second its other version, and the money and the messages are those
`session:time --cost` answers; the refusals per session take the shared session once, and neither they nor the
refusals per branch hold those of the other branches; the report names its own
version and the entry with its commit and date

Covered: `tools/tests/series-report.test.sh`.

### SC-AK-2729 — the whole course is told by three roles, the set and the PR

Given a branch with all three roles called once, a set and a PR, five branches that each lack one of these
five, and a refusal on each of them and on the main branch
When the report is asked
Then the first branch alone stands in the lines, and the refusals of the others are summed apart so that all
add up to the count of the refusal line

Covered: `tools/tests/series-report.test.sh`.

### SC-AK-2730 — what cannot be counted is said in words

Given a branch whose answers carry no price, a tree without a file of the base and without the built package, and
then with one that answers no JSON
When the report is asked
Then the money and the messages of the branch, the base and the entry read «нет данных», the means of the
money and of the messages leave the branch out, and the model without a price is named

Covered: `tools/tests/series-report.test.sh`.

### SC-AK-2731 — the milestone passes or not

Given a base of thirty refusals per branch and a window exactly at every threshold, and then a window above
every one of them
When the report is asked
Then the four numbers read «прошло», and then «нет»; the threshold of the refusals per branch is three, and
with a base of ten it is two

Covered: `tools/tests/series-report.test.sh`.

### SC-AK-2732 — the rules gate is compared after the release

Given a refusal of the rules gate before the tag of the release, and after it two of them on one session of a
branch of a task, one of another hook, one on the main branch and a second session of a branch of a task with
no refusal, and then a third such session
When the report is asked
Then the first answer says «данных мало», and the second says 0.67 per session, two on three sessions, beside
the number of the base. A window that ends before the release changes nothing there. In a tree without the tag
the line says «нет данных»

Covered: `tools/tests/series-report.test.sh`.

### SC-AK-2733 — the base is written and read back

Given a window with branches of the whole course
When it is written as a base with a note, the journal of one branch loses its PR and the journal of another is
removed, and the report of the same window is asked
Then the base holds a line per branch, the report prints its numbers, its window, its version and its note
beside its own, says when the version is another, and names both branches with «нет в журналах» and the reason of the file, and a branch found leaves no such line

Covered: `tools/tests/series-report.test.sh`.

### SC-AK-2734 — a report with nothing to count is refused

Given no journal, a window that ends before it begins, a day that is none, an unknown argument, a broken
line of the base or a base written over a standing one
When the report is asked
Then it ends with the code 1; the words of the owner in a journal never stand in its output

Covered: `tools/tests/series-report.test.sh`.
