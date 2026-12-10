# The PR call on Azure DevOps

**Status:** in force · **Revision:** 4 December 2026 · **Scenario prefix:** `SC-AK`
**Depends on:** `azure-delivery` (the sibling agreement), `tree-profile`, `tree-profile/task-folder`,
`delivery-gate`, `delivery-signature`
**Laws:** `delivery`, `work-conduct`
**Procedures:** none

How the delivery guards read and judge a call that opens, edits, leaves draft on or merges a PR, for
`gh`, `glab`, `az` and the MCP tool of Azure DevOps. The work queue, the CI runs, the task creation and
the layout on that hosting are the sibling agreement `azure-delivery`.

## Why

The guards recognise `az repos pr create` and `az repos pr update` by name and read their flags in the
form of `gh`: on `az` the base, the title, the body, the draft and the reviewer are never checked, `-d`
reads as a draft while `az` means the description, and every `update`, the leave of draft included,
counts as a merge. The agent of an Azure tree opens a PR through the MCP tool, and no delivery guard
sees that call at all. Nine helpers of the guard read the flags each by its own pattern.

## Terminology

| Term | What it is |
| --- | --- |
| Azure tree | a tree with `variants.host: "azure"` |
| PR call | a call that opens, edits, leaves draft on, merges or sets a reviewer on a PR: `gh pr …`, `glab mr …`, `az repos pr …`, or the MCP tool |
| MCP tool | `mcp__<server key>__repo_pull_request_write`, whatever key the tree gave the Azure DevOps server |
| PR call reader | the one place that reads a PR call into its parts: action, base, head, title, body, draft, reviewers, linked work items, PR number |
| action of a PR call | open, leave draft, back to draft, merge, set reviewer, other edit, or none |
| linked work item | a work item named at the opening by `--work-items` of `az`, `workItems` of the MCP tool, or added by `az repos pr work-item add` |
| branch of the call | `sourceRefName` of the MCP tool; `--source-branch` of `az` when given; else the branch checked out |

### What it is called in the interface

| In the agreement | In the tree |
| --- | --- |
| open a PR | `az repos pr create`, or the MCP tool with `action: create` |
| leave draft | `az repos pr update --id <n> --draft false`, or `action: update` with `isDraft: false` |
| merge a PR | `az repos pr update --id <n> --status completed`, `--auto-complete true`, or `action: update` with `autoComplete: true` |
| set a reviewer | `az repos pr reviewer add`, or `action: update_reviewers` with `reviewerAction: add` |
| link a work item | `--work-items`, `workItems`, `az repos pr work-item add` |

## Rules

Every rule below except those about GitHub is about an Azure tree.

### The reader

- **One reader takes a PR call apart for `gh`, `glab`, `az` and the MCP tool.** Every delivery guard,
  the parse of actions of the engine and the measurer of runs read a PR call through it, never by a
  pattern of their own: the guards of delivery, of the merge, of the draft, of the conflict, of the
  folder, of the body, of the task, of the pipeline, of the identity, of the epic, of the merged branch,
  of readiness before a push, and the exam guard. SC-AK-2151, SC-AK-2199.
- **A call behind a runner word, inside a substitution, a subshell, `bash -c` or `eval`, and after
  `then` or `do`, is the same call.** The runner words are the closed list of the hook input; the
  global flags of `az` before the verb do not hide it. `echo` of a call, the text of a commit message
  and a here-document are no call. SC-AK-2231, SC-AK-2232.
- **On `az` the reader takes `--target-branch` or `-t` as the base, `--source-branch` or `-s` as the
  head, `--description` or `-d` as the body, `--draft` as the draft, `--reviewers`, `--work-items`, and
  `--id` as the PR number.** `-d` is the description, not a draft. `--draft false` opens no draft. A body
  given as several values of `--description` is their lines joined, a body given as `@<file>` is the
  file, and both are judged as a body in the argument. SC-AK-2151, SC-AK-2152.
- **On GitHub the reader keeps every form the guards read today.** `-B`/`--base`, `-H`/`--head`,
  `-t`/`--title`, `-b`/`--body`, `-F`/`--body-file`, `-d`/`--draft`, `--draft=true`, `-r`/`--reviewer`.
  The suites of the guards pass without a changed expectation after they move to the reader.
  SC-AK-2153, SC-AK-2217.
- **The reader maps the argument names of the MCP tool in one table.** The table is in the data
  section; a name outside it gives no part. A ref name `refs/heads/<branch>` and a bare `<branch>` give
  the same branch. SC-AK-2677 … SC-AK-2683, SC-AK-2687 … SC-AK-2689, SC-AK-2190, SC-AK-2214.
