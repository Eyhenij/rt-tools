<!-- rt-kit v0.45.1 · pitfalls/task-flow-plan.md · d288af2aa456 · правится надстройкой, не здесь -->
# Work conduct — the folder, the plan and the progress — cold part

This part of the rule `task-flow` keeps its statements hot and its explanation in the cold part
of `task-flow`, `pitfalls-2.md` there: every article of it stands there whole, with its reasons.

## Pitfalls

The traps of the course of work, this part included, stand in the cold part of `task-flow`, its
`pitfalls.md`. The traps of a check and of the state line stand here.

- **A check of absence is read by its hits, not by its number.** While the plan is written the search
  runs with `-n`, and every hit is read: a word the check wants gone also stands in a live article about
  something else. The check is narrowed to the spot; a live article is never renamed to make a check
  pass.
- **A phrase a check looks for stands on one line of the file.** `grep` reads by lines, and a formatted
  text breaks a sentence anywhere. The check asks for two or three words the writer keeps together, or
  reads lines joined by `tr -s '[:space:]' ' '`.
- **A check of a whole suite is green before the work and measures nothing alone.** `plan-red` runs
  every check on the tree of the plan commit and refuses one that already matches; the layout audit
  and the spec, size and duplicate checks are green there, because they were green before the task.
  Such a check is joined by `&&` to a count of the step's own text or symbol, and the count is what
  is red. The refusal comes before the approval mark, so the plan is not approved yet and its commit
  is amended; an amended plan is a plan the owner did not read, and the owner is asked again — on the
  full path `plan-red` takes an answer given before the amend and does not ask. Once the mark stands,
  a check is replaced only as the item below says.
- **A check the plan got wrong is replaced, not worked around.** An approved plan is not edited: the
  replacement goes into the progress as a line «Check of step N.M replaced» with the new call, its
  expectation, in the form of the pattern `task-flow-resume`. The roles read the new fingerprint, and
  plan-red keeps the approval by the owner's former answer; a step of the Sign line, a waiver or a
  check that reads the task folder goes to the owner's window. Nobody reshapes the work to fit a
  check that measures something else, and nobody marks the step by hand. A commit text after the plan
  commit that says «превышение», «отказ от», «overrun» or «waived» is a revision too: the mark stops
  holding until the roles read it.
- **The edit that moves the state goes alone, before the edits that need it.** Calls of one message are
  judged apart, each against the tree of that minute. Twenty refusals in a row came on edits sent in
  one message with the edit of the state line that lets them through.

## What it is called here

The names of the rule `task-flow`, in its cold part `pitfalls-2.md`.

## Where it lives

In this tree — the table in `implementation.md` next to it.

## Flow

The course of work is drawn whole in the cold part of `task-flow`, `pitfalls-2.md`.

## What of the law is not here

Said for all four parts at once, in the cold part of `task-flow`, `pitfalls-2.md`.

## Patterns

- `task-flow-resume`.
