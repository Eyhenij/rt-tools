# The report of the series

**Status:** in force · **Revision:** 2026-12-10 · **Scenario prefix:** `SC-AK`
**Depends on:** `refusal-line` — one definition of a refusal and its count by branch
**Laws:** `observability`, `verifiability`
**Procedures:** none

## Why

The series of epics about the step engine is judged by four numbers, and three commands gave them over
different windows. The report of the money told a branch of the whole course by two launches of one role.
A role is launched once per task now and its second round goes by a message, so no new branch was found.
The journals the numbers come from leave the disk with time, and the base of the series moved in a day.

## Terminology

- **A branch of the whole course** — a branch of a task on which all three review roles were called, the
  push set was run and a PR was opened.
- **The base of the series** — the numbers of the branches before the series, kept in a file next to its plan.

### What it is called in the interface

Not applicable: the command prints to the terminal.

## Rules

- **One command prints the four numbers of the milestone with their thresholds.** They are the refusals per
  session, the refusals per branch, the money per branch and the messages of the owner per branch. Beside
  each stands «прошло» or «нет»; a number equal to its threshold has passed. The thresholds are the owner's:
  5 refusals, $30 and 6.6 messages.
- **The threshold of the refusals per branch is a tenth of the base, and not less than two.** Work split into
  many sessions would otherwise lower the count per session by itself.
- **A branch of the whole course is told by the three roles, the push set and the PR.** The light path calls
  no `product-strategist`. How many rounds there were, and whether by a launch or by a message, changes
  nothing.
- **The money and the messages of a branch are those `session:time --cost` answers.** The report takes them
  from it and does not count them anew.
- **The refusals are those of the refusal line, and none is lost.** The branches of the whole course, the other
  branches of tasks and the rest add up to the whole count of the window.
- **The refusals per session are all the refusals of the branches over all their different sessions.** A session
  that worked on two branches is one.
- **What cannot be counted is printed as «нет данных», never as a zero.** A mean leaves such a branch out. The
  models without a price are named under the table, with the count of their answers.
- **A branch of the base the journals of its window no longer show is named «нет в журналах», with the reason
  the file gives.** A journal leaves the disk whole or in part, and the branch is then no branch of the whole
  course any more.
- **The base is a file of one line per branch, its first line holds the window and the sums.** The report prints
  the base beside the numbers of the window. The first line may hold a note of the owner of the file, as how
  the base was counted before, and the report prints it under the numbers.
- **The refusals of the rules gate per session stand apart, the base against the time after the release 0.51.0.**
  The release is the moment of the commit its tag `rt-agent-kit@0.51.0` names; a tree without the tag prints
  «нет данных». The sessions counted are those of the branches of tasks that worked after that moment,
  whenever they began. With fewer than three the line says «данных мало».
- **The entry is one number with its commit and date.** It is what `agent-kit cost` of the built package
  answers; a tree that has not built the package prints «нет данных». The entry of past branches cannot be
  restored.
- **Every branch names the version of the package on the last commit of its task, and the report names its own
  version.** Numbers of two versions are not compared in silence: the line of the base says its window and
  version, and that the numbers of another version cannot be compared.
- **The command prints no text of a message or of a command.** The journals hold the owner's words.

## What is out of scope

- The limit of the entry that stops a push: RT-4155.
- The refusals the orchestrator writes: they appear from day 10 of the series.
- How `session:time` splits the time of a task into steps.

## Contract

- `pnpm run series:report -- [--since <day>] [--until <day>] [--base <file>] [--json]` — prints the milestone,
  the entry, a line per branch, the refusals of the other places and the line of the rules gate. The days are
  those of this machine; without them the window is everything the journals hold.
- `--write-base <file>` writes the window as a base: a line of the window and the sums, then a line per branch.
  A file that stands is never written over: its note and its branches added by hand would be lost.
- The columns of a branch: refusals by source, sessions, money, messages of the owner, lines of rework, the
  version of the package. A line of a branch of the whole course, and of a branch of the base the journals no
  longer show, begins with two spaces and its name; no other line does.

### Refusal codes

Not applicable: there are no procedures. The command ends with the code 1 when there is no journal, the window
ends before it begins or is no day, an argument is unknown, a line of the base is not JSON, or the file to write
a base into stands already.

## Data

The journals of every copy of the tree and of their roles are only read. The base lies in the file
`docs/plans/series-base.jsonl`; the command writes it only under `--write-base`.

## Screens and states

Not applicable: no screens.

## Cross-cutting requirements

### Locales

The report is printed in the language of the owner.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

A session holds several branches: its records and refusals belong to the branch of each record.

## Decisions

- **The whole course is told by the roles called, not by the rounds** — a round by a message leaves no launch in
  the journal. Rejected: counting a message to a role as a launch, since the same role reads the plan too.
- **The base is kept in a file** — the client removes old journals, and a base counted anew is another base.
  Rejected: the numbers in the text of the plan.

## Open questions

None.

## History of changes

- 2026-12-10 — written by RT-4154.
