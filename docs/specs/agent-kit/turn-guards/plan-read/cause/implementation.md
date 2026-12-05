# Binding — a plan names the cause the work removes

A statement of the spec and the place where it is carried out. The link goes by the text of the
statement: a removed statement is removed together with its line.

## Rules

- **A task plan without the cause line and its source is not written.** — `projects/agent-kit/assets/checks/flow-decision.mjs:causeProblem` — the line and the forms of its source; `projects/agent-kit/assets/checks/flow-plan.mjs:writtenPlanProblem` — the write; scenarios `SC-AK-2265`, `SC-AK-2266`
- **A window about an epic plan stands only with the cause line, and with an analysis as its source only after the roles of the path read it.** — `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk`; `projects/agent-kit/assets/checks/flow-decision.mjs:causeSources` — the analyses of the source; `projects/agent-kit/assets/checks/plan-proof.mjs:analysisFault` — the reading and the line «Cause:»; `projects/agent-kit/assets/checks/task-new-epic.github.mjs:draftOf` — the draft carries the line; scenarios `SC-AK-2267`, `SC-AK-2268`
- **A window about a task plan and the exit from plan mode stand only with the cause line in the plan and in its grill.** — `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk` — the task branch and the exit; `projects/agent-kit/assets/checks/flow-decision.mjs:causeProblem` — `{ whole }` for the grill; scenarios `SC-AK-2269`, `SC-AK-2270`
- **A role's answer about a plan proves the reading only when it names the cause as a line «Cause:».** — `projects/agent-kit/assets/checks/plan-proof.mjs:planProofFault`; scenario `SC-AK-2271`
- **A branch whose plan carries the cause line is pushed only when the answer about the result names how the cause was removed.** — `projects/agent-kit/assets/checks/plan-drift.mjs:diffProofFault`; scenario `SC-AK-2272`
