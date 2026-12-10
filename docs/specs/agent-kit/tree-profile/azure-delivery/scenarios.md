# Scenarios — delivery on Azure DevOps


### SC-AK-2149 — the work queue helper answers on Azure

Given an Azure tree, a stand-in `az` with work item 7 in a state of the category `InProgress` and an open
PR of the branch `fix/RT-7`
When `tools/board.mjs` is called with `task 7`, `pr <n>` and `merged fix/RT-7`
Then each prints one line of JSON with the fields of the GitHub helper: the task is open in the column
in progress, the PR carries its number, state, base and reviewers, `merged` is empty; with the stand-in
`az` failing for no network each prints `{"offline":true}`

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2150 — a card is moved by its move word

Given an Azure tree whose process has the states `New`, `Active`, `For review` and `Closed`, and work
item 7 in `Active`
When `npm run task:move -- 7 in-review` runs
Then the stand-in `az` receives `For review`, and the helper prints the move from in progress to review

Given the same tree
When `npm run task:move -- 7 review` runs, `in-review` runs on a process without a `Resolved` state, and
`in-review` runs for a missing item 8
Then each refuses: the first lists the four move words, the second names `in-review` and `Resolved`,
the third names item 8; `az` receives no update

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2660 — the body sample closes the work item

Given an Azure tree with the task key `RT` after `agent-kit sync`
When the laid-out pattern `git-workflow-pr-body` is read
Then its body sample carries the line `Closes AB#<id>` and names `<id>` as the number of the branch

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2661 — a running head run holds the turn

Given an Azure tree, an open PR, and a stand-in `az pipelines runs list` that answers a run
`inProgress` on the head commit, a run `postponed` on it in a second tree, and a failed run on an older
commit of the branch
When the engine measures the turn and no background task watches the run
Then the turn is held for the head run, the move names a loop that polls `az pipelines runs show --id
<run>` and no `gh`, and the failed run of the older commit holds nothing

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2662 — a red head run holds until it is read

Given an Azure tree and a head run that ended `failed`, a second tree with `partiallySucceeded`, and a
third with `canceled`
When the engine measures the turn, then after `az pipelines runs show --id <run>` is called
Then in each tree first the turn is held and the move names the read by `az`, then the hold is lifted;
a `succeeded` head run holds nothing

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2663 — the states of a type are read with `6.0`

Given an Azure tree and a stand-in `az` that fails on `--api-version 6.0-preview.1`
When the engine reads a work item and maps its state
Then the read names `--api-version 6.0` and the state maps to its column

Given a stand-in `az` that fails on every read of the states
When the engine measures the work
Then the measure names the refusal of the client on its line `hosting:`

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2664 — `release` is a branch type

Given a tree with `flow.branch: "type/key-number"` and the branch of the type `release`, the key `RT`
and the number 7
When the profile, the hooks and the engine read the branch
Then each reads the task `RT-7` and the folder `docs/tasks/<type>/<KEY>-<n>` with the type `release`

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2665 — the layout of an Azure tree needs no skip

Given a tree with `variants.host: "azure"`, `flow.epics: false` and an empty `skip`
When `agent-kit sync` runs
Then the layout ends without a refusal, no resource marked silent for Azure is laid out, every resource
with an Azure form is laid out under its common name, and the task folders module is laid out once

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2666 — a caller of a silent resource stays silent

Given an Azure tree laid out without the run of the main branch and the queue audit
When the session starts and the guards that call them run
Then no line names a missing file, and no call is refused for it

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2667 — a task is created on Azure Boards

Given an Azure tree with `flow.key: "RT"`, `flow.area`, `flow.iteration`, `flow.assignee`, and a
stand-in `az` that issues the id 7
When `npm run task:new -- --kind fix --title 'x' --slug x` runs
Then `az` creates a `Task` in the state a move to `backlog` writes, with the area, the iteration, the
assignee and a body with no line of an epic, the helper confirms it, and the command prints only
`fix/RT-7`

Given the stand-in `az` creates item 7 and the helper does not find it
When the command ends
Then it fails, names 7 and says not to create the task again

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2669 — GitLab is refused by the profile check

Given a tree with `variants.host: "gitlab"`
When `agent-kit sync` runs
Then `flowFault` refuses before the first file and names `variants.host` with `github` and `azure`;
`agent-kit init` still offers GitLab, and the GitLab variant files are unchanged

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2670 — a nested task folder is seen

