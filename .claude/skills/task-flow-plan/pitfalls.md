<!-- rt-kit v0.52.0 · pitfalls/task-flow-plan.md · 861c34bd4913 · правится надстройкой, не здесь -->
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
- **A number in backticks is a line of text.** The expected result `= 6` in backticks waits for the line
  «= 6» in the output, and a count never prints it: the step stays red with the work done. A comparison
  and `exit 0` are written bare; the write of a plan is refused otherwise.
- **The footprint names files.** The comparison of a branch with its plan counts a file only by its exact
  path: a directory, a mask, a path with a symbol and a bare word in a row marked «(правится)» name
  nothing, and every file behind them asked for a line «Файл добавлен» at the end of the work. The write of
  a plan refuses such a cell; what is not known yet is named by the line as it comes.
- **A check of a whole suite is green before the work and measures nothing alone.** `plan-red` runs
  every check on the tree of the plan commit and refuses one that already matches; the layout audit
  and the spec, size and duplicate checks are green there, because they were green before the task.
  Such a check is joined by `&&` to a count of the step's own text or symbol, and the count is what
  is red. The refusal comes before the approval mark, so the plan is not approved yet and its commit
  is amended; an amended plan is a plan the owner did not read, and the owner is asked again: the
  answer about the former text is not counted, the window asks about the new one. Once the mark stands,
  a check is replaced only as the item below says.
- **A check that behaviour stays as it was is no step of its own.** The check of a former refusal,
  output or path the work must keep is already green on the tree of the plan commit: `plan-run` shows
  it green before the window, and `plan-red` writes no ready record for the whole plan. Join it by `&&`
  to the check of the step that changes the code beside it, whose own count is red —
  `<the former output> && <the count of the new text>` — as the item about a whole suite does.
- **A check the plan got wrong is replaced, not worked around.** An approved plan is not edited: the
  replacement goes into the progress as a line «Check of step N.M replaced» with the new call, its
  expectation, in the form of the pattern `task-flow-resume`. The roles read the new fingerprint, and
  plan-red keeps the approval by the owner's former answer; a step of the Sign line, a waiver or a
  check that reads the task folder goes to the owner's window. Nobody reshapes the work to fit a
  check that measures something else, and nobody marks the step by hand. A commit text after the plan
  commit that says «превышение», «отказ от», «overrun» or «waived» is a revision too: the mark stops
  holding until the roles read it. Those words are written only for a real lifting; a commit body that
  tells of the work names none of them. An item of the decisions of the progress is read the same way,
  «Цена» included: every reader of a lifting takes the word in any item of the decisions and in a
  commit text, so the price tells of a refusal in other words, and the reading of `qa-engineer`, keyed by the plan's fingerprint, holds.
- **The checks of a plan run as one foreground call under 150 s.** `plan-run` gives that much in all to
  the step checks and to the suites the Input row names, and prints `timeout` past it: the host moves a
  call longer than 180 s to the background whatever its timeout, its output never reaches the call
  result, and the window counts no run. A whole suite of hooks takes longer by itself: it stays in the
  push set, the Input row names no such suite, and the step checks a count of its own text or symbol,
  or one scenario.
- **A step is done inside the branch: a check that turns green only after the merge is no step.** The push
  set refuses while a step is open, so such a step holds it for good, and replacing its check later goes
  to the owner's window when the check stands in the Sign line or reads the task folder. What the merge must
  show, the pipeline of the epic PR green, goes into «Оставшийся шаг» of the PR body.
- **Before the approval a correction amends the commit that added the plan.** The step engine reads the
  plan of the commit that added it, and a correction committed apart is not seen. While that commit is
  not pushed, the correction goes into it — by `git commit --amend`, or by `git reset --soft` and a new
  commit; the roles then read the new fingerprint.
- **Before the roles read a plan, `plan-check` and `plan-claims` are run over it.** The first names every
  check whose expected output has an unknown form, the second every claim and module link the code does
  not hold; a plan the roles read with such a fault is read again by all of them after the fix.
- **The edit that moves the state goes alone, before the edits that need it.** Calls of one message are
  judged apart, each against the tree of that minute. Twenty refusals in a row came on edits sent in
  one message with the edit of the state line that lets them through.
- **The shapes of an answer are listed before the plan goes to its readers, not found by them.** A fix
  that made one optional field mean "nothing there" went to the plan readers three times: the first
  edition did not tell an object without the field from a proxy page, the second missed the second
  reader of the same answer, an array in the field and an explicit `null`. Each round cost three roles
  a full read. The list is short: absent, `null`, another type, not JSON, and every caller.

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
