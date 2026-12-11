---
name: task-flow
kind: rule
law: work-conduct
description: Rule under the work-conduct law — the work states. Load at the start of any work, on any edit of a task folder and on return to unfinished work. Its parts: task-flow-plan, -owner, -handover. Patterns task-flow-start, -graph.
---
<!-- rt-kit v0.51.0 · rules/task-flow.md · b545f5421ff9 · правится надстройкой, не здесь -->

# Work conduct — the states

Rule under the law `docs/constitution/work-conduct.md`. Cold part: `pitfalls.md`, `pitfalls-2.md`.

## Work states

<!-- flow:states -->
| State | Exit | Mandatory action | Pattern |
| --- | --- | --- | --- |
| `просьба-не-разобрана` | `measure.grill.written` | explore the tree, then ask the questions | `task-flow-start` |
| `эпик-заведён` | `measure.epic.declared` | take the epic branch from the main branch; the epic card moves with the first task | `epic-flow-declare` |
| `разбор-закрыт` | `measure.agreement.named` | write the product agreement, or the reason there is none | `task-flow-start` |
| `договорённость-записана` | `measure.task.taken` | create the task, the branch from its base, and the folder | `task-flow-start` |
| `задача-взята` | `measure.plan.approved` | write the plan; the roles read it, then plan-red and the window, and plan-red again marks the answer | `task-flow-start` |
| `замысел-записан` | `measure.progress.mirrors` | do the first stage | `task-flow-start` |
| `этап-идёт` | `measure.progress.done` | finish the stage: `step N.M` measures each step and marks it done | `task-flow-resume` |
| `этапы-кончились` | `all(measure.footprint.touched, measure.design.held)` | merge the agreement, bring the texts up to date, run the suite | `task-flow-close` |
| `разбор-кончился` | `measure.folder.archived` | take the folder apart by the last commit; a `workcopy` tree: remove the folder from disk: its frozen copy keeps the plan | `task-flow-archive` |
| `папка-разобрана` | `measure.pr.handed` | the work queue audit, then open the PR | `task-flow-close` |
| `работа-отдана` | `measure.epic.nextTaken` | send the rules review to the background, then take the next task of the epic | `task-flow-archive` |
| `влито` | `measure.epic.mergedMarked` | merge the PRs of the chain bottom-up, mark the merged tasks by the branch of the next one | `task-flow-resume` |
| `задачи-эпика-кончились` | `measure.epic.finished` | open the PR of the epic into the main branch | `task-flow-close` |
<!-- /flow:states -->

## How the law applies here

- **A state line never stands ahead of the measured state.**
- **A refusal by state names the mandatory action of that state.**
- **Only a word from the list counts as a state name.**
- **The grill names the cause and its source, the plan carries them, and every later state checks
  its work against them.** By the law on work conduct: the work removes the cause, not its symptom.

## Every task goes through the delivery loop

Whole in `pitfalls-2.md`.

- **The rule `task-delivery-loop` comes by itself with the first call on a task branch.** On the main
  branch it is loaded before `task:new`; the gate demands it on delivery commands.
- **Every change passes a live check and the review its path asks for before the push.** One round on
  the light path, a second by risk on the full one; confirmed findings are fixed in the same branch.
- **Every task goes through it.** Texts, configs, tools and an epic's first task too.
