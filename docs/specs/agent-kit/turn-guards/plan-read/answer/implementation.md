# Binding — the answer of the plan window is seen by the next session

A statement of the spec and the place where it is carried out. The link goes by the text of the
statement: a removed statement is removed together with its line.

## Rules

- **Once the ready record holds the plan text, the answer is looked for in every session record of the tree.** — `projects/agent-kit/assets/checks/flow-plan.mjs:answerAcross` — the own record, then the others; `projects/agent-kit/assets/task-flow/source/records.mjs:openAt` — `holding` and `read`; scenarios `SC-AK-2422`, `SC-AK-2423`
- **The answer and the calls of the roles before it are judged in one record.** — `projects/agent-kit/assets/checks/flow-plan.mjs:answerAcross`; scenario `SC-AK-2422`
- **The window about a text the owner already answered is refused at once and names `plan-red`.** — `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk` — the check after the mark; `projects/agent-kit/assets/checks/flow-plan.mjs:planAskInput` — the field `approved`; scenario `SC-AK-2422`
- **`plan-red` writes the mark by the answer found in another record.** — `projects/agent-kit/assets/checks/flow-plan.mjs:runPlanRed` — the readings of two records and the place of the mark; scenario `SC-AK-2423`
- **The answer about an epic plan is looked for the same way, judged by the window alone.** — `projects/agent-kit/assets/checks/flow-plan.mjs:epicRed` — the answer from `answerAcross` with roles `null`, the readings of two records; `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk` — the epic branch asks `approved` before the readings; scenarios `SC-AK-2424`, `SC-AK-2425`
- **The epic plan is found in the plans directory the tree settings name.** — `projects/agent-kit/assets/checks/plan-epic.mjs:plansDirOf` — the key `plansDir` of `.claude/rt-kit/checks.json` at the root, `docs/plans` without it; `projects/agent-kit/assets/checks/task-flow-script.mjs:GUARD_SETTINGS` — `RT_FLOW_PLANS_DIR` before it; `projects/agent-kit/assets/task-flow/measure/epic-of.mjs:plansOf` — the same key read through the tree of the measure; scenarios `SC-AK-2433`, `SC-AK-2434`
