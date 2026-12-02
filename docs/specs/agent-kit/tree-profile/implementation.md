# Binding — the tree profile of the task flow

A statement of the spec and the place where it is carried out. The link goes by the text of the
statement: a removed statement is removed together with its line.

- **A tree without the block `flow` gets the behaviour of today.** — `projects/agent-kit/assets/checks/flow-profile.mjs:profileOf`, the defaults are `projects/agent-kit/assets/defaults/project.sh:rt_flow_field`; scenario `SC-AK-2071`
- **The engine, the guards and the checks take the base branch from the profile.** — `projects/agent-kit/assets/task-flow/source/git.mjs:open`, the checks are `projects/agent-kit/assets/checks/flow-ready.mjs:unjudged` and `projects/agent-kit/assets/checks/flow-guard-run.mjs:reviewedMerge`; scenario `SC-AK-2072`
- **`RT_MAIN_BRANCH` in the environment wins over `flow.base`.** — `projects/agent-kit/assets/checks/flow-profile.mjs:profileOf`, the hooks read it in `projects/agent-kit/assets/defaults/project.sh:RT_MAIN_BRANCH`; scenario `SC-AK-2073`
- **A branch of the form `<type>/<KEY>-<n>` is a task branch where `flow.branch` names that form.** — `projects/agent-kit/assets/checks/flow-profile.mjs:taskKeyOfBranch`, with `taskOfBranch` and `taskFolderOf` next to it; the hooks are `projects/agent-kit/assets/defaults/project.sh:rt_task_branch_ok_default`; scenario `SC-AK-2074`
- **With `variants.host: "azure"` the engine reads work items and PRs through `az`.** — `projects/agent-kit/assets/task-flow/source/host-azure.mjs:reads`, chosen by `projects/agent-kit/assets/task-flow/source/host.mjs:open`; scenario `SC-AK-2076`
- **An unknown value of `flow.branch`, `flow.taskFolder` or `flow.epics` refuses the layout.** — `projects/agent-kit/src/lib/config.ts:flowOf`; scenario `SC-AK-2077`
- **A tree of the other kind passes the engine without a single override.** — `projects/agent-kit/assets/checks/task-flow-script.mjs:runVerdict`; scenario `SC-AK-2079`
- **With `flow.epics: false` every task is work outside an epic.** — `projects/agent-kit/assets/task-flow/measure/epic.mjs:declared`, `projects/agent-kit/assets/task-flow/measure/epic-of.mjs:epicOfWork`, the hooks are `projects/agent-kit/assets/hooks/epic-over.sh:rt_epic_unfinished`, `projects/agent-kit/assets/hooks/tree-assignment-guard.sh` and `projects/agent-kit/assets/hooks/git-guard-delivery.sh`; scenario `SC-AK-2080`
