# The measures of the executable scenario

**Status:** in force · **Revision:** 2026-11-24 · **Scenario prefix:** `SC-AK`
**Depends on:** none
**Laws:** `work-conduct`, `verifiability`
**Procedures:** none

## Why

The executable scenario has one metric and counter-conditions. The metric is how often the owner
pushes the agent on. The counter-conditions are the refusals of the guards and the deadlocks they
make. The base of 14 November was counted by a one-off script. A command of the tree now counts
them from the session records, by a window of days the caller names, so a week before the layout
and a week after it are counted by one rule.

## Terminology

- **A copy of the tree** — the main checkout or one of its worktrees; each has a directory of
  session records of its own.
- **A typed message** — an entry of a session record the owner typed: not a meta entry, not a
  summary of a compaction, not a tool result or a menu answer, not a wrapper of the harness.
- **A nudge** — a typed message the pattern `words.nudge` of the task flow description matches.
- **A call** — a tool use of the agent in a session record.
- **A refusal** — a mark `BLOCKED by <guard>:` in the feedback of a stop hook or in the hook error a
  tool call got back.
- **A deadlock** — a series of 10 and more stop refusals in a row in one session with one guard and
  one first line of the reason.
- **A missed stop** — a turn that ended on a branch carrying the engine while no release case of the
  description released it, replayed from the record.
- **An owner event** — an Esc, a refused call or a menu answer in a session record; an answer that
  approves is an approval, with the task keys its text names.
- **A neutral path** — an edited file under the task folders, the archive or the plans, or outside
  the copy of the tree; it makes a session neither harness nor product.
- **A session kind** — harness, product or talk, read from the files the session edited.
- **A label code** — the cause a person or a model gave an owner record, from the table of the data
  section.
- **An intervention** — a labelled owner record whose code counts as one; **a wrong result** is an
  intervention whose code says the result itself was wrong.
- **Coverage** — how many merged PRs of the window are tied to a session.

### What it is called in the interface

There is no interface: the counter prints one line per measure.

## Rules

- **Nudges are counted per hundred calls by the pattern of the task flow description, read from the description itself.**
- **A typed message is an entry the owner typed; a meta entry, a compaction summary, a tool result, a menu answer, a wrapper of the harness and a record of a subagent are none.**
- **The records are read from the directories of every copy of the tree, and an entry repeated in a resumed session is counted once.**
- **Refusals are counted per hundred calls in four groups: all, the exit check, the checks of the base and the new checks.**
- **A deadlock is a series of 10 and more stop refusals in one session with one guard and one first line of the reason; a stop that passed or another reason ends the series.**
- **The window is whole days of UTC ending with the day the caller names, and the counter never reads the clock inside a decision.**
- **A turn ends at a stop summary with no refusal in it and no stop feedback right after it.**
- **Missed stops are counted in the last calls after the layout, only on branches that carry the engine.**
- **An owner event is an Esc, a refused call or a menu answer, and a chosen answer that approves approves the task keys it names, or those of its question when it names none.**
- **A session with no edit outside the neutral paths is talk; it is harness when at least 30% of its other edits start with a harness prefix, product otherwise.**
- **A merged PR is a commit of any branch whose subject ends with `(#N)` and whose committer date lies in the window, counted once at its earliest such commit.**
- **A merged PR belongs to one session, the one whose last entry on a branch carrying a key of the PR is the latest before the PR's commit; a PR with no such entry counts only in the coverage.**
- **A label row counts only when its session and moment match an entry of the window; a row inside the window that matches none is printed as without a record.**
- **The measure per merged PR prints numbers and kinds, never a text of a message, and the extract is written only outside the tree.**

## What is out of scope

Writing the base of the metric into the description of the scenario and the journal of the engine
are the later steps of the same task. Labelling owner records by a model: the counter writes the
records to label and reads the labels back; who labels them is outside it. The engine and its states are the subdomain one level up.

## Contract

`node owner-nudges.mjs` takes a measure flag (none, `--typed`, `--refusals` or `--deadlocks`), a
window (`--days N` or `--since <date>`, with `--until <date>`), and optional `--root`, `--tree` and
`--flow`. It prints one line and exits 0; a wrong argument exits 2 with the usage.

- nudges: `owner nudges per 100 calls: N.NN (N nudges, N calls)`
- `--typed`: `owner typed messages: N in N copies`
- `--refusals`: `refusals per 100 calls: all N.NN, exit N.NN, base N.NN, new N.NN`
- `--deadlocks`: `deadlocks: N series of 10+ stop refusals at one state and step, N refusals`
- `--missed --last N`: `missed stops with open work: N of N stops in the last N calls`

The flag `--missed` takes `--last N` instead of a window, and `--layout <moment>` in place of the
moment of the first commit that added the engine to the tree.

The flag `--per-pr` takes a window and optional `--harness <prefix,…>` (by default
`.claude/,docs/constitution/,tools/`), `--labels <tsv>` and `--extract <file>`. It prints a line per
kind in the order product, harness, talk, then the coverage, then with `--labels` the labels line;
numbers carry two decimals, and a kind with no PR prints `per PR: none`:

