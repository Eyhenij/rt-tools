# Scenarios: the owner approves a plan once

A draft of the agreement `plan-approval-once`.

### SC-AK-2322 — the course of work keeps the mark

Given an approval mark of the plan text, then a replaced step check, an overrun and a waiver among the decisions, a line «Файл добавлен» and an overrun item in a commit text
When the mark is judged after each
Then it holds every time

Covered: `projects/agent-kit/tests/approval-holds.test.sh`, `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2323 — the grill keeps the mark

Given an approval mark, then the grill edited on the disk, the edit committed, the grill gone from the disk and another grill on the disk than in the history
When the mark is judged after each
Then it holds every time

Covered: `projects/agent-kit/tests/approval-holds.test.sh`, `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2324 — only an edit of plan.md takes the mark off

Given an approval mark, then plan.md edited on the disk, plan.md with trailing spaces only, the edit committed, a new mark of the new text, and the folder taken apart
When the mark is judged after each
Then the edit on the disk refuses with the move «commit the edit of the plan», trailing spaces hold, the committed edit refuses, the new mark holds, and the taken-apart folder holds

Covered: `projects/agent-kit/tests/approval-holds.test.sh`.

### SC-AK-2325 — a mark of the former edition holds while the text is the same

Given a mark with a fingerprint of the effective plan of its time, a mark without a fingerprint in the list after a replacement line, and one outside the list
When the mark is judged with the plan text unchanged
Then the first two hold, and the third is refused naming the list

Covered: `projects/agent-kit/tests/approval-holds.test.sh`, `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2326 — the session record is confirmed when the mark is written, not on every reading

Given a mark whose session record is deleted, one whose record no longer holds the answer, one without a place, and `plan-red` with no session record
When the mark is judged, an edit of the engine is made, exit 5 is measured, and `plan-red` runs
Then the first two hold and pass, the third is refused, and `plan-red` writes no mark

Covered: `projects/agent-kit/tests/approval-holds.test.sh`, `projects/agent-kit/tests/task-flow-script-steps.test.sh`, `projects/agent-kit/tests/flow-step-guard.test.sh`, `projects/agent-kit/tests/task-flow-script.test.sh`.

### SC-AK-2327 — the roles and the window read the plan text

Given roles that read the plan, then a revision line in the progress and an overrun item in a commit text
When `plan-read`, `plan-window` and `plan-ask-call` run
Then the fingerprint is the same, the preview holds no course of work, and the reading of the roles still opens the window

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2328 — «план изменён после одобрения» only after an edit of plan.md

Given an approved plan and code on the branch, then revision lines in the progress, then an edit of plan.md
When `plan-drift-call` runs after each
Then the first names no change of the plan, and the second names it

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2329 — a rebase keeps the mark, and `plan-red` judges the plan text

Given a branch rebased with the same plan text, an old mark from the list after the rebase, plan.md edited on the disk, and a committed edit of the plan after a step was done
When the mark is judged and `plan-red` runs
Then the marks hold, `plan-red` refuses the edit on the disk before any check, and after the committed edit it runs the checks of the new text red on the tree of the start of the work

Covered: `projects/agent-kit/tests/approval-holds.test.sh`, `projects/agent-kit/tests/flow-step-guard.test.sh`.

### SC-AK-2330 — the readers of the plan take the new text and the old start of the work

Given a plan edited by a later commit, then the folder taken apart
When `git.lastChangedBy`, `planOfBranch` and `planTextAt` read the plan
Then they name one commit of the text, the start of the work stays the commit that added the plan, and after the taking-apart the text is that of the last edit

Covered: `projects/agent-kit/tests/approval-holds.test.sh`.

### SC-AK-2331 — the step reads the last edit of the plan, and the grill grows

Given a new branch with a committed edit of the plan, an uncommitted edit of plan.md, and a grill edited after the plan, also in a taken-apart folder
When the engine measures a step
Then the first measures the check of the last edit, the second is refused naming plan.md, and the grill refuses nothing

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`, `projects/agent-kit/tests/task-flow-script-archive.test.sh`.
