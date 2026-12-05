# Scenarios — the start rules arrive first

The identifier goes at the start of the test title, followed by a dash. The numbers are issued in the
shared numbering of the domain and do not change after the merge. The scenarios of the compaction
and of the start output go to the new subdomain `start-output`, and those of the start requirement to
the new subdomain `rule-gate-start`. A scenario about the joined start output, or about a gate called on any tool, is
checked through the dispatcher with the real hooks, not on one hook alone.

## Before compaction

### SC-AK-2331 — the hook before compaction instructs the summary

Given a task branch whose progress holds the section "Where we stand" with a next step
When the context is compacted automatically
Then the handover is written as before, and the answer of the hook tells the summary to carry the
path of the handover, the state, the next step and the order to load the start rules first

### SC-AK-2332 — the instructions open with the order and keep within their ceiling

Given a task branch with a long section "Where we stand"
When the context is compacted
Then the first line of the instructions is the order to load the start rules, and the instructions
are shorter than their ceiling

### SC-AK-2333 — a manual compaction gets the same instructions

Given a task branch
When the context is compacted by hand
Then the answer of the hook holds the same instructions as for an automatic compaction

### SC-AK-2385 — with two branches before compaction the instructions stay plain text

Given two hooks declared on the event before compaction, each answering with plain text
When the dispatcher joins their answers
Then the joined answer is plain text that opens with the order to load the start rules, and holds no
system message

### SC-AK-2386 — the summary carries the order, after an automatic and after a manual compaction

Given a task branch and the hook before compaction laid out
When a live session is compacted automatically, and another by `/compact` with a text of the owner
Then each summary names the handover path and the order to load the start rules, and the second still
holds what the owner's text asked for

Not covered: confirmed by a live session on the host, not by a run — a suite has no host that writes
a summary.

### SC-AK-2334 — under a push set the instructions name the file outside the tree

Given a running push set of the copy
When the context is compacted
Then the instructions name the handover file outside the tree, not the progress

## The start output

### SC-AK-2335 — the order line names the start rules of the tree first

Given a tree whose `RT_START_RULES` names `task-delivery-loop`, on a task branch
When the session is launched by any of the four launches
Then the first line of the joined start output names `task-flow` and `task-delivery-loop` and says
the first call is refused until they are loaded

### SC-AK-2336 — a tree that adds no start rule gets `task-flow` alone

Given a tree with no `RT_START_RULES`
When the session is launched
Then the first line of the joined start output names `task-flow` and no other rule

### SC-AK-2337 — a tree with no start rule laid out gets no order line

Given a tree that lays out neither the rule of work conduct nor a rule of `RT_START_RULES`
When the session is launched
Then the joined start output holds no order line

### SC-AK-2338 — on the main branch the order line says the rules are loaded when work starts

Given the main branch of a tree
When the session is launched
Then the first line of the joined start output names the start rules and says they are loaded when
work starts

### SC-AK-2339 — the joined start output keeps within the start limit

Given a task branch whose plan, progress, handover and glossary together exceed the start limit
many times
When the dispatcher joins the answers of the start event
Then the joined string is shorter than the start limit

### SC-AK-2340 — the start limit is below what the host puts into the context whole

Given the start limit and a start hook that prints that many characters of Cyrillic text
When a live session is started on the host version the plan names
Then the answer stands in the context whole, and the host keeps no file of it

Not covered: confirmed by a live session on the host, not by a run — a suite has no host to start.

### SC-AK-2341 — ceilings that pass the limit are refused by the check

Given declared ceilings of the start hooks whose sum with the margin passes the measured limit
When the check of the package runs
Then it refuses and names the sum and the limit

### SC-AK-2342 — a skipped start hook frees its share

Given a tree that skips the glossary hook in `skip`
When the session is launched
Then the joined start output has no glossary part, and every other part is as in a tree without the
skip

### SC-AK-2343 — a handover within its ceiling arrives as text

Given a handover section of the progress shorter than the ceiling of the handover
When the session is launched
Then the text of the handover stands in the start output whole

### SC-AK-2344 — a handover over its ceiling arrives as its path

Given a handover section of the progress longer than the ceiling of the handover
When the session is launched
Then the start output names the progress and its handover section by path, and no line of the
handover text is in it

### SC-AK-2345 — of two handovers the one written under a push set is given

Given a handover section in the progress and a file of the branch written under a push set
When the session is launched
Then the start output gives the file, and the section is not given

### SC-AK-2346 — the section "Where we stand" arrives whole

Given a progress whose state stands under `## Where we stand`
When the session is launched
Then the text of that section stands in the start output whole

### SC-AK-2347 — the section is found under its Russian heading

Given a progress whose state stands under `## Где стоим`
When the session is launched
Then the text of that section stands in the start output whole

### SC-AK-2348 — a progress without the section gets a line and the path

