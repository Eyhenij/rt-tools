# Binding — delivery on Azure DevOps

The agreement is written before the code: no rule is bound yet. The list names the place each rule is
foreseen to be carried out, so the plan can check that none is left without one. A new module stands
next to the file named; its name is given by the plan. The binding replaces this list at the merge.

- **The work queue helper on Azure answers the same subcommands with the same shapes as on GitHub.** — an Azure form next to `projects/agent-kit/assets/checks/board.github.mjs`, its reads from `projects/agent-kit/assets/task-flow/source/host-azure.mjs:reads`; scenario `SC-AK-2149`
- **On Azure the task is always numbered, it is in the queue when it exists in the project of `origin`, and it is assigned when it has `System.AssignedTo`.** — the same Azure form; scenarios `SC-AK-2186`, `SC-AK-2203`
- **A refusal about a work item on Azure names the command of `az` that shows or fixes it.** — `projects/agent-kit/assets/hooks/git-guard-delivery-task.sh`; scenario `SC-AK-2203`
- **A PR on Azure is reviewed when at least one reviewer is named on it.** — the same Azure form; scenario `SC-AK-2207`
- **The own PRs `conflicts` judges are the active PRs whose source branch has the task branch form of the tree.** — the same Azure form with `projects/agent-kit/assets/checks/flow-profile.mjs:taskKeyOfBranch`; scenario `SC-AK-2208`
- **A move names one of the four move words, the same on both hostings.** — the same Azure form; scenario `SC-AK-2150`
- **A move writes the state the tree names for its move word in `flow.states`, or else the first state of the category in the process order.** — the same Azure form, the field read by `projects/agent-kit/assets/checks/flow-profile.mjs:profileOf`; scenario `SC-AK-2173`
- **`az boards work-item update --state` is a card move.** — `projects/agent-kit/assets/checks/action-of.mjs`; scenario `SC-AK-2176`
- **The MCP call `mcp__<any server key>__wit_work_item_write` with `action: update` and an update of `/fields/System.State` is a card move.** — `projects/agent-kit/assets/checks/action-of.mjs`; scenario `SC-AK-2220`
- **The task key of an Azure tree is `flow.key`, or else `board.taskKey` of `.claude/rt-kit/checks.json` as today.** — `projects/agent-kit/assets/checks/flow-profile.mjs:profileOf` and the Azure form next to `projects/agent-kit/assets/checks/task-new.github.mjs`; scenarios `SC-AK-2167`, `SC-AK-2222`
- **On Azure a head with no run holds nothing unless the tree names `flow.pipeline`.** — `projects/agent-kit/assets/task-flow/measure/ci.mjs`; scenarios `SC-AK-2219`, `SC-AK-2224`
- **Every state of the category `Resolved`, `Review approved` among them, stands in the column review, and a card there counts for the agent as work handed.** — `projects/agent-kit/assets/task-flow/source/host-azure.mjs:reads`, `projects/agent-kit/assets/task-flow/measure/pr.mjs:handed`; scenario `SC-AK-2223`
- **`npm run task:new` creates the task as a work item of Azure Boards.** — an Azure form next to `projects/agent-kit/assets/checks/task-new.github.mjs`; scenario `SC-AK-2167`
- **`--kind` is required on Azure and is one of the branch types.** — the same Azure form; scenario `SC-AK-2204`
- **A creation is confirmed by the answer of the work queue helper.** — the same Azure form next to `projects/agent-kit/assets/checks/task-new-queue.github.mjs`; scenarios `SC-AK-2167`, `SC-AK-2205`
- **The head runs are read by `az pipelines runs list --branch <head branch> --top 50`, kept where the source version is the head commit.** — `projects/agent-kit/assets/task-flow/source/host-azure.mjs:reads`; scenarios `SC-AK-2161`, `SC-AK-2162`
- **Every head run counts, of any pipeline, unless the tree names one in `flow.pipeline`.** — `projects/agent-kit/assets/task-flow/source/host-azure.mjs:reads`; scenario `SC-AK-2184`
- **The CI hold works on Azure, and its moves name `az`.** — `projects/agent-kit/assets/task-flow/measure/ci.mjs:watches` and `projects/agent-kit/assets/task-flow/measure/ci.mjs:wasRead`, the moves by `projects/agent-kit/assets/checks/flow-verdict.mjs:ciHoldReason`; scenarios `SC-AK-2161`, `SC-AK-2162`, `SC-AK-2218`
- **The states of a work item type are read with the API version `6.0`.** — `projects/agent-kit/assets/task-flow/source/host-azure.mjs`; scenario `SC-AK-2163`
- **`release` is a branch type.** — `projects/agent-kit/assets/checks/flow-profile.mjs` and `projects/agent-kit/assets/defaults/branch.sh`; scenario `SC-AK-2164`
- **`variants.host: "gitlab"` is refused by `flowFault` while the engine reads only GitHub and Azure DevOps.** — `projects/agent-kit/src/lib/config.ts:flowFault`; scenario `SC-AK-2169`
- **The Azure fields of the block `flow` are checked by the layout.** — `projects/agent-kit/src/lib/config.ts:flowOf`; scenario `SC-AK-2185`
- **On a GitHub tree the Azure fields of the block `flow` are refused by the layout.** — `projects/agent-kit/src/lib/config.ts:flowFault`; scenario `SC-AK-2206`
- **Every resource of the package has one of three forms on Azure: a form for Azure, a declared mark silent on this hosting, or none at all where it reads no hosting.** — `projects/agent-kit/src/lib/catalog.ts:variantGaps` with `projects/agent-kit/src/lib/variants.ts`; scenario `SC-AK-2165`
- **A caller of a resource silent on the hosting stays silent.** — the callers in `projects/agent-kit/assets/hooks` and `projects/agent-kit/assets/defaults`; scenario `SC-AK-2166`
- **No hook, check or default calls `gh` in an Azure tree.** — `projects/agent-kit/assets/defaults/project.sh`, `projects/agent-kit/assets/defaults/merges.sh`, `projects/agent-kit/assets/hooks/push-sign.sh`, `projects/agent-kit/assets/hooks/task-context-load.sh`; scenario `SC-AK-2172`
- **The rerun guard takes `az` as the hosting client by default in an Azure tree.** — `projects/agent-kit/assets/hooks/rerun-guard.sh` with `projects/agent-kit/assets/defaults/project.sh`; scenario `SC-AK-2213`
- **The laid-out Azure texts say what the package does on Azure.** — Not checked by a machine as a symbol: `projects/agent-kit/assets/patterns/git-workflow-pr.azure.md`, `projects/agent-kit/assets/rules/git-workflow-hosting.azure.md`, `projects/agent-kit/assets/rules/git-workflow-queue.azure.md`, read by a group of `projects/agent-kit/tests/tree-profile.test.sh`; scenarios `SC-AK-2192`, `SC-AK-2193`, `SC-AK-2194`
- **The PR body sample of an Azure tree carries the line `Closes AB#<id>`.** — an Azure form next to `projects/agent-kit/assets/patterns/git-workflow-pr-body.github.md`; scenario `SC-AK-2160`
- **`check-work-steps.mjs` and `board-folders.mjs` see a task folder nested one level deeper.** — `projects/agent-kit/assets/checks/check-work-steps.mjs`, `projects/agent-kit/assets/checks/board-folders.mjs`; scenario `SC-AK-2170`
- **A sample Azure tree passes delivery without a single override.** — `projects/agent-kit/tests/tree-profile.test.sh`; scenarios `SC-AK-2171`, `SC-AK-2172`
