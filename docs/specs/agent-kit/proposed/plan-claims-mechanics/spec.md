# The mechanical findings of the roles are refused when the plan is written

**Status:** proposed · **Revision:** 2026-12-06 · **Scenario prefix:** `SC-AK`
**Amends:** `docs/specs/agent-kit/turn-guards/plan-read/spec.md`
**Laws:** `work-conduct`, `verifiability`
**Procedures:** none

## Why

On the plan of RT-3959 the roles spent three of four reading rounds on findings one command finds:

- a function of the Modules row changed, and the files that call it were not in the footprint;
- a scenario number that no spec carries;
- a step check `grep -c` over several files, which prints a count per file;
- a run of the checks longer than the host lets a role's call run, so the role's run was not counted.

Each round costs the owner a new fingerprint and a new read. The roles judge meaning: the owner's
words, the intent, the failure cases. The mechanics is refused when the plan is written.

## Terminology

- **A claim of a plan**, **the footprint**, **the Modules row** — as `turn-guards/plan-read` names them.
- **The run limit** — the time a role's call of `plan-run` may take before the host moves it to the
  background. A tree setting, `planRunLimitSeconds`; 170 when unset.

### What it is called in the interface

There is no interface: the write of a plan is refused with a line `plan-claims: …`.

## Rules

- **A file that calls a symbol of the Modules row and is not named by the footprint refuses the plan.**
  The callers are read on the tree the plan is judged on, the file of the symbol itself and the test
  suites aside. The row that says «calls unchanged» or «вызовы не меняются» after the symbol lifts it.
- **A scenario number of the plan that no spec carries and that is below the next free number refuses
  the plan.** Such a number belongs to a deleted scenario or is invented. A number at or above the
  next free one is a new scenario and passes.
- **A step check `grep -c` over more than one file or over a mask refuses the plan.** It prints a count
  per file; the refusal names the form `cat <files> | grep -c`.
- **`plan-run` stops at the run limit and ends with `timeout`.** A role gets the answer before the host
  moves its call to the background.
- **`plan-red` gives no mark to a plan whose red run is longer than the run limit.** The refusal names
  the time and the step that took longest.

## What is out of scope

- Whether a role's finding of meaning is right.
- The order of the window (RT-3960) and one reading of the steps (RT-3961).
- Reading the host's own limit: it is not in the host's settings.

## Contract

`plan-claims` keeps its form: one line `plan-claims: <fault>` per fault, code 1; `plan-claims: the claims
hold on <sha>`, code 0. `plan-run` keeps `PLAN-RUN-END <H> 1/1`, with ` timeout` at the limit.

### Refusal codes

Not applicable: a refusal is the text of the command.

## Data

- `planRunLimitSeconds` in the check settings of the tree.

## Screens and states

Not applicable.

## Cross-cutting requirements

### Locales

Not applicable.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

Every symbol of the Modules row is judged by itself; every number, every step.

## Scenarios

### SC-AK-2333 — a caller outside the footprint

Given a plan whose Modules row names `a.mjs:run`, a file `b.mjs` that calls `run`, a test suite that calls it
When the plan is judged
Then `b.mjs` is named, the suite is not; with «calls unchanged» after the symbol nothing is named

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2334 — a scenario number no spec carries

Given specs that carry SC-XX-1 and SC-XX-3, the next free SC-XX-4, and a plan naming SC-XX-2, SC-XX-3 and SC-XX-4
When the plan is judged
Then only SC-XX-2 is named

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2335 — `grep -c` over several files

Given a step check `grep -c x a.md b.md`, one `grep -c x docs/*.md`, and one `cat a.md b.md | grep -c x`
When the plan is judged
Then the first two are named with the form `cat … | grep -c`, the third passes

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2336 — `plan-run` stops at the run limit

Given a run limit of 2 s and a step check that sleeps 5 s
When `plan-run` runs the plan
Then it ends with `PLAN-RUN-END <H> 1/1 timeout` in under 5 s

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2337 — `plan-red` over the run limit gives no mark

Given a run limit of 2 s and a plan whose checks are red and take 3 s
When `plan-red` runs
Then no mark is written, and the refusal names the time and the slowest step

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

## Decisions

- **Four rows of the table of `plan-claims`, one setting of the run limit.** The table already holds the
  claims a command refutes. Rejected: a command of its own — a second refusal path at the write.
- **Callers are judged with a lift.** A body edit that keeps the call needs no footprint row. Rejected:
  judging every caller always.
- **The limit is 170 s by default.** RT-3959 measured the host moving a role's call at 180 s. Rejected:
  the old 540 s — longer than the host.

## Open questions

None.

## Measure

- The four mechanical findings of the roles on the plan of RT-3959 are each refused by the package suite
  when the plan is written.

## History of changes

- 2026-12-06 — proposed by RT-3964.
