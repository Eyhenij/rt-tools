# Scenarios — the start output and the compaction instructions

The numbers continue the numbering of the package; nine of them moved from SC-AK-2331…2339 to SC-AK-2391…2399 when the agreement merged, because the main branch had issued the old ones. A
scenario about the joined start output is checked through the dispatcher with the real hooks, not on
one hook alone.

## Before compaction

### SC-AK-2391 — the hook before compaction instructs the summary

Given a task branch whose progress holds the section "Where we stand" with a next step
When the context is compacted automatically
Then the handover is written as before, and the answer of the hook tells the summary to carry the
order to load the start rules, the path of the handover, the state and the next step

Covered: `projects/agent-kit/tests/handoff-write.test.sh`.

### SC-AK-2392 — the instructions open with the order and keep short

Given a task branch with a long next step
When the context is compacted
Then the first line of the instructions says the start rules come by themselves, and on the main branch
that they are loaded by the rules tool, and the state and the next step are cut to 300 characters each

Covered: `projects/agent-kit/tests/handoff-write.test.sh`.

### SC-AK-2393 — a manual compaction gets the same instructions

Given a task branch
When the context is compacted by hand
Then the answer of the hook holds the same instructions as for an automatic compaction

Covered: `projects/agent-kit/tests/handoff-write.test.sh`.

### SC-AK-2394 — under a push set the instructions name the file outside the tree

Given a running push set of the copy
When the context is compacted
Then the instructions name the handover file outside the tree, not the progress

Covered: `projects/agent-kit/tests/handoff-write.test.sh`.

### SC-AK-2385 — with two branches before compaction the instructions stay plain text

Given two hooks declared on the event before compaction, each answering with plain text
When the dispatcher joins their answers
Then the joined answer is plain text that opens with the line about the start rules, and holds no
system message

Covered: `projects/agent-kit/tests/dispatch.test.sh`.

### SC-AK-2386 — the summary carries the order, after an automatic and after a manual compaction

Given a task branch and the hook before compaction laid out
When a live session is compacted automatically, and another by `/compact` with a text of the owner
Then each summary names the handover path and the order to load the start rules, and the second still
holds what the owner's text asked for

Not covered: confirmed by the live check of the plan's stage 12 on the host, not by a run — a suite
has no host that writes a summary.

## The limit and the ceilings

### SC-AK-2399 — the joined start output keeps within the start limit

Given a task branch whose plan, progress, handover and glossary together exceed the start limit
many times
When the dispatcher joins the answers of the start event
Then the joined string is shorter than the start limit

Covered: `projects/agent-kit/tests/start-output.test.sh`.

### SC-AK-2340 — the start limit is below what the host puts into the context whole

Given the start limit and a start hook that prints that many characters of Cyrillic text
When a live session is started on the host version the plan names
Then the answer stands in the context whole, and the host keeps no file of it

Not covered: confirmed by a live session on the host, not by a run — a suite has no host to start.

### SC-AK-2341 — ceilings that pass the limit are refused by the check

Given declared ceilings of the start hooks whose sum passes the start limit
When the layout runs
Then it refuses, writes nothing, and names the sum and the limit

Covered: `projects/agent-kit/src/lib/start-ceilings.spec.ts`.

### SC-AK-2383 — the sum counts the separators and the reserve of the dispatcher

Given declared ceilings that fit the start limit alone, and do not fit with the separators and the
reserve for the dispatcher's own lines
When the check of the package runs
Then it refuses and names the sum with both and the limit

Covered: `projects/agent-kit/src/lib/start-ceilings.spec.ts`.

### SC-AK-2384 — a tree setting below the sum is refused

Given a tree that lowers the start limit by its setting below the sum of the ceilings
When the check of the package runs
Then it refuses and names the setting, the sum and the limit

Covered: `projects/agent-kit/src/lib/start-ceilings.spec.ts`.

### SC-AK-2342 — a skipped start hook frees its share

