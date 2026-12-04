# Scenarios — the PR call on Azure DevOps

SC-AK-2137 of the task folder spec keeps its promise for `gh`; this spec adds `az` and the MCP tool by
SC-AK-2202.

### SC-AK-2151 — the reader takes an `az` opening apart

Given the call `az repos pr create --source-branch fix/RT-7 --target-branch develop --title '[Fix] x'
--description 'line one' 'line two' --reviewers owner --work-items 7 --draft`
When the reader takes it apart
Then the action is open, the head `fix/RT-7`, the base `develop`, the title `[Fix] x`, the body the two
lines, the reviewer `owner`, the linked work item 7, the draft true; with `--description @<file>` the
body is that file

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2152 — `-d` on `az` is the description

Given `az repos pr create -t develop -d 'text' --work-items 7`, and the same with `--draft false`
When the reader takes them apart
Then the body is `text` and the draft is false in both

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2153 — the guards on GitHub are unchanged

Given a tree on GitHub
When the suites of the delivery guards, the parse of actions and the measurer of runs run after they
read PR calls through the reader
Then they pass without a changed expectation

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2154 — the MCP tool is guarded like `az`

Given an Azure tree and a branch whose base is not merged into it
When the agent calls `mcp__azure-devops__repo_pull_request_write` with `action: create` into the base
Then the delivery guard refuses it with the same reason it gives `az repos pr create` into that base

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2155 — the completed status merges

Given an Azure tree and an open PR 12 whose run on the tip is red
When `az repos pr update --id 12 --status completed` runs
Then it is refused as a merge over a red run

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2156 — the leave of draft and the other updates

Given an Azure tree and a draft PR 12 that conflicts with its base and has a red run on its tip
When `az repos pr update --id 12 --draft false` runs
Then it is refused by the condition of the leave of draft that names the conflict, and by no condition
of a merge

Given the same PR
When `az repos pr update --id 12 --title '[Fix] y'` runs, and `--status abandoned`
Then neither is judged as a merge or as the leave of draft

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2157 — a title without a number with its work item

Given an Azure tree on the branch `fix/RT-7`
When `az repos pr create --target-branch develop --title '[Fix] text' --work-items 7` runs
Then no refusal names the title or the task number

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2158 — a PR without a linked work item is refused

Given an Azure tree on the branch `fix/RT-7`
When `az repos pr create --target-branch develop --title '[Fix] text'` runs, or the MCP create without
`workItems`
Then the opening is refused, and the move names `--work-items 7`

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2159 — a work item of another number is refused

Given an Azure tree on the branch `fix/RT-7`
When the PR opens with `--work-items 8`, and with `--work-items 7 8`
Then each opening is refused and names the branch number 7 and the linked numbers

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2168 — the folder refusals fire on an `az` and an MCP opening

Given an Azure tree with `flow.taskFolder: "workcopy"`, `flow.base: "develop"`, the folder of the branch
on disk, and a plan that names an unmerged directory under `proposed/`
When `az repos pr create --target-branch develop` and the MCP create into `develop` run
Then each is refused for the folder on disk and for the unmerged agreement, as `gh pr create` is

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2174 — no merge author on Azure

Given an Azure tree whose profile names `RT_COMMIT_EMAIL`, and an open PR 12 with a green run on its tip
When `az repos pr update --id 12 --status completed` runs without any author
Then no refusal names the merge author

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2175 — auto-complete is a merge

Given an Azure tree and an open PR 12 whose run on the tip is red
When `az repos pr update --id 12 --auto-complete true` runs, `az repos pr create … --auto-complete true`
runs, and the MCP call `action: update`, `pullRequestId: 12`, `autoComplete: true` is made
Then each is refused as a merge over a red run

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2177 — the MCP `action` gives the action

Given MCP calls with `action` `create`, `update` with only a title, `update_reviewers` with
`reviewerAction: add`, and `vote`
When the reader takes them apart
Then the actions are open, other edit, set reviewer and none; the `vote` call is judged by no guard

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2178 — `sourceRefName` gives the head

Given an MCP create with `sourceRefName: "refs/heads/fix/RT-7"`
When the reader takes it apart
Then the head is `fix/RT-7`

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2179 — `targetRefName` gives the base

Given an MCP create with `targetRefName: "refs/heads/develop"`, and an MCP update with the same
When the reader takes them apart
Then the base of each is `develop`

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2180 — `workItems` gives the linked work items

Given an MCP create with `workItems: "7"`, and one with `workItems: "7 8"`
When the reader takes them apart
Then the linked work items are 7, and 7 and 8

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2181 — `title` and `description` give the title and the body

