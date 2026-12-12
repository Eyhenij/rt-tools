# Plan

**Task:** <KEY>-<number> · **Branch:** <branch>
**Draft:** `<path to the product agreement>`
**Behaviour:** changes
**Cause:** <what is broken at the root> — <source>

The cause line names what the work removes, not its symptom. The source is a path in backticks to
a file on disk — an archive record or an incident analysis — a card `#N`, a task key, or the
owner's word in «»; a placeholder is no source. A tree that writes its plans in Russian names the
line `**Причина:**`. A plan without it is not written, and an epic plan without it gets no window.

A tree that writes the agreement straight into the domain spec names it instead of the draft:
`**Spec:** `<path to the spec>``.

Work that does not touch application code needs no agreement — then instead of the draft line
stands `**Behaviour:** unchanged — <the owner's reason>`; an empty reason is not accepted.

After it is written this file is not edited. A stage revision goes to `progress.md` as a decision
along the way.

## Points

- **A:** <where the product stands now>
- **This task reaches:** <the change a person will see>
- **Sign:** <the command, the page or the number that shows it, and who sees it>
- **Milestone G of the epic:** <the point named in the epic plan>
- **Metric:** <only for an improvement of a rule, a hook, a check or a role: the number, the direction, the baseline — pattern `task-flow-cycle`; a repair writes «нет: <what was broken>»>

## Decision

The design of the code, before the code — pattern `code-design-choose`. A row that does not apply says
why, in two words or more. A change that adds no symbol writes one line here instead of the table:
«No decision: the reason». Where the engine of the task flow is laid out, a plan without the section,
a row, a place, a number or a suite is not written and is not approved.

| Part | What is chosen |
| --- | --- |
| Modules | <`path:symbol` — its one duty, what it shows; next ones the same way> |
| Dependencies | <who imports whom, in which direction, what must not be imported> |
| Coupling | <`path` outgoing N → M, every module of the change; or «no code: the reason»> |
| Patterns | <Name — `path:symbol`, the problem it solves; dropped: the simpler way. The next one the same way; or «no pattern: the reason»> |
| Terms | <the new words and where they are defined; or that there are none and why> |
| Input | <from where, every form of it, what is refused. A new scenario number after «new: SC-…», a range «SC-X-A…SC-X-B» read whole, a reference without the word; `the suite`; or «no input: the reason»> |
| Bounds | <what does not change: contracts, old data, security> |
| Priority | <what wins in a conflict and why> |
| Budget | <`path` up to N lines, `path` plus N; new code files: N — a new test suite is not counted; new dependencies: N> |

## Task footprint

<What the work touches. Filled in by the exploration before the grill and confirmed by the owner.
By this same table, at closing, one looks at which of the specs, rules and patterns went stale:
what is named here is read twice — before the work and after it.>

| What             | Where                            |
| ---------------- | -------------------------------- |
| Specs (правится) | <files of the specs, each by its path> |
| Laws             | <laws along its footprint>       |
| Rules            | <rules and their companions>     |
| Code (правится)  | <files of the code, each by its path>  |

A row the work edits carries the mark «(правится)» after its name; a row read only for context
carries none. Where the engine of the task flow is laid out, it measures the end of the stages by
the marked rows: after the commit of the plan the branch changes at least one file under every
path of every marked row, and a path the code turned out not to need is lifted by a line of the
decisions that names it, says «отказ от» or «превышение» and gives the reason — the same line that
lifts a mismatch of the decision; the file is never edited only to pass. A plan with no marked row is
judged only by its agreement directory under `proposed/`. In a `workcopy` tree (`flow.taskFolder`)
the plan is never committed: the count starts after the approval head.

## What counts as done

- <a statement that can be checked>

## Stages

### 1. <name>

- **Steps:**
    1. <what is done first>
       Check: `<command>` → <expected>
    2. <what is done after it>
       Check: `<command>` → <expected>
- **Readiness sign:** <what must become true>
- **Verified by:** `<command>` — <what in its output means "it matched">

The steps are the smallest unit of the work, and they are written here in full: the progress
mirrors this list with its marks, and a check matches the two by number and by name. A step is
named by what is done, not by what is thought over — a line nobody can call done is not a step.

Under every step stands its check: the command in backticks, an arrow and the expected result in
one of the forms below. The parsing takes the word «Check:» and its Russian form alike, and the
check line is not part of the step name. Where the engine of the task flow is laid out, it runs the
command as the commit of the plan wrote it and marks the step only when the result matches; a
`workcopy` tree, as the frozen copy of the plan wrote it.

<!-- flow:expect -->
| Form | Expected text | It matches when |
| --- | --- | --- |
| `exit` | `^exit (\d+)$` | the command exits with the code of the first group; the output is not compared |
| `line` | `` ^`(.*)`$ `` | the code is 0 and the last non-empty line of the output equals the first group |
| `regex` | `^/(.*)/$` | the code is 0 and the last non-empty line matches the first group |
| `number` | `^(=\|>=\|<=) ?(-?\d+)$` | the code is 0, the last non-empty line is an integer, and its comparison by the first group with the second holds |
<!-- /flow:expect -->

A command of the work itself — a commit, a push, a PR, a task or a layout — is never a check.

The command is written in backticks: the turn exit guard reads it and does not let out a turn in
which the stage is declared closed and the command was not run. An acceptance written in prose
cannot be confirmed by anything. The command is run right here, while the plan is written, not at
the end of the stage: its output is what names the readiness sign. A sign written by a guess is
sometimes impossible to meet — the line the stage must put out comes from an unconfigured tree
rather than from the work — and that is found out latest of everything that depended on it.

## What this work does not do

- <neighbouring work that is not dragged in here, and where it is created>
