# A fork is closed by a written decision, not by a question

**Status:** in force · **Revision:** 2026-12-02 · **Scenario prefix:** `SC-AK`
**Depends on:** `docs/specs/agent-kit/decision-table/spec.md`
**Laws:** `work-conduct`, `autonomous-work`
**Procedures:** none

## Why

After the plan the executor met a choice it could not settle from the plan and brought it to the
owner, or settled it by the mood of the session. At night a default was written by hand, by day there
was none. The owner asked for a decision support system: the executor decides alone, and the owner
is asked only the minimum, at planning.

## Terminology

- **fork** — a choice the executor would otherwise bring to the owner.
- **fork decider** — the command that closes a fork by written rules and writes the line of the
  decision.
- **ground** — what the choice rests on: the owner's word, a law, the mission or the direction.
- **knowledge base** — the files of the owner's words, one per branch, each word verbatim under its date.
- **direction** — the lines of the direction of the product, each carrying a verbatim quotation of the owner.

### What it is called in the interface

The decider prints JSON and writes one line into the decisions of the progress; the line carries
the mark `(fork.mjs)`.

## Rules

- **A fork of the executor is closed by the fork decider, not by a question.** The decider takes the
  question, the options and the sign of the fork — reversible, or irreversible, outward or payment — and
  the ground of the choice; it answers with the chosen option, the reason and the cost of a mistake,
  and writes the line of the decision into the decisions of the progress. The rules go in order: the
  owner's written word picks its option, for irreversible, outward and payment too; irreversible,
  outward or payment without that word is postponed — the line says it waits for the owner's word at
  planning, and no window is opened; a law or the mission picks its option, with the cost to redo of
  that option; otherwise the option cheaper to redo, by minutes; at equal cost the recommended one.
  The sign is the executor's own judgement: the line repeats it next to the question, and a review
  reads it there.
- **The fork decider never guesses.** No sign or two signs, no ground of the choice and no cost of
  every option, an option picked outside the list, a cost that is not given in whole minutes, or a
  quotation that is not a whole sentence of four words at least found where its author writes it —
  each is a refusal of the command. The owner's word is looked up only in the owner's request of the
  grill of the branch, above any subheading, in the answers of its questions without the bold
  questions, in the paragraph of the owner's word of the plan of its epic and in the knowledge base:
  text the executor wrote elsewhere does not count as that word. An answer in a window counts at any
  length together with its question. A quotation speaks of the fork: it shares a word with the
  question, and the owner's word names the picked option by a word of four letters. A forbidding word
  of the owner postpones an irreversible, outward or payment fork.
- **After the plan of the branch is approved, a question window to the owner is refused by day, and
  the refusal hands it to the fork decider.** The refusal carries a ready call of the decider for
  every question of the window, with the question and the options filled in and the sign and the cost
  left to the executor; a fork the decider postpones or refuses is written as a line and the work goes
  on without it, and the question is not asked as text in the chat. Before the approval the window
  passes: planning is the place for questions. At night the night check judges the window, and a
  broken engine lets it pass.
- **After the plan of the branch is approved, the text of a refusal names the fork decider, not the
  owner.** By day, while the plan of the branch the session works in is approved, every phrase of the
  list below in the text of a refusal gives way to the move of the decider, which picks a way and
  marks no step by hand; a step is put off only after two red commits of its check: «bring the owner the price of a bypass and wait for
  their word», «show the analysis to the owner and correct the check», «ask the owner, do not bypass it
  yourself», «tell the owner instead of launching a second one», «name the repeat to the owner in
  words», «then say so to the owner:», «where the work stands on the owner's word, wait for the word»,
  «the way out is to name the change to the owner:», «are created only with the explicit approval of the
  owner, and it is asked before the first file is written», «and give the owner the path to it», «a read
  of any file, a question to the owner;»; the last two speak of the threshold of the window, where the
  decider is not let through, so they name no move of it. Texts that the code of a check assembles off
  the table are the task RT-4191. The text the check itself puts in counts the same. The options
  of the decider are ways to do what the check names; a bypass of the check is never one of them. A
  phrase off the list stays: a ground `--by owner` and the owner's word as a fact. A question window
  and a pass are not rewritten, and the decision of the check does not change. Before the approval and
  at night the text stays as it was, and so it does when the engine is broken or runs past its limit.
  The engine is asked only when git shows the approval mark of the branch, no night is given and the
  list changes the text: a refusal before the mark starts no node. One answer about the approved plan
  serves this text and the guard of questions after the plan, asked once per call.
