# The task flow as an executable scenario

**Status:** in force · **Revision:** 2026-12-02 · **Scenario prefix:** `SC-AK`
**Depends on:** `tree-profile`
**Laws:** `work-conduct`
**Procedures:** none

## Why

The state of the work used to be declared by the executor in the progress, and the guards believed
the line. A step of the plan was marked done without its result being measured. The owner asked for
an executable scenario: every state of the task flow and every step of the plan has a measured
result, the next step does not begin until the previous one is met, and the turn is held until the
scenario ends or the owner stops it by a stop word or by Esc.

The task flow is written in a narrow data language of its own; the language, its parser and its
model are the subdomain `docs/specs/agent-kit/turn-guards/flow-script/language/`. Here is the engine
that measures the states by the description: its sources, its measurers and the measured state.

## Terminology

- **The description** — the object that states the task flow: its sources, measurers, states,
  release cases, words and expected forms.
- **A section** — one of the six top-level keys of the description: `source`, `measure`, `state`,
  `release`, `words`, `expect`.
- **A reference** — `section.name[.field…]` without quotes: a pointer to an entry of the
  description, not a string.
- **A call** — a reference followed by arguments in parentheses.

### What it is called in the interface

There is no interface: the description is read by the engine and by the executor.

## Rules

- **The engine reads the description that lies next to it and names the states of the scenario in their order.**
- **A factory of a source or a measurer that is not written yet throws, so an unmeasured exit is never read as met.**
- **The history of the branch is the commits the main branch on the server does not hold, and a fact read from it stays true in later states.**
  The main branch is the base of the tree profile, and the task number is read from the branch name
  in the form the profile names (`tree-profile`).
- **The last version of a file the head lacks is read at the parent of the commit of the branch that removed it.**
  A merged base, a fast-forward onto the base and a removal of an old copy in the base do not answer
  for it, alone or one after another, nor an edit the base made to its copy. The branch's own
  taking-apart wins: the commit whose own change removed the path and added an archive record. Of
  its parents holding the path, an old copy is passed over. Without such a commit every removal is a
  candidate, a merge against any parent included. A copy whose object stood earlier in another
  candidate's history is passed over, and the newest of the rest wins. A removal the main branch
  already holds gives no file. A file the head holds is read at the head.
