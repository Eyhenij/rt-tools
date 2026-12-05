# A plan reaches the owner only after the roles read its last text

**Status:** in force · **Revision:** 2026-12-03 · **Scenario prefix:** `SC-AK`
**Depends on:** `docs/specs/agent-kit/turn-guards/flow-script/spec.md`,
`docs/specs/agent-kit/turn-guards/flow-script/step-mark/spec.md`
**Laws:** `work-conduct`, `verifiability`
**Procedures:** none

## Why

The approval of a plan was held by one model, the judge of questions. A plan rewritten after the roles
read it still reached the owner in an approval window: the judge saw role calls in the record and did not
see that they read an older text. On 2026-12-03 the plan of RT-3866 went to the owner this way with five
blockers, each found by one command. A rule a model holds is a rule the model may miss.

This subdomain makes the reading a fact the engine checks: the plan has a fingerprint, a role proves it
read that fingerprint by a canonical command, `qa-engineer` proves it ran the plan, and the window, the
exit from the host's plan mode and the approval mark open only with these proofs for the current
fingerprint.

## Terminology

- **The fingerprint (`H`)** — SHA-256 of a text with `\r` and trailing spaces removed.
- **The effective plan** — `plan.md` at the plan commit, plus the replacement lines of the progress and
  the overrun items of its decisions, taken from the working file, and the overrun items of the own commit
  texts after the plan commit: the coupling check lifts growth by them, so a commit text with such an item
  changes `H`.
- **The canonical reading** — the call `node <…>/task-flow-script.mjs plan-read <file> [--part N]` made by
  a role: it prints `PLAN-SHA256 <H> <path> N/K`, the part of the text and `PLAN-END <H> N/K`.
- **The canonical run** — the call `plan-run <plan>` made by `qa-engineer`: it checks the Modules row, runs
  the step checks and the suites of the Input row and ends with `PLAN-RUN-END <H>`.
- **The verdict line** — the last line of a role's answer: `PLAN-REVIEW <H> ok|blockers <N>`.
- **The roles of the path** — `product-strategist`, `goal-critic` and `qa-engineer`, minus `rolesOff` and
  the roles without a file, both read from the main branch; a light plan has `qa-engineer` alone.
- **The exact-form window** — one question `Одобряете план <key>?`, header `План`, options
  `Одобряю план <key>` and `Не одобряю план <key>`, the approving option's `preview` being the effective
  plan.

### What it is called in the interface

There is no interface: the hook refuses a window or the exit from plan mode with the roles and commands
missing, or stays silent.

## Rules

### The proofs

- **A role proves the reading only by the canonical command over every part, in a finished record of a role of the path.**
  `cat`, the read tool, a part of the output, a pipe or a redirection prove nothing.
- **Role records cannot be written by a tool or by a shell command naming their path.**
- **`qa-engineer` proves the run only by `plan-run` ending with `PLAN-RUN-END <H>`, without `dirty` and `timeout`.**
  Red step checks count: before the code they are red by design.
- **`plan-run` writes nothing.** A changed file of the tree, of the step marks or of the approval marks is `dirty`.
- **A verdict line with blockers above zero refuses the window, and the refusal gives a ready prompt for the role.**
- **The answer of a background role is read from the hand-back record of the same agent id.**

### The window and the exit

- **A working plan that differs from the plan commit refuses any window, with a holding mark too.**
  After the approval a plan is not edited: a revision goes as a line of the progress.
- **While the plan of the branch has no holding mark, any window is refused when the plan is not committed or the proofs for `H` are missing.**
- **On a branch with a plan, a window about the plan stands only in the exact form.**
- **The exit from the host's plan mode passes only with the proofs for `H` of its plan.**
  Roles run the commands in plan mode, so a one-line pointer gets no pass of its own.
- **A broken engine, an empty input or the time limit refuses the windows about a plan and the exit.**

### The mark

- **The approval mark holds the fingerprints of the plan and of the grill, and holds only while both equal the effective ones.**
- **Only the chosen approving option of an exact-form window whose preview has the current `H` gives a mark.**
  A typed «Одобряю» and the «Other» field give none.
- **A replacement line of the progress changes `H`, and the mark stops holding until the roles read it.**
- **A revision the roles read keeps the approval: `plan-red` rewrites the mark by the place of the owner's former answer.**
  The roles read the new `H` canonically, the grill is the same, the tree has roles of the path, and every
  replaced check is red on the tree of the plan. A line the owner decides goes to the window instead: it
  carries the owner's word, waives a step or a stage, replaces a step of the Sign line, reads the task
  folder, or names a Sign number or suite in an overrun. A line the mark already holds, the owner saw it
  in the window, is not asked again.
