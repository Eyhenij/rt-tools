# The start rules arrive first

**Status:** proposed · **Revision:** 2026-12-05 · **Scenario prefix:** `SC-AK`
**Depends on:** `dispatch` (the start hooks answer as one joined string), `rule-gate` (the record of
loaded rules and the re-arming), `turn-entry` (the handover and the map of the turn)
**Laws:** `work-conduct`, `verifiability`
**Procedures:** none

A product agreement written before the code. It merges by the last commit of the PR, with the
scenario numbers unchanged, into two new subdomains:

- **`start-output`** takes the compaction instructions and the start output. The scenarios of
  `turn-entry` hold 276 lines, and these 231 would take them past the limit of 500.
- **`rule-gate-start`** takes the start requirement. The scenarios of `rule-gate` hold 400 lines, and
  these 171 would take them past it too.

The changed articles and scenarios of `turn-entry` and `rule-gate` named below are edited in place.
The prefix is shared across the domain, so the new subdomains change no number.

## What it changes in the specs in force

- `turn-entry`:
  - **Extended:** the handover hook before compaction now also answers with instructions for the
    summary.
  - **Changed:** "The handover of the past session arrives in the context at the launch". The
    handover arrives as text when it fits its ceiling and as its path otherwise. `SC-AK-436`,
    `SC-AK-803` and `SC-AK-2097` ("stands in the context whole") get "or by its path over the
    ceiling". `Q-1` of the subdomain closes: the ceiling of the handover is the declared limit.
- `guards`:
  - **Changed:** `SC-AK-909`. The size threshold of 40 000 bytes is removed. The plan and the whole
    progress always arrive as paths. The section "Where we stand" arrives within its ceiling, and over
    it as its beginning and its path.
  - **Changed:** the hook of the stop of the owner takes its list of the take-down tools from the
    shared function the start requirement reads too.
  - **Changed:** `SC-AK-722`. The list of other task folders is bounded.
  - **Changed:** the guard of a session started from a handover reads the record of the gate alone,
    not the transcript.
- `laws`:
  - **Extended:** `SC-AK-1005`. The index of the laws is printed within its ceiling, and over it as
    the path of the directory.
- `texts`:
  - **Changed:** the glossary is no longer "a document that goes into the context whole at every
    launch". The term and the article about the preamble are edited so: the preamble stands over a
    reference, and the reference does not hold the whole glossary.
- `decision-table`:
  - **Changed:** the rows of `skill-gate.sh` (any tool; the facts of the start requirement),
    `handoff-entry-guard.sh` (the record instead of the transcript), `handoff-write.sh` (it answers the
    compaction), `owner-stop-call-guard.sh` (the shared take-down list), `glossary-load.sh` and
    `task-context-load.sh`.
  - **Added:** a row for the hook of the order line.
- `context-cost`:
  - **Changed:** the cost of the entry counts every start hook. `ENTRY_HOOKS` of the cost command
    names three of them today. `SC-AK-616` keeps its promise: the glossary is counted by the output of
    its hook.
- `rule-gate`:
  - **Extended:** the gate judges every tool for the start rules on a task branch. The areas, the
    layers and the delivery of an area are unchanged.
  - **Changed:** the re-arming line (`SC-AK-1224`) names the start rules first.
- `rule-gate-delivery`:
  - **Extended:** the start refusal is written as `gate-deny` with its own reason `start`, added to
    `GATE_REASONS` of the record count. The week sign lists it apart from the remaining refusals of an
    area.
- `dispatch`:
  - **Changed:** the out-of-scope line "The order of the branches inside an event: it is derived from
    the file names and does not count as a separate agreement". On the start event the branches go in
    the order of their declared places, and `Q-D-1` closes for that event. File names are sorted by
    bytes, `LC_ALL=C`, so the order does not depend on the locale of the machine.
  - **Extended:** "The answers of several branches reach the agent as one object". On the start event
    every branch answers as an object with a context field, so a plain-text branch no longer slides
    after the objects. On the event before compaction, plain texts are joined as plain text and never
    moved into the system message.

## Why

The host puts a hook's answer into the context whole only up to 10 000 characters. That limit
applies to each hook's answer separately. Past it, the host keeps the text in a file and shows the
session a preview of 2 000 characters.

The dispatcher joins every start hook into one answer, and that one string holds about 31 000
characters here. The glossary alone is 25 000 of them, printed whole and second. That join is the
mechanical cause. The session sees the index of the laws and the head of the glossary. The map of
the turn, the state of the task and the handover stay in the file, and nothing tells the session to
open it.

