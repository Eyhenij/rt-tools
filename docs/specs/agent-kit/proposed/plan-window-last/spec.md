# The owner is asked last, once, and only about a plan that passed every check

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

### The order before the window

- **Roles read the plan, then `plan-red` runs every step check red, then the window opens.** The window
  is the last step of the plan stage.
- **`plan-red` does not need an approval to run.** On the light path its red run writes the mark
  itself; on the full path it writes a readiness record that the window requires.
- **A window before a red run of the current plan text is refused, and the refusal names `plan-red`.**

### When the owner is asked

- **The window opens on the full path only, once per plan text.**
- **On the light path no window opens.** `qa-engineer` reads the plan and the red run gives the mark.

## What is out of scope

- The rest of v2: the ledger, the per-session state, the guard cut, background work, the trimmed entry.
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

- **The window opens on the full path only.** The owner left the choice to the executor. 115 windows in
  three weeks and complaints about repeats, not about light plans; the full path already carries the
  risk signs. Rejected: risk by paths alone — almost every task here edits the rules package.
- **Only an edit of `plan.md` takes the approval off.** The owner's answer; merged into
  `turn-guards/plan-read` by RT-3977.
- **Roles, then `plan-red`, then the window.** The owner's answer.

## Open questions

The review of RT-3959 left this for RT-3960:

- A window about a plan text the mark already holds still passes `plan-ask-call`, so the owner can be
  asked twice. RT-3960: refuse it while the mark holds.

## Measure

- After the release, over 7 days of session records: at most one approval window per task, and no
  series of more than three `plan-drift-stop` refusals in a row.
- The suites of the package hold one case for each of the six deadlocks named by the polled sessions,
  RT-3954 among them.

## History of changes

- 2026-12-05 — proposed by RT-3958.
- 2026-12-06 — RT-3977 merged what holds an approval, the work of RT-3959, into `turn-guards/plan-read`; the rest stays here
  for RT-3960 and RT-3961.
- 2026-12-06 — split: one reading of the steps, guards and the epic plan go to `proposed/plan-steps-one-reading/` (RT-3961); the order of the window stays here (RT-3960).
