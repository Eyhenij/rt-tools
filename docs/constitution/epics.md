<!-- rt-kit v0.48.0 · laws/epics.md · ce919f9141b7 · правится надстройкой, не здесь -->
# Law on epics

The law sets how a series of tasks is conducted as one piece of work: declared, ordered, taken task by
task and closed. Work conduct of a single task stands in the law on work conduct; this law adds what
holds the series together.

## Articles

- **Work in which a series of tasks is visible is declared an epic before the first of them.** It is
  declared twice: as a card in the work queue and as a plan next to it. An undeclared series exists
  only in the head of whoever conceived it: the next session sees scattered tasks, finds no order
  and takes the closest.
- **The epic plan names the capability being built, the set of tasks and their order.** A set
  without an order is not an order: two tasks whose order lived in understanding went in the other
  way round, and the second was reworked to fit the first. A capability named in one word is read by
  everyone their own way a week later.
- **The order of an epic's tasks is assigned at planning and holds until the epic ends.** A revision
  along the way is the owner's decision, written where the work goes on. An order assigned anew
  before every task is set by whoever finds it closer, and the epic ends where it grew tiresome.
- **Every task of a declared epic gets its card in the work queue at once, not on the day it is
  taken up.** The epic plan holds the order for the executor; the work queue holds it for whoever
  looks at it. An epic with one card out of ten looks there like one step of work. The card number
  goes into the plan by the same edit: otherwise the plan answers "take the next one" with a title,
  and the card is created again under a new number.
- **Taking the first task of an epic takes the epic itself into work, and the epic card says so.**
  The owner follows the epic by one card, not by its tasks; a card that stays where the epic was
  declared reads as an epic nobody started, however many of its tasks are already done. The card
  moves by the same motion as the first task's, not by a separate step remembered later.
- **Until the epic has ended, the next piece of work is not chosen but taken.** A choice offered to
  the owner while an order stands is a request to assign it again: offering it a second time cancels
  one's own planning.
- **The list of work permitted outside the epic repeats the owner's word; it does not replace it.**
  A number gets there after the owner has named that work, only so that the guard lets it through.
  An executor who wrote the number in alone permitted the work to themselves, and the record cannot
  tell this from the owner's permission.
- **The assignment of an epic belongs to the working tree, not to a branch, and is declared in the
  main branch before the first task under a new epic is created.** The record lies in a file, and
  the file belongs to the branch where it was edited: written into the first task's branch, it is in
  force only there. At the first branch switch the executor works by the new order while the guard
  reads the old one, and the refusal comes at the end of the turn, with the work done and handed in.
- **The next task is taken from the epic plan, not from the work queue list.** The list is sorted by
  number, fresh tasks on top; it does not hold the epic's order and cannot — tasks of all epics lie
  there at once. The epic plan is opened before a task is taken and answers in one call: which task
  is next, and whether it moved to a neighbouring epic.
- **An ended epic is a stop: the owner is shown what was done and is asked for the next work.** While
  the epic goes on, the next work is taken silently; once it has ended, the next step is not
  obvious to both. Work taken outside an ended epic without the owner's word leaves them sure
  the epic continues.
- **An epic is not closed while even one sign of its end is confirmed only by reading.** A sign
  checked by eye closes the work only after a command or a measurement checks it, with their output.
  The note "confirmed by a live measurement" is a promise to check, not a check. Closed on two signs
  out of three, the epic carries the third into the archive, where nobody looks for it.
- **What is noticed along the way and does not belong to the epic becomes a task in the work queue,
  not work now.** A distraction looks cheap until a change to a neighbouring domain turns out to
  have gone out with it: the epic stands still meanwhile, and both pieces of work are rolled back.
- **An epic ends when its tasks have run out, not when it became unclear what comes next.** It
  becomes unclear because the plan was not opened: it lies there and holds decisions not visible in
  the code.
- **The position of an epic is shown to the owner as a table — in the handover and at a stop for the
  owner's decision.** At these two moments the owner looks at the work from outside, to take it into
  a new session or decide where to lead it. The plan is not opened then, and neither the handover
  nor the question shows what is done or what remains.
- **The table shows all tasks of the epic at once — closed, current and assigned.** One row per
  task: place in the order, the task, its state; the current one looks different. Closed tasks stand
  in their actual order, future ones in the assigned one, and the divergence between them is a
  statement too. A list of only the remaining tasks does not show what the work cost; of only the
  closed ones, how much is still ahead.
