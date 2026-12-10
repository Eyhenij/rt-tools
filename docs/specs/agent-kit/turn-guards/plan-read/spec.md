# A plan reaches the owner only after the roles read its last text

**Status:** in force · **Revision:** 2026-12-07 · **Scenario prefix:** `SC-AK`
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
  `planRunLimitSeconds`, read from the main branch; a fraction is allowed, 0.1 at least. It is 150 when
  unset, zero, negative or not a number. The host moves a role's shell call to the background after 180 s, even with an
  explicit limit of 600 s.
- **The verdict line** — the last line of a role's answer: `PLAN-REVIEW <H> ok|blockers <N>`.
- **The roles of the path** — `product-strategist`, `goal-critic` and `qa-engineer`, minus `rolesOff` and
  the roles without a file, both read from the main branch; a light plan has `qa-engineer` alone.
- **The light path** — the answer `none` of the command `planRolesCommand` of the main branch for the plan
  text («лёгкий путь»). Any other answer and any failure is the full path.
- **The ready record** — `.git/rt-kit/ready/<branch>.json` («запись готовности»): the fingerprint of the
  plan text of a red run of `plan-red` and its red output. Only the engine writes it.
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
- **The suites of the row «Input» run side by side in the root of the tree, each in what is left of the limit.**
  Their time is the longest of them, not the sum. A suite past the limit gets its own line `SUITE <path> timeout`,
  and the end carries `timeout`.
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
- **A run with no end line is refused with its move.** A run sent to the background or cut gives no
  `PLAN-RUN-END`: the refusal names a run in the foreground with an explicit time limit of the call, or
  shorter checks. A step past the limit is refused with the move to shorten its check.
- **`goal-critic` proves the reading by the fingerprint of the grill.** A reading of the plan fingerprint
  is refused, and the refusal names `plan-read` of the grill.
- **`plan-run` of the branch plan runs the replacements of its course of work under the fingerprint of the plan text.**
  `plan-read`, the window and `plan-claims` read the plan text without the course of work: only plan.md
  holds the approval.
- **A verdict line with blockers above zero refuses the window, and the refusal gives a ready prompt for the role.**
- **The answer of a background role is read from the hand-back record of the same agent id.**

### The window and the exit

- **The menu of a stuck step passes whatever the state of the plan.**
  The exit check ends a stuck turn only with that menu, so a refusal here locks the session. The
  form is narrow: one question, the two options of the menu with the key of the branch, no preview,
  no multi-select, a question up to 400 characters and a description up to 160. Its words are not
  judged: the options are fixed and its answer writes no approval mark. A label may end in
  « (Recommended)», the mark the host asks of a first option. A window with the two options in a
  broken form, read without case, quotes, end marks and extra spaces, takes the path of any other window,
  and a refusal there names the broken clause.
- **A working plan.md that differs from its last commit refuses any other window, with a holding mark too.**
  The edit is committed first, and an edit of the plan after the approval takes the mark off.
- **While the plan of the branch has no holding mark, any other window is refused when the plan is not committed or the proofs for `H` are missing.**
- **On a branch with a plan, a window about the plan stands only in the exact form.**
- **The exit from the host's plan mode passes only with the proofs for `H` of its plan.**
  Roles run the commands in plan mode, so a one-line pointer gets no pass of its own.
- **A broken engine, an empty input or the time limit refuses the windows about a plan and the exit.**

### The order before the window

The window is the last step of the plan stage: on every task, once for a plan text.

- **`plan-red` needs no answer of the owner: after the roles of the path read the plan and every check ran red, it writes the ready record.**
  A plan the roles did not read, or a check green before the work, gets no record. A shell command does
  not write it, and a run of the plan that touches it is `dirty`. Without an answer `plan-red` ends with
  code 0 and names `plan-window`.
- **`plan-red` without a session record names it.** Where the roles of the path must prove a reading and
  `RT_FLOW_TRANSCRIPT` names no session record of the repository, the refusal names the variable and the
  command.
- **The window of a task after the hand-off of its file and the window of an epic plan after the reading of its roles stand.**
- **A window about a task plan without a ready record of the current plan text is refused, and the refusal names `plan-red`.**
  A record of another fingerprint counts as none; the light path is judged the same way.
- **A window about a plan text the approval mark holds is refused, and so is one after an approving answer of an exact-form window about the current text.**
  The second refusal names `plan-red`, which writes the mark by that answer. After «Не одобряю» the
  window stands. A window that is not about a plan and the exit from plan mode are judged as before.
- **After the window `plan-red` takes the red output of the ready record and writes the mark by the owner's answer.**
  The answer counts after the calls of the roles of the path; an answer about another fingerprint gives
  no mark. An answer already in the record gives the ready record and the mark in one call.
- **The roles of the path are named in one place: three on the full path, `qa-engineer` alone on the light path.**
  The window, `plan-red` and the approving answer ask the same function.
