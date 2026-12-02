---
name: autonomous-work
kind: rule
law: autonomous-work
description: Rule under the autonomous-work law. Load when the owner has left and asked for unattended work — a chain of branches, a default instead of a question, nothing outside but what the owner named, a list by morning. Pattern autonomous-work-run. One piece of work — rule task-flow.
---
<!-- rt-kit v0.43.0 · rules/autonomous-work.md · e8e80698fa13 · правится надстройкой, не здесь -->

# Autonomous work — how it works here

Rule under the law `docs/constitution/autonomous-work.md`. The law says what must be true when the
owner is not around; here — what it is called in the tree and what changes in the ordinary course of
work. The course of work itself — rule `task-flow`, the end of a turn — `turn-conduct`, delivery —
`git-workflow`: an autonomous session does not cancel them, it narrows them.

**Cold part:** `pitfalls.md` next to it — traps already stepped on. Loaded on demand, not together
with the rule.

## What it is called here

| In the law | Here |
| --- | --- |
| an autonomous session | the owner's request to work without them, stated in words; started by the command `/night` with a time boundary, or by words with no moment named |
| a default instead of a question | a "Decisions" line in the grill: what was taken, the reason and the cost of a mistake |
| work visible from outside | pushing a branch — `task:new --epic` pushes one too — opening a PR, merging, publishing the package, sending cargo; moving a card on the work queue is not among them: the session moves it back itself, and nobody acts on it before morning |
| a chain | the branch of each next piece of work is created from the branch of the previous one |
| the morning list | a file the command `/night` creates; for a night with no moment the session writes it. Every closed work appends: the work, the branch, what backs it, what it waits for. The last message gives it whole |
| the boundary and the allowance | lines in the head of the list. `Автономно до: ГГГГ-ММ-ДДTЧЧ:ММ` stands for a night with a moment, and the guards read it. With no moment `Граница:` quotes the order. `Разрешено:` carries the owner's words |
| postponed work | a task that needs the owner's word: its state on the board does not move |

## Where it lives

In this tree — the table in `implementation.md` next to it: how an autonomous session is declared,
where the morning list is kept and what key the chain's tasks have. Paths live there, not here: the
rule travels between repositories, and each tree has its own layout.

## Flow

```mermaid
flowchart TD
    A[The owner declared an autonomous session] --> B[A task is taken from the epic plan, or from the work queue]
    B --> C{The owner's word is needed}
    C -->|Yes| D[The task is not taken, the reason goes into the morning list]
    C -->|No| H{The readiness sign can be named as a command}
    H -->|No| D
    H -->|Yes| E[The branch is created from the previous work, not from the base]
    E --> F[Task folder, grill with defaults, plan]
    F --> G[Work by stages; each stage ends with a commit]
    G --> I{Run green}
    I -->|Red is fixed in the same branch| J[The task folder is taken apart; the work stops before the PR unless the owner named the PR and the merge]
    I -->|Red cannot be fixed, or the owner's word is needed| X[The work stops: the card goes back, the list says the branch is not merged]
    X --> K
    J --> K{The night is not over}
    K -->|Yes| B
    K -->|No| L[Morning list: what was done, where it lies, what backs it, what it waits for]
    D --> K
```

## How the law applies here

- **The session is started by the command `/night`, and the time boundary goes to it as an
  argument.** Assembled from memory, the night shows what was forgotten only in the morning. The
  command takes the boundary, raises this rule and the pattern, makes the checks that cost a whole
  night if met at three o'clock, and creates the file of the morning list. A boundary that is an
  event is written there as the latest moment the owner expects it.
- **A night declared by words, with no moment named, starts with the same steps, and its list quotes
  the order.** The head carries the line `Граница: до слова владельца — «<приказ дословно>»` and no
  line `Автономно до:`; the quote is the owner's last message before leaving, word for word. The
  guards take it for night while the owner's last word holds the quote, a complaint about a stop apart
  and a ban on questions too, and for day without the list or the quote. A new order that continues the night becomes the quote.
  Without the command the list is written before any other step: with no list no guard sees the night.
- **The command called without a boundary asks the owner for one and starts nothing.** They are
  still here at that minute; a session without a boundary is work without an end.
- **The owner's word or return before the boundary ends the night at once.** The line
  `Автономно до:` gets the current moment before any other step: until then the guards answer the
  owner at the desk as if they were away. A night with no moment ends by the owner's next word
  without the quote. A complaint about a stop or a ban on questions ends no night, timed or not.
- **A question window is not opened while the night runs.** `night-ask-guard` refuses it, after the
  line of the end of work too, and names the default: the grill, the morning list, the next work. A
  plan approval has no default: its code waits for it, and the rest of the task goes on.
- **No other window is opened at night either.** A guard's question turns into a refusal that carries
  the text of its window. The permission window of the host is refused by `night-permission-guard`.
  That guard only refuses. It passes the exit from the plan mode and an edit of the morning list by
  an edit tool. A call refused so, or by the automatic mode of the host, is not repeated in another
  form: another way is taken, or the task is postponed.
- **Every address to a person is one banned call at night.** A question in text or in a window, a menu,
  a button of the wrap-up, a request for an approval and a call that opens a permission window are
  not made: each would hold the work until a person decides. A default, a line of the morning list
  or a postponement stands in their place, and the work does not wait for an answer.
- **The plan mode is not entered at night.** It is left only through an approval window. A session in
  it leaves it before the owner goes.