- **The guard of the course of work asks the owner only on the replacement of a step of the Sign line.**
- **A mark without `H` holds the old way only from the legacy list, and only until the first replacement line.**
  A mark whose window the measure counts unread does not enter the list.

### The branch and its plan

- **Every file a branch changed outside the service directories is named by its approved plan.**
  The footprint, the Modules row or a line «Файл добавлен» of the progress names it; a laid-out copy is
  named by its resource, a file of the root by its name with an extension or a leading dot. The end of a
  turn and the push refuse a file outside the plan by its name.
- **A branch without a plan and with code is refused.**
- **A file of the branch grows only within the Budget of its plan.**
- **An epic branch takes code only by the merge of a task that kept to its plan.** A task merged before
  the first commit carrying the end-of-turn hook is history.
- **A task branch with code is pushed only after `qa-engineer` checked the result against the plan.**
  The role reads every part of `plan-diff-read` and ends with `PLAN-DIFF <D> <H> match`; a new commit
  changes `D` and asks the check again.

### The claims of the plan

- **A plan whose claim one command refutes is not written, and a window about it is refused.** A claim is
  a number or a check the tree measures: a step check of a test suite by its exit code, a Budget «up to N»
  below the lines of the file, a Coupling «was» other than the count, a code file of the footprint without
  a coupling number, more new Modules paths than promised. The write is judged on HEAD, the window on the
  plan commit; `plan-claims` prints the same.
- **An epic branch finds the task of a merge by the key of its text when the text names no branch.**
- **A range of scenarios in the row «Input» is read whole, and the numbers after «new:» are new ones.**
  `SC-AK-1…SC-AK-5`, `SC-AK-1...5` and `SC-AK-1 — SC-AK-5` name five numbers; a range over 100, reversed
  or with two prefixes names its two ends only. A number after «new:» that already stands as a scenario
  heading of the tree refuses the write of the plan.
- **A new test suite is not a new code file of the Budget, and the numbers of the Budget are read from its row only.**

### The epic plan

- **A window about a plan on the main branch is refused.** An epic plan is approved on its epic branch.
- **On an epic branch a window about the plan stands after the roles read the epic plan, and only in the exact form.**
  The fingerprint of the epic plan ignores the column «Состояние»: a merged task does not reopen it.
- **`plan-red` on an epic branch writes the approval mark of the epic plan.**

### The measure

- **`plan-ask-live.sh --count` reports the windows and exits that passed without proofs for `H`.**

## What is out of scope

- Whether the findings of a role and its verdict are right: the roles and the owner judge that.
- A window about a plan on a task branch without a plan is refused with «nothing to approve».
- The server side: a task PR into an epic branch runs no pipeline, and the push of another machine
  without the push set is not judged.
- A plan retold in the text of a turn without a window, a forged main branch, a record written by a script
  with a computed path and roles started by a host program.

## Contract

The commands of the engine, all through `task-flow-script.mjs`: `plan-read`, `plan-run`, `plan-window`
(prints the exact-form window of the current plan), `plan-ask-call` (the verdict of the hook),
`plan-drift-call [--branch <name>] [--push]` (the files of a branch against its plan) and
`plan-diff-read [--part N]` (the plan and the diff for `qa-engineer`).

### Refusal codes

Not applicable: a refusal is the text of the hook.

## Data

- `.git/rt-kit/approval/<branch>.json` — the mark: `planSha256`, `grillSha256`, `planPath` next to the old
  fields.
- `.git/rt-kit/approval-legacy.json` — the marks without `H` that still hold, written once by the first
  call of the hook.

## Screens and states

Not applicable.

## Cross-cutting requirements

### Locales

Not applicable: the refusals are in the language of the rules.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

An output longer than 24 000 bytes is cut in parts, and the proof needs all of them.

## Decisions

- **The proof is a canonical command, not an inference from free text.** Rejected: recognising `Read`,
  `cat -n` and partial reads — every variant is a new hole and a new scenario.
- **The fingerprint replaces «the last write».** Clock times in the record mix zones; a hash does not.

## Open questions

None.

## History of changes

- 2026-12-03 — the subdomain is written by RT-3887 after the incident of the plan of RT-3866.
- 2026-12-04 — RT-3898: the files of a branch, its result and the epic plan are held by the approved plan.
- 2026-12-04 — RT-3915: the claims of a plan are checked against the tree at the write and before the window.
- 2026-12-05 — RT-3934: a revision the roles read keeps the approval; a range of scenarios is read whole.
