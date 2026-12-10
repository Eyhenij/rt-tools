# The refusal line

**Status:** in force · **Revision:** 2026-12-10 · **Scenario prefix:** `SC-AK`
**Depends on:** `work-result` — the session record and its three classes of a refusal
**Laws:** `observability`, `verifiability`
**Procedures:** none

## Why

The series of epics about the step engine is judged by the number of refusals on a branch, and no
command gave that number. The day metrics count the main session only, so a refusal of a role is lost.
They do not see a step or a push set that a check turned down. Without one written form each next place
that says «no» would be counted in its own way, and a removed hook would look like an improvement.

## Terminology

- **A refusal line** — one refusal of the agent's action, written by the schema: the version, the
  moment, the session, the branch, the source and the check.
- **The source of a refusal** — the place that said «no»: `hook`, `permission`, `stop`, `result` or
  `orchestrator`.
- **A result refusal** — a step of the plan or a push set that ran and was turned down by its check.

### What it is called in the interface

Not applicable: the command prints to the terminal of the executor.

## Rules

- **One definition of a refusal counts every branch, and it carries a version.** Two reports that count
  differently cannot be compared. The version is the field `v` of the line; a change of the definition
  raises it.
- **A refusal of a role counts as a refusal of the session that called it.** About a tenth of the refusals
  happen to roles.
- **A record repeated in the journals counts once.** A resumed session copies its records. A notice of a
  background command stands in the journal in several forms: only the entries `user` and `attachment` are
  read, and the number of the call tells a repeat. A record without a number is counted as it stands.
- **The moment and the branch of a result refusal are those of its call.** The notice of the end of a set
  comes minutes later.
- **A denial of the permission mode is a refusal, its failure to judge is not.** «The classifier gave no
  verdict» says nothing of the action.
- **The result of a step counts when the command `task-flow-script.mjs step` answered a mismatch or a
  reason it did not run.** It is told by the text of the answer: the step often stands inside a compound
  command that ends with the code 0. The words of a command in the body of a heredoc, in a search or in a
  quoted text are no step, and «nothing to measure before the PR» is no refusal. One call is one refusal,
  however many steps of it did not match. A step run in the background is not counted: its answer goes
  into a file the journal does not hold. Nor is a step inside a quoted text, as in `bash -c`.
- **The result of a push set counts when `git-guard-push-ahead.sh` ended with a code from 1 to 100.** The
  others are none: the set did not judge, or it was stopped.
- **A refusal a hook made of such a call is a hook refusal alone.** The call did not run, so there is no
  result.
- **The lines of rework are not refusals of this count.** They are counted by `node tools/task-rework.mjs`
  and stand in a column of their own in the report of the series.
- **A refusal line not by the schema is refused, with its number and what is wrong.** A line skipped in
  silence would lower the count.
- **A line the command makes itself is judged by the same schema.** The journal that gives another line
  ends the command: the reader and the schema cannot part. The version of a line is taken from the schema.
- **A refusal of a record that names no branch is counted on a line of its own, «нет ветки».** One such
  record would otherwise end the count of every branch.
- **The day metrics do not change.** Their keys are a closed list the receiver judges, so the count of
  `work-result` stays with the main session and its three classes.
- **The command prints no text of a message or of a command.** The journals hold the owner's words.

## What is out of scope

- The money, the sessions, the owner's messages and the rework by branch: the report of the series, RT-4154.
- What the hooks refuse and with what words.
- The refusals of the orchestrator themselves: it writes its lines from day 10 of the series.

## Contract

- `node tools/refusal-read.mjs [--lines] [--written <file.jsonl>] <journal.jsonl or directory>...` — prints a
  line per branch: the name, the total and the number by source. A directory gives all the journals in it. The
  journals of the roles of a session are read with it.
- `--lines` prints the refusal lines instead, one JSON object per line.
- `--written` adds the lines another place wrote by the schema. It may be given several times. A line has no
  number of its own, so lines made from the same journals are counted twice.
- A journal row that is not JSON is not counted; the number of such rows goes into the error stream.
- The schema is the file `refusal-line.json` next to the command, in the form of a JSON Schema.

### Refusal codes

Not applicable: there are no procedures. The command ends with the code 1 when no journal is named, a
journal cannot be read, or a refusal line is not by the schema.

## Data

The journals of the sessions, the client's own, are only read. The command writes nothing.

## Screens and states

Not applicable: no screens.

## Cross-cutting requirements

### Locales

The command prints names and numbers.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

A journal holds several branches: a line belongs to the branch of its record, a result — to the branch of
its call.

## Decisions

- **The count of roles and results stands apart from the day metrics** — their past numbers would move.
  Rejected: widening `eventsOf`.
- **A step is told by the text of its answer, a set by the code of its end** — the first hides its code in a
  compound command, the second prints into a log. Rejected: one sign for both.

## Open questions

None.

## History of changes

- 2026-12-10 — written by RT-4153.