Given a progress with neither `## Where we stand` nor `## Где стоим`
When the session is launched
Then the start output holds one line saying the section is missing, with the path of the progress

### SC-AK-2349 — a section over its ceiling arrives as its beginning and its path

Given a section "Where we stand" longer than its ceiling
When the session is launched
Then the start output holds the beginning of the section cut at the end of a line, the path of the
progress and the line "read the rest from the file", and the joined output keeps within the start
limit

### SC-AK-2350 — the plan, the whole progress and the grill arrive as paths

Given a task branch whose plan and progress together pass 40 000 bytes
When the session is launched
Then the start output names the plan, the progress and the grill by path, and holds no line of the
plan and no line of the progress outside its section "Where we stand"

### SC-AK-2351 — the list of other task folders is bounded

Given a task branch without its folder, and more task folders in the tasks directory than the
declared count
When the session is launched
Then the block lists the declared count of folders and names how many more there are

### SC-AK-2352 — the map of the turn arrives whole

Given the laid-out map of the turn and a task branch with a long progress
When the session is launched
Then the map stands in the start output whole

### SC-AK-2353 — the glossary arrives as its paths and its "Not written here" section

Given a glossary with a "Not written here" section and a Russian names section among others
When the session is launched
Then the start output holds the path of the glossary, the text of that section and the path of the
Russian names section, and no line of any other section

### SC-AK-2354 — the section of the glossary is found under its Russian heading

Given a glossary whose section is headed `## Так не пишем`
When the session is launched
Then the start output holds the text of that section

### SC-AK-2355 — a glossary without the section arrives as its paths alone

Given a glossary with neither `## Not written here` nor `## Так не пишем`
When the session is launched
Then the start output holds the path of the glossary and no line of its text

### SC-AK-2356 — an index of the laws over its ceiling arrives as the path of the directory

Given a directory of laws whose index is longer than its ceiling
When the session is launched
Then the start output names the directory of the laws by path and lists no law

### SC-AK-2357 — the root `CLAUDE.md` of this tree carries the order line

Given the root `CLAUDE.md` of this tree and the pattern `agent-kit-extend`
When the tree check reads them
Then the file holds the line ordering the start rules loaded first by the rules tool in one message,
and the pattern shows that line as a tree addition

### SC-AK-2380 — the parts of the start output go in the declared order

Given a task branch with a folder, a handover, the map, the laws, a main branch run and a glossary
When the dispatcher joins the answers of the real start hooks
Then the joined context goes: the order line, "Where we stand", the handover, the map, the index of
the laws, the line of the main branch run, the glossary reference

### SC-AK-2381 — every start hook answers as an object with a context field

Given every laid-out start hook
When each is called on the start event
Then each answer parses as an object with a context field, or is empty

### SC-AK-2382 — the order of the start branches does not depend on the locale

Given two start hooks with the same declared place and a machine locale that sorts names otherwise
than by bytes
When the dispatcher joins the answers of the start event
Then the two answers go in the byte order of their file names

### SC-AK-2383 — the sum counts the separators and the reserve of the dispatcher

Given declared ceilings that fit the start limit alone, and do not fit with the separators and the
reserve for the dispatcher's own lines
When the check of the package runs
Then it refuses and names the sum with both and the limit

### SC-AK-2384 — a tree setting below the sum is refused

Given a tree that lowers the start limit by its setting below the sum of the ceilings
When the check of the package runs
Then it refuses and names the setting, the sum and the limit

## The start requirement

### SC-AK-2358 — the first read on a task branch is refused and names both start rules

Given a task branch, a tree whose `RT_START_RULES` names `task-delivery-loop`, and a session with no
record of loaded rules
When the session calls the read tool through the dispatcher
Then the call is refused, and the reason names `task-flow` and `task-delivery-loop` and says to load
them by the rules tool in one message with nothing else

### SC-AK-2359 — a question, a role and the flow script are refused the same

Given a task branch and a session with no start rule in the record
When the session asks the owner, starts a role or calls the flow script
Then each call is refused with the same reason as a read

### SC-AK-2360 — with one start rule loaded the refusal names only the other

Given a task branch and a session with `task-flow` in the record and not `task-delivery-loop`
When the session calls any tool other than a load
Then the refusal names `task-delivery-loop` alone

### SC-AK-2361 — an edit is refused for the start rules before its area is delivered

Given a task branch, a session with no start rule in the record, and an edit whose area rule is not
loaded
When the session makes the edit, loads the start rules, and makes the edit again
Then the first edit is refused naming the start rules with no area rule delivered, and the second
passes with the area rule delivered

### SC-AK-2362 — a load of a start rule passes

Given a task branch and a session with no start rule in the record
When the session loads `task-flow` by the rules tool, or reads its `SKILL.md` by the read tool
Then the call passes and `task-flow` stands in the record

### SC-AK-2363 — the take-down tools and the write of the progress pass

