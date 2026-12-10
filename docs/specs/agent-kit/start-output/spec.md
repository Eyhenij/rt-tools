# The start output and the compaction instructions

**Status:** in force · **Revision:** 2026-12-09 · **Scenario prefix:** `SC-AK`
**Depends on:** `dispatch` (the start hooks answer as one joined string), `turn-entry` (the handover
and the map of the turn), `rule-gate-start` (the start requirement the order line names)
**Laws:** `work-conduct`, `verifiability`
**Procedures:** none

A subdomain next to `turn-entry`. It says what the session reads first after a launch and after a
compaction: the instructions the summary gets, the order of the start output and the ceiling of
each of its parts.

## Why

The host puts a hook's answer into the context whole only up to 10 000 characters. Past it, the host
keeps the text in a file and shows the session a preview of 2 000 characters. The dispatcher joins
every start hook into one answer, and that answer held about 31 000 characters in this tree. The
glossary alone was 25 000 of them, printed whole and second. The session saw the index of the laws
and the head of the glossary. The map of the turn, the state of the task and the handover stayed in
the file, and nothing told the session to open it.

Compaction fires at half the window here. Before it, the hook of the handover wrote the handover and
said nothing to the summary. After it, the summary is what the session reads first, and the summary
did not know the order of the work.

The local session journals of the week before 2026-12-05, 181 sessions: the start output went to a
file in 171; `task-flow` was loaded within the first three tool calls in 2 sessions and never loaded
in 96; `task-delivery-loop` was never loaded in 149.

## Terminology

- **The start output** — the one joined answer of the start event that the dispatcher gives the
  host.
- **The ceiling of a start hook** — the declared length in characters that one start hook's answer
  keeps within.
- **The start limit** — the per-answer limit of the host, measured, less a declared margin. The
  ceilings of the start hooks add up within it.
- **The order line** — the first line of the start output. It says how the start rules come.
- **The start rules** — the rules the start requirement demands: the rule of work conduct and those
  a tree adds, see `rule-gate-start`.
- **The compaction instructions** — the answer of the handover hook before a compaction. The host
  passes it to the summary as instructions.

### What it is called in the interface

Not applicable: the session sees the start output and the summary as text in its own context. The
owner sees them as the block at the start of the session.

## Rules

### Before compaction

- **The hook before compaction writes the handover as before and answers with the compaction
  instructions.** The instructions tell the summary to carry three things: the line about the
  start rules, the path of the handover, the state and the next step. The summary is the first text
  the session reads after compaction, and it holds only what it was told to keep.
- **The compaction instructions open with the order line.** On the main branch, where nothing comes by
  itself, it orders the load. The host cuts an answer over its limit
  and takes the tail; the order stands where a cut never reaches it.
- **The state and the next step in the instructions are cut to 300 characters each.** That keeps the
  instructions short whatever the progress holds.
- **A manual compaction gets the same instructions as an automatic one.** A text the owner typed
  after `/compact` stays theirs: the host adds the instructions to it.
- **Under a running push set the instructions name the handover file outside the tree.** That file is
  where the handover went, and the progress does not hold it.
- **On the event before compaction the dispatcher joins the answers as plain text, the order line
  first.** Joined into the system message, the instructions would reach the session and miss the
  summary. This holds with any number of branches on the event.

### The limit and the ceilings

- **The start limit is 9 500 characters: the host limit of 10 000 less a margin of 500.** The host
  limit is per answer and counts characters, not bytes: the probe measured it on Cyrillic text.
- **Every start hook declares its place and its ceiling in its header.** The line is
  `# rt-start: <place> <ceiling>`; the declared values stand in the section "Data".
- **The ceilings, the separators between the parts and the reserve of the dispatcher add up within
  the start limit, and the layout refuses a sum past it.** The refusal names the sum and the limit,
  and nothing is laid out. A limit below the sum lets the joined string pass the host's limit again.
- **A start hook with no declared ceiling is refused by the same check.** Its share would be unknown,
  and the sum would hold nothing.
- **A tree lowers the start limit by its setting `startLimit` and cannot raise it.** A setting below
  the sum is refused like a sum past the limit; a setting above the start limit is refused too.
- **A tree that skips a start hook frees its share.** The sum counts the hooks the tree lays out.
- **The start output keeps within the start limit at every launch.** The progress and the handover
  grow during the work, so every start hook measures its part at every launch, not only in a suite.
- **A start part over its ceiling is given by the path of the file it lives in, never cut.** The line
  names the part, its ceiling and the path to read it whole from.