Compaction is set to fire at half the window here. Before it, the hook of the handover writes the
handover and says nothing to the summary. After it, the summary is what the session reads first, and
the summary does not know the order of the work.

The rules `task-flow` and, in this tree, `task-delivery-loop` say they are loaded as the first action
of work. No check holds this:

- The default gate map demands `task-flow` on an edit of a task folder.
- This tree's map adds `task-delivery-loop` there, on an epic plan, and on the commands of a branch,
  a task, a push and a PR.
- A read, a question to the owner, a role and a call of the flow script pass with no rule.

The local session journals of the week before 2026-12-05, 181 sessions:

- the start output went to a file in 171;
- `task-flow` was loaded within the first three tool calls in 2 sessions, and never loaded in 96;
- `task-delivery-loop` was never loaded in 149;
- the median first load of `task-flow` is the 32nd call.

Two intake records of 2026-12-05 describe the cost. In the first, a session started from a handover
worked without the rules. In the second, a session lost the order of the work and asked the owner
what to do next.

## Terminology

- **The start output** — the one joined answer of the start event that the dispatcher gives the
  host.
- **The ceiling of a start hook** — the declared length in characters that one start hook's answer
  keeps within.
- **The start limit** — the per-answer limit of the host, measured, less a declared margin. The
  ceilings of the start hooks add up within it.
- **The order line** — the first line of the start output. It orders loading the start rules.
- **The start rules** — the rules the start requirement demands. The package names one, the rule of
  work conduct, `task-flow` under the name the tree gives it in `RT_TASK_FLOW_RULE`. A tree adds its
  own in `RT_START_RULES`, as this tree adds `task-delivery-loop`.
- **The start requirement** — the refusal of a tool call on a task branch while a start rule is
  missing from the record of loaded rules.
- **A task branch** — any branch of the tree other than its main branch.
- **The compaction instructions** — the answer of the handover hook before a compaction. The host
  passes it to the summary as instructions.

### What it is called in the interface

Not applicable: the session sees the start output, the summary and the refusal as text in its own
context. The owner sees them as the block at the start of the session.

## Rules

### Before compaction

- **The hook before compaction writes the handover as today and answers with the compaction
  instructions.** The instructions tell the summary to carry three things: the path of the handover,
  the state and the next step from it, and the order to load the start rules first. The summary is the
  first text the session reads after compaction, and it holds only what it was told to keep.
- **The compaction instructions start with the order to load the start rules, and keep within their
  own ceiling.** The host cuts an answer over 10 000 characters here without keeping it, and a cut
  takes the tail.
- **A manual compaction gets the same instructions as an automatic one.** A text the owner typed after
  `/compact` stays theirs: the hook's instructions are added to it, never replace it.
- **Under a running push set the instructions name the file outside the tree that holds the handover.**
  That file is where the handover went, and the progress does not hold it.
- **On the event before compaction the dispatcher keeps plain answers as plain text.** Joined into
  the system message, the instructions would reach the session and miss the summary. This holds with
  any number of branches on the event.
- **Whether the host's summary follows the instructions is a live measurement of the plan, for an
  automatic and a manual compaction apart.** No suite has a host that writes a summary. Where the
  host ignores them, the line in `CLAUDE.md` and the start output still carry the order.

### The start output

- **The start output keeps within the start limit at every launch.** The progress and the handover
  grow during the work, so every start hook measures itself at every launch, not only in a suite.
- **Every start part has a declared ceiling.** The ceilings, the separators between the answers and
  the reserve for the dispatcher's own start lines add up to no more than the start limit. A check of
  the package refuses a sum that passes it, and names the sum and the limit. A tree that skips a start
  hook in `skip` only frees its share.
- **A tree setting that lowers the start limit below the sum is refused by the same check.** A limit
  below the sum lets the joined string pass the host's limit again.
- **A start part over its ceiling gives its long part as a path.** The section "Where we stand" alone
  is given by its beginning, see below.
- **The start output goes in this order: the order line, "Where we stand", the handover, the map of
  the turn, then the index of the laws, the line of the main branch run, the glossary reference and
  the rest.** What answers "what to do now" stands in the head.
- **Every start hook declares its place in its header, and the dispatcher orders the start branches by
  it.** Branches with the same place follow by file name sorted by bytes, and a hook with no declared
  place goes after every hook that has one.
