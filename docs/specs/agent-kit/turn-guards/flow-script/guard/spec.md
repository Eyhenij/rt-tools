# The guard of the course of work

**Status:** in force · **Revision:** 2026-12-02 · **Scenario prefix:** `SC-AK`
**Depends on:** none
**Laws:** `work-conduct`
**Procedures:** none

## Why

The progress used to say what was done, and the guards believed the line: a step was marked done
without its check run, and a state line was moved ahead of the work. The engine now measures a step
by its check and a state by its exit. The guard holds the edits that would move the scenario past
that measurement, before they are written.

## Terminology

- **A green mark** — the mark the engine writes for a step whose check matched.
- **The owner's last word** — the last entry of the conversation the owner made: a message typed or
  the options chosen in a menu.
- **The decision** — the section «Решение» or «Decision» of a plan: how the code will be built.
- **A reviewed base** — the head of a merge in progress that lies in the remote main branch or in the
  remote branch of an epic a plan of the epic names.
- **A conflict block** — the lines git wrote into an unmerged file from `<<<<<<<` to `>>>>>>>`.
- **The tree override** — the description of the tree that adds to or replaces keys of the package
  description.

### What it is called in the interface

There is no interface: the guard answers the agent with a refusal or stays silent.

## Rules

- **A step of a plan with checks is marked done in the progress only by the engine, never by an edit.**
- **Done steps go first in the progress, and the one current step right after them.**
- **The state line of the progress is not set ahead of the state the engine measures.**
- **The progress, the plan, the epic plan and the marks are written by no shell command, and the marks by no tool but the engine.**
- **A plan without check lines and the plan of a branch planned before the engine keep the done marks as written.**
- **«отложено» in the epic plan is set and lifted only by the owner's last word naming the task.**
- **The tree override is edited only by the owner's last word naming the key it changes, and the reason of a removed key quotes that word.**
- **The description, its measurers and sources and the engine are edited only in a task whose approved plan names their path in a footprint row marked «(правится)».**
- **While a merge of a reviewed base runs, a side of a conflict block is taken in a guarded file without a plan.**
- **While a merge of a reviewed base runs, an unmerged guarded file deleted by the base is removed by `git rm` without a plan.**
  Git leaves such a file with no conflict block and no side of the base to take, so the removal is the only
  way to resolve it as the base did. Only `git rm` with neither recursion nor `--cached` passes, on this tree's
  own git with no `-c`, other work tree or `GIT_*` variable and with no paths from xargs, and only for paths
  that had a common ancestor and that the merged head deleted; a file deleted or added by this side, a merged
  path and a removal outside a merge are refused.
- **The owner's last word is a message the owner typed or the options the owner chose in a menu.**
- **A plan with no approval mark is refused a check whose form hides its result, when it is written.**
- **A plan with no approval mark is refused a decision that is not complete, and all it lacks is named at once.**
- **The decision is a table of nine rows, or one line with the reason there is none.**
- **The guard lets a call through when the engine is absent, fails or prints nothing.**
- **Every hook that limits its engine refuses a call that outlived the limit.** An engine that ran
  out of time judged nothing. The refusal names the variable that raises the limit. A value the limit
  of the event has no room for is cut.
- **The engine runs under the first time limiter the machine has — perl, `timeout`, `gtimeout` — and without a limit when it has none.**
- **The perl limiter ends the whole process group of a call and gives the code 124, as `timeout` does.**
- **Every hook that calls the engine under a limit calls it through the same limiter.**
- **A tree override that does not build does not lift the hooks: they judge by the package description.**

## What is out of scope

The engine, its measurers and the marks it writes are the subdomain one level up. A shell command
is judged by its text: a script that computes a path itself is not seen. Of a plan write two forms of a
check that hide a result are judged here, a pipe without `pipefail` and an absence counted by `grep -c`,
and the decision. The rest is the command `plan-check` of the engine. The decision is judged by its text:
whether a place, a suite and a number match the code is not seen here, and neither is the case of every
input form. The plan of an epic is not judged.

## Contract

The hook is called before Edit, Write, MultiEdit and a shell command with the input of the agent on
stdin. It hands the input to `task-flow-script.mjs guard`, which prints the reason of a refusal or
nothing; the hook turns a reason into a refusal of the call and stays silent otherwise.

### Refusal codes

Not applicable: a refusal comes as text naming what is wrong and the command that fixes it.

## Data

The guard reads the progress, the plan and the epic plan of the working copy, the marks in the
common directory of git and the record of the conversation the hook names. It writes nothing.

## Screens and states

There are no screens.

## Cross-cutting requirements

### Locales

The refusal is written in the language of the tree.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

Not applicable: one call is judged at a time.

## Decisions

- **Only the steps an edit newly marks done are judged.** A done step written before the guard keeps
  its mark, and a whole rewrite of the progress is judged by the difference.
- **The state is measured only when an edit moves the state line.** A measurement reads git and the
  hosting, and an ordinary edit of the progress does not pay for it.