### The order of the parts

- **The start output goes in this order: the order line, "Where we stand", the handover, the map of
  the turn, the index of the laws, the re-arming line, the line of the main branch run, the glossary
  reference.** What answers "what to do now" stands in the head.
- **The dispatcher orders the start branches by their declared places, equal places by file name in
  byte order, and a branch with no place after every branch with one.** The order does not depend on
  the locale of the machine.
- **Every start answer reaches the host as an object with a context field, and a plain text keeps
  the place of its branch.** A plain text no longer slides after the objects.

### The order line

- **The order line is printed by a start hook of its own, at the first place.**
- **The order line names the start rules the tree lays out, and a tree that lays out none gets no
  line.**
- **On a task branch the order line says the start rules and those of the step come by themselves; on
  the main branch it says they are loaded when work starts.** The main branch is the one
  `rule-gate-start` names.
- **A record of loaded rules that could not be written is named by one line after the order line, at
  the next start.** The start requirement let the call pass, and the session learns why.

### The parts of the task

- **The section "Where we stand" of the progress arrives as text within the ceiling of its part.**
  It is found under `## Where we stand` and `## Где стоим`.
- **Over the ceiling the section arrives as the path of the progress, not as its beginning.** A
  beginning cut at a line reads as the whole state, and the step that was cut is lost silently.
- **A progress with no such section gets the paths alone.** A state the hook invents is worse than a
  missing one.
- **The plan, the whole progress and the grill arrive as paths.** The size threshold of 40 000 bytes,
  with the first 60 lines of the plan and the last 40 of the progress, is removed.
- **A task branch without its folder gets the list of other task folders bounded at five, with the
  count of the rest.**
- **The handover arrives as text within its own ceiling, and as its path over it.** Text keeps the
  `work-conduct` article "What the previous session handed over arrives in the new session by
  itself". A path keeps the limit and still arrives by itself.
- **The ceiling of the handover is 4 500 characters, set by `RT_START_HANDOFF`.** The largest
  handover section in 165 versions of the progress files held 3 866 characters.
- **Of two handovers the file written under a push set is given.** This is the choice `turn-entry`
  already makes for the fresher handover.
- **The map of the turn arrives as text within the rest of the ceiling of its hook, and as its path
  over it.** The handover takes its share first.
- **A tree lowers the ceiling of the map by `RT_START_MAP`; zero gives the map as its path.** The
  rest of the ceiling stays the upper bound; an empty or non-numeric value is no setting. The map
  names what a turn ends with, and a tree that keeps its entry short reads it from the file.

### The laws and the glossary

- **The glossary arrives as its path and its section "Not written here", the section within the
  ceiling of its part and by path over it.** The section keeps a banned word out of a reply; the rest
  of the glossary is read from the file before a text it may touch.
- **The section is found under `## Not written here` and `## Так не пишем`.** These are the two
  headings the glossary check of the package reads.
- **A glossary without the section arrives as its path alone.**
- **An index of the laws over its ceiling arrives as the path of the directory of the laws.**

### The tree's own line

- **The root `CLAUDE.md` of this tree opens with the line that the start rules come by themselves on a
  task branch.** The host reads that file from the disk again after every
  compaction. The line is the one text about the order that survives a broken hook.
- **The package documents the line in the pattern `agent-kit-extend` and writes no `CLAUDE.md` of a
  tree.** The file belongs to the tree.

## What is out of scope

- The start requirement itself: the subdomain `rule-gate-start`.
- The content of the summary of a compaction beyond the instructions: the host writes it.
- The text of the start rules: what they say is not changed here, only when they arrive.

## Contract

The surface is two events of the agent: before compaction and the start. Both answer with text and
refuse nothing.

| What happened                              | How it ends            | What the session gets                                 |
| ------------------------------------------ | ---------------------- | ----------------------------------------------------- |
| a compaction, automatic or manual          | the handover is set    | the instructions passed to the summary                |
| a launch on a task branch                  | the start output       | the order line, "Where we stand", the handover, the rest |
| a launch on the main branch                | the start output       | the order line saying the rules load when work starts |
| a part of a start hook over its ceiling    | the part by path       | the name of the part, its ceiling and its path        |
| a sum of ceilings past the start limit     | the layout refused     | the sum and the limit                                 |

### Refusal codes

Not applicable: the start hooks and the hook before compaction refuse nothing. The layout refuses
by its exit code, as the subdomain `layout` describes.

## Data

No data of its own. The declared places and ceilings of the start hooks, in characters:

