# Binding — the count of the plan windows

A statement of the spec and the place where it is carried out. The link goes by the text of the
statement: a removed statement is removed together with its line.

## Rules

- **A window counts once per owner answer, by the key of its question.** — `projects/agent-kit/assets/checks/plan-window-count.mjs:countWindows` — the rows by key; the window judged by `projects/agent-kit/assets/checks/plan-proof.mjs:planWindow` over the input of its call; scenario `SC-AK-2426`
- **The windows of an epic key go in a row of their own.** — `projects/agent-kit/assets/checks/plan-window-count.mjs:countWindows` — the field `epics`; the epic keys from the plans directory of `projects/agent-kit/assets/checks/plan-epic.mjs:plansDirOf`; scenario `SC-AK-2427`
- **A window about a new text of the plan is counted apart.** — `projects/agent-kit/assets/checks/plan-window-count.mjs:countWindows` — the field `newText`, by the fingerprint of the approving preview, only after a window not approved; after an approved one the field `windows`; scenarios `SC-AK-2428`, `SC-AK-2436`
- **A call of the window that has no answer is no window.** — `projects/agent-kit/assets/checks/plan-window-count.mjs:countWindows` — only an answer entry is read; scenario `SC-AK-2429`
- **The command names the longest series of `plan-drift-stop` refusals.** — `projects/agent-kit/assets/checks/plan-window-count.mjs:countWindows` — the field `series`; the refusals of `projects/agent-kit/assets/checks/record-count.mjs:refusals`; scenario `SC-AK-2430`
- **Only the entries of the period count.** — `projects/agent-kit/assets/checks/plan-window-count.mjs:countWindows` — the arguments `since` and `until`; scenario `SC-AK-2431`
- **The records of a removed copy of the tree count, and the records of another clone do not.** — `projects/agent-kit/assets/task-flow/source/records.mjs:treeRecords` — the main copy's name, its `--claude-worktrees-` copies and the live copies; scenario `SC-AK-2432`
