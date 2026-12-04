# Delivery on Azure DevOps

**Status:** proposed · **Revision:** 3 December 2026 · **Scenario prefix:** `SC-AK`
**Depends on:** `tree-profile` (the field `variants.host`), `tree-profile/task-folder`, `azure-pr-call`
(the reader of a PR call, the sibling agreement), `delivery-gate`, `delivery-conflict`, `layout`
**Laws:** `delivery`, `work-conduct`
**Procedures:** none

How the work queue helper, the task creation command, the CI hold of the engine, the layout and the
laid-out texts work in a tree with `variants.host: "azure"`. How a PR call is read and judged on that
hosting is the sibling agreement `azure-pr-call`; the reads of work items and PRs by the engine and the
mapping of a state category to a column are in the spec of the tree profile.

## Why

The engine already reads Azure DevOps, but nothing around it does. The work queue helper, the task
creation command and the reads of pipeline runs exist only for GitHub, so a tree on Azure gets a layout
refusal for 24 resources until it names them in `skip` by hand, and the measurer of runs gets an empty
list. The laid-out Azure texts still ask for the number in the PR title, for an epic branch as the base
and for the queue audit. The owner asked the package to work in such a tree as installed, without
overrides, and named the way: «Всё полями rt-kit.json».

## Terminology

| Term | What it is |
| --- | --- |
| Azure tree | a tree with `variants.host: "azure"` and, by the spec of the tree profile, `flow.epics: false` |
| work queue helper | `tools/board.mjs`: the subcommands `task`, `pr`, `merged`, `conflicts`, `move` and their one-line JSON answers |
| move word | the column a move names: `backlog`, `in-progress`, `in-review`, `done` |
| category of a state | what Azure DevOps names a work item state by: `Proposed`, `InProgress`, `Resolved`, `Completed`, `Removed` |
| silent on this hosting | the declared mark of a resource that has no form for a hosting: it is not laid out there, and its callers stay silent |
| common resource | a resource that reads no hosting and has no variant at all |
| head run | a pipeline run whose source version is the head commit of the PR |

### What it is called in the interface

| In the agreement | In the tree |
| --- | --- |
| Azure tree | `variants.host: "azure"` in `.claude/rt-kit.json` |
| move a card | `npm run task:move -- <number> <move word>` |
| create a task | `npm run task:new -- --kind <type> --title … --slug …` |
| the state a move word writes | `flow.states`, e.g. `{"in-review": "For review"}` |
| the pipeline whose runs count | `flow.pipeline`, a pipeline id |
| the type of a created work item | `flow.workItemType`, `Task` by default |
| the area, the iteration, the assignee of a created item | `flow.area`, `flow.iteration`, `flow.assignee` |
| the task key | `flow.key`, else `board.taskKey` in `.claude/rt-kit/checks.json` |

## Rules

Every rule below is about an Azure tree unless it names another.

### The work queue helper

- **The work queue helper on Azure answers the same subcommands with the same shapes as on GitHub.**
  `task <n>`, `pr <n>`, `merged <branch>`, `conflicts`, each as one line of JSON with the fields of the
  GitHub helper. No network or no `az` answers `{"offline":true}`. A work item is open while its state
  is not of the category `Completed` or `Removed`. Every guard that calls the helper works on Azure
  without an edit of its own. SC-AK-2149.
- **Every state of the category `Resolved`, `Review approved` among them, stands in the column review,
  and a card there counts for the agent as work handed.** The served process moves the card to `Review
  approved` after a merge, and only the owner moves it on; the engine has no column of its own for it. A
  state of the category `Completed`, `Closed` among them, is closed. SC-AK-2223.
- **On Azure the task is always numbered, it is in the queue when it exists in the project of `origin`,
  and it is assigned when it has `System.AssignedTo`.** The id is the item itself, so `numbered` is true;
  an area is not asked; any account counts as the assignee. SC-AK-2186, SC-AK-2203.
- **A refusal about a work item on Azure names the command of `az` that shows or fixes it.**
  `az boards work-item show --id <n>` to read it, `az boards work-item update --id <n> --assigned-to
  <account>` to assign it; never `npm run check:board`, which is silent here. SC-AK-2203.
- **A PR on Azure is reviewed when at least one reviewer is named on it.** The author is not excluded:
  the account of the MCP token may be the owner's. SC-AK-2207.
- **The own PRs `conflicts` judges are the active PRs whose source branch has the task branch form of
  the tree.** The machine account is not asked: a tree on Azure may open PRs by the owner's token.
  SC-AK-2208.

### Moving a card

- **A move names one of the four move words, the same on both hostings.** `backlog`, `in-progress`,
  `in-review`, `done` stand for the engine columns backlog, in progress, review and closed, and for the
  categories `Proposed`, `InProgress`, `Resolved` and `Completed`. Another word refuses the move and
  lists the four. A move to a word whose category has no state in the process, or of an item that does
  not exist, refuses and names the word and the category or the item; the card stays. SC-AK-2150.