Given a task branch and a session with no start rule in the record
When the session calls `TaskStop`, `KillShell`, `KillBash`, `CronDelete`, `CronList`, `ToolSearch`
or `TaskOutput`, or writes the progress or the handover of the current branch
Then the start requirement refuses none of these calls

### SC-AK-2364 — a call of a role is not judged

Given a task branch and a tool call input that carries `agent_id`
When the role calls the read tool
Then the call passes, and the record of the main session is not touched

### SC-AK-2365 — a call with no session id is not judged

Given a task branch and a tool call input without a session id
When the session calls the read tool
Then the call passes

### SC-AK-2366 — a record that cannot be written lets the call pass and names the fault

Given a task branch and a directory of the record that cannot be written
When the session calls the read tool, and a new session is launched afterwards
Then the call passes, the observations hold `start unrecorded`, and the start output of the new
session holds one line about the fault

### SC-AK-2367 — after compaction the first call is refused again

Given a task branch and a session with every start rule in the record
When the context is compacted or cleared and the session calls any tool
Then the re-arming line named the start rules first, and the call is refused naming them

### SC-AK-2368 — a new session id starts with no record, and a resume keeps it

Given a session with every start rule in the record
When the session is resumed with the same id, and another is launched with a new id on the same
branch
Then the resumed session's first read passes, and the new session's first read is refused

### SC-AK-2369 — the tree adds its start rules by `RT_START_RULES`

Given a tree whose `RT_TASK_FLOW_RULE` names its own rule of work conduct and whose `RT_START_RULES`
names one more rule
When the session makes its first call on a task branch
Then the refusal names those two rules, and the gate maps and the tree profile were not loaded

### SC-AK-2370 — a start rule the tree does not lay out is not demanded

Given a tree whose `RT_START_RULES` names a rule that is not laid out
When the session makes its first call on a task branch with `task-flow` loaded
Then the call passes

### SC-AK-2371 — with every start rule loaded a read ends before the maps

Given a task branch, a session with every start rule in the record, and a gate map that fails when it
is loaded
When the session calls the read tool
Then the call passes, and the map was not loaded

### SC-AK-2372 — the dispatcher calls the gate on a tool outside its former sample

Given the laid-out gate whose event declaration names every tool
When the dispatcher handles a call of the search tool
Then the gate is called for it

### SC-AK-2373 — on the main branch the start requirement refuses nothing

Given the main branch and a session with no start rule in the record
When the session reads, searches, asks the owner or starts a role
Then no call is refused by the start requirement

### SC-AK-2374 — the main branch is the one the declared source names

Given a tree whose settings `env` names `master` as `RT_MAIN_BRANCH`, a session on `master`, and
another on an epic branch
When each session calls the read tool
Then the call on `master` passes, and the call on the epic branch is refused

### SC-AK-2375 — the branch of the copy the call runs in is judged

Given the main copy on the main branch and a working copy on a task branch
When a session of the main copy calls the read tool with `cwd` in the working copy
Then the call is refused

### SC-AK-2376 — a branch the gate cannot read refuses nothing

Given a directory outside a repository, or a detached head
When the session calls any tool with no start rule loaded
Then the call passes

### SC-AK-2377 — the start refusal is counted by its own reason

Given a session whose first call was refused by the start requirement
When the day count of the gate is taken
Then the refusal stands under the reason `start`, not under `none`

### SC-AK-2378 — the guard of a session from a handover reads the record alone

Given a session started from a handover that loaded `task-flow` by the rules tool, then was compacted
When the session edits a file
Then the guard of a session from a handover refuses the edit, though the transcript holds the load

### SC-AK-2379 — a tree without the gate gets no start requirement

Given a tree that skips the gate in `skip`
When the session makes its first call on a task branch
Then the call passes, and the order line still stood first in the start output

### SC-AK-2387 — the take-down list is one for the start requirement and the stop of the owner

Given a tool added to the shared take-down list
When the session calls it on a task branch with no start rule loaded, and under a stop of the owner
Then neither the start requirement nor the hook of the stop of the owner refuses it

### SC-AK-2388 — a record that becomes writable brings the requirement back

Given a task branch and a directory of the record that could not be written at the previous call
When the directory becomes writable and the session calls the read tool
Then the call is refused naming the start rules

### SC-AK-2389 — the three names are read from the declared source alone

Given `RT_START_RULES`, `RT_TASK_FLOW_RULE` and `RT_MAIN_BRANCH` in the settings `env`, and a gate map
and a tree profile that fail when they are loaded
When the hook of the order line runs and the gate judges a read on a task branch
Then both read the three names, and neither loaded the map or the profile

### SC-AK-2390 — a local setting overrides the shared one

Given `RT_START_RULES` in `.claude/settings.json` and another value in `.claude/settings.local.json`
When a new session makes its first call on a task branch
Then the refusal names the rules of the local value

Not covered: the host merges the two settings files into the environment, and a suite has no host to
start; confirmed by a live session.