Given a tree with `flow.branch: "type/key-number"`, the folder `docs/tasks/fix/RT-7` with a plan whose
step is marked done without its check, and the type directory `docs/tasks/<type>/` itself
When `check-work-steps.mjs` and `board-folders.mjs` run
Then the step of `RT-7` is named as a fault, the queue audit reads the folder of `RT-7`, and `fix` is
not read as a task folder

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2671 — a sample Azure tree passes delivery

Given a tree with the base `develop`, the branch `fix/AB-1`, no epics, the task folder in the working
copy, Azure DevOps through a stand-in `az`, and no file of its own besides the config
When the work goes from an approved plan to a handed PR
Then the stand-in `az` receives the opening with `--work-items 1` and no reviewer, the move of item 1 to
a `Resolved` state, and the read of the head runs; the turn is released as the end of the scenario

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2672 — no call of `gh` in an Azure tree

Given the run of SC-AK-2671 with a stand-in `gh` that records every call
When the scenario ends, a session starts, the push sign is taken, and the outcomes of PRs and the
merges are read for the metrics
Then the record of `gh` is empty, and the two metric reads answer "nobody to ask"

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2673 — the state a move word writes

Given an Azure tree whose process has the `Resolved` states `Resolved`, `For review` and `Review
approved` in that order, and `flow.states: {"in-review": "For review"}`
When work item 7 is moved to `in-review`
Then the stand-in `az` receives `For review`; without `flow.states` it receives `Resolved`

Given `flow.states: {"in-review": "Closed"}` and `Closed` of the category `Completed`
When work item 7 is moved to `in-review`
Then the move refuses, names `Closed`, `Completed` and `in-review`, and `az` receives no update

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2676 — a work item state update is a card move

Given an Azure tree
When the parse of actions reads `az boards work-item update --id 7 --state Active`
Then it gives the class `task_move` and no other class of delivery

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2684 — the pipelines whose runs count

Given an Azure tree without `flow.pipeline`, a failed head run of pipeline 5 and a succeeded one of
pipeline 2
When the engine measures the turn
Then the failed run holds the turn; with `flow.pipeline: 2` it holds nothing

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2685 — a wrong Azure field refuses the layout

Given an Azure tree with, in turn, `flow.states: {"review": "For review"}`, `flow.states: {"in-review":
3}`, `flow.pipeline: "ci"`, `flow.pipeline: 0`, `flow.area: 5`, `flow.key: "rt"` and `flow.key: "R2"`
When `agent-kit sync` runs
Then the layout refuses each time and names the field

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2686 — the task answer on Azure

Given an Azure tree, work item 7 of the project of `origin` without an area, with a title that does not
carry 7
When `tools/board.mjs task 7` runs
Then the answer has `numbered: true` and `onBoard: true`

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2692 — the Azure PR pattern names the category title and the work item

Given an Azure tree after `agent-kit sync`
When the laid-out pattern `git-workflow-pr` is read
Then it names the title `[<Category>] <text>` and `--work-items`, and no `[<номер>]` title

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2193 — the Azure hosting rule names the base of the tree

Given an Azure tree after `agent-kit sync`
When the laid-out rule `git-workflow-hosting` is read
Then the base of a PR it names is `flow.base`, and the epic branch is named only for a tree with epics

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2194 — the Azure queue rule names no epic and no queue audit

Given an Azure tree after `agent-kit sync`
When the laid-out rule `git-workflow-queue` is read
Then its epic lines say an Azure tree has no epics, and its line about a lagging state names
`az boards work-item show`, not the queue audit

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2203 — an unassigned item and the hint of a refusal

Given an Azure tree, work item 7 without `System.AssignedTo`, and work item 9 assigned to the owner
When the delivery guard judges an opening on the branch of 7, then of 9
Then the first is refused, and its move names `az boards work-item update --id 7 --assigned-to` and not
`npm run check:board`; the second is not refused for its assignee

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2204 — `--kind` is required on Azure

Given an Azure tree
When `npm run task:new -- --title 'x'` runs, and with `--kind feature-x`
Then each refuses before `az` is called and lists the branch types

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2205 — a refusal of `az` at the creation

Given an Azure tree and a stand-in `az` that refuses the creation with a two-line message
When `npm run task:new -- --kind fix --title 'x'` runs
Then the command fails, prints both lines, prints no branch line, and no item is created

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2206 — the Azure fields on a GitHub tree

Given a tree on GitHub with `flow.states`, then `flow.pipeline`, `flow.workItemType`, `flow.area`,
`flow.iteration`, `flow.assignee` and `flow.key`
When `agent-kit sync` runs
Then the layout refuses each time and names the field as one of Azure only

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2207 — a PR reviewed by its own author