- **The parsing of the steps reaches a measurer through a source, by the module every reader of the steps shares.**
- **Exit 1 is met by a grill of the branch or of a draft that holds the owner's request as a quote and an answer.**
- **Exit 3 is met by a line of the grill or the plan naming the agreement directory found on disk or in the history, or the reason there is none.**
- **Exit 5 is met by a plan the branch added whose every step has a check of a known form, and by an approval mark whose place holds the owner's answer that approves the plan of the task.**
- **An answer approves the plan by one rule for a menu option and a typed message.** Only the answers of a real menu and typed messages count. Each answer, line and clause between commas, colons, full stops and marks is judged alone; a pasted block, a quote and a line opening with «>» are no word. A clause approves when it holds «одобряю» in any case with no negation before it, holds no «?», «но» or «только», and its line holds no condition, change or dictated phrase. A clause naming the plan approves the task of the tree's key named right after the plan word, the number bounded on both sides; a clause naming tasks without it approves them unless it names another thing approved. A clause naming no task approves when the menu question names this task alone or right after a plan word and the plan is named, or by `plan.md` when the question names no task. `plan-red` takes the latest approving answer with both roles called before it.
- **The marks lie in the common directory of git, and a mark that does not parse reads as absent.**
- **Exit 6 is met by a version of the progress in the commit of the plan or later that repeats its steps and marks exactly one of them as going on.**
- **Exit 7 is met when every step is done and every done step has a green mark, and a plan without check lines is judged by the marks of the progress alone.**
- **Exit 8 is met when every path of every edited footprint row has a changed file after the plan, no agreement directory under proposed/ stands in the head and the code holds the decision of the plan.**
- **Exit 9 is met by one commit that removed the task folder and added a record to the archive.**
- **A read of the hosting is repeated once, and failed twice it is named as the silent hosting.**
- **A met exit read from the hosting is kept for the life of the branch, and an answer for the later exits lives sixty seconds.**
- **The measured state is the first exit known to be unmet; an exit the hosting could not answer is passed over, and with no unmet exit it releases the turn with its reason.**
- **The engine measures the checked-out branch by the measurers of the description over its sources and prints the state, its action and the exits read, as lines or as one JSON object.**
- **A branch past a state is not measured below it: a taken-apart folder, an epic merged into the main branch and an epic branch removed on the server keep the measured state.**
- **A step is measured by the check of the plan text, plan.md of its last commit; a matched step writes its mark, and an unmatched one drops it.**
- **A step is refused when its check is a command of the work, its expected result is in no form, or plan.md differs from the commit of its last edit.** So does a file of the folder that is no text: a check may run it. The other texts of the folder grow.
- **A check runs with a limit of 540 seconds, and past it the step does not match.**
- **The command for the done steps measures again every step the progress marks done.**
- **A plan may be written only when every step carries a check of a known form that is no command of the work, and a form added to the description is known at once.**
- **The approval mark is written when every check is red, the roles read the current fingerprint and the owner chose the approving option of the exact-form window.** The mark names the place of that answer and the fingerprint of the plan text. The proofs, the roles of the path and the exact form are the subdomain `plan-read/`; a typed message approves nothing. `plan-red` runs before the window and needs no answer: it writes the ready record, and the window comes after it, once for a plan text. With the owner's answer in the record it writes the mark in the same call. A changed plan text needs its commit, the roles, `plan-red` and a new window. The action of the state `задача-взята` names the same order: write the plan; the roles read it, then plan-red and the window, and plan-red again marks the answer.
- **The approval mark and the write of a plan wait for an agreement line in the plan that the code-edit hook and exit 3 both read.** The two readers take one set of forms, in English and in Russian, with or without spaces. A reason has three signs or more and is no placeholder. `plan-red` reads the plan text, plan.md of its last edit, and the path the hook takes: the first draft line, else the spec line. The path is found on disk or in the history. A line only in the grill, a missing path and a line fixed only on disk give no mark. The refusal names the forms and the way out: the fix is a commit of plan.md, the roles read the plan again, and the owner approves it again.
- **A check is replaced only by a decision in the progress; the replacement of a step of the Sign line, or one that reads the task folder, goes to the owner's window on its edit.**
- **A row of the epic plan is never marked «шаг владельца»: the step is the executor's.** The edit is refused and names the deferral by the owner's word. A row that still carries the old mark is read as an ordinary row, and an edit that takes the mark off passes.
- **Every branch reads its plan text from the newest commit that changed plan.md; a branch planned before the engine starts its work there too.**
- **The epic of the work is the one the task card names, and its plan lies in the plans directory.**
- **Exit 2 is met by the epic branch on the server or merged into the main branch, with the epic card out of the first column or closed.**
  A tree that works without epics meets it at once, and its work has no epic: it ends as work outside
  an epic, by the handed PR.
- **Exit 4 is met by the task card out of the first column or closed, and by the commit that added the task folder.**
- **Exit 10 is met by the folder commit on the server, a PR of the branch with a reviewer, and the task out of the work column.**
- **A branch without a task number, the epic branch among them, takes the epic of the working copy from the assignment table.**
- **The epic of the copy merged into the main branch or with its card closed counts as absent.**
- **A branch without a task number, without a live epic of the copy and without a draft is outside the scenario, and a draft keeps it in states 1–4.**
- **The forecast replays the session records of the past days: a stop no release case lets go and a call the guard refuses are refusals, counted per thousand calls.**

## What is out of scope

The language of the description is the subdomain `docs/specs/agent-kit/turn-guards/flow-script/language/`.
The guard that holds the edits moving the scenario past the measurement is the subdomain
`docs/specs/agent-kit/turn-guards/flow-script/guard/`. The counter of the metric and its
counter-conditions is the subdomain `docs/specs/agent-kit/turn-guards/flow-script/metric/`. The
recorded turns run through the hook on Stop are the subdomain
`docs/specs/agent-kit/turn-guards/flow-script/replay/`. The guard at the end of a turn that asks
the engine for its verdict, its release cases and the owner's menu are the subdomain
`docs/specs/agent-kit/turn-guards/flow-script/exit/`; the CI hold it reads first is the subdomain
`docs/specs/agent-kit/turn-guards/flow-script/exit-ci/`. Exits 11, 12 and 13 of the end of an epic and exit 2 outside one are
the subdomain `docs/specs/agent-kit/turn-guards/flow-script/epic/`: there exit 12 reads every task
with a merged PR of its branch on the hosting. The code of the head against the decision of the plan
at exit 8 is the subdomain `docs/specs/agent-kit/turn-guards/flow-script/decision/`. The guards of the end of a turn that judge the conversation are in the domain next to it. The check
that the steps of the plan and of the progress match is the subdomain `docs/specs/agent-kit/work-steps/`.

