# The count of the plan windows

**Status:** in force · **Revision:** 2026-12-08 · **Scenario prefix:** `SC-AK`
**Depends on:** `docs/specs/agent-kit/turn-guards/plan-read/spec.md`, `docs/specs/agent-kit/turn-guards/plan-read/answer/spec.md`
**Laws:** `work-conduct`, `observability`
**Procedures:** none

## Why

The law on work conduct asks the owner to approve one text of a plan once. Whether the plan gate keeps that
was not measured: no command counted the windows the owner answered, nor the series of refusals at the end
of a turn that held the work. The milestone of epic RT-4005 names both numbers for 7 days after a release —
card #3962. This subdomain of the plan gate holds the command that counts them; its scenarios share the
numbering `SC-AK` of the domain.

## Terminology

- **A window** — an owner answer to the window of the exact form «Одобряете план <ключ>?», judged by the
  input of its call, as the approval mark judges it.
- **A window about a new text** — a window of a key whose approving preview differs from the one of the last
  window of that key, when the owner did not approve that last window: the lawful window after a rework.
- **A series** — `plan-drift-stop` refusals one after another in one session record; a refusal of another
  check ends it.
- **The records of the tree** — the session records of the main copy and of every copy in its worktrees
  directory, removed copies included, and of the live copies `git worktree list` names elsewhere.

### What it is called in the interface

There is no interface: the command prints a table for the agent and the owner's report.

## Rules

- **A window counts once per owner answer, by the key of its question.**
  A second window of the key about the same text counts against the task as a second window.
- **The windows of an epic key go in a row of their own.**
  An epic key is the one a plan of the plans directory of the tree names in its line «**Эпик:**».
- **A window about a new text of the plan is counted apart.**
  It is told by the preview of the approving option and by the answer to the last window of the key, not by
  the owner's word. A new text after an approved window counts against the task as a second window: the plan
  was edited after the approval.
- **A call of the window that has no answer is no window.**
  A check that refused the call left no answer in the record.
- **The command names the longest series of `plan-drift-stop` refusals.**
- **Only the entries of the period count.**
  `--since` and `--until` are days in UTC, both included; a series counts by the day of its first refusal.
- **The records of a removed copy of the tree count, and the records of another clone do not.**
  A copy in the worktrees directory of the tree leaves its record directory when it is removed; a clone whose path only
  starts like the tree's is another tree.

## What is out of scope

A copy created outside the main copy and removed since leaves records the command does not find: its name
does not start with the main copy's.

## Contract

`node tools/plan-window-count.mjs [--since <YYYY-MM-DD>] [--until <YYYY-MM-DD>] [--json] [--root <dir>]`
prints the table of tasks, the table of epics, the tasks with more than one window and the longest series.
With `--json`: `{ records, tasks, epics, series: { length, at }, over }`, each row `{ key, windows, newText }`.

### Refusal codes

Not applicable: the command refuses nothing.

## Data

The session records of the tree in the record home (`RT_FLOW_RECORDS_HOME`, else `~/.claude/projects`) and the
plans of the plans directory of the tree.

## Screens and states

There are no screens.

## Cross-cutting requirements

The command reads every record of the tree once. Measured on 8 December 2026: 67 records of 19 record
directories.

### Locales

Not applicable: the window is the exact Russian form.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

Windows of one key in several records are ordered by the time of the answer.

## Decisions

- **The series is counted apart from the dead ends of the record counter.** The dead ends cut a series by a
  time gap and by the task; the milestone names a series in one record with no gap.

## Open questions

None.

## History of changes

- 2026-12-08 — RT-3962: the command that counts the plan windows and the `plan-drift-stop` series.