- **A move writes the state the tree names for its move word in `flow.states`, or else the first state
  of the category in the process order.** A named state of another category refuses the move and names
  the state, its category and the move word. SC-AK-2173.
- **`az boards work-item update --state` is a card move.** The parse of actions gives it the class
  `task_move`, as `npm run task:move`, and nothing else judges it. SC-AK-2176.
- **The MCP call `mcp__<any server key>__wit_work_item_write` with `action: update` and an update of
  `/fields/System.State` is a card move.** It is classed as `task_move` and judged by nothing else. The
  same tool without an update of the state, and the other MCP tools that write a work item, are out of
  scope. SC-AK-2220.

### Creating a task

- **`npm run task:new` creates the task as a work item of Azure Boards.** The type is
  `flow.workItemType`, `Task` without it. The state is the one a move to `backlog` writes; the area,
  the iteration and the assignee are `flow.area`, `flow.iteration` and `flow.assignee` where the tree
  names them. The body carries no line of an epic and no line of work outside one. The command prints
  only the branch line `<kind>/<KEY>-<id>`: the kind from `--kind`, the key from the task key, the id
  the hosting issued. SC-AK-2167.
- **The task key of an Azure tree is `flow.key`, or else `board.taskKey` of `.claude/rt-kit/checks.json`
  as today.** SC-AK-2167, SC-AK-2222.
- **`--kind` is required on Azure and is one of the branch types.** Without it, or with another word,
  the command refuses before `az` is called and lists the types. SC-AK-2204.
- **A creation is confirmed by the answer of the work queue helper.** An item the helper does not find
  after `az` created it refuses, names the issued id and says not to create the task again. A refusal of
  `az` is printed whole, and nothing is created. SC-AK-2167, SC-AK-2205.

### CI runs

- **The head runs are read by `az pipelines runs list --branch <head branch> --top 50`, kept where the
  source version is the head commit.** A run of another commit of the branch is not a head run. The run
  gives the shape the engine reads on GitHub: number, attempt, status, conclusion, end time.
  `notStarted`, `inProgress`, `cancelling` and `postponed` are running; `succeeded` is green; `failed`,
  `canceled` and `partiallySucceeded` are red. SC-AK-2161, SC-AK-2162.
- **Every head run counts, of any pipeline, unless the tree names one in `flow.pipeline`.** With the
  field only the runs of that pipeline id count. No base is filtered. SC-AK-2184.
- **The CI hold works on Azure, and its moves name `az`.** A running head run is watched by a background
  call that polls `az pipelines runs show --id <run>` in an `until` or `while` loop; the measure counts
  such a call as the watch. A red head run is read by `az pipelines runs show --id <run>` or by
  `az devops invoke --area build --resource logs` naming the run id; the measure counts such a call after
  the end of the run as the read. No move names `gh`. SC-AK-2161, SC-AK-2162, SC-AK-2218.
- **On Azure a head with no run holds nothing unless the tree names `flow.pipeline`.** Without the field
  there is no wait for a fresh head: a pipeline that runs only on long branches never gives a PR head a
  run. With the field a run is expected, and a fresh head without one holds the turn for the minutes of
  the fresh head, as on GitHub. A run that exists is judged as above. SC-AK-2219, SC-AK-2224.

### The profile

- **The states of a work item type are read with the API version `6.0`.** `6.0-preview.1` makes `az`
  2.62.0 fail before the request. A refusal of the client is named aloud, as today. The rule of the tree
  profile about this read changes with this agreement. SC-AK-2163.
- **`release` is a branch type.** The list of types of the tree profile and its scenario SC-AK-2074
  change with this agreement. SC-AK-2164.
- **`variants.host: "gitlab"` is refused by `flowFault` while the engine reads only GitHub and Azure
  DevOps.** It is the same combination check that refuses Azure with epics; `agent-kit init` and the
  GitLab variant files stay as they are. Otherwise the profile reads such a tree as GitHub, and the
  engine calls `gh` against a GitLab remote. SC-AK-2169.
- **The Azure fields of the block `flow` are checked by the layout.** `flow.states` takes only the four
  move words as keys and strings as values; `flow.pipeline` is a positive whole number;
  `flow.workItemType`, `flow.area`, `flow.iteration` and `flow.assignee` are strings; `flow.key` is
  uppercase Latin letters only. A wrong one refuses and names the field. SC-AK-2185.
- **On a GitHub tree the Azure fields of the block `flow` are refused by the layout.** `flow.states`,
  `flow.pipeline`, `flow.workItemType`, `flow.area`, `flow.iteration`, `flow.assignee` and `flow.key`
  are named as fields of Azure only. A field read by nothing reads as set while it does nothing. SC-AK-2206.