- **Every start hook answers as an object with a context field.** The dispatcher joins a plain-text
  answer after every object, whatever its place.
- **The order line is printed by a start hook of its own, with the first place.**
- **The order line names the start rules the tree lays out.** In a tree with no start rule laid out
  the hook prints nothing.
- **On a task branch the order line says the first call is refused until the start rules are loaded.
  On the main branch it says they are loaded when work starts.**
- **The section "Where we stand" of the progress arrives whole within its ceiling.** It is found under
  `## Where we stand` and `## Где стоим`.
- **Over its ceiling the section arrives as its beginning, its path and the line "read the rest from
  the file".** The beginning is cut at the end of a line. The owner chose a ceiling with the most
  important first over a section always whole.
- **A progress with no such section gets one line saying so, with the path of the progress.** A state
  the hook invents is worse than a missing one.
- **The handover arrives as text when it fits its ceiling, and as its path over it.** Text keeps the
  `work-conduct` article "What the previous session handed over arrives in the new session by itself".
  A path keeps the limit and still arrives by itself.
- **Where the handover stands in two places, one is given: the file written under a push set, and
  otherwise the section of the progress.** This is the choice `turn-entry` already makes for the
  fresher handover.
- **A fault of the record of loaded rules since the last start is named by one line of the start
  output.** The start requirement let the call pass, and the session learns why.
- **The plan, the whole progress and the grill arrive as paths.** The size threshold of 40 000 bytes,
  with the first 60 lines of the plan and the last 40 of the progress, is removed.
- **A task branch without its folder gets its block, and the list of other task folders in it is
  bounded.** The list stops at a declared count and names how many more there are. The block of work
  that is closing is short and stays as it is.
- **The map of the turn arrives whole.** Its own declared limit holds it within its ceiling.
- **The glossary arrives as its path, its "Not written here" section and the path of its Russian
  names sections.** The section keeps a banned word out of a reply. The Russian names are read from
  the file before a text to the owner.
- **The section is found under `## Not written here` and `## Так не пишем`.** These are the two
  headings the glossary check of the package reads. A glossary without it arrives as its paths alone.
- **An index of the laws over its ceiling arrives as the path of the directory of the laws.**

### The limit

- **The per-answer limit is measured on the host by a probe start hook in Cyrillic text.** The
  measured limit is the longest answer the host puts into the context whole. Characters and bytes
  differ for Cyrillic, and a probe in Latin cannot tell which of the two the host counts. The plan
  names the host version measured.
- **The margin and the measured limit stand in the package as numbers next to each other.** A tree
  changes the start limit by a setting, not by an edit of the package.

### The tree's own line

- **The root `CLAUDE.md` of this tree carries one line ordering the start rules to be loaded first,
  by the rules tool, in one message.** The host reads that file from the disk again after every
  compaction. The line is the one text about the order that survives a broken hook.
- **The package documents the line in the pattern `agent-kit-extend` and writes no `CLAUDE.md` of a
  tree.** The file belongs to the tree.

### The start requirement

- **On a task branch the gate refuses any tool call while a start rule is missing from the record.**
  That covers a read, a search, a question to the owner, a role, a call of the flow script, an edit
  and a command. A requirement on edits alone lets the session read, ask and plan for thirty calls
  before it loads the order of the work.
- **The refusal names the missing start rules and says to load them by the rules tool in one message
  with nothing else, then repeat the call.** Every other call in the same message is refused too. The
  host shows the reason of a refusal to the session on any tool.
- **With one start rule loaded the refusal names only the other.**
- **The start refusal comes before the delivery of an area.** An edit refused for the start rules gets
  its area rules delivered when it is repeated.
- **Some calls are never refused by the start requirement.** Each of them either loads the rules or
  saves the work:
  - a load of a rule by the rules tool;
  - a read of the `SKILL.md` of a start rule by the read tool, which is recorded as a load;
  - the take-down tools: `TaskStop`, `KillShell`, `KillBash`, `CronDelete`, `CronList`,
    `ToolSearch` and `TaskOutput`;
  - a write of the progress or of the handover of the current branch.
- **The take-down list is one shared function, read by the start requirement and by the hook of the
  stop of the owner.** Under a stop of the owner the session must be able to take its background
  down, and two lists diverge at the first tool added to one of them.
- **A call that carries `agent_id` is not judged.** A role takes its task from the main session and
  does not run the task.
- **A call with no session id is not judged.** There is no record to read, and a refusal there could
  never be lifted. An edit with no session id is still refused by the gate.
