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
- **The plan text** — `plan.md` of the newest commit of the branch that added or changed it. `H` of a
  task plan is taken of it alone.
- **The start of the work** — the commit that added `plan.md`. `plan-red` runs the checks red on its
  tree, and the work and the touched files are counted from it; an edit of the plan does not move it.
- **The course of work** — the lines of the progress and of the commit texts written after the start of
  the work: replaced step checks, overruns, waived paths, added files.
- **The effective plan** — the plan text plus the course of work: the replacement lines of the progress,
  the overrun items of its decisions and of the own commit texts. The steps and the checks of the result
  read it; it never enters `H`.
- **The canonical reading** — the call `node <…>/task-flow-script.mjs plan-read <file> [--part N]` made by
  a role: it prints `PLAN-SHA256 <H> <path> N/K`, the part of the text and `PLAN-END <H> N/K`.
- **The canonical run** — the call `plan-run <plan>` made by `qa-engineer`: it checks the Modules row, runs
  the suites of the Input row and the step checks and ends with `PLAN-RUN-END <H>`.
- **The run limit** — the time the canonical run and the red run of `plan-red` may take. A tree setting,
  `planRunLimitSeconds`, read from the main branch; a fraction is allowed, 0.1 at least. It is 170 when unset, zero,
  negative or not a number. The host moves a role's shell call to the background after 180 s, even with an
  explicit limit of 600 s.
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
- **A suite of the Input row runs once per run.** `plan-run` and `plan-red` run the suites first as
  `VERBOSE=1 bash <suite> 2>&1` and keep the output. A step check of the form
  `VERBOSE=1 bash <suite> 2>&1` of such a suite inside a step check is replaced by a plain command that
  replays the kept output and code, and bash runs the rest of the check. `pipefail`, `||`, `;` and an
  assignment before the call give what the whole check gives.
- **`plan-run` stops at the run limit and ends with `timeout`.** A role gets the answer before the host
  moves its call to the background.
- **`plan-red` gives no mark to a plan whose red run is longer than the run limit.** It times the Input
  suites and the step checks together. The refusal names the time and the suite or step that took
  longest. The long run is not caught before the roles: the checks do not run at the write.
- **A verdict line with blockers above zero refuses the window, and the refusal gives a ready prompt for the role.**
- **The answer of a background role is read from the hand-back record of the same agent id.**

### The window and the exit

- **A working plan.md that differs from its last commit refuses any window, with a holding mark too.**
  The edit is committed first, and an edit of the plan after the approval takes the mark off.
- **While the plan of the branch has no holding mark, any window is refused when the plan is not committed or the proofs for `H` are missing.**
- **On a branch with a plan, a window about the plan stands only in the exact form.**
- **The exit from the host's plan mode passes only with the proofs for `H` of its plan.**
  Roles run the commands in plan mode, so a one-line pointer gets no pass of its own.
- **A broken engine, an empty input or the time limit refuses the windows about a plan and the exit.**

### The mark

- **The approval mark holds the fingerprint of the plan text, and holds only while it equals the text of the last commit of plan.md.**
- **Only the chosen approving option of an exact-form window whose preview has the current `H` gives a mark.**
  A typed «Одобряю» and the «Other» field give none.
- **The approval mark holds while the plan text equals the text it was given for; nothing else takes it off.**
  Not the course of work, not the grill, not a rebase, not a new session, not a compacted record: the
  record and the answer are confirmed once, when `plan-red` writes the mark. An edit of plan.md takes it
  off, and the next window asks for the new text.
- **A mark of the former edition holds while the plan text equals the text of its plan commit.**
  A mark with the fingerprint of the effective plan of its time, or a mark without one from the legacy
  list; a mark whose window the measure counts unread does not enter the list.
- **A replacement line written for an old check of a step does not cover the check an edit of plan.md wrote.**
  It drops only a line the progress held before the edit that changed that step. A line of an untouched
  step stays. A line written with the edit or after it stays too, an old wording repeated included.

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
- **A file that calls a symbol of the Modules row and is not named by the footprint refuses the plan.**
  A caller names the symbol and imports the module of the symbol by its file name, with or without the
  extension. Test suites, the files of a test folder and laid-out copies are no callers. «calls unchanged» or «вызовы не меняются»
  lifts only the symbol it follows, up to the next path in backticks.
- **A scenario number of the plan that no text of the tree names and that is below the highest of its
  prefix refuses the plan.** A number named in prose of a spec or a rule passes, a retired one too. The
  archive and the task folders prove no number: they list the numbers taken off. A
  number is compared as written, so `05` does not prove `5`. A number inside backticks, or followed by a
  digit, `[` or `(`, is not judged.
- **A step check `grep -c` or `git grep -c` over more than one file, a mask or `-r` refuses the plan,
  unless its output goes on into `awk` or `paste`.** It prints a count per file; only those two add the
  counts up. The refusal names the form `cat <files> | grep -c`. The operands of `-e` and `-f`, the
  targets of a redirection and the revisions of `git grep` before `--` are no files; a call inside
  `bash -c '…'` is read.
- **An epic branch finds the task of a merge by the key of its text when the text names no branch.**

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

- `.git/rt-kit/approval/<branch>.json` — the mark: `planSha256` of the plan text and `planPath` next to
  the old fields; `grillSha256` is no longer written or compared.
- `.git/rt-kit/approval-legacy.json` — the marks without `H` that still hold, written once by the first
  call of the hook.
- `planRunLimitSeconds` in the check settings of the tree, read from the main branch.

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
- **The mechanical claims are rows of the table of `plan-claims`.** A new claim is a new row. Rejected: a
  command of its own per claim — a second refusal path at the write.
- **The run limit is 170 s by default and read from the main branch.** Six calls of the QA role on
  RT-3959 went to the background after 180 s, each with a limit of 600 s. A branch does not raise its own
  limit.
- **A suite of the Input row runs once, and the step checks read its output.** The suites of the package
  cannot run one case. Rejected: a case filter in every suite — a change of a hundred suites.

## Open questions

None.

## History of changes

- 2026-12-03 — the subdomain is written by RT-3887 after the incident of the plan of RT-3866.
- 2026-12-04 — RT-3898: the files of a branch, its result and the epic plan are held by the approved plan.
- 2026-12-04 — RT-3915: the claims of a plan are checked against the tree at the write and before the window.
- 2026-12-06 — RT-3959: the mark is held by the plan text; the course of work, the grill and the session
  record no longer take it off.
- 2026-12-06 — RT-3964: callers outside the footprint, scenario numbers no text names and `grep -c` over
  several files are refused at the write; the run limit of 170 s; an Input suite runs once.