Given an MCP create with `title: "[Fix] x"` and a `description` of two lines
When the reader takes it apart
Then the title is `[Fix] x` and the body is the two lines

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2182 — `isDraft` gives the draft and the leave of draft

Given an MCP create with `isDraft: true`, one without it, an MCP update with `isDraft: false` and one
without it
When the reader takes them apart
Then the first create is a draft, the second is not; the first update leaves draft, the second is an
other edit

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2183 — the arguments outside the delivery give no part

Given an MCP create with `repositoryId`, `project` and `labels`, and an MCP update with
`mergeStrategy`, `deleteSourceBranch`, `transitionWorkItems` and `bypassReason`
When the reader takes them apart
Then none of these arguments changes a part of the call

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2187 — `status: "Abandoned"` is no merge and no leave of draft

Given an Azure tree and an open draft PR 12 whose run on the tip is red
When the MCP call `action: update`, `pullRequestId: 12`, `status: "Abandoned"` is made
Then no condition of a merge or of the leave of draft refuses it

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2188 — `update_reviewers` sets a reviewer

Given the MCP call `action: update_reviewers`, `pullRequestId: 12`, `reviewerAction: add`,
`reviewerIds: ["owner-id"]`, and `az repos pr reviewer add --id 12 --reviewers owner`
When the reader and the parse of actions take them apart
Then each is set reviewer with its reviewer, and the class is `set_reviewer`

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2189 — `bypassPolicy` is refused

Given an Azure tree and an open PR 12 whose run on the tip is green
When the MCP call `action: update`, `pullRequestId: 12`, `bypassPolicy: true` is made, with and without
`autoComplete`
Then each is refused as a bypass of the merge conditions

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2190 — `pullRequestId` gives the PR number

Given MCP calls `update`, `update_reviewers` and `vote` with `pullRequestId: 12`
When the reader takes them apart
Then the PR number of each is 12

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2191 — no reviewer is asked by a PR call on Azure

Given an Azure tree on the branch `fix/RT-7` with the base merged in
When the MCP create opens a draft into `develop` with `workItems: "7"` and no reviewer, the MCP update
with `isDraft: false` leaves draft, and `az repos pr create --target-branch develop --work-items 7`
opens a PR that is not a draft
Then no refusal names the reviewer

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2195 — the spellings of a merge

Given an Azure tree and an open PR 12 whose run on the tip is red
When `az repos pr update --id 12` runs with `--status Completed`, with `--status=completed`, and with a
bare `--auto-complete`
Then each is refused as a merge over a red run

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2196 — `--bypass-policy` is refused

Given an Azure tree and an open PR 12 whose run on the tip is green
When `az repos pr update --id 12 --status completed --bypass-policy true` runs
Then it is refused as a bypass of the merge conditions

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2197 — a call that merges and leaves draft

Given an Azure tree and a draft PR 12 that conflicts with its base and has a red run on its tip
When `az repos pr update --id 12 --draft false --status completed` runs
Then the refusal names both the conflict and the red run

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2198 — back to draft is judged by nothing

Given an Azure tree and an open PR 12 without a reviewer whose run on the tip is red
When the MCP call `action: update`, `pullRequestId: 12`, `isDraft: true` is made
Then no delivery condition refuses it

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2199 — every guard reads the flags through the reader

Given an Azure tree and, for each guard of the pipeline, the identity, the epic, the merged branch, the
readiness before a push and the exam, a `gh` call it refuses on a GitHub tree
When the `az` call of the same meaning, and the MCP call, reach it in the Azure tree
Then the guard gives the same verdict as to the `gh` call on GitHub

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2200 — the check before a push asks with the `az` form

Given an Azure tree with `flow.base: "develop"` on the branch `fix/RT-7`, and a guard named in
`RT_PUSH_READY_HOOKS` that records its input
When the check of readiness before a push runs
Then the guard receives `az repos pr create --target-branch develop --work-items 7`, and no `gh` call

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2201 — a `gh` PR call in an Azure tree is refused

Given an Azure tree
When `gh pr create --base develop` runs, and `glab mr create`
Then each is refused with «this tree's hosting is Azure DevOps — open by az repos pr or the MCP tool»

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2202 — the folder refusals at the leave of draft, the merge and an added commit

Given an Azure tree with `flow.taskFolder: "workcopy"` and `flow.base: "develop"`, the folder of the
branch on disk, and a draft PR 12 into `develop` with a green run
When `az repos pr update --id 12 --draft false`, the MCP update with `autoComplete: true`, and, after the
folder is removed and a commit of the branch had added a file under it, the MCP create run
Then each is refused for the folder, and the last names the commit to drop

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2209 — the MCP tool under any server key

