# Binding — the files of a branch against its plan

A statement of the spec and the place where it is carried out. The link goes by the text of the
statement: a removed statement is removed together with its line.

## Rules

- **Every file a branch changed outside the service directories is named by its approved plan.** — `projects/agent-kit/assets/checks/plan-drift.mjs:driftFault`; `projects/agent-kit/assets/checks/plan-drift.mjs:namedOf`; `projects/agent-kit/assets/task-flow/source/plan-text.mjs:LIFT` — the line «Файл добавлен»; `projects/agent-kit/assets/hooks/plan-drift-stop.sh:rt_decide` — the refusal at the end of a turn; `projects/agent-kit/assets/checks/plan-drift.mjs:exact` — a file of the root by its name; scenarios `SC-AK-2154`…`SC-AK-2158`, `SC-AK-2160`, `SC-AK-2161`, `SC-AK-2163`, `SC-AK-2164`, `SC-AK-2166`, `SC-AK-2167`, `SC-AK-2173`, `SC-AK-2182`
- **A file outside the history is no file of the branch.** — `projects/agent-kit/assets/checks/plan-drift.mjs:changesOf`; scenario `SC-AK-2415`
- **A refusal names the move its reader accepts.** — `projects/agent-kit/assets/checks/plan-drift.mjs:taskFault`; `projects/agent-kit/assets/checks/plan-drift.mjs:WINDOW`; `projects/agent-kit/assets/checks/decision-table.json` — the row `plan_drift`; scenarios `SC-AK-2413`, `SC-AK-2416`
- **A repeated stop of the turn is released and written to the journal.** — `projects/agent-kit/assets/hooks/plan-drift-stop.sh:rt_refusal_journal`; scenario `SC-AK-2414`
- **A branch without a plan and with code is refused.** — `projects/agent-kit/assets/checks/plan-drift.mjs:driftFault`; scenario `SC-AK-2159`
- **A file of the branch grows only within the Budget of its plan.** — `projects/agent-kit/assets/checks/plan-drift.mjs:budgetsOf`; `projects/agent-kit/assets/task-flow/source/plan-text.mjs:effectivePlan` — the rerun of a step sees the committed revisions; `projects/agent-kit/assets/task-flow/measure/design.mjs:budgetGaps` — a new test suite is no new code file; scenarios `SC-AK-2162`, `SC-AK-2181`, `SC-AK-2189`
- **An epic branch takes code only by the merge of a task that kept to its plan.** — `projects/agent-kit/assets/checks/plan-drift.mjs:driftFault`; scenario `SC-AK-2165`
- **An epic branch finds the task of a merge by the key of its text when the text names no branch.** — `projects/agent-kit/assets/checks/plan-drift.mjs:driftFault`; scenario `SC-AK-2180`
- **A merged task is judged by the last version of its plan on the task side.** — `projects/agent-kit/assets/checks/plan-drift.mjs:driftFault`; scenario `SC-AK-2406`
- **A file a merge of the main branch brought is no file of the task.** — `projects/agent-kit/assets/checks/plan-drift.mjs:driftFault`; scenarios `SC-AK-2407`, `SC-AK-2408`, `SC-AK-2409`
- **A push that lacks the answer of the role alone is refused with a code of its own.** — `projects/agent-kit/assets/checks/plan-drift.mjs:taskFault` — the lacking answer told from a refusal; `projects/agent-kit/assets/checks/plan-drift.mjs:runDriftCommand` — the code; scenario `SC-AK-2566`
- **A task branch with code is pushed only after `qa-engineer` checked the result against the plan.** — `projects/agent-kit/assets/checks/plan-drift.mjs:diffProofFault`; `projects/agent-kit/assets/checks/plan-drift.mjs:diffReadOf`; `projects/agent-kit/assets/defaults/push.sh:rt_push_checks_default`; scenarios `SC-AK-2168`, `SC-AK-2169`, `SC-AK-2548`, `SC-AK-2553`, `SC-AK-2554`