| Start hook               | Place | Ceiling | Part                                                   |
| ------------------------ | ----- | ------- | ------------------------------------------------------ |
| `start-order.sh`         | 10    | 500     | the order line and the line of an unwritten record     |
| `task-context-load.sh`   | 20    | 1000    | the paths of the task and "Where we stand"             |
| `turn-entry-load.sh`     | 30    | 5400    | the handover, 4 500 by default, and the map in the rest |
| `constitution-index.sh`  | 40    | 200     | the index of the laws or the path of their directory   |
| `skill-gate-rearm.sh`    | 45    | 600     | the re-arming line, after a compaction or a clearing   |
| `main-run-context.sh`    | 50    | 400     | the line of the main branch run                        |
| `glossary-load.sh`       | 60    | 1000    | the glossary path and its section "Not written here"   |
| `metric-send-start.sh`   | 80    | 0       | nothing: it sends the metric and prints nothing        |

The sum is 9 100, with 7 separators of 2 characters and the dispatcher reserve of 300: 9 414 against
the start limit of 9 500.

## Screens and states

There are no screens. The states of a session start:

| State                                      | What the session gets                                                |
| ------------------------------------------ | -------------------------------------------------------------------- |
| task branch, output within the limit       | the order line, "Where we stand", the handover, the map, the rest    |
| task branch, the handover over its ceiling | the same, with the handover as its path                              |
| after compaction on a task branch          | the summary with the line, then the start output                     |
| main branch                                | the order line first, saying the rules load when work starts         |

## Cross-cutting requirements

### Locales

The start output and the instructions are in the language of the rules layer. The sections of the
progress and of the glossary are found under their English and Russian headings.

### SEO

Not applicable: nothing is given outward.

### Mobile layout

Not applicable: there is no markup.

### Several objects

Every working copy has its own branch, progress and handover; the start output of a copy reads only
its own.

## Decisions

- **The glossary is given by reference.** The owner chose "Давать ссылкой". Rejected: printing it whole
  at the end. The output still crosses the limit, and the glossary is then the part lost in the file.
- **The map of the turn and the glossary are within their ceilings as text and over them by path,
  not whole.** Rejected: the map always whole. Its own limit is in bytes, and a map that grows past
  the rest of its hook's ceiling would push the joined output past the host limit.
- **The handover comes right after "Where we stand".** Rejected: the map first. The handover names
  the next step of this branch, and the map names the order of any work.
- **"Where we stand" over its ceiling is given by path, not by its beginning.** Rejected: a beginning
  cut at a line with the line "read the rest from the file". The parts measured in this tree keep the
  section within 1 000 characters, and a cut state read as whole costs more than one read of a file.
- **The start hooks stay several, joined into one string, each under a ceiling, in declared places.**
  Rejected: one hook that prints every part. It moves the articles of four specs and their scenarios
  into one hook. Rejected too: a settings record per start hook to get a limit each. The host runs
  such hooks side by side, so nothing keeps the order line first. Rejected too: the order by file
  names. The wanted order matches no sorting of the present names, and renaming package hooks breaks
  every tree's `skip`.
- **The per-answer limit was measured on the host by a probe start hook in Cyrillic text.** Host
  version 2.1.325: 10 000 characters, 19 980 bytes, arrived whole, and 10 001 went to the file. Two
  hooks of 6 000 characters each arrived whole side by side, so the limit is per answer. Closes the
  agreement's `Q-1` and `Q-2`.
- **The host's summary follows the compaction instructions.** Measured live: the summary after a
  compaction with the instructions opened with the order line and named the progress. Closes the
  agreement's `Q-4`.
- **The root `CLAUDE.md` carries the order line.** The owner chose "Да, с строкой в CLAUDE.md".

## Open questions

None.

## History of changes

- 2026-12-10 — the order line, the compaction instructions and the line of `CLAUDE.md` say the start
  rules come by themselves (RT-4116).
- 2026-12-09 — a tree lowers the ceiling of the map by `RT_START_MAP`, zero gives its path,
  scenarios SC-AK-2576…2578 (RT-4115, epic RT-4054).

- 2026-12-06 — merged from the agreement `start-context-rules-load` of RT-3965, scenario numbers
  SC-AK-2331…2339 moved to SC-AK-2391…2399, the main branch had issued them; the decisions of the plan replace the agreement where they differ: the map of the turn
  and the glossary within their ceilings, "Where we stand" by path over its ceiling, the ceilings by
  number.
- 2026-12-05 — the agreement was written from the grill of the owner and revised after three reviews
  by the role `spec-critic`.