- **After the plan of the branch is approved, a step the engine measured red at two commits is closed
  by the fork decider, and the engine accepts its end.** By day after the approval the verdict of the
  turn names the decider instead of the owner's menu: for a step a check refused twice it calls
  `fork.mjs` with ways to do what the check names, and with the option «отложить шаг N.M» only for a
  step whose own check the engine measured red at two commits of one plan; an idle stop takes the move
  of the state. The engine counts the red runs of a step once per commit of the work: an empty commit,
  one of the task folder or of the owner's words changes no work, and a run past its limit counts
  nothing; a green run clears the count. The decider writes the record of deferral among the marks of
  the steps, where no shell command writes, only when it picks that option, the approval mark stands
  and the count is two under the approved plan; a postponement writes none. The step
  command, the rerun, the rerun before a PR and the stage accept a step with a record of its
  plan as done, with «отложен решателем» in its line. A line `(fork.mjs)` in the progress without a
  record closes nothing, nor does a record of an earlier plan. Before the approval and at night the
  owner's menu and the night default stay; a deferral of a task in the epic plan stays the owner's word.
- **Every word of the owner lies verbatim in the knowledge base of the repository, and the decider
  reads it there.** A typed message and an answer in a window are written under their date into the
  file of a task branch. A word off a task branch, or while git is busy, waits outside the working
  tree, and the next word on a task branch takes it into the base. A question of a window, written by
  the executor, stands apart and is never the owner's quotation; what looks like a key or a token is
  cut, a block the application appends and a report of a role or of a session are dropped. The base is committed at once, by its path alone and
  past the commit hooks; a commit of the base keeps a passed push set in force. A tree that has not
  enabled the base writes nothing. The owner's word from the base of the same branch closes any fork,
  from another branch only a reversible one.
- **The direction of the product is rebuilt from the knowledge base at the planning of every task,
  and the decider takes its line as a ground.** A line counts when its quotation stands verbatim among
  the owner's words — the base, the request of the grill, the owner's word of any epic plan — and holds
  most stems of the line. Like a
  law and the mission, the direction never closes an irreversible, outward or payment fork.

## What is out of scope

- A question asked as text in the chat is not caught by this check: the end of the turn holds it.
- The windows the rules of a tree call for after the plan are refused like any other; their texts are
  rewritten by a later task of the epic.
- The decider executes nothing: it picks and writes the line.
- A copy of the tree forged outside it, with its own grill, is not caught: a review reads the path of
  the quotation the line names.

## Contract

`node fork.mjs --question <q> --option <a> --option <b> (--reversible | --kind irreversible|outward|payment)
[--by owner|law|mission <quotation> --pick <option>] [--undo <option>=<minutes>]... [--progress <file>] [--dry]`

### Refusal codes

Not applicable: a refusal comes as exit 2 and a text naming what is missing; nothing is written. A
pick or a postponement exits 0 and writes the line.

## Data

The line goes into the section «Decisions along the way» of `docs/tasks/<branch>/progress.md`.

## Screens and states

None: a command.

## Cross-cutting requirements

### Locales

The line of the progress is in the owner's language; the refusals are in English.

### SEO

None.

### Mobile layout

None.

### Several objects

One fork per call.

## Decisions

- The sign is given by the executor, not read from words of the question: a list of outward words
  missed «deploy to prod» and refused «a closed method» (RT-3864, second review round).

## Open questions

None.

## History of changes

- 2026-12-02 — the subdomain is written by RT-3864; scenarios `SC-AK-2110` to `SC-AK-2114`.
- 2026-12-02 — a question window after the approved plan goes to the decider (RT-3865); scenarios
  `SC-AK-2115`, `SC-AK-2116`.
- 2026-12-02 — the knowledge base and the direction of the product (RT-3876); scenarios `SC-AK-2117`
  to `SC-AK-2119`.
- 2026-12-12 — after the plan the text of a refusal names the decider (RT-3866); scenarios `SC-AK-2742`
  to `SC-AK-2745`.
- 2026-12-12 — a stuck step after the plan is closed by the decider, and the engine accepts its end
  (RT-4188); scenarios `SC-AK-2746` to `SC-AK-2749`, `SC-AK-2742` changes with the text of the move.