### The layout, the texts and the callers

- **Every resource of the package has one of three forms on Azure: a form for Azure, a declared mark
  silent on this hosting, or none at all where it reads no hosting.** The decision of each is in the
  table below. `agent-kit sync` in an Azure tree with an empty `skip` lays out without a refusal.
  SC-AK-2165.
- **A caller of a resource silent on the hosting stays silent.** It prints nothing about the resource
  and refuses nothing for its absence. SC-AK-2166.
- **No hook, check or default calls `gh` in an Azure tree.** The session start, the push sign, the
  outcomes of PRs and the merges for the metrics answer "nobody to ask" as on a machine without the
  client. SC-AK-2172.
- **The rerun guard takes `az` as the hosting client by default in an Azure tree.** SC-AK-2213.
- **The laid-out Azure texts say what the package does on Azure.** Rewritten in this task:
  `projects/agent-kit/assets/patterns/git-workflow-pr.azure.md` gives the title `[<Category>] <text>`
  and the link by `--work-items`; `projects/agent-kit/assets/rules/git-workflow-hosting.azure.md` gives
  the base of a PR as the base of the tree, `flow.base`, and the epic branch only where epics are on;
  `projects/agent-kit/assets/rules/git-workflow-queue.azure.md` says an Azure tree has no epics, and its
  line about a lagging state names the read of the card by `az`, not the queue audit. SC-AK-2192,
  SC-AK-2193, SC-AK-2194.
- **The PR body sample of an Azure tree carries the line `Closes AB#<id>`.** `AB#` is the literal
  mention prefix of Azure Boards, whatever the task key of the tree; `<id>` is the number of the branch.
  The guard of the closing line judges it as today: only when the tree names the sample. SC-AK-2160.
- **`check-work-steps.mjs` and `board-folders.mjs` see a task folder nested one level deeper.** With the
  branch form `<type>/<KEY>-<n>` the folder `docs/tasks/<type>/<KEY>-<n>/` is read as a folder
  `docs/tasks/<KEY>-<n>-<slug>/` is today; a type directory is not a task folder. SC-AK-2170.
- **A sample Azure tree passes delivery without a single override.** The package suite runs a tree with
  `variants.host: "azure"`, a stand-in `az` and no file of its own besides the config: the PR opens with
  its work item, the card moves to review, the head run is read, and the turn is released. The MCP path
  is the scenario of the sibling agreement. SC-AK-2171.

### The GitHub-only resources and their decision

| Resource | On Azure |
| --- | --- |
| the work queue helper, the client of the hosting call | form for Azure |
| the state of runs on the head | form for Azure |
| the task creation command, its queue confirmation | form for Azure |
| the line of work outside an epic of a created task | silent: an Azure tree works without epics |
| the pattern `git-workflow-pr-body` and its cold part | form for Azure, the sample with `Closes AB#<id>` |
| the epic link, the epic plan, the epics of the queue audit, the epic table, the epic creation | silent: an Azure tree works without epics |
| the task folders of the tree | common: it reads only the disk |
| the queue audit, its paths, titles, long work and PR state, the run of the main branch | silent; an Azure form is a later task on request |
| the rule `queue-audit`, the patterns `queue-audit-read` and `status-report-table`, their cold parts | silent; an Azure form is a later task on request |
| the PR body by its number, for a bypass written in the PR | form for Azure |
| the outcomes of PRs for the metrics, the merges for the epic windows and the release | silent: "nobody to ask", counted apart |
| the moves of the CI hold, the run on the tip at a merge | form for Azure |
| the author of a merge by `--author-email` | silent |
| the flags of a PR call in every guard | the reader of the sibling agreement |

## What is out of scope

- How a PR call is read and judged: the sibling agreement `azure-pr-call`.
- The reads of work items and PRs by the engine: the spec of the tree profile.
- A pipeline policy on a PR, the move of a card by the hosting after a merge, the owner's move to
  `Closed`.
- GitLab: refused until the engine reads it.

## Contract

The surface is `variants.host: "azure"` and the Azure fields of the block `flow` in
`.claude/rt-kit.json`, the commands `tools/board.mjs task`, `pr`, `merged`, `conflicts`, `move`,
`npm run task:new`, `npm run task:move`, and the moves the CI hold prints.

### Refusal codes

Not applicable: no agent call answers with a code. The layout refuses a wrong Azure field and
`variants.host: "gitlab"` and names the field.

## Data

The answers of the work queue helper have the shapes of the GitHub helper. The organisation, the
project and the repository come from the remote `origin`, as the engine reads them today. The Azure
fields of the block `flow` are optional; without them a move writes the first state of each category,
every pipeline counts, a task is a `Task`, and the hosting gives its own area, iteration and no
assignee.

## Screens and states

Not applicable.

