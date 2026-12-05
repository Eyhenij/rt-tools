# A plan names the cause the work removes

**Status:** in force · **Revision:** 2026-12-05 · **Scenario prefix:** `SC-AK`
**Depends on:** `docs/specs/agent-kit/turn-guards/plan-read/spec.md`
**Laws:** `work-conduct`, `verifiability`
**Procedures:** none

## Why

The law on work conduct demands that work remove the cause of a problem, not its symptom. A plan that
names no cause leaves the reader nothing to check the work against: the epic RT-3886, taken from an
incident whose cause was already named, fixed a symptom, and its plan reached the owner's window without
a cause line and without a reading of the analysis.

So the task plan and the epic plan carry a cause line with its source, and an epic plan whose source is
an analysis reaches the owner only after the roles of the path read that analysis. This subdomain of
the plan gate holds those rules; its scenarios share the numbering `SC-AK` of the domain.

## Terminology

- **The cause line** — the line `**Причина:**` (`**Cause:**`) in the plan header, before the first
  `##`: what is broken at the root, a dash, and its source.
- **The source** — what shows the cause, after the first dash: a path with a folder in backticks to a
  file on disk, a card `#N`, a task key, or the owner's word in «».
- **The analysis** — a record of an incident or of the archive; a source path ending in `.md` names one.

### What it is called in the interface

There is no interface: the guards answer the agent with a refusal or stay silent.

## Rules

- **A task plan without the cause line and its source is not written.** A placeholder is no source, and
  a key or a card inside the cause, before the dash, is none either.
- **A window about an epic plan stands only with the cause line, and with an analysis as its source only after the roles of the path read it.**
  Each role of the path among `product-strategist` and `goal-critic` reads it the canonical way and
  gives the cause in its answer as a line «Cause:». The line is judged before any reading.
- **A window about a task plan and the exit from plan mode stand only with the cause line in the plan and in its grill.**
  The grill carries the line anywhere in its text; where there is no grill, it is not judged.
- **A role's answer about a plan proves the reading only when it names the cause as a line «Cause:».**
  A placeholder after the colon is none. So `qa-engineer` names it on the light path, `goal-critic` on the
  grill, and the roles of an epic whose source is a card. The list of old approval marks is judged without it.
- **A branch whose plan carries the cause line is pushed only when the answer about the result names how the cause was removed.**
  The answer `PLAN-DIFF … match` of `qa-engineer` carries a line «Cause removed: <how> — <what confirms it>».

## What is out of scope

Whether the cause is the right one: the roles and the owner judge it. A grill, a stage and a review
carry the cause by the texts of the rules, not by a check. A plan approved before the line was required
is not judged until its next window.

## Contract

The write of a task plan is judged by the guard of the course of work; the window about an epic plan by
the guard of the plan window. Both refuse with a text that names the missing line, source or reading.

### Refusal codes

Not applicable: a refusal is a text of the guard.

## Data

The plan text, the files on disk the source names, and the role records of the session.

## Screens and states

There are no screens.

## Cross-cutting requirements

### Locales

The line is read under its Russian and its English name.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

Every analysis the source names is read by every role of the path.

## Decisions

- **The engine judges the form of the source, the roles judge its truth.** Rejected: a list of allowed
  sources only, which refuses a cause line written in plain words around its source.
- **An epic whose source is a card, not a path, gets its window without reading a file.** Its roles still
  name the cause in their answers; whether an analysis stood behind the card, they judge.
- **The stage and the review are held by the answer about the result, not by a record of review rounds.**
  The engine already reads that answer before the push. Rejected: a module of review rounds.

## Open questions

None.

## History of changes

- 2026-12-05 — RT-3914: the task plan and the epic plan carry the cause line; the analysis it names is
  read by the roles.
- 2026-12-05 — RT-3953: the window of a task plan judges the cause of the plan and the grill; every
  answer about a plan and the answer about the result name the cause.