- **The write of plan.md and `plan-red` judge the decision and the claims while no mark holds the text.**
  A mark file alone lifts nothing. The claims are judged on the start of the work, on HEAD at the first
  write; the write judges the cause too.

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
- **After a committed edit of plan.md, `plan-red` runs the checks of the new text on the tree of the start of the work.**
  The start of the work is the commit that added plan.md: there the checks of the done steps are still
  red. The red output of the former mark is taken again only when its fingerprint equals the plan text.
- **The guard of the course of work asks the owner about a new line of the owner.** A line with the
  owner's word, a waived step or stage, the replacement of a check of a step of the Sign line or by one
  that reads the task folder, and an overrun about a suite or a number of the Sign line go to the
  owner's window on the edit. A range of numbers in the Sign line is read whole.
- **A replacement of a step check is read whole by one function, and an item «Файл добавлен» runs to the next item, blank line or heading.**
  The step, the rerun, `plan-run`, `freshOf` and the guard of the course of work read a replacement over
  as many lines as it takes; a line without the arrow is no replacement.
- **Returning plan.md to the text of its last plan commit is never refused.** The write by the edit tool
  passes first; a shell command passes in one form only, `git restore --source=HEAD --staged --worktree
  <own folder>/plan.md`, with no redirect and no `GIT_*` variable. `git checkout HEAD --` stays refused:
  the guard of discarded edits judges it a discard. Another commit, the index, the folder of another
  branch and a shell write into plan.md stay refused.

### The branch and its plan

The files of a branch and its result against the plan are the subdomain `plan-drift`.

### The claims of the plan

The claims a command refutes are the subdomain `plan-claims`.

### The answer of the window

The answer of the window, looked for in every session record of the tree, is the subdomain `plan-read/answer`.
The count of the windows and of the `plan-drift-stop` series over the records is the subdomain
`plan-read/window-count`.

- **A range of scenarios in the row «Input» is read whole.** The numbers after «new:» are the new ones.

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
- `.git/rt-kit/ready/<branch>.json` — the ready record: `plan`, `red`, `planSha256` and `planPath`.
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

- **The window opens on every task, once for a plan text.** The owner's answer of 06.12.2026, «На каждой
  задаче, один раз». Rejected: no window on the light path — a plan would get a mark nobody approved.
- **The ready record lies next to the mark, not inside it.** Rejected: a field of the mark file — the
  readers of the mark would take it for an approval.
- **The proof is a canonical command, not an inference from free text.** Rejected: recognising `Read`,
  `cat -n` and partial reads — every variant is a new hole and a new scenario.
- **The fingerprint replaces «the last write».** Clock times in the record mix zones; a hash does not.
- **The run limit is 150 s by default and read from the main branch.** Six calls of the QA role on
  RT-3959 went to the background after 180 s, each with a limit of 600 s. A branch does not raise its own
  limit.
- **A suite of the Input row runs once, and the step checks read its output.** The suites of the package
  cannot run one case. Rejected: a case filter in every suite — a change of a hundred suites.

## Open questions

Left by RT-3961 without a sign in its epic plan:

- The reason of `flow-ready.mjs` for a changed folder says «put each back as that commit holds it»; for
  plan.md the move is a commit of the edit.
- `plan-drift` names no move for an uncommitted edit of plan.md, where the move is its commit.
- The push check of the plan diff finds no role records for a session started outside the working copy:
  it reads the project directory named by the copy, and a reading counts only without a prefix such as
  `cd …;`.

## History of changes

- 2026-12-03 — the subdomain is written by RT-3887 after the incident of the plan of RT-3866.
- 2026-12-04 — RT-3898: the files of a branch, its result and the epic plan are held by the approved plan.
- 2026-12-04 — RT-3915: the claims of a plan are checked against the tree at the write and before the window.
- 2026-12-05 — RT-3954: the window about a plan waits for the hand-off of its file to the owner, subdomain `handed/`.
- 2026-12-06 — RT-3947: the suites of a plan run side by side; an item «Файл добавлен» is read whole.
- 2026-12-06 — RT-3977: the mark is held by the plan text; the course of work, the grill and the session
  record no longer take it off. The claims of the plan moved into the subdomain `plan-claims`, the files of a branch against its plan into `plan-drift`. The run
  limit comes from the main branch, 150 s by default; an Input suite runs once.
- 2026-12-06 — RT-3960: roles, then `plan-red` with its ready record, then one window on every task; the
  window about a text the mark holds is refused. The agreement on the window order merged here.
- 2026-12-07 — RT-3961: one function reads a replacement whole; `plan-run` sees the replacements; plan.md
  returns to its commit by the edit tool and one shell form; the deadlocks of the plan stage name their
  moves. The agreement on one reading of the steps merged here and into `plan-drift`.
- 2026-12-07 — RT-3995: the answer of the window is looked for in every session record of the tree,
  subdomain `answer/`.