## Cross-cutting requirements

### Locales

Not applicable.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

Not applicable.

## Decisions

- **The work queue helper for Azure is a form of its own with the same subcommands and answers.**
  Rejected: a branch by the hosting in each hook — eight copies of one decision.
- **The tree states its Azure settings in the block `flow`.** The owner's word: «Всё полями
  rt-kit.json». Rejected: the board block of `.claude/rt-kit/checks.json` — a second file for one tree.
- **A move writes the state named per move word in `flow.states`, or the first of the category.** The
  served process has three `Resolved` states, and its own rule writes `Review approved` after a merge.
  Rejected: always the first state — the wrong state on such a process.
- **The move words are the four of GitHub, on both hostings.** A session moves a card by one command
  whatever the hosting. Rejected: engine column names as move words — two vocabularies for one move.
- **`az boards work-item update --state` is classed as `task_move`.** Rejected: leaving it unclassed —
  the conflict guard, which counts a column move as taking work, would not see it.
- **No link line on Azure: `task:new` prints the branch line only, and `--kind` gives its type.** An
  Azure tree has no epics, and a PR is linked to its task by its work item; the branch form needs a type
  the work item does not carry. Rejected: the line of work outside an epic — no reader on this hosting.
- **The task answer on Azure: `numbered` always, `onBoard` by the project, `assigned` by any account.**
  The id is the item itself; an area is not required. Rejected: the number in the title — a rewrite of
  every item the hosting already numbered.
- **Reviewed means one named reviewer, the author included; own PRs are those of the task branch form.**
  The MCP token may be the owner's own. Rejected: the GitHub sense, which excludes the author and asks
  the machine account — no PR of such a tree would ever count.
- **The head runs are read by branch and filtered by the head commit; every pipeline counts unless
  `flow.pipeline` names one.** `az pipelines runs list` has no commit filter, and the served tree has one
  pipeline and no build validation policy. Rejected: the base filter of the GitHub pipeline file —
  Azure has no such file. A partial run is red: it did not pass all its jobs.
- **The watch and the read of a run on Azure are named commands of `az`.** `az` has no watch of its
  own. Rejected: any call that names the run id — a list call would lift the hold unread.
- **The states of a type are read with `6.0`.** `6.0-preview.1` fails on `az` 2.62.0.
- **`release` joins the branch types.** The served tree names its release branches so.
- **GitLab is refused by `flowFault`, with init and its variant files unchanged.** The epic plan names
  this check. Rejected: removing the GitLab option — the next GitLab reads would bring it back.
- **The Azure fields are refused on a GitHub tree.** Rejected: ignoring them — a field read by nothing.
- **A resource without a form for Azure is marked silent; a resource that reads no hosting is common.**
  Rejected: an entry in `skip` in every Azure tree — the override the owner asked to remove. The epic
  resources and the metrics follow the rule that an Azure tree has no epics; the queue audit, the main
  branch run and the status table are a later task on request.
- **The Azure texts are rewritten in this task.** A session of such a tree follows the text; a text that
  asks the number in the title or the queue audit makes it break the guards. Rejected: a later task.
- **`AB#` is literal.** It is the mention syntax of Azure Boards, not the task key.
- **A head with no run holds nothing on Azure unless `flow.pipeline` names the pipeline.** The served
  tree's pipeline is classic, runs only on its long branches and has no PR trigger and no build
  validation policy; a tree that names a pipeline says a run is expected. Rejected: the fresh head wait
  of GitHub always — it would hold every push for a run that never comes; no wait ever — a tree with a
  PR pipeline would release the turn before its run appears.
- **The MCP state update of a work item is classed as `task_move`.** The agent of such a tree moves a
  card through that tool as well. Rejected: classing only the `az` form — the conflict guard would miss
  the MCP path.
- **The task key of an Azure tree is `flow.key`, falling back to `board.taskKey`.** The owner's word:
  «Всё полями rt-kit.json»; the fallback keeps a tree that named the key in the board block working.
  Rejected: `board.taskKey` only — a second file for one tree.

## Open questions

None.

## History of changes

- 2026-12-03 — proposed.
- 2026-12-03 — revised by the coordinator's decisions: the state per move word, no link line, the card
  move class, the pipeline field, the fields of the task answer, the partial run.
- 2026-12-03 — revised after the spec review: split from the PR call, now `azure-pr-call`, by the
  length limit; the move words, the Azure fields of the block `flow`, the commands of the CI hold, the
  Azure texts, `task:new --kind`, the reviewed and own PRs, GitLab by `flowFault`.
- 2026-12-04 — revised: no wait for a fresh head on Azure, the MCP state update as a card move,
  `flow.key`, `Review approved` as handed.
- 2026-12-04 — revised: the fresh head wait stays where `flow.pipeline` is named; `Review approved` is a
  rule of its own.