- **A shell command is refused only when it writes to a guarded file.** A simple command whose text
  names no guarded file passes, unless it copies into, moves or removes a directory that holds
  them. One that names a guarded file passes only when it reads: a reader such as `cat`, `grep`,
  `sed` without `-i` or `jq` with no write to a path in the tree, `git` reading subcommands, `git add`,
  `git commit` and `git restore --staged`, a run of the engine, or an interpreter script with no
  sign of a write. The text of a command takes in its heredoc, what a pipe feeds into an interpreter
  and a script the same call wrote; a variable assigned a literal in the call is read as that literal.
- **A write whose target is not a literal path errs towards firing.** The refusal names the target
  and asks for the path as a literal. Removing or moving away a whole task folder and copying the
  template into a new one pass: they mark no step. The price, measured on 22 460 calls of 15–21.11:
  15 calls refused falsely — a script that reads a guarded file and writes another one by a path
  from its arguments or a variable, and a function of a sourced file given a guarded path. The old
  guard refused 139 calls the new one passes, and the new one refuses 51 true writes the old one
  passed.
- **The decision is judged by presence, a place, a number and a suite, not by its quality.** The roles
  read the quality; a text check that guessed it would refuse true plans. The reading of a cell — the
  places with their fate, the numbers, the suites — is given out, so that the end of the stages compares
  it with the code and no second reader appears.
- **A merge resolution is a choice of a side, not an edit judged by its lines.** An Edit or MultiEdit of
  an unmerged guarded file passes when each old text stands in the file as one whole conflict block,
  from the start of a line to the end of one, and its new text is the side of the branch or the side of
  the base; in a Markdown text, both sides one after the other pass too. In code two sides declare a
  name twice, and a broken engine lets every call through. `git checkout` and `git restore` with
  `--ours` or `--theirs` pass when every path they name is unmerged, and not with `-c`, `--git-dir`,
  `--work-tree`, `--namespace` or a `GIT_*` variable, which point git at another config, index or
  repository. A Write, an edit outside a block, a cut marker, a line of neither side, the side of the
  common ancestor and a merged path are judged by the rule of the guarded files. The 26.11 merge of the
  main branch into an epic branch had one conflict in the engine source and six in its laid-out copies,
  each a header line. The copies of the engine take `--ours` first: while they hold markers the engine of
  the merged tree fails, and a hook that runs it lets every call through. Then the source takes a side
  by an edit, and the layout follows.
- **The base counts as reviewed by the remote-tracking branch it lies in, read locally.** Every head of
  the merge must lie in the remote-tracking main branch, named in full, or in the branch of an epic a plan committed at HEAD
  names: a plan the merged head brings into the tree does not count, nor a local branch named like a
  remote one. A local branch with a commit nobody pushed is no reviewed base, and the resolution of its
  conflicts is refused. The refs, `MERGE_HEAD`, the plans and a filter set by `git config` beforehand
  are local state, and a session that forges them on purpose passes; the same holds for a merge itself,
  which is not judged: `git merge` of any branch, `-X ours` and `-X theirs` pass as before. A merge that
  cannot be read counts as none, so the rule of the guarded files judges and the engine does not fail.
- **`plan-red` passes a plan whose commit has no module of the decision.** It was written before the
  update. A module outside the tree or the history says nothing of when the plan was written, so it asks.

## Open questions

None.

## History of changes

- 2026-11-15 — the subdomain was started with the guard of the progress, the epic plan, the marks
  and the description.
- 2026-11-15 — the engine merges the tree override, and an override that does not build no longer
  lifts the hooks: they judge by the package description.
- 2026-11-22 — task RT-3423: a shell command is refused only when it writes to a guarded file;
  scenarios SC-AK-1819 and SC-AK-1820.
- 2026-11-25 — task RT-3610: a plan whose decision is not complete is refused; scenarios SC-AK-1971,
  SC-AK-1972 and SC-AK-1973.
- 2026-11-26 — task RT-3621: on a machine without `timeout` the call of the missing command failed
  and every edit passed unjudged; the engine now runs under the first limiter the machine has;
  scenario SC-AK-2021.
- 2026-11-30 — task RT-3773: the perl limiter ended node alone, and what the engine had started
  outlived the limit; the limiter now ends the whole process group of the call; scenario SC-AK-2032.
- 2026-11-30 — task RT-3779: the exit check, the conscience guard, the monitor guard, the guard of
  calls after the owner's stop and the dispatcher limited a call by a plain `alarm`; all of them now
  call it through the same limiter; scenario SC-AK-2045.
- 2026-11-30 — task RT-3779: `timeout` moves itself into a process group of its own, so a hook ended
  from outside, a nested limit and a child deaf to TERM left the call running; perl now goes first;
  scenarios SC-AK-2021 and SC-AK-2045.
- 2026-11-30 — task RT-3780: a call whose engine outlived the limit passed unjudged. The hooks and
  the dispatcher refuse it now; scenario SC-AK-2043.
- 2026-11-26 — task RT-3691: while a merge of a reviewed base runs, a side of a conflict block is
  taken in a guarded file without a plan; scenario SC-AK-2016.
- 2026-12-02 — task RT-3827: while a merge of a reviewed base runs, an unmerged guarded file deleted by
  the base is removed by `git rm` without a plan; scenario SC-AK-2079.