- **The MCP tool is recognised by `mcp__<any server key>__repo_pull_request_write`, and the delivery
  guards are registered for that pattern.** Every refusal of an `az` call refuses the MCP call of the
  same meaning. SC-AK-2654, SC-AK-2209.

### The action

- **A merge on Azure is `--status completed`, `--auto-complete` true, or the MCP update with
  `autoComplete: true`.** The status is read in any case and in the form `--status=completed`; a bare
  `--auto-complete` is true. An auto-complete set at the opening is a merge too: the hosting completes the
  PR later without a further call. A merge is judged by every merge condition: the run on the tip, the
  base. SC-AK-2655, SC-AK-2675, SC-AK-2195.
- **The leave of draft is `--draft false` or the MCP update with `isDraft: false`; the MCP update with
  `isDraft: true` is back to draft and is judged by no condition.** SC-AK-2656, SC-AK-2198.
- **A call that both merges and leaves draft is judged by both sets of conditions.** SC-AK-2197.
- **Any other update is no merge and no leave of draft.** The title, the description, the base,
  `--status abandoned` or `status: "Abandoned"`, the reviewers. `vote` of the MCP tool is no delivery
  action. SC-AK-2656, SC-AK-2677, SC-AK-2687.
- **A bypass of the merge conditions is refused.** `--bypass-policy true` of `az` and `bypassPolicy:
  true` of the MCP tool have no lawful form in the package. SC-AK-2689, SC-AK-2196.
- **The merge author condition is silent on Azure.** `az repos pr update` has no author flag, and the
  owner completes PRs on the served tree. The other merge conditions stay. SC-AK-2674.
- **`update_reviewers` with `reviewerAction: add` and `az repos pr reviewer add` set a reviewer.** The
  parse of actions gives them the class `set_reviewer`. SC-AK-2688.

### The opening

- **On Azure no PR call is refused for a missing reviewer.** Neither the opening by `az` or by the MCP
  tool, draft or not, nor the leave of draft: the MCP tool sets no reviewer at the opening, and the owner
  of the served tree reviews and completes PRs himself. SC-AK-2191.
- **On Azure the work is handed when the branch has an active PR that is not a draft and the branch is
  on the server; no reviewer is asked.** On GitHub the handed measure keeps its reviewer condition.
  SC-AK-2225.
- **The title of a PR on Azure is `[<Category>] <text>` and carries no task number.** The title starts
  with one group of words in square brackets, and a text that is not empty follows it. A title without
  the brackets, or with nothing after them, refuses the opening and names the form. SC-AK-2657,
  SC-AK-2221.
- **A PR on Azure carries exactly one linked work item, and it is the number of the branch of the call.**
  An opening without one is refused and names `--work-items <number>`. Another number, several numbers,
  an empty `workItems` or one that is not a number is refused and names what it found. SC-AK-2657,
  SC-AK-2658, SC-AK-2659, SC-AK-2215, SC-AK-2216.
- **`az repos pr work-item add` is judged as a link.** It is refused when the PR would carry more than
  one work item or one other than the number of its branch. SC-AK-2211.
- **A `gh` or `glab` PR call in an Azure tree is refused.** The refusal says: «this tree's hosting is
  Azure DevOps — open by az repos pr or the MCP tool». SC-AK-2201.
- **The check of readiness before a push asks the guards with the `az` form on Azure.** It passes them
  `az repos pr create --target-branch <base> --work-items <number of the branch>` instead of the `gh`
  form. SC-AK-2200.
- **The exam guard counts a recorded MCP opening as the opening of a PR.** SC-AK-2210.

### The task folder in the working copy

- **Every refusal of a PR about the task folder fires on `az` and on the MCP tool.** The folder on disk
  and an unmerged directory under `proposed/` the plan named refuse the opening, the leave of draft and
  the merge; a commit of the branch that ever added a file under the folder refuses them too, as
  SC-AK-2637 says for `gh`. The base those refusals speak of is the base of the tree, `flow.base`, not
  `main`. SC-AK-2668, SC-AK-2202.

### The MCP path

- **A PR opened and handed through the MCP tool alone passes delivery.** A draft opening and the leave of
  draft, with no reviewer: the work is handed, the head run is read and the card stands in review.
  SC-AK-2212.

## What is out of scope

- The work queue, the CI runs, the task creation and the layout on Azure: the sibling agreement
  `azure-delivery`.
- Other and older MCP tools for PRs, and the MCP tools that link a work item: only
  `repo_pull_request_write` is read.
