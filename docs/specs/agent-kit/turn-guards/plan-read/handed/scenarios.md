# Scenarios: the owner gets the plan as a file before its window

A subdomain of the plan gate, `docs/specs/agent-kit/turn-guards/plan-read/`.

### SC-AK-2273 — the window about a task plan waits for the hand-off of its file

Given the plan of the checked-out task branch, read by the roles of its path and not yet approved
When the window of the exact form is asked without a hand-off, with `plan.md` handed, with display `attach` or without display, with a call refused or failed, with a call whose result has not come yet
Then the window is refused, the refusal lays the hand-off file and names the call
And a hand-off of that file — by an absolute path, from the root of the tree, or among other files — lets the window stand

Covered: `projects/agent-kit/tests/plan-handed.test.sh`, `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2274 — an edit of the plan asks for a new hand-off

Given a hand-off of the file of the plan
When a commit edits plan.md, or the hand-off file is rewritten
Then the earlier hand-off is no proof, and the refusal names the file of the new fingerprint
And a revision line of the progress leaves the earlier hand-off standing: the plan text is plan.md alone
And a window that is not about a plan, and a plan already approved, are not judged

Covered: `projects/agent-kit/tests/plan-handed.test.sh`.

### SC-AK-2275 — the window about an epic plan waits for the hand-off of its file

Given the plan of the checked-out epic branch
When the window of the exact form is asked without a hand-off, and with the file of the epic plan handed
Then the first is refused and names the file of the epic plan, and the second stands

Covered: `projects/agent-kit/tests/plan-handed.test.sh`, `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2276 — the tree profile gives the hand-off tool

Given the guard of the plan window
When the tree profile has no line `RT_PLAN_FILE_TOOL`, or has it empty
Then the guard hands the engine the default `SendUserFile` in the first case and an empty tool in the second
And an empty tool lifts the check of the hand-off

Covered: `projects/agent-kit/tests/plan-handed.test.sh`.

### SC-AK-2538 — the copy of the plan written by hand is refused with the window

Given a file `plan-<twelve signs of the fingerprint>.md`
When Write or Edit writes it in any directory, or a shell command in `.claude/handoff/`
Then the call is refused, and the refusal says to open the plan window by `plan-window`, which lays out the copy itself
And the hand-off of `<branch>.md` and a file `plan-x.md` with another name are judged as before, by the binary and by node

Covered: `projects/agent-kit/tests/flow-step-guard-handoff.test.sh`.