- **A missing record means no rule is loaded.**
- **Where the record cannot be written the start requirement lets the call pass, and names the fault.**
  The observations get `start unrecorded`, and the next start output gets one line about it. A load
  that is never recorded would be refused forever, and a silent pass hides that the requirement is off.
- **Whether the record can be written is checked on every call.** A space freed in the middle of a
  session brings the requirement back at the next call.
- **After compaction or clearing the start requirement refuses the first call again.** The re-arming
  removes the record, and the text of the rules left the context with it. A launch with a new session
  id starts with no record, and a resume with the same id keeps it.
- **The re-arming line names the start rules first.**
- **The package names the rule of work conduct as the start rule, `RT_TASK_FLOW_RULE` with the
  default `task-flow`.** A tree adds its own in `RT_START_RULES`, rule names split by spaces. A rule
  name of the tree in the code of the package would break the boundary of the package.
- **`RT_START_RULES`, `RT_TASK_FLOW_RULE` and `RT_MAIN_BRANCH` have one declared source, the `env`
  section of `.claude/settings.json`.** The gate, the hook of the order line and the tree profile read
  them from the environment, and none of them loads the gate maps for it; the maps and the profile
  weigh about 100 KB together. A second declaration of the same name in the profile is the second
  source that diverges.
- **A value in `.claude/settings.local.json` overrides the shared one on that machine, and a change
  takes effect from the next session.** The host reads the environment when a session starts.
- **A start rule the tree does not lay out is not demanded.**
- **The gate is called on every tool, and a call that needs nothing more ends before the maps.** A
  tool outside the kinds of an area ends after the start check. A call of an area goes on as before.
  The declaration of the gate's event names every tool. The narrow sample of today let a read pass the
  gate unseen.
- **The main branch is found by one function of the facts, the order `git-guard-main.sh` uses.** The
  order is `RT_MAIN_BRANCH` from the declared source, then `rt_fact_default_branch`, then `origin/main`,
  then `origin/master`, and last `main`. The chain is inline in that guard today. Two guards that call
  different branches main judge one session two ways.
- **Off a task branch the start requirement refuses nothing.** On the main branch the session answers
  a question, reports the status, sorts the intake or drafts a grill. None of these is work on a task
  yet, and the grill and a draft folder already demand `task-flow` by their area.
- **The branch judged is that of the copy the call runs in.** That is the copy of `cwd` of the input,
  and with no `cwd` the copy of `CLAUDE_PROJECT_DIR`.
- **Where the gate cannot read the branch the start requirement refuses nothing.** This covers a call
  outside a repository and a detached head.
- **A start refusal is written as `gate-deny` with the reason `start`.** Counted as `none`, it would
  read as a refusal of an area nobody can name.
- **The guard of a session started from a handover reads the record of the gate alone.** The
  transcript keeps a load from before a compaction, so the guard lets an edit pass after the text of
  the rule left the window. The shortcut through a deliverable rule counts a rule nobody delivered.
- **A tree that does not lay out the gate gets no start requirement.** The order line and the line of
  its `CLAUDE.md` still stand.

## What is out of scope

- The other intake records of the same week: each goes through its own triage.
- An edit of the rule `task-flow-owner`: the owner took it out of this work.
- The text of the start rules: what they say is not changed here, only when they arrive.
- The content of the summary of a compaction beyond the instructions: the host writes it.
- A tree whose record of the dispatcher on the tool call event was narrowed by a `matcher` by hand.
  The layout writes that record without one, and such a tree gets the start requirement only on the
  tools it kept.

## Contract

The surface is three events of the agent: before compaction, the start, and a tool call. The first
two answer with text. The tool call answers with a pass or a refusal.

| What happened                                            | How it ends      | What the session gets                               |
| -------------------------------------------------------- | ---------------- | --------------------------------------------------- |
| a compaction                                             | the handover set | the instructions passed to the summary              |
| a tool on a task branch, a start rule missing            | the call refused | the missing rules, to load alone in one message     |
| a load, a read of a start rule, a take-down, a progress write | a pass      | nothing from the start requirement                  |
| main branch, a role, no session id                       | a pass           | nothing from the start requirement                  |
| a record that cannot be written                          | a pass           | a fault line in the observations and the next start |
| a part of a start hook over its ceiling                  | the part by path | the path of the part                                |
| "Where we stand" over its ceiling                        | its beginning    | the beginning, the path, "read the rest from the file" |

### Refusal codes