Given a tree that skips the glossary hook in `skip`
When the session is launched
Then the joined start output has no glossary part, and every other part is as in a tree without the
skip

Not covered: the sum counts the hooks the layout collects, and no suite lays out a tree with a
skipped start hook.

## The order of the parts

### SC-AK-2380 — the parts of the start output go in the declared order

Given a task branch with a folder, a handover, the map, the laws, a main branch run and a glossary
When the dispatcher joins the answers of the real start hooks
Then the joined context goes: the order line, "Where we stand", the handover, the map, the index of
the laws, the line of the main branch run, the glossary reference

Covered: `projects/agent-kit/tests/start-output.test.sh`.

### SC-AK-2381 — every start hook answers as an object with a context field

Given every laid-out start hook
When each is called on the start event
Then each answer parses as an object with a context field, or is empty

Covered: `projects/agent-kit/tests/dispatch.test.sh`.

### SC-AK-2382 — the order of the start branches does not depend on the locale

Given two start hooks with the same declared place and a machine locale that sorts names otherwise
than by bytes
When the dispatcher joins the answers of the start event
Then the two answers go in the byte order of their file names

Covered: `projects/agent-kit/tests/dispatch.test.sh`.

## The order line

### SC-AK-2395 — the order line names the start rules of the tree first

Given a tree whose `RT_START_RULES` names `task-delivery-loop`, on a task branch
When the session is launched by any of the four launches
Then the first line of the joined start output names `task-flow` and `task-delivery-loop` and says
they come by themselves with the first call

Covered: `projects/agent-kit/tests/start-output.test.sh`.

### SC-AK-2396 — a tree that adds no start rule gets `task-flow` alone

Given a tree with no `RT_START_RULES`
When the session is launched
Then the first line of the joined start output names `task-flow` and no other rule

Covered: `projects/agent-kit/tests/start-output.test.sh`.

### SC-AK-2397 — a tree with no start rule laid out gets no order line

Given a tree that lays out neither the rule of work conduct nor a rule of `RT_START_RULES`
When the session is launched
Then the joined start output holds no order line

Covered: `projects/agent-kit/tests/start-output.test.sh`.

### SC-AK-2398 — on the main branch the order line says the rules are loaded when work starts

Given the main branch of a tree
When the session is launched
Then the first line of the joined start output names the start rules and says they are loaded when
work starts

Covered: `projects/agent-kit/tests/start-output.test.sh`.

## The parts of the task

### SC-AK-2343 — a handover within its ceiling arrives as text

Given a handover shorter than the ceiling of the handover
When the session is launched
Then the text of the handover stands in the start output whole, before the map

Covered: `projects/agent-kit/tests/turn-entry-load.test.sh`.

### SC-AK-2344 — a handover over its ceiling arrives as its path

Given a handover longer than the ceiling of the handover
When the session is launched
Then the start output names the handover by path, and no line of the handover text is in it

Covered: `projects/agent-kit/tests/turn-entry-load.test.sh`.

### SC-AK-2345 — of two handovers the one written under a push set is given

Given a handover section in the progress and a file of the branch written under a push set
When the session is launched
Then the start output gives the file, and the section is not given

Covered: `projects/agent-kit/tests/turn-entry-load.test.sh`, together with `SC-AK-2097` of
`turn-entry`.

### SC-AK-2346 — the section "Where we stand" arrives as text

Given a progress whose state stands under `## Where we stand`, shorter than the ceiling of its part
When the session is launched
Then the text of that section stands in the start output whole

Covered: `projects/agent-kit/tests/task-context-load.test.sh`, together with `SC-AK-909` of `guards`.

### SC-AK-2347 — the section is found under its Russian heading

Given a progress whose state stands under `## Где стоим`
When the session is launched
Then the text of that section stands in the start output whole

Covered: `projects/agent-kit/tests/task-context-load.test.sh`.

### SC-AK-2348 — a progress without the section gets the paths alone