Given an Azure tree whose MCP server is named `ado`
When the agent calls `mcp__ado__repo_pull_request_write` with `action: create` and no `workItems`
Then the delivery guard runs on it and refuses the opening for the missing work item

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2210 — the exam guard counts an MCP opening

Given an Azure tree whose session record holds an MCP create that was not refused
When the exam guard reads whether the session opened a PR
Then it counts that call as the opening, as it counts `gh pr create`

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2211 — a work item added to a PR is judged

Given an Azure tree on the branch `fix/RT-7` and PR 12 linked to work item 7
When `az repos pr work-item add --id 12 --work-items 8` runs
Then it is refused and names 7 and 8

Given PR 13 of the same branch with no linked work item
When `az repos pr work-item add --id 13 --work-items 7` runs
Then it is not refused

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2212 — a PR handed through the MCP tool alone

Given a sample Azure tree with a stand-in MCP call record, a stand-in `az` for the card and the runs,
and the work at the state of a taken-apart folder
When the agent makes the MCP create as a draft with `workItems`, then the update with `isDraft: false`,
and sets no reviewer
Then no call is refused, the work is handed, the head run is read, the card stands in review, and the
turn is released

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2225 — handed on Azure without a reviewer

Given an Azure tree, the branch `fix/RT-7` on the server, and an active PR of it opened by the MCP
create, not a draft, with no reviewer
When the engine measures the handed work
Then the work is handed

Given a GitHub tree, the same branch on the server and an open PR of it that is not a draft and has no
reviewer
When the engine measures the handed work
Then the work is not handed

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2214 — a ref name without its prefix

Given an MCP create with `sourceRefName: "fix/RT-7"` and `targetRefName: "develop"`
When the reader takes it apart
Then the head is `fix/RT-7` and the base `develop`, as with the prefix

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2215 — an empty or wrong `workItems` is refused

Given an Azure tree on the branch `fix/RT-7`
When the MCP create runs with `workItems: ""`, and with `workItems: "seven"`
Then each opening is refused and names what it found and `7`

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2216 — the branch the work item is compared with

Given an Azure tree with the branch `fix/AB-1` checked out
When the MCP create runs with `sourceRefName: "fix/RT-7"` and `workItems: "7"`, `az repos pr create
--source-branch fix/RT-7 --work-items 7` runs, and `az repos pr create --work-items 7` runs
Then the first two pass the check of the number, and the third is refused and names 1 and 7

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2217 — the GitHub forms the reader keeps

Given a tree on GitHub and these calls
- `gh pr create -B develop -H fix/RT-7 -t x -b y -r owner -d` and the long names of the same flags
- `gh pr create --base develop --body-file <file> --draft=true`, and the same with `-F <file>`
When the reader takes them apart
Then each gives the base `develop`, the head `fix/RT-7` where named, the title, the body from the
argument or the file, the reviewer `owner` where named, and a draft, as the guards read them today

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2221 — the form of an Azure title

Given an Azure tree on the branch `fix/RT-7`
When PRs open with `--work-items 7` and the titles `Fix the menu`, `[Fix]`, `[Fix]  ` and `[Bug fix]
the menu`
Then the first three are refused and name the form `[<Category>] <text>`; the last is not refused

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2231 — a runner, a substitution, a subshell and `bash -c` around a PR call

Given an opening of `gh` after `timeout 60`, after `env GH_TOKEN=x`, inside `$( … )`, inside a
subshell bracket, a merge of `gh` inside backquotes, a merge of `az` after `timeout 60`, inside
`bash -c '…'`, after `eval`, after `xargs` and after `then`
When the reader takes them apart
Then each is the same call as without the wrapper, and the closing bracket of a subshell is not part
of the base; `echo` of a call, the text of a commit message and a here-document are no call

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2232 — the global flags of `az` before the verb

Given `az --only-show-errors repos pr update --id 12 --status completed` and
`az --output none repos pr update --id 12 --bypass-policy true`
When the reader takes them apart
Then the first is a merge of PR 12, the second a bypass on PR 12

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2233 — a card moved by `--fields`

Given `az boards work-item update --id 98 --fields 'System.State=In Progress' X=y`, and the same move
by the short flag `-f`
When the reader takes them apart
Then the action is a move of card 98 into the named state

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.

### SC-AK-2234 — an MCP opening with auto-completion

Given the MCP tool `repo_pull_request_write` with `action: create` and `autoComplete: true`
When the reader takes it apart
Then the actions are open and merge, as `az repos pr create --auto-complete` gives

Covered: `projects/agent-kit/tests/azure-pr-call.test.sh`.