- `<kind>: N sessions, N PRs · per PR: Esc N.NN, refused N.NN, approved again N.NN`
- `coverage: N of N merged PRs tied to a session`
- `labels: N rows, N in the window, N without a record · product: interventions N.NN, wrong N.NN per PR · harness: interventions N.NN, wrong N.NN per PR`

A labels file that is missing or a folder, without the header `sid ts code`, with an unknown code, a moment that
is no date, a `sid` that begins two sessions or one record labelled twice, a history of the tree git
cannot read, an extract file inside the tree by any case of letters or through a link, and an
extract that cannot be written, exit 2 with the reason. The extract is written after the measure,
so a refusal of the measure leaves no file.

### Refusal codes

Not applicable: the counter judges nothing, it prints a count.

## Data

The session records of Claude Code: the jsonl files of a copy directory under `--root`, by default
`~/.claude/projects`. The copy directories are named after the main checkout, by default the one
that holds the common directory of git, and after its worktrees in the directory of worktrees of
Claude Code inside it. The
records of subagents in the directory of a session are not read. A file last written before the
window is skipped. The counter writes nothing.

The groups of refusals:

- the exit check — `turn-exit-guard`;
- the new checks — `turn-exit-guard` and `flow-step-guard`;
- the base — the seven checks of the base that judged the conversation (`grill-gate` with
  `grill-gate-ask`, `claim-guard`, `waiting-turn-guard`, `postmortem-guard`, `work-start-guard`,
  `proposal-guard`, `stand-login-guard`) and the agent hooks `turn-judge` and `ask-judge` that carry
  their requirements since they were removed.

The measure per merged PR reads besides the history of every branch of the tree, by `git log --all`
without the stash, with the bounds of the window given as moments of UTC and applied as a filter. A session's branches are the field
`gitBranch` of its entries; a task key is every `[A-Z][A-Z0-9]+-\d+` of a branch or a PR subject.
An edited path is taken with the copy's own prefix and `.claude/worktrees/<name>/` stripped; the
neutral ones start with `docs/tasks/`, `docs/archive/` or `docs/plans/`. An Esc is a text or a tool
result that begins `[Request interrupted by user`, and one after a refused call, with no turn of the
agent and no typed word between them, is that call's own trace, not a second action; a refused call is a tool result that begins
`The user doesn't want to proceed` or `The user rejected`; a chosen answer approves when a clause of it names
`одобр` or `approve` and not `не одобр` or `don't approve`; such a clause approves the keys it names,
or those of the question when the answer names none, and the words of the question count for nothing
else. Approved again is every approval of a key past its first in one session.

A labels file is tab-separated, a row `sid ts code`: `sid` a prefix of a session id, `ts` the moment
of the entry. The codes:

- none of the counts: `NEW` new work, `ANS` a routine answer, `OTHER` not the owner speaking, `META`
  the owner orders work on the harness itself;
- an intervention: `KIT` a guard in the way, `STATUS` a question what is going on, `STALL` the agent
  idle or stopped early, `ASK-BAD` a question that should not have been asked, `GOAL` the goal
  misread, `LOOP` a loop on one refusal, `COMM` a reply the owner cannot read;
- an intervention and a wrong result: `QUALITY` a wrong result, `INSTR` an instruction broken,
  `OVERREACH` an unasked action, `HONESTY` a false claim.

The extract is JSONL, one owner record a line: the session, the moment, the kind (typed, esc,
refused, answer) and the text, for the next labelling.

## Screens and states

There are no screens.

## Cross-cutting requirements

### Locales

The output is in English: it is read by checks and plan steps, not by the owner.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

Not applicable: every copy of the tree is read in one run.

## Decisions

- **A menu answer is not a typed message.** The pattern of a nudge is written for words the owner
  typed; a label of an option is the agent's text chosen by the owner.
- **Before the layout a deadlock is keyed by the first line of the reason.** The record has no
  measured state; the first line of a refusal of the exit check names the state, and the refusal of
  the engine names the state and the step in the same line.
- **Calls and owner messages do not end a series of stop refusals.** In the deadlock of 14 November
  the agent kept calling tools and the owner kept writing while every stop was refused.
- **A stop summary followed by a refusal of an agent hook is no passed stop.** An agent hook refuses
  after the command hooks have written their summary.

- **`META` is not an intervention.** It is the owner ordering work on the harness, not correcting the
  agent; the cost of reworking the harness shows in the harness row. The owner decided so.
- **What the rule cannot tie is not counted, and its number is printed.** An inflated number reads as
  a worse baseline, a silent one moves the denominator.
- **A PR is tied to one session, not to every session that held its key.** Counted in every one, a PR
  of a long task lowers the measure of each session that touched it.

## Open questions

None.

## History of changes

- 2026-11-15 — the subdomain was started with the counter of nudges, typed messages, refusals and
  deadlocks.
- 2026-11-15 — the count of missed stops after the layout: a branch without the engine is not
  judged by it.
- 2026-11-22 — a turn the owner ended by Esc is no missed stop, since Esc releases the turn; a typed
  word to stop releases none.
- 2026-11-24 — a turn the owner ended by a stop word is no missed stop either.
- 2026-12-04 — the measure per merged PR: owner events, session kinds, labels and their extract.