Given a progress with neither `## Where we stand` nor `## Где стоим`
When the session is launched
Then the start output names the plan, the progress and the grill by path and holds no state

Not covered: no suite launches a progress without the section.

### SC-AK-2349 — a section over its ceiling arrives as the path of the progress

Given a section "Where we stand" longer than the room its part leaves
When the session is launched
Then the start output names the progress by path and its ceiling, holds no line of the section, and
the joined output keeps within the start limit

Covered: `projects/agent-kit/tests/task-context-load.test.sh`.

### SC-AK-2350 — the plan, the whole progress and the grill arrive as paths

Given a task branch whose plan and progress together pass 40 000 bytes
When the session is launched
Then the start output names the plan, the progress and the grill by path, and holds no line of the
plan and no line of the progress outside its section "Where we stand"

Covered: `projects/agent-kit/tests/task-context-load.test.sh`.

### SC-AK-2351 — the list of other task folders is bounded

Given a task branch without its folder, and more than five task folders in the tasks directory
When the session is launched
Then the block lists five folders and names how many more there are

Covered: `projects/agent-kit/tests/task-context-load.test.sh`.

### SC-AK-2352 — the map of the turn over the rest of its ceiling arrives as its path

Given the laid-out map of the turn longer than the rest of the ceiling of its hook
When the session is launched
Then the start output names the map by path and holds no line of it; a map within the rest arrives as
text

Covered: `projects/agent-kit/tests/turn-entry-load.test.sh`.

### SC-AK-2576 — `RT_START_MAP` of zero gives the map as its path

Given the tree sets `RT_START_MAP` to zero
When the session is launched
Then the start output names the map by path, holds no line of it, and the handover still arrives

Covered: `projects/agent-kit/tests/turn-entry-load.test.sh`.

### SC-AK-2577 — a number in `RT_START_MAP` is the ceiling of the map

Given the tree sets `RT_START_MAP` below the length of the map, or above the rest of the ceiling
When the session is launched
Then the map arrives as its path in the first case and as text in the second

Covered: `projects/agent-kit/tests/turn-entry-load.test.sh`.

### SC-AK-2578 — an empty or non-numeric `RT_START_MAP` is no setting

Given `RT_START_MAP` is empty or holds letters
When the session is launched
Then the map arrives as it does without the variable

Covered: `projects/agent-kit/tests/turn-entry-load.test.sh`.

## The laws and the glossary

### SC-AK-2353 — the glossary arrives as its path and its "Not written here" section

Given a glossary with a "Not written here" section among others
When the session is launched
Then the start output holds the path of the glossary and the text of that section, and no line of
any other section

Not covered: no suite calls the glossary hook on the start event.

### SC-AK-2354 — the section of the glossary is found under its Russian heading

Given a glossary whose section is headed `## Так не пишем`
When the session is launched
Then the start output holds the text of that section

Not covered: no suite calls the glossary hook on the start event.

### SC-AK-2355 — a glossary without the section arrives as its path alone

Given a glossary with neither `## Not written here` nor `## Так не пишем`
When the session is launched
Then the start output holds the path of the glossary and no line of its text

Not covered: no suite calls the glossary hook on the start event.

### SC-AK-2356 — an index of the laws over its ceiling arrives as the path of the directory

Given a directory of laws whose index is longer than its ceiling
When the session is launched
Then the start output names the directory of the laws by path and lists no law

Not covered: no suite launches a directory of laws whose index passes the ceiling.

## The tree's own line

### SC-AK-2357 — the root `CLAUDE.md` of this tree carries the order line

Given the root `CLAUDE.md` of this tree, its settings `env` and the pattern `agent-kit-extend`
When the tree check reads them
Then the first paragraph of the file names every start rule and says they come by themselves,
and the pattern names `RT_START_RULES` as where a tree adds its start rules

Covered: `tools/tests/start-order-line.test.sh`.
