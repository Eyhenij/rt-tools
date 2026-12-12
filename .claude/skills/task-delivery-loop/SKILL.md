---
name: task-delivery-loop
kind: rule
law: work-conduct
description: This tree's loop of one task, loaded first on every task. A live check, one review round on the light path or a second by risk on the full path, the push set, one PR, the rules review. From request to merge: rule task-flow.
---

# Every task through a live check and a review

Tree rule under `work-conduct`, over `task-flow`. Cold part, steps whole: `pitfalls.md`; guards:
`GUARDS.md`; bindings: `implementation.md`.

| In the law | Here |
| --- | --- |
| work checked before it is given | the live check on the session's own stand or the showcase, with numbers in the progress |
| a reader other than the author | a review round, its roles started in one message: `qa-engineer` and `goal-critic`, on the full path `product-strategist` too |
| a finding | a defect a reviewer names with `file:line`, a failure scenario and a severity |
| the check before delivery | the push set printed by `rt_push_checks` in `.claude/rt-kit/project.sh` |
| the review of the rules | the role `skill-curator`, started in the background after the PR |

## How the law applies here

- **On a task branch the skill comes by itself; on the main one it is loaded before `task:new`.**
  Before the epic and the branch too; then `task-flow`.
- **Every task goes through the loop.** Texts, configs, hooks and an epic's first task too.
- **The path of a change is named by the command, not by the executor.** `tools/review-path.mjs`: up
  to 150 lines of code without its signs — the light path, anything else — the full one. `--plan`
  before the code, the diff before round one; the plan of the light path is short and read by `qa-engineer` alone.
- **Every change is checked live before the first review round.** The task's subject is
  reproduced and measured; numbers in the progress. A change of texts is checked live by the fast checks
  of the set: `check-file-size`, `check-specs`, `check-doc-paths`, and the package text after `agent-kit:sync`.
- **Every change is read by one review round before the push.** Its readers get the whole branch
  diff against its base and their inputs, never the executor's conclusions.
- **A role is launched once per task, and every later round goes to the same instance.** By
  `SendMessage` to its id, with only what changed: the diff of the fixes, never the whole context
  again. `role-once-guard.sh` refuses a second launch on the same branch and names the instance.
- **On the full path the second round is due by risk and reads the fixes of the first.**
  `review-path.mjs --round-two --serious <N>` answers; the answer and N go into the PR body.
- **A light plan with a full diff is refused at the push.** The whole branch is then read by three roles.
- **A review round checks the work against the cause and its source the plan names.** A fix that
  removes a symptom is a finding.
- **A finding is checked against the code before it is fixed.** A failing one is written off with
  its reason; a confirmed one, fixed in the branch.
- **A finding about the diff is never parked in a file.** Fixed or written off. One outside the
  plan's exit conditions goes to «not done here» and its own task; a product choice after the
  plan is closed by the fork decider `fork.mjs`.
- **The fixes of a round go as one commit named by the round.** «… после первого/второго круга
  ревью (RT-N)»: the one place a later commit fixes an earlier one. A round without findings closes
  by a record in the progress under that name.
- **The push set runs beside round two.** It starts on the answer of its `qa-engineer`, over closed texts
  and the base merged in once; nobody touches the copy meanwhile, the progress included. Findings: the run is stopped, the fixes
  land, their texts and the base are asked again, then the set. No fixes: after green only the record
  of the round and the take-apart commit, then the push. Its `qa-engineer` reads the diff by the whole
  command `node tools/task-flow-script.mjs plan-diff-read`, nothing after it but `--part N` once per part,
  and it is read anew after a commit that moves the code or a revision line. The code is the branch
  outside the task folder and the archive, a merge of the base included. The code 102 of the set waits
  for the answer. It ends with `PLAN-DIFF <D> <H> match` and, where the plan names a cause, holds
  `Cause removed: <how> — <proof>`, or the set is refused.
- **The set waits for the round** where a change of look waits for the owner and where a light plan
  has a full diff. With no round two it runs after the fixes of the first and the answer on the look.
- **Unattended work keeps the loop and the night rule both.** By `autonomous-work` the owner's
  screen becomes a measurement; push and PR wait for the owner's return where it keeps all local.

## Duties of the steps

- A PR into `main` is a draft, into an epic branch or the previous branch of a chain ready.
- `goal-critic` never gets the plan as evidence: on the round of the result it judges by the owner's
  words, even where the same instance read the plan before the approval.
- On the light path the executor fills «Точки» with the output of the signs: the demand of
  `task-flow-close` and `git-workflow-pr-body` for `product-strategist` is lifted there. Beside the set
  the role takes from the executor the signs its frame forbids: step 9.
- Before closing, a kit or admin change of look shows the owner address, screen, width; the turn waits.
  Texts, rules, tools: numbers in PR body.
- After a merge, the next task in the same turn.
- The executor merges by the owner's word: a task of an epic with the word into its branch after the
  green push set and the review, `<RT_PULL_TOKEN_HINT> gh pr merge <N> --merge --author-email <RT_COMMIT_EMAIL>` as the whole command; into
  `main` never — the owner's button.

## Patterns

- `task-delivery-loop-run` — ready commands up to the push.
- `task-delivery-loop-ship` — ready commands of closing, the push set, the push, the PR and after the merge.
