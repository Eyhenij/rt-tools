# Grill

## The owner request

> Да, завести задачу

The answer to the question «Заводим задачу, чтобы перенести скрипт замера в дерево командой?». The
measurement is step 0 of the draft `docs/plans/agent-kit-v2-design.md` («Baseline, step 0»): the
extraction and the counting of the owner's interventions, kept as a command and run once on the
sessions of product work, with the sessions that reworked the harness set apart.

## What the tree already has

- `tools/session-time.mjs` with `session-time-model.mjs` and `session-time-steps.mjs` — the nearest
  sample: it reads the client's session journals outside the tree, line by line, prints numbers and
  no text of a message, refuses an empty period with code 1. Script `session:time` in `package.json`.
- `tools/owner-nudges.mjs`, laid out from the package check of the same name, reads the session
  records of every copy of the tree, counts an entry repeated in a resumed session once, and counts
  typed messages, nudges, refusals and deadlocks; spec
  `docs/specs/agent-kit/turn-guards/flow-script/metric/`. `tools/owner-touches.mjs` counts the
  owner's touches per task from the observations. Neither counts Esc, refused calls or repeated
  approvals per merged PR. (Missed by the first exploration; found by the plan's roles.)
- The measurement itself exists as two scripts outside the tree, written in the session that
  produced the draft: an extraction of the owner's records and a deterministic baseline joined with
  model labels from a TSV.

## What the rules already say

- `doc-style`: tree documents and the comments of a tool are written in English.
- `task-delivery-loop`: every task goes through the live check and a review round; the path is
  named by `tools/review-path.mjs`.
- The privacy line of `session-time.mjs`: the output holds numbers, no text of a message. The
  extraction for labelling needs the text; it is written only to a file the caller names, outside
  the tree.

**Tasks of the grill:** 1

## Questions and answers

Every question is closed by assumption: the owner took the recommended option in each of the last
four menus of the session, so the decisions are not theirs to repeat (pattern `task-flow-start`, two
answers «recommended» in a row).

**Does the task change the application's behaviour**
Question closed by assumption: no — a tool under `tools/` and one script in `package.json`.

**Does it need an edit of a law or a rule**
Question closed by assumption: no.

**One task or several**
Question closed by assumption: one.

**What is not part of the task**
Question closed by assumption: labelling by a model (the command reads labels from a file the caller
gives), counting guard refusals (their source is unreliable today), any step of the draft after 0.

**What will show that the task is closed**
Question closed by assumption: `pnpm run session:owner` over the period from 10 November 2026 prints
the table of the draft's «Baseline, step 0» — the same session counts, PRs, Esc and repeated
approvals per PR — and, given the labels file, the same interventions and wrong results per PR; it
prints no text of a message.

**Is there a sample the approach is taken from**
Question closed by assumption: `tools/session-time.mjs` — reading the journals, arguments, refusals.

**Где живёт замер вмешательств владельца на влитый PR (RT-3924)?**
Options: «Расширить owner-nudges (Recommended)» — a new mode of the package check, its reading of
the records already exists, the measure reaches every tree with the package; «Отдельная утилита
дерева» — `tools/owner-interventions.mjs`, faster, a third counter of the owner, this tree only.
Answer: «Расширить owner-nudges (Recommended)». Asked after the plan's roles found
`tools/owner-nudges.mjs` and `tools/owner-touches.mjs`, which the exploration had missed.

**Считать META (владелец сам поручает работу над обвязкой) вмешательством?**
Options: «Не вмешательство (Recommended)» — the measure is of the agent's behaviour, a new
baseline (product 2.20); «Вмешательство» — a deferred cost of supervision, the baseline of the draft
(product 2.32). Answer: «Не вмешательство (Recommended)».

## Decisions

- **The labels of the baseline enter the tree without text** — `sid`, `ts`, `code` only: the
  numbers 2.3 and 0.48 rest on them, and the scratchpad they lived in is cleared by a reboot.
- **The baseline is cut at 3 December** — the sessions of 4 December, this one included, are still
  being written. The numbers of the draft are recounted on the cut.
- **Labelling by a model stays outside the command** — the command extracts the records for
  labelling and reads the labels back; running a model is not a measure of the package.

- **Session kinds are told apart by the share of edits** — a session with at least 30% of its file
  edits in the rules package, `.claude/`, the laws or the tree's checks is harness work; task
  folders and plans count for neither side. Rejected: telling by branch name — a product epic's
  branch can carry harness work.
- **Merged PRs come from git history, not from the hosting** — the hosting client needs an
  interactive sign-in on this machine. Rejected: the hosting API.

## What is left unclear

- Whether the period's PRs of sessions outside these journals (183 of 269) can be tied to a
  journal at all; it does not block the baseline, which is stated over the measured part.
