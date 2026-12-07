# Guards read the steps of a plan one way and do not lock each other

**Status:** proposed · **Revision:** 2026-12-06 · **Scenario prefix:** `SC-AK`
**Amends:** `docs/specs/agent-kit/turn-guards/plan-read/spec.md`,
`docs/specs/agent-kit/turn-guards/flow-script/spec.md`
**Laws:** `work-conduct`, `verifiability`
**Procedures:** none

## Why

Between 14 November and 5 December 2026 sessions asked the owner to approve a plan 115 times. The
same plan of RT-3942 was approved eight times. Four sessions polled on 5 December describe the same
cause: the approval mark is held by the fingerprint of the effective plan. That fingerprint changes
on every line of the progress that replaces a step check, names an overrun or a waived path, adds a
file, and on the same words in a commit text. The rule `code-design` requires such lines, so the
work itself burns the approval. In the order «window, then `plan-red`» a green check rewrites the
plan after the window, and the window comes again. Two guards read the steps of a plan by two
different functions, and the one that asks for a window is refused by the one that judges the
window: one session got more than 40 refusals in a row.

The design draft of v2 (D4) says the owner approves the outcome and approves a plan once, on risk.
This agreement brings the frozen line 0.45.x to that intent without the rest of v2.

## Terminology

- **The plan text**, **the start of the work**, **the course of work** — as `turn-guards/plan-read`
  defines them. What holds an approval is merged there by RT-3977, which carried RT-3959 onto `main`.
- **The full path** — the answer «full» of `review-path.mjs --plan`. Everything else is the light
  path.

### What it is called in the interface

There is no interface: the owner sees one approval window, the hooks refuse or stay silent.

## Rules

### One reading of the steps

- **The steps of a plan with their replacements are produced by one function.** The window, `plan-claims`,
  `plan-run`, `flow-step` and the write check of `plan.md` call it and no other reading. A replacement line
  is read whole, over several lines, by the same expression in every reader.
- **Returning `plan.md` to the text of the plan commit is never refused.**

### Guards do not lock each other

- **A guard that demands a window does not hold the turn while another guard refuses that window.** It
  names that guard and its move once and lets the turn end.
- **A refusal names the form its reader accepts, character for character.** The line «Файл добавлен» is
  read in the form the refusal prints, over several lines.
- **Files outside the history (`git status` untracked) are not files of the branch.**

## What is out of scope

- The rest of v2: the ledger, the per-session state, the guard cut, background work, the trimmed entry.
- The epic plan: whether it needs a window and where it is read. It has no line on the task card and no
  sign in the epic plan; it goes to a task of its own.
- Whether a role's findings are right.
- The review rounds of the result and the push set.

## Contract

The commands of the engine stay as `turn-guards/plan-read` names them: `plan-read`, `plan-run`,
`plan-window`, `plan-ask-call`, `plan-drift-call`, `plan-diff-read`, and `plan-red`. Only their order and
what holds the mark change.

### Refusal codes

Not applicable: a refusal is the text of the hook.

## Data

- The readiness record of `plan-red` on the full path sits next to the mark and holds the plan text
  fingerprint of the red run.

## Screens and states

Not applicable.

## Cross-cutting requirements

### Locales

Not applicable: the window speaks the language of the tree, as before.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

One mark per task branch; an epic branch has none.

## Decisions

- **The window opens on every task, once per plan text.** Decided by RT-3960 and merged into
  `turn-guards/plan-read`; the earlier choice «full path only» is withdrawn.
- **An untracked file is no file of the branch.** The card of RT-3961 names it a deadlock; SC-AK-2156 changes
  with it. Rejected: keep judging it — a draft left on the disk holds the turn.
- **Only an edit of `plan.md` takes the approval off.** The owner's answer; merged into
  `turn-guards/plan-read` by RT-3977.
- **Roles, then `plan-red`, then the window.** The owner's answer.

## Open questions

The review of RT-3959 left these for RT-3961:

- `plan-drift` still sends to «роли и окно» on a file outside the plan, where the line «Файл добавлен»
  alone lifts it, and on an uncommitted edit, where the move is a commit of plan.md. RT-3961: name the
  move the reader accepts.
- The epic plan still needs roles and the exact window (`epicRed`, `planAsk`), and the deadlock of
  the epic plan named by a polled session has no owner. RT-3961.
- The plan stage of RT-3959 itself met three deadlocks: `goal-critic` proves the reading by the
  fingerprint of the grill, a run of `qa-engineer` sent to the background after 180 s is not counted,
  and without `RT_FLOW_TRANSCRIPT` `plan-red` finds no session record. RT-3961.
- `plan-text.mjs:freshOf` reads the step checks through the port `steps.mjs`, while the engine of the steps
  reads them through its own `sources.steps`. RT-3961: one reading.
- The reason of `flow-ready.mjs` for a changed folder still says «put each back as that commit holds it».
  For plan.md the move is a commit of the edit. RT-3961.
- The push check of the plan diff finds no role records for a session started outside the working copy.
  It reads the project directory named by the copy, and a canonical read counts only without a prefix
  such as `cd …;`. RT-3961.
- A replacement of a step check still asks the owner in a window. RT-3962 decides whether the measure
  counts such windows.

## Measure

- After the release, over 7 days of session records: at most one approval window per task, and no
  series of more than three `plan-drift-stop` refusals in a row.
- The suites of the package hold one case for each of the six deadlocks named by the polled sessions,
  RT-3954 among them.

## History of changes

- 2026-12-05 — proposed by RT-3958.
- 2026-12-06 — RT-3977 merged what holds an approval, the work of RT-3959, into `turn-guards/plan-read`; the rest stays here
  for RT-3960 and RT-3961.
- 2026-12-06 — split from the agreement on the window order for RT-3961; that agreement merged into
  `turn-guards/plan-read` with RT-3960.
- 2026-12-07 — RT-3961: the window decision follows RT-3960, the epic plan goes out of scope, a replacement
  line is read whole by one expression, an untracked file is no file of the branch.
