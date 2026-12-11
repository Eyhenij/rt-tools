# The files of a branch against its plan

**Status:** in force · **Revision:** 2026-12-07 · **Scenario prefix:** `SC-AK`
**Depends on:** `docs/specs/agent-kit/turn-guards/plan-read/spec.md`
**Laws:** `work-conduct`, `verifiability`
**Procedures:** none

## Why

An approved plan names the files the work touches. A branch that changes a file the plan does not name
carries work the owner never approved. The end of a turn and the push compare the files of the branch
with its plan, and `qa-engineer` checks the result against the plan before a task branch with code
leaves the machine.

## Terminology

- **The footprint**, **the Modules row**, **the effective plan** — as `turn-guards/plan-read` names them.
- **The service directories** — the task folders, the archive and the other paths the tree keeps for the
  work itself rather than for its result.
- **A merge of the main branch** — a merge whose second parent lies in the main branch on the server and
  whose first parent lies under the epic tip before the task: the first parent of the merge by the button
  on the epic branch, the server epic on the task branch. No commit of the task stands beneath it; the main
  branch merged straight into a task over its own commits is none.

### What it is called in the interface

There is no interface: the end of a turn and the push refuse with the files outside the plan, or stay
silent.

## Rules

- **Every file a branch changed outside the service directories is named by its approved plan.**
  The footprint, the Modules row or a line «Файл добавлен» of the progress names it; a laid-out copy is
  named by its resource, a file of the root by its name with an extension or a leading dot. The end of a
  turn and the push refuse a file outside the plan by its name.
- **A file outside the history is no file of the branch.** An untracked file is not judged; a file added
  to the index and a tracked file with an uncommitted edit are.
- **A refusal names the move its reader accepts.** A file outside the plan is refused with the line of the
  progress in the form the plan reads, `- **Файл добавлен:** \`<путь>\` — <причина>`. The window and
  `plan-ask-guard` with its move are named only where the mark does not hold the plan text; a light plan
  with a full diff names the edit of plan.md to the full path first.
- **A repeated stop of the turn is released and written to the journal.** Only a repeat of the refusal
  this hook gave last in the same session is released; after a stop another hook held, its own new
  refusal is given first, and a clean answer forgets the last refusal. The push stays refused by the
  same check.
- **A branch without a plan and with code is refused.**
- **A file of the branch grows only within the Budget of its plan.** A new test suite is no new code file.
- **An epic branch takes code only by the merge of a task that kept to its plan.** A task merged before
  the first commit carrying the end-of-turn hook is history.
- **An epic branch finds the task of a merge by the key of its text when the text names no branch.**
- **A merged task is judged by the last version of its plan on the task side.** A task branch with code
  and a plan edited after the approval is refused, so the last version is the approved one.
- **A file a merge of the main branch brought is no file of the task.** A task branch from such a merge
  is judged from it; a merge by the button that carries one judges only what the task changed after it.
  An edit inside it is judged on both sides.
- **A task branch with code is pushed only after `qa-engineer` checked the result against the plan.**
  The role reads every part of `plan-diff-read` and ends with `PLAN-DIFF <D> <H> match`; a new commit
  changes `D` and asks the check again.
- **A push that lacks the answer of the role alone is refused with a code of its own.** The code is 8
  while no answer that counts judged this diff: none, a reading still going, an answer about a former
  diff or plan, a part left unread, a reading that is not bare. A found edit, a cause not named as removed
  and any other refusal beside it give 1. The run ahead of the push goes on past the 8.

## What is out of scope

- The approval of the plan and its mark: `turn-guards/plan-read`.
- The push of another machine without the push set.
- A task branch that merged the main branch twice, the second time over its own commits: the files of the
  second merge are judged as the task's. The error is a false refusal, never a pass; the main branch goes
  into the epic branch, not into a task.

## Contract

`node tools/task-flow-script.mjs plan-drift-call [--branch <name>] [--push]` prints one JSON object with
`refuse`, `text` and `outside`, with `--push` the text alone and the code 0, 1 or 8; `plan-diff-read [--part N]` prints the plan and the diff for
`qa-engineer`.

### Refusal codes

Not applicable: a refusal is the text of the hook.

## Data

Not applicable: the files are read from the history of the branch and its plan.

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

Every file of the branch is judged by itself.

## Decisions

- **The plan names a file by its path, a laid-out copy by its resource.** A copy and its source change
  together; naming both would double every footprint row.

## Open questions

- `check-coupling` still reads untracked files as files of the branch (`coupling-read.mjs:ownPaths`): a
  draft left on the disk counts in the growth of links. RT-3961 changed `plan-drift` only.

## History of changes

- 2026-12-10 — RT-4141: the 8 covers every reading of the role that does not count, each with its own text.
- 2026-12-10 — RT-4128: a push that lacks the answer of the role alone ends with 8.
- 2026-12-07 — RT-3961: a file outside the history is no file of the branch; the refusal names the form of
  the line «Файл добавлен» and the window only where the mark does not hold; a repeated stop is released.
- 2026-12-07 — RT-3997: a merged task is judged by the last version of its plan; a merge of the main
  branch brings no files of the task.
- 2026-12-06 — RT-3977: the section «The branch and its plan» of `turn-guards/plan-read` became this
  subdomain.
