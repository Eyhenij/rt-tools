# The refusal line

**Status:** in force · **Revision:** 2026-12-12 · **Scenario prefix:** `SC-AK`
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
- **The three sources of the series** — the plan drift (`plan-drift`), the entry from a handover
  (`handover-entry`) and the stop calls (`stop-calls`): the groups of checks the series of epics is
  judged by. They are not the source of a refusal: a line has one of each.
- **The window** — the local days of the machine from `--since` to `--until` inclusive, the same
  days the report of the series counts.

### What it is called in the interface

Not applicable: the command prints to the terminal of the executor.

## Rules

- **One definition of a refusal counts every branch, and it carries a version.** Two reports that count
  differently cannot be compared. The version is the field `v` of the line; a change of the definition
  raises it. Version 2 names a hook past its time limit and the start requirement of the rules gate,
  which version 1 wrote as `unnamed`.
- **A hook past its time limit is refused on its own name, and the start requirement on `skill-gate`.**
  The hook judged nothing, and the agent paid the refusal on it; both forms of the limit text give the
  name of the file. The engine of the night past its limit is named by the hook that called it.
- **The three sources of the series are a table of rows, and a check stands in one row.** The plan
  drift takes `flow-step-guard`, `task-flow`, `plan-drift-stop`, `plan-ask-guard` and `grill-gate` of
  any source; the entry from a handover takes `skill-gate` of the source `hook`; the stop calls take
  the other lines of the source `stop`. A line outside them is printed on the line `other:`.
- **The window is cut by the local days of the machine, and every print keeps the same lines.** A line
  stands in the window by its moment read in local time, in the print by branch, in `--lines` and in
  `--sources` alike.
- **A number per branch is divided by the named branches.** A named branch without refusals stays in
  the divisor and is printed on the line `without refusals:`. Without `--branches` the divisor is the
  branches with a line in the window, «нет ветки» included; with none it gives 0.00.
- **An input the command cannot read is refused with the code 1 before any count.** A wrong date,
  `--since` later than `--until`, an empty or repeated branch and `--sources` together with `--lines`
  are refused, and so are a day past the end of its month, a key in the place of a value and a key of
  the window named twice. Spaces around a branch name are dropped.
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
- **The keys and the sums of the day metrics do not change.** Their keys are a closed list the receiver
  judges, so the count of `work-result` stays with the main session and its three classes. In new
  records only the name of the check changes, for a hook past its limit and the start requirement.
- **The command prints no text of a message or of a command.** The journals hold the owner's words.

## What is out of scope

- The money, the sessions, the owner's messages and the rework by branch: the report of the series, RT-4154.
- What the hooks refuse and with what words.
- The refusals of the orchestrator themselves: it writes its lines from day 10 of the series.

## Contract

- `node tools/refusal-read.mjs [--lines | --sources] [--branches <names>] [--since <day>] [--until <day>]
  [--written <file.jsonl>] <journal.jsonl or directory>...` — prints a
  line per branch: the name, the total and the number by source. A directory gives all the journals in it. The
  journals of the roles of a session are read with it.
- `--lines` prints the refusal lines instead, one JSON object per line.
- `--sources` prints the three sources of the series instead: a line `<source>: <total> — <check> <n>, ...`
  for each, then `without refusals: <branches>` when there are such, `other: <n> on <m> branches, <x> per
  branch` and `three sources: <n> on <m> branches, <x> per branch`.
- `--branches <name>,<name>` keeps the lines of the named branches; `--since <YYYY-MM-DD>` and `--until
  <YYYY-MM-DD>` keep the lines of the window. All three work with every print.
- `--written` adds the lines another place wrote by the schema. It may be given several times. A line has no
  number of its own, so lines made from the same journals are counted twice.
- A journal row that is not JSON is not counted; the number of such rows goes into the error stream.
- The schema is the file `refusal-line.json` next to the command, in the form of a JSON Schema.

### Refusal codes

Not applicable: there are no procedures. The command ends with the code 1 when no journal is named, a
journal cannot be read, a refusal line is not by the schema, or a key of the window is refused.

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
- **The three sources are rows of a table next to the command** — a new source adds a row. Rejected: a
  chain of conditions in the print.

## Open questions

None.

## History of changes

- 2026-12-10 — written by RT-4153.
- 2026-12-12 — RT-4181: the three sources of the series, the window by local days, version 2 with the
  names of a hook past its limit and of the start requirement.
