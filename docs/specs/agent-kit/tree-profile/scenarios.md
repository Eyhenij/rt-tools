# Scenarios — the tree profile of the task flow

The numbers continue the numbering of the package; a changed promise keeps its number. SC-AK-2075 moved
to the agreement of the task folder in the working copy, SC-AK-2078 is issued and stays empty.

### SC-AK-2071 — a tree without the block

Given a tree whose `.claude/rt-kit.json` has no block `flow`
When the profile is read, the hooks take their defaults and the engine measures a branch
Then the base is `main`, `RT-7-x` is a task branch, `fix/RT-7` is not, and the epic of the work is read
from the plan as before

Covered: `projects/agent-kit/tests/tree-profile.test.sh`, `projects/agent-kit/src/lib/config.spec.ts`.

### SC-AK-2072 — the base from the profile

Given a tree with `flow.base: "develop"` and a branch with one commit over `origin/develop`
When the engine counts the commits of the branch, the handover is written and the folder is judged before a PR
Then each counts from `origin/develop`, and a copy without it is named as the reason the folder is not judged

Covered: `projects/agent-kit/tests/tree-profile.test.sh`.

### SC-AK-2073 — the environment over the field

Given `flow.base: "develop"` and `RT_MAIN_BRANCH=main-2` in the environment
When the defaults of the hooks are read
Then the base is `main-2`

Covered: `projects/agent-kit/tests/tree-profile.test.sh`.

### SC-AK-2074 — the branch form `<type>/<KEY>-<n>`

Given a tree with `flow.branch: "type/key-number"` and the branch `fix/RT-7`
When the engine, the approval of the plan, the guard of the course of work, the record count, the forecast,
the role calls, the parse of actions and the guard of a branch over a delivered task read the branch
Then each reads the task `RT-7` and the folder `docs/tasks/fix/RT-7`; «Одобряю план RT-7» counts for it,
«Переделай» does not; `feature/RT-7` and `release/RT-7` are task branches too, `spike/RT-7` and `RT-7-x` are not

Covered: `projects/agent-kit/tests/tree-profile.test.sh`.

### SC-AK-2076 — the reads of Azure DevOps

Given `variants.host: "azure"`, `origin` on `dev.azure.com` and a stand-in `az`
When the engine reads a work item, the PRs of a branch, the merged and the open PRs
Then a state of the category `Resolved` stands in the column review and `Completed` closes the card; a
state of another category refuses aloud with its name and category; a missing item is null; the PRs carry
number, state, base, head, head commit and reviewers; the categories of a type are read once per run,
with the API version `6.0`

Given a remote on `<org>.visualstudio.com`, an ssh remote on either host, or the old form without a project
When the remote is parsed
Then the organisation, the project and the repository are read as on `dev.azure.com`; the old form names
the project as the repository; a GitHub remote gives none

Given `origin` on GitHub in a tree with `variants.host: "azure"`
When the engine measures the work
Then the measure names the first line of the refusal on a line `hosting:`, and `az` is not asked a second
time in the same read

Given a tree without `variants.host: "azure"`
When the engine reads a card
Then `az` is not called

Covered: `projects/agent-kit/tests/tree-profile.test.sh`.

### SC-AK-2077 — an unknown value refuses the layout

Given `flow.branch`, `flow.taskFolder` or `flow.epics` with a value outside the allowed ones
When the config is parsed for the layout
Then the layout refuses and names the field

Given `variants.host: "azure"` with `flow.epics` absent or `true`
When the layout starts
Then the layout refuses before the first file and names `flow.epics`; the config itself is still read, so
the audit of the tree still runs

Covered: `projects/agent-kit/src/lib/config.spec.ts`.

### SC-AK-2079 — a tree of the other kind passes the scenario

Given a tree with the base `develop`, the branch `fix/AB-1`, no epics, Azure DevOps through a stand-in `az`
and no file of its own besides the config
When the work goes from the grill to a PR
Then the engine measures every state in order: the card in `New` holds the task, in `Active` takes it;
`plan-red` writes the approval mark; `step 1.1` marks the step; without a PR the turn is held, with a PR
into `develop` that has a reviewer the work is handed and the turn is released as the end of the scenario

Covered: `projects/agent-kit/tests/tree-profile.test.sh`.

### SC-AK-2080 — work without epics

Given a tree with `flow.epics: false` whose card names an epic and whose plans directory holds an epic plan
When the engine measures the epic state and the epic of the work, and the hooks of the epic run
Then the epic state is met, the work has no epic, the end of an epic is not read, the assignment guard
lets work be taken under any number, and the delivery guard carries no epic condition

Covered: `projects/agent-kit/tests/tree-profile.test.sh`.