Given an Azure tree and PR 12 whose only named reviewer is its author, and PR 13 with no reviewer
When `tools/board.mjs pr 12` and `pr 13` run
Then PR 12 is reviewed and PR 13 is not

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2208 — the own conflicting PRs

Given an Azure tree with the form `<type>/<KEY>-<n>`, an active conflicting PR of `fix/RT-7`, an active
conflicting PR of `spike-x`, and a completed conflicting PR of `fix/AB-1`
When `tools/board.mjs conflicts` runs
Then it names only the PR of `fix/RT-7` with its number and branch

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2213 — the rerun guard knows `az`

Given an Azure tree that does not set `RT_HOST_CLI`
When the rerun guard reads the hosting client
Then it is `az`; on a GitHub tree it stays `gh`

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2218 — the watch and the read of a run on Azure

Given an Azure tree, a running head run 41 and a failed head run 42
When a background call runs `until az pipelines runs show --id 41 …; do sleep 30; done`, and after the
end of 42 `az devops invoke --area build --resource logs` names 42
Then the hold of 41 is lifted as watched and the hold of 42 as read; `az pipelines runs list` that names
neither does not lift them

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2219 — a head with no run holds nothing on Azure without `flow.pipeline`

Given an Azure tree without `flow.pipeline`, an open PR whose head was pushed a moment ago, and a
stand-in `az pipelines runs list` that answers an empty list
When the engine measures the turn
Then no CI hold stands, and the turn is released at once

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2220 — an MCP state update of a work item is a card move

Given an Azure tree
When the parse of actions reads `mcp__ado__wit_work_item_write` with `action: update` and an update of
`/fields/System.State`, and the same tool with an update of `/fields/System.Title` only
Then the first gets the class `task_move` and no other class of delivery; the second gets none

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2222 — the task key falls back to the board block

Given an Azure tree without `flow.key` and with `board.taskKey: "RT"` in `.claude/rt-kit/checks.json`,
and a stand-in `az` that issues the id 7
When `npm run task:new -- --kind fix --title 'x'` runs
Then the command prints `fix/RT-7`; with `flow.key: "AB"` beside it, the key is `AB`

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2223 — `Review approved` is review, `Closed` is closed

Given an Azure tree whose process has `Review approved` of the category `Resolved` and `Closed` of the
category `Completed`, work item 7 in `Review approved` and work item 8 in `Closed`
When `tools/board.mjs task 7` and `task 8` run and the engine measures the handed work of the branch of 7
Then item 7 is open in the column review and the work counts as handed; item 8 is closed

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2224 — a fresh head waits where `flow.pipeline` is named

Given an Azure tree with `flow.pipeline: 2`, an open PR whose head was pushed a moment ago, and a
stand-in `az pipelines runs list` that answers an empty list
When the engine measures the turn, then again after a run of pipeline 2 in progress appears on the head
Then first the turn is held for the fresh head, then for the running run

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2235 — the run on the tip of a PR on Azure

Given an Azure tree and four PRs: the tip of the first has a failed run of a PR policy, which carries
the tip in `pr.sourceSha` and the merge commit in `sourceVersion`; the tip of the second has a run in
progress; the third has no run; the tip of the fourth has a succeeded branch run
When `tools/board.mjs pr <n>` is called for each, and the merge guard judges a completion of the first
Then the run is `failure`, `running`, `none` and `success`; the merge of the first is refused, and the
refusal names `az pipelines runs`, not `gh`

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2236 — a completed PR stays handed

Given an Azure tree on the branch `fix/RT-7`, whose PR the owner has completed
When the engine measures whether the work is handed
Then it is handed, as it was while the PR was active; an abandoned PR is not

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2237 — the ready watch of a run ends on a refusal of `az`

Given the ready command of a running run on Azure that the engine names, and an `az` that refuses
When the command runs
Then it ends with code 1 instead of waiting

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2238 — the hosting rule names the move of a card

Given the texts laid out in an Azure tree
When the rule of the hosting is read
Then it names the move of a card by `node tools/board.mjs move <number> <word>` and by the MCP tool
`wit_work_item_write`, and no Azure text orders `npm run task:move`, which the layout does not write

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.

### SC-AK-2239 — a card moved into work over one's own conflict

Given an Azure tree whose own PR conflicts with its base
When the card is moved into work by `node tools/board.mjs move 1 in-progress`, by
`az boards work-item update --state Active` and by the MCP tool `wit_work_item_write`, and then into
review by `az`
Then each move into work is refused as taking work over a conflict; the move into review is not

Covered: `projects/agent-kit/tests/azure-delivery.test.sh`.