- **A night with no work left ends by a line of the list.** The queue is asked by a command and
  holds nothing to take: the list is completed, and its last line opens with
  «Работа ночи кончилась». The turn-exit guard releases the turn by it. A new order of a night
  removes that line before any other step: left in place, it releases the first turn of the new night.
  After a complaint or a ban it releases nothing: removed, the message quoted, the queue re-asked.
- **The command does not repeat the order of the night.** It raises the rule and the pattern:
  rewritten into the command, the order would become a second source and diverge from the first
  silently.
- **The branch of the next work is created from the previous one, not from main.** The first — from
  the epic branch, or from main where the work has no epic; each next — from the tip of the
  previous: `git checkout -b <КЛЮЧ>-<номер>-<slug> <прошлая-ветка>`. They merge in turn from the
  bottom up, and each PR stands on the previous one. A night work stops in the state
  `папка-разобрана`, unless the owner named its push, PR and merge. A base that moved during the night — main or
  the epic branch — is merged into the previous branch locally before the next branch is created:
  a delivery check refuses a base without it, and the fix it names needs a push.
- **Nothing goes outside during the night except what the owner named when leaving.** No push, PR,
  merge, publishing or cargo send past their word: all of it is visible to others, and a person
  cancels it. Their word goes verbatim into the head of the morning list as the line `Разрешено:`,
  and each list line names the allowance it used. Cargo marks that need a merge wait for the merge.
- **The allowed night calls are rehearsed before the owner leaves, and none waits on a
  permission prompt.** A kind with a form that changes nothing is run twice with different data. A merge, a
  publication or a send is never rehearsed by doing it: the owner's own allow rule covers it. A call
  that prompts with no such rule leaves the allowance. The calls of the cycle — the column move, the
  queue audit — are rehearsed too, one call each, no substitution and no chain unless a guard demands it.
  `/night` prints the `permissions.ask` rules of the settings. A command they name is refused at night.
- **An interrupted call cancels that call, not the session.** The work goes on with the next step,
  and a turn of the night ends with neither a promise nor a question in text.
- **The order to work alone is not an approval.** No plan, mockup or look is approved by it, and it
  is never quoted in an approval record. On plan approval at night: only the code a guard holds
  until the plan is approved waits. The branch, the grill, the plan and its reading by the roles go
  on, and the list names the approval it lacks. A whole task is postponed only for an answer of the
  owner that has no default.
- **An incident analysis is written at night at once.** It goes to the intake only if the owner
  named the send; otherwise the list names it.
- **A task that needs the owner's word is not taken at all.** The approval of a plan is no such word:
  see the article on the order to work alone. Its state on the board does not move:
  a task taken and postponed halfway looks done, and the next session does not come back to it. A
  task that runs into the owner's word halfway stops the way unfixable red does. A missing approval of
  a plan is no such word: only the code waits, and the rest of the task goes on.
- **A default is written where the owner's answer would have been written.** As a line in the grill:
  what was taken, why and what a mistake will cost. A silent default cannot be told from knowledge.
- **The readiness sign is named as a command before the stage begins.** The executor's look confirms
  nothing in an autonomous session: there is nobody to check it until morning.
- **A red run is fixed in the same branch, not postponed.** Postponed, it reaches the owner together
  with a branch that cannot be merged. Red that cannot be made green stops this work: its card goes
  back to its former column, its line in the list says the branch is not merged, and the next work
  branches from the last green branch of the chain — the stopped one leaves the merge order.
- **A guard's refusal is a work step, not the end of the session.** It names what was skipped; the
  skipped is done, and the work goes on. A refusal that demands an action visible from outside the
  owner did not name stops the work before that step, and the list names what it waits for. The
  turn-exit guard names a default instead of the owner's menu while the night runs. Its refusals call
  nobody. A call a guard would ask about is refused: the work waits, and the list names the call.
  Bypassing a guard stays forbidden in an autonomous session too.
- **A turn the host ended is named at the start of the next one.** After refusals of its end in a row
  the host ends the turn itself. The next request begins with a line naming it.
- **The morning list is written along the way, not recalled at the end.** Each closed piece of work
  appends its line: the night is longer than the window. A broken night is resumed from the list
  file, which the command does not write over.

## What of the law is not here

Nothing checks that the session ended at its boundary or by the owner's word, and nothing asks the
queue: the line of the end of work is the executor's word, and the guard releases the turn by it. The
turn-exit guard reads the newest list to name a default instead of the owner's menu and to release a
night whose work ended; the model hook on the turn's end reads both lines of the night with its own
tools, for the send of an incident record and a night whose work ended.

Where there is no list, the night guards open every window, a hung engine aside, and the dispatcher
refuses as by day. That an order given by words starts the list is held by the rule. A window the host opens past its permission event is seen by nobody. Such are a network
request of the sandbox and a dialog of a tool server. A turn the host ended is continued by nobody
until the next request. A tree guard that opens a window of its own reads the night itself, and the
companion names it. A commit with a line `Docs-skip:` is not asked about a law anchor, at night
too.

The ban on what is visible from outside past the allowance is held by the rule, not by a guard. So
are the chain's base, a written default and a readiness command named before the stage. The push
command is no different from the one made by day.

## Patterns

- `autonomous-work-run` — the ready-made night cycle: the chain of branches, writing a default, the
  morning list, handling a guard's refusal.
