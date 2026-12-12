# The claims of a plan a command refutes

**Status:** in force · **Revision:** 2026-12-06 · **Scenario prefix:** `SC-AK`
**Depends on:** `docs/specs/agent-kit/turn-guards/plan-read/spec.md`
**Laws:** `work-conduct`, `verifiability`
**Procedures:** none

## Why

A claim of a plan that one command refutes costs the owner a reading round of the roles and a new
approval. The roles judge meaning: the owner's words, the intent, the failure cases. The mechanics is
refused when the plan is written, before them. On the plan of RT-3959 three of four reading rounds went
to such findings.

## Terminology

- **A claim of a plan** — a number or a check of the plan the tree measures.
- **The footprint**, **the Modules row** — as `turn-guards/plan-read` names them.

### What it is called in the interface

There is no interface: the write of a plan is refused with a line `plan-claims: …`.

## Rules

- **A plan whose claim one command refutes is not written, and a window about it is refused.** A claim is
  a number or a check the tree measures: a step check of a test suite by its exit code, a Budget «up to N»
  below the lines of the file, a Coupling «was» other than the count, a code file of the footprint without
  a coupling number, more new Modules paths than promised. The write is judged on HEAD, the window on the
  plan commit; `plan-claims` prints the same.
- **A number the row «Input» declares new that already stands as a scenario heading of the tree refuses the plan.**
  A number after «new:» is new; a taken one stays a reference without «new:». A number only in the text of
  a scenario is not taken.
- **A file that calls a symbol of the Modules row and is not named by the footprint refuses the plan.**
  A caller names the symbol and imports the module of the symbol by its file name, with or without the
  extension. Test suites, the files of a test folder and laid-out copies are no callers. «calls
  unchanged» or «вызовы не меняются» lifts only the symbol it follows, up to the next path in backticks.
- **A scenario number of the plan that no text of the tree names and that is below the highest of its
  prefix refuses the plan.** A number named in prose of a spec or a rule passes, a retired one too. The
  archive and the task folders prove no number: they list the numbers taken off. A number is compared as
  written, so `05` does not prove `5`. A number inside backticks, or followed by a digit, `[` or `(`, is
  not judged.
- **A step check `grep -c` or `git grep -c` over more than one file, a mask or `-r` refuses the plan,
  unless its output goes on into `awk` or `paste`.** It prints a count per file; only those two add the
  counts up. The refusal names the form `cat <files> | grep -c`. The operands of `-e` and `-f`, the
  targets of a redirection and the revisions of `git grep` before `--` are no files; a call inside
  `bash -c '…'` is read.

## What is out of scope

- Whether a role's finding of meaning is right.
- A call through an alias, a shared index or a shell `source`, and the forms `xargs grep -c`,
  `find -exec`, a brace list or an `awk` that adds nothing: these pass, they are never refused falsely.
- The run of the checks and its limit: `turn-guards/plan-read`.

## Contract

`node tools/task-flow-script.mjs plan-claims <plan> [--at <sha>]` prints one line `plan-claims: <fault>`
per fault and exits 1, or `plan-claims: the claims hold on <sha>` and exits 0.

### Refusal codes

Not applicable: a refusal is the text of the command.

## Data

Not applicable: the claims are read from the plan and the tree of a commit.

## Screens and states

Not applicable.

## Cross-cutting requirements

### Locales

Not applicable: the refusals are in the language of the rules.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

Every symbol of the Modules row is judged by itself; every number, every step.

## Decisions

- **The mechanical claims are rows of the table of `plan-claims`.** A new claim is a new row. Rejected: a
  command of its own per claim — a second refusal path at the write.
- **Callers are judged by import and with a lift.** A function of the same name elsewhere is no caller; a
  body edit that keeps the call needs no footprint row. Rejected: every file naming the symbol.

## Open questions

None.

## History of changes

- 2026-12-06 — RT-3977: the section «The claims of the plan» of `turn-guards/plan-read` became this
  subdomain; callers outside the footprint, scenario numbers no text names and `grep -c` over several
  files are refused.
