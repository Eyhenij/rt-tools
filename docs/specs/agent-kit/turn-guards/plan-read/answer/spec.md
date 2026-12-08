# The answer of the plan window is seen by the next session

**Status:** in force · **Revision:** 2026-12-07 · **Scenario prefix:** `SC-AK`
**Depends on:** `docs/specs/agent-kit/turn-guards/plan-read/spec.md`
**Laws:** `work-conduct`
**Procedures:** none

## Why

The law on work conduct asks the owner to approve one text of a plan once. The owner answers the window of
the exact form in one session; when that session ends before `plan-red`, the next one did not see the answer:
the window and `plan-red` looked for it only in the record of their own session. The window then asked the
roles to read the plan again, asked for the file to be handed over again, and opened a second time about the
same text — card #3995.

So the answer is looked for in every session record of the tree. This subdomain of the plan gate holds that
rule; its scenarios share the numbering `SC-AK` of the domain.

## Terminology

- **A session record** — a `.jsonl` file directly in the record directory of a working copy of the tree;
  a record of a subagent, one level down, is none.
- **The answer** — the owner's choice «Одобряю план <ключ>» in a window of the exact form about the current
  fingerprint of the plan, given after the calls of the roles of the path in the same record.

### What it is called in the interface

There is no interface: the guard of the window and `plan-red` answer the agent.

## Rules

- **Once the ready record holds the plan text, the answer is looked for in every session record of the tree.**
  The own record first, then the records of the working copies of the tree that hold the line of the
  answer; the line is searched first, and only the records that hold it are read, by pieces.
- **The answer and the calls of the roles before it are judged in one record.**
  An answer given before the call of a role of the path, or about another fingerprint, counts in no record.
- **The window about a text the owner already answered is refused at once and names `plan-red`.**
  The check stands before the proofs of reading and the hand-off: the roles are not asked again, the file
  is not handed again.
- **`plan-red` writes the mark by the answer found in another record.**
  The readings of the roles count from the record of the answer and the own record together: for each role
  either will do. The place of the mark names the record of the answer. Without an answer in another record
  the own record is required, and the refusal without it names `RT_FLOW_TRANSCRIPT`, as before.
- **The answer about an epic plan is looked for the same way, judged by the window alone.**
  An epic plan has no ready record, so the search runs at every window about it. The order «the roles called
  before the answer» is not judged for it: the exact window about the current fingerprint and the readings of
  the roles are. The window about an answered epic plan text is refused and names `plan-red`; `plan-red` on
  the epic branch writes the mark by the answer of any record, with the readings of both records.
- **The epic plan is found in the plans directory the tree settings name.**
  The key `plansDir` of the check settings, `docs/plans` without it; the variable `RT_FLOW_PLANS_DIR` stands first.
  The window, `plan-red` and the measure of the epic read the same directory.

## What is out of scope

A working copy removed before the next session gives no records: an answer given there is not found, and the
window is asked again.

## Contract

The guard of the plan window refuses with the text «the owner already approved this plan text in a window:
node tools/task-flow-script.mjs plan-red writes the mark by that answer», about an epic plan «the owner
already approved this epic plan text in a window: …» with the same move. `plan-red` writes the approval mark
with `place.record` of the record of the answer.

### Refusal codes

Not applicable: a refusal is a text of the guard.

## Data

The session records of the working copies of the tree, the ready record and the approval mark of the branch.

## Screens and states

There are no screens.

## Cross-cutting requirements

The search costs one `grep -lF` over the records of the tree; it runs only while the ready record holds the
text and the own record has no answer; for an epic plan, at every window about it — one window per epic. Measured on 7 December 2026 over 38 records, 1.2 GB: about 3.3 s of
processor time; 3.4–5 s of wall time at a load of 47–61, up to 18 s at 57–71 beside running suites. The
limit of the window hook is 75 s.

### Locales

Not applicable: the answer is the exact label of the window.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

Several records with an answer: the own record wins, then the first other record that holds the answer.

## Decisions

- **The readings of the roles count from two records together.** A grill edited after the answer and read
  again by the roles in the new session would otherwise leave the plan with no lawful move but a second
  approval of the same text.

## Open questions

None.

## History of changes

- 2026-12-07 — RT-3995: the answer of the window is looked for in every session record of the tree.
- 2026-12-07 — RT-4026: the same search for the epic plan.
- 2026-12-08 — RT-3962: the epic plan is found in the plans directory of the tree settings.
