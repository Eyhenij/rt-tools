# The owner gets the plan as a file before its window

**Status:** in force · **Revision:** 2026-12-05 · **Scenario prefix:** `SC-AK`
**Depends on:** `docs/specs/agent-kit/turn-guards/plan-read/spec.md`
**Laws:** `work-conduct`
**Procedures:** none

## Why

The law on work conduct demands that what the owner approves reach them whole, as a file, before the
question. The approval window shows the plan only as a preview, and a long plan is not read there: the
plan of RT-3953 reached the owner so, and the owner said on 5 December 2026 that the plan comes as a file
in the side panel, read in full, not in the small window.

So the window about a task plan and about an epic plan stands only after the effective text of the plan
was handed to the owner as a file. This subdomain of the plan gate holds that rule; its scenarios share
the numbering `SC-AK` of the domain.

## Terminology

- **The hand-off** — a call of the host tool that opens a file to the owner in the side panel: here
  `SendUserFile` with display `render`, answered, neither refused by a hook nor failed.
- **The hand-off file** — the effective text of the plan, the one the window approves, written as
  `plan-<12 characters of the fingerprint>.md` in the handover directory of the tree.
- **The hand-off tool** — the line `RT_PLAN_FILE_TOOL` of the tree profile; without the line the guard
  gives `SendUserFile`, an empty line lifts the check.

### What it is called in the interface

There is no interface: the guard answers the agent with a refusal or stays silent.

## Rules

- **A window about a plan not yet approved stands only after the hand-off of its file.**
  The task plan and the epic plan alike; the call names the file among its `files`, by an absolute path
  or one from the root of the tree. A call with display `attach`, without display, refused or failed is
  no hand-off, and so is a call whose result has not come yet: sent in one answer with the window, it
  may still fail.
- **The refusal lays the hand-off file and names the call that lifts it.**
  It names the path, the tool and the display, and the empty profile line for a host without the tool.
- **An edit of the plan by any way asks for a new hand-off.**
  The file is named by the fingerprint of the plan text, plan.md of its last commit: a commit of an edit
  of plan.md and a rewritten hand-off file each leave the earlier call without proof. A revision line of
  the progress is no edit of the plan and keeps the earlier call.
- **The tree profile gives the hand-off tool, and an empty line lifts the check.**
  The guard of the plan window reads the profile; without the line of the tree the package default holds.

## What is out of scope

Whether the owner read the file: the hand-off proves only that the file was before them. The exit from
the host's plan mode is not judged: its file lies outside the tree. A window that is not about a plan and
a plan already approved are not judged.

## Contract

The window about a plan is judged by the guard of the plan window after the proofs of reading. It refuses
with a text that names the hand-off file, the call and the profile line.

### Refusal codes

Not applicable: a refusal is a text of the guard.

## Data

The effective text of the plan, its fingerprint, the calls of the main record of the session with their
outcome, and the profile of the tree.

## Screens and states

There are no screens.

## Cross-cutting requirements

### Locales

Not applicable: the hand-off is a call, not a text.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

Several files in one call count when the hand-off file is among them.

## Decisions

- **The hand-off is bound to the fingerprint, not to the path of the plan and its edits.** A watch over
  the edit tools does not see an edit by the shell or by a role. Rejected: counting
  `Edit` and `Write` after the hand-off.
- **The file lies in the handover directory, outside history.** The working copy stays clean for the push
  set, and the side panel opens a file inside the tree.

## Open questions

None.

## History of changes

- 2026-12-05 — RT-3954: the window about a task plan and an epic plan waits for the hand-off of the file
  of its effective text.
- 2026-12-06 — RT-3977: the file is named by the fingerprint of plan.md of its last commit; a revision
  line of the progress keeps the earlier hand-off.
