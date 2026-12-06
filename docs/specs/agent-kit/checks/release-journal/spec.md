# The release journal of a package

**Status:** in force · **Revision:** 2026-12-06 · **Scenario prefix:** `SC-AK`
**Depends on:** `docs/specs/agent-kit/checks/`
**Laws:** `delivery`, `project-documentation`
**Procedures:** none

## Why

A task reaches the main branch as one merge of its PR, and the work makes many commits on the way:
the plan, each stage, the fixes of each review round. The journal was built from commits, and the
reader of a release got six lines of one task instead of the list of changes. The subdomain names
how a release section is built and when the journal is split.

## Terminology

- **A task of the release** — a merge of a task PR since the last tag of the package, whose own
  commits change the shipped files of the package.
- **Own commits** — the commits a merge brought that carry the key of the task in the subject.
- **Shipped files** — the files under the package path but the code graphs, tests and their settings,
  the showcase and its stories, and the journal itself. Build settings ship: they change what a
  consumer gets.
- **An epic** — a key named by a «Эпик:» line of a plan in `docs/plans/`.

### What it is called in the interface

| In the agreement   | In the launch line                                              |
| ------------------ | --------------------------------------------------------------- |
| the release section | `node tools/changelog-release.mjs <package dir>`               |
| a look without a write | `--print`, a past release — `--from <tag> --to <tag>`        |
| the split          | `node tools/changelog-split.mjs <journal>`                      |

## Rules

- **The release section holds one line per task of the release.** The line holds the key, the PR
  title and the PR number; two PRs of one key give one line with both numbers.
- **The title of a line is the title of the PR.** It comes from the subject `[RT-N] <title> (#M)`,
  from the first line of the body under the default merge subject of the host, or from the host when
  the body is empty.
- **An epic, a task that changed no shipped file and a commit outside a task PR give no line.**
  Commits a task branch received with a merged main carry other keys and are not counted to it.
- **A breaking task carries ⚠.** `!` in the type or `BREAKING CHANGE` in the body of an own commit.
- **A host that does not answer stops the release, and the journal stays as it was.**
- **The heading keeps the form the release metric and the split read.** `#` for a minor release,
  `##` for a patch, `[<version>](<compare>) (<date>)`.
- **The journal is split by the move that grows it.** The old releases leave into a separate file
  by the same commit that raised the edition.

## What is out of scope

- Rewriting the released sections: the rule acts from the next release.
- A note to a consumer tree on what to do after an upgrade: it stays in the PR body.
- A package edit committed without the key of its task: it gives no line and no ⚠.

## Contract

The section is written by the step «Update version» of each publication workflow, through the
script `changelog:<package>` of the root manifest.

### Refusal codes

Not applicable: a refusal is the code 1 of the script, and it names the PR the host did not answer.

## Data

The subdomain reads the history of git, the plans of epics and the host. It writes the journal of
the package.

## Screens and states

There are no screens.

## Cross-cutting requirements

### Locales

The line carries the PR title as written.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

Six packages, one builder: the package path names the journal and the tag prefix.

## Decisions

- **Own commits by the key, not by the merge diff.** A task branch that merged main brings foreign
  commits, and judged by its diff it gave lines to work it did not do.
- **No line for a commit outside a task PR.** A line by its own subject brought the version commits
  of neighbours into the journals of the kit and the core.

## Open questions

None.

## History of changes

- 2026-12-06 — the subdomain was created: the journal moved to one line per merged task, and the
  scenario file of the checks is at its length limit; the split scenario SC-AK-680 moved here with
  it. Task RT-3976.