Not applicable: the gate refuses a call before it is carried out, and such a refusal has no command
exit code. The start hooks and the hook before compaction refuse nothing.

## Data

No data of its own. The start requirement reads and writes the record of loaded rules the gate keeps
per session id. The start hooks read the files they read today.

## Screens and states

There are no screens. The states of a session start:

| State                                         | What the session gets                                                 |
| --------------------------------------------- | --------------------------------------------------------------------- |
| task branch, output within the limit          | the order line, "Where we stand", the handover, the map, the rest     |
| task branch, the handover over its ceiling    | the same, with the handover as its path                               |
| task branch, the first tool call              | a refusal naming the start rules                                      |
| after compaction on a task branch             | the summary with the order, the start output, the first call refused  |
| main branch                                   | the order line first; no refusal                                      |

## Cross-cutting requirements

### Locales

The start output, the instructions and the refusal are in the language of the rules layer. The
sections of the progress and of the glossary are found under their English and Russian headings.

### SEO

Not applicable: nothing is given outward.

### Mobile layout

Not applicable: there is no markup.

### Several objects

Every working copy has its own branch, and the branch judged is that of the copy the call runs in.
The record is per session id and is shared by no two sessions.

## Decisions

- **The glossary is given by reference.** The owner chose "Давать ссылкой". Rejected: printing it whole
  at the end. The output still crosses the limit, and the glossary is then the part lost in the file.
- **Any first call on a task branch is judged.** The owner chose "На любом первом вызове". Rejected:
  questions, roles and the flow script alone.
- **The gate refuses and names the rules.** The owner chose the direction with the line in
  `CLAUDE.md`, and that answer cancels the earlier delivery into the first call. Rejected: the
  delivery. It added a second way for a rule to count as loaded, and the session never made the load
  the rules ask for.
- **The handover is written right before the automatic compaction, and the start rules and the
  handover are given right after it.** The owner said so. Rejected: the handover always as a path,
  which needs an edit of the law.
- **The root `CLAUDE.md` carries the order line.** The owner chose "Да, с строкой в CLAUDE.md".
- **The start hooks stay several, joined into one string, each under a ceiling, in declared places.**
  Rejected: one hook that prints every part. It moves the articles of four specs and their scenarios
  into one hook. Rejected too: a settings record per start hook to get a limit each. The host runs
  such hooks side by side, so nothing keeps the order line first, and the dispatcher's probes and
  limits are lost. Rejected too: the order by file names. The wanted order matches no sorting of the
  present names, and renaming package hooks breaks every tree's `skip`.
- **"Where we stand" has a ceiling, and its beginning comes first.** The owner chose "Потолок и путь,
  самое важное первым". Rejected: always whole, which lets one section push the whole start output
  into the host's file.
- **The take-down list, the single source of the three names and the fault line of the record.**
  These were assumed in the grill after the third review.
- **Roles, the main branch and a task branch as any branch but main.** These were assumed in the grill
  after the first review and stand.
- **The law is not edited.** `work-conduct` already requires the order of the work to arrive with the
  work. The miss is in the execution.

## Open questions

- `Q-1` — the per-answer limit of the host as a number, and whether it counts characters or bytes.
  The plan measures it with the probe. The work assumes 10 000 characters.
- `Q-2` — the ceilings of the start parts, the reserve and the margin as numbers. The plan measures
  the answer of each start hook in this tree and declares them.
- `Q-4` — whether the host's summary follows the compaction instructions, automatic and manual apart.
  The plan measures it live. The work assumes it does; where it does not, the instructions stay and the
  order is carried by `CLAUDE.md` and the start output.
- `Q-3` — the heading of the Russian names sections in a glossary written in Russian. The package
  glossary calls them `## Russian names`. The work assumes a glossary without that heading gets no path
  to them.

## History of changes

- 2026-12-05 — fourth revision, after the third review by the role `spec-critic`. The start output
  order and the declared places of the start hooks; a ceiling for "Where we stand"; every start part
  under the sum check; the compaction instructions as plain text and a live measurement; the shared
  take-down list; one source of the three names; the fault line of an unwritable record.

- 2026-12-05 — third revision, after the second review by the role `spec-critic` and the owner's
  direction. The gate refuses. The hook before compaction instructs the summary. The handover is text
  within its ceiling. `CLAUDE.md` carries the order line. The start hooks keep ceilings in one joined
  string.
- 2026-12-05 — revised after the first review by the role `spec-critic`.
- 2026-12-05 — the agreement was written from the grill of the owner.
