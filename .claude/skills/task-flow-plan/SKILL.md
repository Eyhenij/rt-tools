---
name: task-flow-plan
kind: rule
law: work-conduct
description: Rule under the work-conduct law — the task folder, the plan, its steps and the progress. Load on any edit of a task folder and on a plan refusal. Pattern task-flow-resume.
---
<!-- rt-kit v0.52.0 · rules/task-flow-plan.md · b123b9d6dc0a · правится надстройкой, не здесь -->

# Work conduct — the folder, the plan and the progress

Rule under the law `docs/constitution/work-conduct.md`. Cold part: `pitfalls.md`; whole — `task-flow`, `pitfalls-2.md`.

**Requires:** `hooks/task-flow-guard.sh`, `hooks/flow-step-guard.sh`, `hooks/task-flow-draft-guard.sh`, `hooks/task-context-load.sh`, `hooks/window-fill-guard.sh`, `hooks/turn-exit-guard.sh`, `hooks/turn-judge.md`, `hooks/ask-judge.md`, `hooks/main-run-context.sh`

## How the law applies here

- **Editing application code is refused until the work has reached a state in which code is edited.**
- **The guard judges the declared transition, not the presence of files.** Lifted by `этап-идёт`, `этапы-кончились`, `разбор-кончился`, `работа-отдана`, or a taken-apart folder in history.
- **Two requirements — two guards, and one can be lifted without losing the other.** The behaviour line lifts only the agreement.
- **A merged agreement does not lock the branch.**
- **The agreement is required by the edit paths, not by an appraisal of the task.** `apps/**`, `libs/**`; bypass: `**Behaviour:** unchanged — <the owner's reason>`.
- **The plan header carries the cause and its source.** `**Cause:** <what is broken at the root> — <source>`: a path in backticks to a file on disk, `#N`, a task key, the owner's word in «»; a placeholder is no source. Written only so.
- **The plan is handed to the owner as a file in the side panel before its approval window.** The plan text, plan.md of its last commit, named by its fingerprint; the window waits for it, and its refusal lays the file: the executor does not write it.
- **A task folder is created for any work, no exceptions.**
- **The task folder goes into the branch by a commit, not lives in one working tree.** A `workcopy` tree (`flow.taskFolder`) keeps it in the working copy only: frozen at approval, never committed.
- **The plan guard is the lower bound of the requirement, not its limit.**
- **A taken task does not end a turn.**
- **The stages of a plan cover its done-sign whole.**
- **Every rule of the product agreement becomes a step of some stage.**
- **A plan that changes how an answer is read names every shape the contract allows and every reader.** Field absent, `null`, another type, not JSON — each with its outcome and test; the readers by a search of the callers.
- **Every step of the plan carries a check whose expected output is taken from a run while the plan is written.** A check with a pipe starts with `set -o pipefail;`. A number is written bare, without backticks. A check of an edited text ties its phrase to its section and is red on the former wording.
- **A plan names its decision before the code.** All nine rows, or one line «No decision: <reason>»; written and approved only so.
- **A plan for work that ports a technique from outside is written by a measurement of one's own code.**
- **A claim about a dependency names a file and line of its installed code.**
- **A count that becomes the measure of the work is bounded by the declaration, not by the file.**
- **Waiting for one part of a stage is never a stop of the stage.**
- **A finding made mid-stage is checked against the plan's exit conditions before the first edit.** Outside them it is filed as a task.
- **Done work is marked only in the progress.** After the plan's commit a script stays and the plan changes only by a commit; the grill and the other records of the folder grow.
- **The plan and the progress are written by the edit tool, never by a shell command.** The guard judges an edit; a shell command that writes them is refused, and with it the whole compound call.
- **The plan names the steps of every stage, and the progress mirrors them with a mark each.**
- **The numbers and the names of the steps are copied from the plan, not reworded.**
- **Exactly one step carries the mark of going on right now, while any step is not done.**
- **The task folder is created as a draft and gets its number by a command.**
- **An abandoned grill is visible.**
- **The plan names the points: the epic its milestone, the task the change a person will see.**
