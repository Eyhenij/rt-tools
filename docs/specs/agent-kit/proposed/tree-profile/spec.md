# The tree profile of the task flow

**Status:** proposed · **Revision:** 2026-12-02 · **Scenario prefix:** `SC-AK`
**Depends on:** `docs/specs/agent-kit/turn-guards/flow-script/`, `docs/specs/agent-kit/layout/`
**Laws:** `work-conduct`, `delivery`
**Procedures:** none

## Why

The engine of the task flow and the guards around it assume one kind of tree: the main branch is
`main`, the hosting is GitHub, a task branch is `<KEY>-<n>-<slug>`, and the task folder is committed.
A tree that differs in any of these gets a red engine on the first task. Its session then writes its
own sources and measurers as overrides. Those overrides drift from the package with every edition,
and the layout check refuses the push because of them.

The tree states its kind in its config, and the package reads it from there. No code of the tree is
needed for any of the four differences.

## Terminology

| Term | What it is |
| --- | --- |
| tree profile | the block `flow` of `.claude/rt-kit.json` together with `variants.host`: what kind of tree the task flow runs in |
| base branch | the branch tasks and epics are taken from and that a finished epic merges into; `flow.base`, `main` by default |
| branch form | how the name of a task branch carries the task number; `flow.branch` |
| task folder in the working copy | `flow.taskFolder: "workcopy"`: the task folder is never committed and never pushed, and the engine reads it from the disk |
| work without epics | `flow.epics: false`: a task is taken from the base branch and handed by its own PR; no epic plan, branch or card |

### What it is called in the interface

| In the agreement | In the config |
| --- | --- |
| base branch | `flow.base` |
| branch form `<KEY>-<n>-<slug>` | `flow.branch: "key-number-slug"` (default) |
| branch form `<type>/<KEY>-<n>` | `flow.branch: "type/key-number"` |
| task folder in history | `flow.taskFolder: "history"` (default) |
| task folder in the working copy | `flow.taskFolder: "workcopy"` |
| work with epics | `flow.epics: true` (default) |
| work by tasks without epics | `flow.epics: false` |
| hosting | `variants.host`: `github` or `azure` |

## Rules

- **A tree without the block `flow` gets the behaviour of today, byte for byte.** A tree that already
  works must not change because a neighbour needed a field. SC-AK-2071.
- **The engine, the guards and the checks take the base branch from `flow.base`.** Every place that
  compared with `main` or `origin/main` reads one value. A tree whose tasks branch from another base
  otherwise measures every task against the wrong history. SC-AK-2072.
- **The variable `RT_MAIN_BRANCH` of the tree profile still wins over `flow.base`.** The defaults no
  longer set it ahead of the profile, so `${RT_MAIN_BRANCH:-<base>}` in the profile works as written.
  SC-AK-2073.
- **A branch of the form `<type>/<KEY>-<n>` is a task branch where `flow.branch` names that form.**
  The engine reads the number from it, and the branch guards take it as a task branch. Its task
  folder is `<tasks dir>/<type>/<KEY>-<n>`. The other form is then not a task branch. SC-AK-2074.
- **With `flow.taskFolder: "workcopy"` the engine reads the task folder from the disk.** The plan and
  the progress count as written by the branch from the moment they stand in the working copy. The
  stage is started by the progress on disk. The folder counts as taken apart when every step is done
  and the folder never entered the history. The guard that asks to commit the folder before code does
  not ask. A folder that did enter the history is a refusal: the tree said it never does. SC-AK-2075.
- **With `variants.host: "azure"` the engine reads work items and PRs through `az`.** The card state,
  the PRs of a branch, the merged and the open PRs of the repository. The remote `origin` must point at
  `dev.azure.com`; otherwise the read refuses aloud and names the remote. Pipeline runs are not read on
  this host: the measurer of runs gets an empty list, as on a tree without a PR pipeline. SC-AK-2076.
- **With `flow.epics: false` every task is work outside an epic.** The state `эпик-заведён` is met at
  once, the scenario ends when the PR is handed, and the epic plans of the plans directory are not
  read. The hooks of the epic (the end of an epic, the epic conditions of delivery, the assignment of
  the copy to an epic) stay silent. A tree that leads no epics otherwise has every task held at the
  epic state or sent to a stale epic plan. SC-AK-2080.
- **An unknown value of `flow.branch`, `flow.taskFolder` or `flow.epics` refuses the layout.**
  `agent-kit sync` names the field and the allowed values. A typo must not silently fall back to the
  default. SC-AK-2077.
- **The expected result of a check line is read without its backticks.** `→ \`1\`` and `→ 1` expect the
  same `1`. The writer of a plan uses backticks for code by habit, and the step was refused for it.
  SC-AK-2078.
- **A tree of each supported kind passes the engine without a single override.** The package suite
  runs the engine on two sample trees: the default kind, and the kind with another base,
  `<type>/<KEY>-<n>`, the folder in the working copy, no epics and Azure DevOps. A task with a plan of
  one stage is measured from `задача-взята` to the end of the scenario. SC-AK-2079.

## What is out of scope

- Approval of the plan, the roles before it and the key words for an edit of the engine stay as they
  are: the owner decided so.
- A light path without critics is not added.
- The epic flow on Azure DevOps (the epic label, the board columns) keeps what the board module
  of that host gives; the columns of a tree's board are named by the tree.
- Hosts other than GitHub and Azure DevOps.

## Contract

| Name | Takes | Returns |
| --- | --- | --- |
| `profileOf(config)` | the parsed `.claude/rt-kit.json` | `{ base, branch, taskFolder, epics, host }` with defaults filled |
| `readProfile(root)` | the tree root | the same, read once from disk |
| `taskOfBranch(branch, profile)` | a branch name | the task number or null |
| `folderOfBranch(branch, profile)` | a branch name | the task folder path or null |

### Refusal codes

| Code | When |
| --- | --- |
| `flow.branch` | the value is not one of the known forms |
| `flow.taskFolder` | the value is not `history` or `workcopy` |
| `flow.epics` | the value is not `true` or `false` |
| `source.host: origin` | `variants.host` is `azure` and `origin` is not an Azure DevOps repository |

## Data

Not applicable: the profile lives in the tree config, the package owns no storage.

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

- **The profile is explicit fields of the config, not guessed from the remote.** The owner chose so.
  Rejected: reading the host from the address of `origin` and the base from `origin/HEAD`; a mirror
  remote and a stale `origin/HEAD` make the guess wrong.
- **The host is a variant of the engine source, laid out by `variants.host`.** The same mechanism
  already lays out the rules `*.azure.md`. Rejected: a `switch` by host inside one source.
- **Without the block, nothing changes.** Rejected: migrating every tree to an explicit block.

## Open questions

- `Q-1` — the board columns of an Azure DevOps tree: the work item states `New`, `Closed`, `Removed`,
  `Done` are taken as backlog and closed. The work goes with these.

## History of changes

- 2026-12-02 — proposed.