- The removal of a reviewer: no guard judges it on either hosting.
- GitLab: `glab` is read by the reader, and a GitLab tree is refused by the profile.

## Contract

The surface is the agent calls the guards read: `gh pr …`, `glab mr …` and `az repos pr …` in a shell,
and the MCP tool. The guards keep their refusal texts; on Azure their moves name `az` or the MCP tool.

### Refusal codes

Not applicable: no agent call answers with a code.

## Data

The argument names of the MCP tool and the part of a PR call each gives. The reader holds this table.

| Argument | Action | Part of the PR call |
| --- | --- | --- |
| `action` | all | `create` — open; `update` — by its arguments below; `update_reviewers` — by `reviewerAction`; `vote` — none |
| `sourceRefName` | `create` | the head; `refs/heads/<branch>` and `<branch>` give `<branch>` |
| `targetRefName` | `create`, `update` | the base, read as `sourceRefName` |
| `title` | `create`, `update` | the title |
| `description` | `create`, `update` | the body |
| `workItems` | `create` | the linked work items, one per space-separated id of the string |
| `isDraft` | `create`, `update` | at `create`: the draft, false when absent; at `update`: `false` — leave draft, `true` — back to draft, absent — unchanged |
| `pullRequestId` | `update`, `update_reviewers`, `vote` | the PR number |
| `autoComplete` | `update` | `true` — merge |
| `status` | `update` | `Abandoned` — other edit |
| `bypassPolicy` | `update` | `true` — refused as a bypass |
| `reviewerAction`, `reviewerIds` | `update_reviewers` | `add` with the ids — set a reviewer; `remove` — other edit |
| `repositoryId`, `project`, `labels`, `mergeStrategy`, `deleteSourceBranch`, `transitionWorkItems`, `bypassReason` | any | none |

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

- **The flags of a PR call are read in one module for every client and the MCP tool, and every guard
  reads through it.** Rejected: adding the flags of `az` to the patterns of each helper — nine copies,
  and one left out reads `-d` as a draft again.
- **The MCP tool is read as the `az` call of the same meaning, by a pattern over the server key.** The
  agent of an Azure tree opens a PR through it, and the server key is the tree's choice. Rejected:
  guarding only `az` — the guard would be silent on the real path; one fixed server key — silent in a
  tree that named the server otherwise.
- **The MCP argument names are those of the tool schema the served tree confirmed.** Rejected: guessed
  names — a merge by `autoComplete` would pass unread.
- **Auto-complete is a merge, at the opening too; both kinds of a call are judged by both condition
  sets; a bypass is refused.** The hosting completes the PR later with no call to judge. Rejected:
  judging `--status completed` alone — a merge past every condition.
- **Back to draft is judged by nothing.** It hands nothing to anybody.
- **The merge author condition is silent on Azure.** Rejected: refusing every merge by the agent — a
  refusal with no lawful form.
- **No reviewer is asked on Azure: not at the opening, not at the leave of draft, not for the work to
  count as handed.** The MCP tool cannot set one at the opening, and the owner of the served tree reviews
  and completes PRs himself; the tree's own measure of handed asks the branch form, the folder outside
  the commits and the branch on the server, no reviewer. Rejected: the reviewer at the leave of draft
  or in the handed measure — a condition the owner's process never meets, so the work would never
  count as handed.
- **The task number of an Azure PR comes from its one linked work item.** The law gives the task, the
  branch and the PR one number, and the Azure queue rule merges two items fixed by one edit. Rejected:
  the number in the title — the served tree titles a PR by its category.
- **The form of an Azure title is checked, the number is not.** The PR list shows the category, and the
  link to the task is the work item. Rejected: no title check on Azure — a title without its category
  would pass.
- **A `gh` or `glab` call in an Azure tree is refused.** It would reach another hosting or none.
- **The check before a push passes the `az` form on Azure.** Rejected: the `gh` form — every guard of
  the opening would read it as a call of another hosting and refuse.
- **The task folder refusals speak of the base of the tree.** Rejected: `main` — the served tree hands
  into another base.

## Open questions

None.

## History of changes

- 2026-12-03 — proposed, split from `azure-delivery` by the length limit after the spec review: the
  reader with the GitHub forms, the MCP table of the confirmed schema, the merge, draft and bypass forms,
  the link by `az repos pr work-item add`, the `az` form of the check before a push, the task folder
  refusals on every PR call.
- 2026-12-04 — revised: the form of an Azure title is checked.
- 2026-12-04 — revised: no reviewer is asked on Azure, at the leave of draft or for the handed work.
