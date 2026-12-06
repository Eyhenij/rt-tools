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
words, the intent, the failure cases. The mechanics is refused before them.

## Terminology

- **A claim of a plan**, **the footprint**, **the Modules row** — as `turn-guards/plan-read` names them.
- **The run limit** — the time a role's call of `plan-run` may take. A tree setting,
  `planRunLimitSeconds`, read from the main branch; a fraction is allowed. It is 170 when unset, zero,
  negative or not a number. The host moves a role's shell call to the background after 180 s, even with
  an explicit limit of 600 s.

### What it is called in the interface

There is no interface: the write of a plan is refused with a line `plan-claims: …`.

## Rules

- **A file that calls a symbol of the Modules row and is not named by the footprint refuses the plan.**
  A caller names the symbol and imports the module of the symbol by its file name. Test suites and
  laid-out copies are no callers. «calls unchanged» or «вызовы не меняются» lifts only the symbol it
  follows, up to the next path in backticks.
- **A scenario number of the plan that no text of the tree names and that is below the highest of its
  prefix refuses the plan.** A number named in prose of any document passes, a retired one too. A number
  inside backticks, or followed by a digit, `[` or `(`, is part of a check or a pattern and is not judged.
- **A step check `grep -c` or `git grep -c` over more than one file, a mask or `-r` refuses the plan,
  unless its output goes on into `awk` or `paste`.** It prints a count per file; only those two add the
  counts up. The refusal names the form `cat <files> | grep -c`. The operands of `-e` and `-f` are no
  files; a call inside `bash -c '…'` is read.
- **A suite of the Input row runs once per run.** `plan-run` and `plan-red` run the suites first as
  `VERBOSE=1 bash <suite> 2>&1` and keep the output. A step check of the form
  `[set -o pipefail;] VERBOSE=1 bash <suite> 2>&1 | <rest>` over such a suite runs only the rest over the
  kept output; under `pipefail` a failed suite gives its own code.
- **`plan-run` stops at the run limit and ends with `timeout`.** A role gets the answer before the host
  moves its call to the background.
- **`plan-red` gives no mark to a plan whose red run is longer than the run limit.** It times the Input
  suites and the step checks together. The refusal names the time and the suite or step that took
  longest. The long run is not caught before the roles: the checks do not run at the write.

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

- `planRunLimitSeconds` in the check settings of the tree, read from the main branch.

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

Given a Modules row naming `a.mjs:run` and `c.mjs:stop`, a file that imports `a.mjs` and calls `run`, a suite that calls it, and a file with its own `run` that does not import `a.mjs`
When the plan is judged
Then only the importing file is named; «calls unchanged» after `run` lifts it and does not lift `stop`

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2334 — a scenario number no text names

Given texts that name SC-XX-1, SC-XX-3 and SC-XX-9, and a plan naming SC-XX-2, SC-XX-3, SC-XX-10 and a check with `SC-XX-[12]`
When the plan is judged
Then only SC-XX-2 is named

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2335 — `grep -c` over several files

Given nine step checks. Six are `grep -c` over two files, over a mask, with `-r`, `git grep -c`, one inside `bash -c` and `grep -c x a b | tail -1`. Three are `cat … | grep -c`, `grep -c -e x a.md` and `grep -c … | awk`
When the plan is judged
Then the first six are named with the form `cat … | grep -c`, the last three pass

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2336 — `plan-run` stops at the run limit

Given a run limit of 0.5 s on the main branch, 30 s on the branch, a value that is no number, a check that sleeps 1.5 s, and an Input suite that three step checks read
When `plan-run` runs the plan
Then it ends with `PLAN-RUN-END <H> 1/1 timeout` in under 1.5 s by the main branch limit, a bad value gives 170 s, and the suite runs once

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2337 — `plan-red` over the run limit gives no mark

Given a run limit of 0.5 s, a plan whose checks are red and take 1 s, and one whose Input suite takes 1 s
When `plan-red` runs
Then no mark is written for either, and the refusal names the time and the slowest step or suite

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

## Decisions

- **Three rows of the table of `plan-claims`, one setting of the run limit.** The table already holds the
  claims a command refutes. Rejected: a command of its own — a second refusal path at the write.
- **Callers are judged by import and with a lift.** A function of the same name elsewhere is no caller; a
  body edit that keeps the call needs no footprint row. Rejected: every file naming the symbol.
- **The limit is 170 s by default and read from the main branch.** The host moves a role's call to the
  background after 180 s; six calls of the QA role on RT-3959 show it, each with a limit of 600 s. A
  branch does not raise its own limit. Rejected: the old 540 s.
- **A suite of the Input row runs once, and the step checks read its output.** The suites of the package
  cannot run one case, and a step check over a suite of 80–100 s would cost that time per step.
  Rejected: a case filter in every suite — a change of a hundred suites.
- **The long run is refused after the roles, not at the write.** The checks do not run at the write. The
  role sees `timeout`, and `plan-red` refuses the mark. This task owns the deadlock; RT-3961 keeps only
  its case.

## Open questions

None.

## Measure

- Three mechanical findings of the roles on the plan of RT-3959 are refused by the package suite when the
  plan is written; the fourth ends with `timeout` within the run limit.

## History of changes

- 2026-12-06 — proposed by RT-3964.
- 2026-12-06 — after the roles read the plan: callers by import, numbers outside checks, a limit of 110 s
  read from the main branch, `plan-red` times the Input suites.
- 2026-12-06 — after the second reading: the limit is 170 s by the measured host limit of 180 s, an Input
  suite runs once, `grep -c` passes only into `awk` or `paste`.
