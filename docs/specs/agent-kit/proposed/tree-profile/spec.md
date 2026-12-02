# The tree profile of the task flow

**Status:** proposed · **Revision:** 2026-12-02 · **Scenario prefix:** `SC-AK`
**Depends on:** `docs/specs/agent-kit/turn-guards/flow-script/`, `docs/specs/agent-kit/layout/`
**Laws:** `work-conduct`, `delivery`
**Procedures:** none

## Why

The engine of the task flow and the guards around it assume one kind of tree: the main branch is
`main`, the hosting is GitHub, a task branch is `<KEY>-<n>-<slug>`, the task folder is committed and
work goes by epics. A tree that differs in any of these gets a red engine on the first task. Its
session then writes its own sources and measurers as overrides. Those overrides drift from the
package with every edition, and the layout check refuses the push because of them.

The tree states its kind in its config, and the package reads it from there. This agreement covers
the base, the branch form, work without epics and the reads of Azure DevOps. The task folder kept in
the working copy is the agreement of RT-3870; delivery on Azure DevOps is that of RT-3871.

## Terminology

| Term | What it is |
| --- | --- |
| tree profile | the block `flow` of `.claude/rt-kit.json` together with `variants.host`: what kind of tree the task flow runs in |
| base branch | the branch tasks are taken from and handed into; `flow.base`, `main` by default |
| branch form | how the name of a task branch carries the task number; `flow.branch` |
| work without epics | `flow.epics: false`: a task is taken from the base branch and handed by its own PR; no epic plan, branch or card |

### What it is called in the interface

| In the agreement | In the config |
| --- | --- |
| base branch | `flow.base` |
| branch form `<KEY>-<n>-<slug>` | `flow.branch: "key-number-slug"` (default) |
| branch form `<type>/<KEY>-<n>` | `flow.branch: "type/key-number"` |
| task folder in history | `flow.taskFolder: "history"` (default) |
| task folder in the working copy | `flow.taskFolder: "workcopy"` (behaviour: RT-3870) |
| work with epics | `flow.epics: true` (default) |
| work without epics | `flow.epics: false` |
| hosting | `variants.host`: `github` or `azure` |

## Rules

- **A tree without the block `flow` gets the behaviour of today.** The suites of the engine, the
  defaults and the hooks pass without a change of their expectations. A tree that already works must
  not change because a neighbour needed a field. SC-AK-2071.
- **The engine, the guards and the checks take the base branch from the profile.** Every place that
  compared with `main` or `origin/main` reads one value. A tree whose tasks branch from another base
  otherwise measures every task against the wrong history. SC-AK-2072.
- **`RT_MAIN_BRANCH` in the environment wins over `flow.base`.** The hooks pass the base to the
  engine that way, and a rollout from another branch sets it for one call. The defaults take
  `flow.base`, then `main`, as they took `main` before: a tree without the field sees no change. A tree
  names its base by the field, and a line of its profile that replaced `main` by hand is no longer
  needed. SC-AK-2073.
- **A branch of the form `<type>/<KEY>-<n>` is a task branch where `flow.branch` names that form.**
  `<type>` is one of `feat`, `fix`, `refactor`, `docs`, `chore`, `style`, `perf`, `test`, `build`,
  `ci`, `hotfix`. The task key and number are read from it everywhere a branch is read: the engine,
  the approval of the plan, the plan check, the record count, the role calls, the forecast and the
  branch guards. Its task folder is `<tasks dir>/<type>/<KEY>-<n>`: the guard of the course of work
  lets the folder be made from the template there, and the move it names makes the parent directory
  first. The other form is then not a task branch. SC-AK-2074.