## Contract

The engine is called with a command: `states` prints the states of the scenario in their order, a
line each; `measure` prints the measured state of the checked-out branch, its action and pattern,
and the exits read up to it; `measure --json` prints the same as one object with the fields
`state`, `index`, `reason`, `exits`, `action` and `pattern`. `step <N.M>` runs the check of that
step and prints `ожидалось … · получено … · совпало` with code 0, or `… · не совпало` with code 1;
a refused step prints `step: <reason>` with code 1. `step --done` prints the same for every done
step, each line led by its number, and `step <N>` measures a whole stage of the plan. `plan-check <plan.md>` names every unfit check with code 1, and
`plan-red` writes the ready record, and the approval mark when the answer stands, with code 0, or names what is missing with code 1; it reads the
record of the conversation the hook names in `RT_FLOW_TRANSCRIPT`. A description that does not build is named with its reason and code 1. A measurer gets
its data through its ports and the data of the description; a source reads git, the working copy,
the hosting, the marks and the messages of the owner.

### Refusal codes

Not applicable: a refusal comes as text naming what is wrong and where.

## Data

The marks and the answers of the hosting lie in the common directory of git, `rt-kit/`: the approval
mark, the marks of the steps, the met exits of the hosting and the answers that live by the clock.

## Screens and states

There are no screens.

## Cross-cutting requirements

### Locales

The refusal is written in the language of the tree.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

Not applicable: one description is read at a time.

## Decisions

- **An exit is a fact of the history.** A fact read from the history stays true in later states, so
  the measured state never goes back when a folder is taken apart or a branch is removed.
- **An exit the hosting could not answer is unknown, not unmet.** Reading it as unmet would hold the
  work on a silence of the network; reading it as met would skip a state nobody measured.
- **The metric is judged against the seven days before the layout.** The engine was first committed
  on 15 November at 06:38 UTC; the base is read by the counter of `metric/` over the seven days
  before that moment. Deadlocks come from the records before the layout and from the journal of the
  engine after it.
- **Metric base:** nudges 0.11, refusals 5.58, deadlocks 1 (records before the layout, engine journal after)

## Open questions

None.

## History of changes

- 2026-11-15 — the subdomain was started with the language of the description, its parser and its
  model.
- 2026-11-15 — the language moved to the subdomain `language/`; here stay the engine, its sources
  and its measurers.
- 2026-11-15 — the engine measures the checked-out branch by the command `measure`.
- 2026-11-15 — the engine measures a step of the plan by its check and writes its mark.
- 2026-11-15 — the engine checks the forms of a plan and writes the approval mark.
- 2026-11-15 — the guard of the course of work was started as the subdomain `guard/`.
- 2026-11-15 — the counter of the metric and its counter-conditions was started as the subdomain
  `metric/`.
- 2026-11-15 — the recorded turns were started as the subdomain `replay/`.
- 2026-11-15 — the guard of the exits of a turn moved here as the subdomain `exit/`: its verdict,
  its release cases and the owner's menu are measured by the engine.
- 2026-11-15 — the forecast of refusals replays the session records before the hooks are laid out.
- 2026-11-19 — exits 11, 12 and 13 moved to the subdomain `epic/`.
- 2026-11-22 — the turn is held until the scenario ends or the owner interrupts it by Esc: no typed
  word stops the work. The forecast replays a stop after the mark of Esc as released.
- 2026-11-24 — the owner's stop word ends the hold again, and the forecast replays a stop after it as
  released.
- 2026-11-25 — exit 8 also holds while the code differs from the decision of the plan: the subdomain
  `decision/`.
- 2026-12-02 — the base, the branch form, work without epics and the host come from the tree
  profile: the spec `tree-profile`.
- 2026-12-06 — RT-3960: `plan-red` writes the ready record before the window, the mark after it.
- 2026-12-08 — RT-3962: the action of the state `задача-взята` names the roles, `plan-red` and the window
  in that order; the facts hook keeps the same actions, held by `SC-AK-2435`.