- **With `variants.host: "azure"` the engine reads work items and PRs through `az`.** The card state,
  the PRs of a branch, the merged and the open PRs of the repository. The remote `origin` must point at
  `dev.azure.com` or `<org>.visualstudio.com`; otherwise the read refuses aloud and names the remote.
  A work item state maps to a column of the engine by the category the hosting gives the state, not
  by its name: a process of the tree may name its states as it likes (`For review`, `Review
  approved`). `Proposed` — backlog; `InProgress` — in progress; `Resolved` — review; `Completed`,
  `Removed` — closed. The categories of a work item type are read once per run. A category outside
  the table refuses the read aloud and names the state and the category: a guessed column would move
  the engine on a card nobody moved. SC-AK-2076.
- **An unknown value of `flow.branch`, `flow.taskFolder` or `flow.epics` refuses the layout.**
  `agent-kit sync` names the field and the allowed values. A typo must not silently fall back to the
  default. SC-AK-2077.
- **A tree of the other kind passes the engine without a single override.** The package suite runs
  the engine on a sample tree with another base, `<type>/<KEY>-<n>`, no epics and Azure DevOps through
  a stand-in `az`. A task with a plan of one stage is measured from `задача-взята` to the end of the
  scenario. SC-AK-2079.
- **With `flow.epics: false` every task is work outside an epic.** The state `эпик-заведён` is met at
  once, the scenario ends when the PR is handed, and the epic plans of the plans directory are not
  read. The hooks of the epic (the end of an epic, the epic conditions of delivery, the assignment of
  the copy to an epic) stay silent. A tree that leads no epics otherwise has every task held at the
  epic state or sent to a stale epic plan. SC-AK-2080.

## What is out of scope

- The task folder in the working copy: approval by fingerprint, the texts of the rules and of the law
  for such a tree — RT-3870.
- Delivery on Azure DevOps: the delivery guards on `az repos pr`, the command that moves a work item,
  pipeline runs — RT-3871. Until then the measurer of runs gets an empty list on this host.
- Approval of the plan, the roles before it and the key words for an edit of the engine stay as they
  are: the owner decided so. A light path without critics is not added.
- Hosts other than GitHub and Azure DevOps.

## Contract

| Name | Takes | Returns |
| --- | --- | --- |
| `profileOf(config, env)` | the parsed `.claude/rt-kit.json` and the environment | `{ base, branch, taskFolder, epics, host }` with defaults filled |
| `readProfile(root)` | the tree root | the same, read once from disk |
| `rt_flow_field <name> <default>` | a field of the block `flow` | its value in the shell of a hook, or the default |
| `taskOfBranch(branch, form)` | a branch name and the branch form | the task number or null |
| `taskFolderOf(tasksDir, branch, form)` | the tasks directory, a branch name and the form | the task folder path or null |
| `taskKeyOfBranch(branch, form)` | a branch name and the branch form | `KEY-n` or null |

### Refusal codes

| Code | When |
| --- | --- |
| `flow.branch` | the value is not one of the known forms |
| `flow.taskFolder` | the value is not `history` or `workcopy` |
| `flow.epics` | the value is not `true` or `false` |
| `source.host: origin` | `variants.host` is `azure` and `origin` is not an Azure DevOps repository |
| `source.host: state` | the category of a work item state is outside the table |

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
- **The source of the hosting takes the reads of Azure DevOps from a module of their own, chosen by
  `variants.host`.** The cache, the repeat and the reads of `git` stay one. Rejected: a variant file
  of the whole source, which would split the shared part in two.
- **Without the block, nothing changes.** Rejected: migrating every tree to an explicit block.
- **The expected result of a check line keeps its backticks.** A report asked to strip them; in the
  package a result in backticks is the form `line`, an exact match of the last line, and stripping it
  would break every plan that uses that form. SC-AK-2078 is issued and stays empty.
- **SC-AK-2075, the task folder in the working copy, moves to the agreement of RT-3870.** The number
  is issued here and is not reused.

## Open questions

- `Q-1` — a base named in `flow.base` that the remote does not hold is not checked by the layout: the
  layout runs without the network. The engine then measures against an empty history; the work goes
  with that.

## History of changes

- 2026-12-02 — proposed.
