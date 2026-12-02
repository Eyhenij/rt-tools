# Scenarios — the handover of a session and the entry into a new one

The identifier goes at the start of the test title, followed by a dash. The prefix is shared across
the domain, and the numbers were not recounted at the move into the subdomain: the number ties the
scenario to the test title.

### SC-AK-643 — the states written as a list the check reads

Given the map of the turn lists the states by rows of a list, not by rows of a table
When the check of the map compares it with the rule
Then the states are read: a list is a third cheaper than a table, and it is a lawful shape

Covered: `projects/agent-kit/tests/checks-turn-map.test.sh`.

### SC-AK-644 — the former shape as a table is read as before

Given the map of the turn lists the states as a table
When the check of the map compares it with the rule
Then the states are read: a tree that did not rewrite its map works as before

Covered: `projects/agent-kit/tests/checks-turn-map.test.sh`.

### SC-AK-645 — a state forgotten in the map is named by name

Given the rule declares a state that is not in the map
When the check of the map compares them both ways
Then the divergence names this state by name

Covered: `projects/agent-kit/tests/checks-turn-map.test.sh`.

### SC-AK-646 — the list of the patterns of the rule does not count as a state

Given the rule calls its patterns by rows of the same shape as the states of the map
When the check of the map reads the states of the rule
Then the patterns do not get into the states: a list is parsed only in the map

Covered: `projects/agent-kit/tests/checks-turn-map.test.sh`.

### SC-AK-436 — the handover of the past session arrives in the context after a squeeze

Given a handover written by the hook before the squeeze lies at the current branch
When the squeeze has ended and the session is launched anew
Then the text of the handover stands in the context of the session whole, and there is no need to
put it by hand

Covered: `projects/agent-kit/tests/turn-entry-load.test.sh`.

### SC-AK-437 — the handover is taken by the name of the current branch

Given records at three branches lie in the directory of handovers, and the current branch is one of
them
When the session is launched
Then the record of the current branch arrives in the context, and the two foreign ones do not arrive
at all

Covered: `projects/agent-kit/tests/turn-entry-load.test.sh`.

### SC-AK-438 — there is no handover, and the entry stays silent about it

Given no handover lies at the current branch
When the session is launched
Then there is not a line about the handover in the context, and the launch goes as before

Covered: `projects/agent-kit/tests/turn-entry-load.test.sh`.

### SC-AK-803 — the handover is taken from the progress of the work, and a file outside the tree is the fallback way

Given the branch has a task folder, and the section "The handover of the session" stands in its
progress of the work
When the session is launched
Then the section arrives in the context whole, the entry names its place, and the file outside the
tree is not read at all

Covered: `projects/agent-kit/tests/turn-entry-load.test.sh`.

### SC-AK-439 — the map of the turn arrives by the same launch as the handover

Given the resource of the map is laid out in the tree
When the session is launched after a squeeze
Then both parts of the entry stand in the context — the handover and the map — not one of them

Covered: `projects/agent-kit/tests/turn-entry-load.test.sh`.

### SC-AK-440 — the map names the mandatory action of every state

Given eleven states are declared in the rule of the conduct of work
When the map has arrived in the context
Then at every state its mandatory action is named, and not a single row is empty

Covered: `projects/agent-kit/tests/turn-entry-load.test.sh`.

### SC-AK-441 — the map names the ends of a turn

Given the map has arrived in the context
When the session looks in it for what a turn ends with
Then it finds the three ends — the end of the scenario, the stop word of the owner and the interrupt by Esc — and what each is confirmed by

Covered: `projects/agent-kit/tests/turn-entry-load.test.sh`.

### SC-AK-442 — the map is taken from the resource, not from the markup of the rule

Given the markup of the table of the states is rewritten in the laid-out rule of the conduct of work
When the session is launched
Then the map arrives as it was and whole: its text is taken from a resource of its own

Covered: `projects/agent-kit/tests/turn-entry-load.test.sh`.

### SC-AK-443 — the map is shorter than the declared limit

Given a limit of the size of the map is declared
When the map has arrived in the context
Then its size is less than the limit, and the check of the tree names both numbers

Covered: `projects/agent-kit/tests/turn-entry-load.test.sh`.

### SC-AK-444 — the entry is served at all four launches

Given the resource of the map is laid out and the handover at the branch lies there
When the session is launched by the first launch, by a resumption, after a squeeze and after a
clearing
Then both parts of the entry arrive in the context at each of the four, not only after a squeeze

Covered: `projects/agent-kit/tests/turn-entry-load.test.sh`.

### SC-AK-445 — an unreadable handover does not refuse the launch

Given the file of the handover at the current branch is not read
When the session is launched
Then the launch passes, the map is in the context, and there is not a line about the handover

Covered: `projects/agent-kit/tests/turn-entry-load.test.sh`.

### SC-AK-446 — a missing resource of the map does not refuse the launch

Given the resource of the map is not laid out in the tree
When the session is launched
Then the launch passes, the handover is in the context, and there is not a line about the map

Covered: `projects/agent-kit/tests/turn-entry-load.test.sh`.

### SC-AK-469 — the threshold of the squeeze is lower than the threshold of the stop by the margin and more

Given the tree declared both thresholds, and the declared margin stands between them
When the check of the thresholds is run
Then it passes and prints both shares as numbers

Covered: `projects/agent-kit/src/lib/thresholds.spec.ts`.

### SC-AK-470 — thresholds that coincided are refused

Given the threshold of the stop and the threshold of the squeeze are declared by one and the same
number
When the check of the thresholds is run
Then it refuses and names both sides by numbers

Covered: `projects/agent-kit/src/lib/thresholds.spec.ts`.

### SC-AK-471 — a threshold of the squeeze above the threshold of the stop is refused

Given the threshold of the squeeze is declared above the threshold of the stop
When the check of the thresholds is run
Then it refuses and says that the guard will fire before the squeeze

Covered: `projects/agent-kit/src/lib/thresholds.spec.ts`.

### SC-AK-472 — a margin smaller than the declared one is not enough

Given the thresholds are separated, but the distance between them is smaller than the declared margin
When the check of the thresholds is run
Then it refuses and names both the distance and the demanded margin

Covered: `projects/agent-kit/src/lib/thresholds.spec.ts`.

### SC-AK-473 — a tree without a declared squeeze gets no refusal

Given the threshold of the squeeze is not declared by the tree
When the check of the thresholds is run
Then it passes and stays silent about the margin

Covered: `projects/agent-kit/src/lib/thresholds.spec.ts`.

### SC-AK-474 — a tree without a declared window is not judged at all

Given the size of the window of the session is not declared by the tree
When the check of the thresholds is run
Then the section stays silent whole instead of turning red at the absence

Covered: `projects/agent-kit/src/lib/thresholds.spec.ts`.

### SC-AK-478 — the law names a filled window the end of a turn only without a squeeze

Given the exits of a turn are listed in the law of the conduct of work
When the article about a filled window is read
Then it says that the window ends a turn where there is no squeeze, and where one is declared the
turn goes on

Not covered: an article of a law is checked by reading — a machine has nothing to tell it from a
neighbouring one by.

### SC-AK-479 — the session passes the threshold of the window and does not drop the work

Given the session took a task and reached the threshold of the squeeze
When the threshold is passed
Then the context is squeezed, the handover is served as the entry, and the work is continued by the
same session without a remark of the owner

Not covered: it is confirmed by a live measurement of a session, not by a run — there is nothing to
run a session by.

### SC-AK-905 — the exits of a turn are read under both names

Given the map of the turn names the two ends of a turn by English names, and the rule declares the
same states
When the check of the map of the turn goes
Then it comes out even the same as at a map with Russian names of the ends

Covered: `projects/agent-kit/tests/checks-turn-map.test.sh`.

### SC-AK-1547 — a map that lists a former exit of a turn is refused

Given the map of the turn lists a question to the owner, a guard refusal, a filled window or
handed-over work as a bold item, under an English or a Russian name
When the check of the map of the turn goes
Then it refuses and names the former exit; the same words in a sentence of prose pass, and the map
of the package passes

Covered: `projects/agent-kit/tests/checks-turn-map.test.sh`.

### SC-AK-2082 — the handover goes into the new directory, and history does not see it

Given a repository whose profile names no directory of handovers
When the hook of the handover fires before a squeeze
Then the file lies in `.rt-handoff` of the project root, and the status of the repository names
nothing from that directory

Covered: `projects/agent-kit/tests/handoff-write.test.sh`.

### SC-AK-2083 — a handover left in the old directory arrives at the launch

Given the handover of the branch lies in `.claude/handoff`, and the new directory holds other files
only
When the session starts
Then the entry serves that handover and names the path it read

Covered: `projects/agent-kit/tests/turn-entry-load.test.sh`.

### SC-AK-2084 — the handover of the new directory wins

Given the handover of the branch lies in both directories
When the session starts
Then the entry serves the one of `.rt-handoff`

Covered: `projects/agent-kit/tests/turn-entry-load.test.sh`.

### SC-AK-2085 — a morning list of the old directory still holds the night

Given the only morning list lies in `.claude/handoff`, its boundary is ahead, and the new directory
holds no list
When a hook asks whether the night runs
Then the answer is night and names that list

Covered: `projects/agent-kit/tests/night-ask-guard.test.sh`.

### SC-AK-2086 — a directory named by the profile is the only one read

Given the profile names a directory of its own, and a list with a boundary ahead lies in
`.claude/handoff`
When a hook asks whether the night runs
Then the answer is day

Covered: `projects/agent-kit/tests/night-ask-guard.test.sh`.

### SC-AK-2087 — the start of a night writes its list into the new directory

Given a repository with no directory of handovers
When the call of the night runs with the words and the boundary of the owner
Then the list lies in `.rt-handoff`, and the status of the repository names nothing from it

Covered: `projects/agent-kit/tests/turn-exit-guard-night.test.sh`.

### SC-AK-2088 — a session past the stop threshold writes into either directory

Given the window is past the stop threshold, and the profile names no directory of handovers
When the session edits a file of `.rt-handoff` or of `.claude/handoff`
Then the guard of the window lets the call through

Covered: `projects/agent-kit/tests/window-fill-guard.test.sh`.

### SC-AK-2089 — the handover is written without the exam in either directory

Given a session that has not passed the exam
When it edits a file of `.rt-handoff` or of `.claude/handoff`
Then the guard of the exam lets the call through

Covered: `projects/agent-kit/tests/exam-guard.test.sh`.

### SC-AK-2090 — the call of the night carries a running list into the new directory

Given a morning list with a boundary ahead lies in `.claude/handoff`, and the new directory holds no
list
When the call of the night runs, with new words of the owner or without them
Then the list goes on in `.rt-handoff` with the same rows, and the old file stays as it was

Covered: `projects/agent-kit/tests/turn-exit-guard-night.test.sh`.

### SC-AK-2091 — the closing of a session hides the directory it creates

Given a repository with no directory of handovers
When the block of the closing that creates the directory runs, from the root or from a subdirectory
Then the default directory under the root holds the file that hides it, and a directory named by the
profile is created without such a file

Covered: `projects/agent-kit/tests/handoff-write.test.sh`.

### SC-AK-2092 — a write into the new directory counts as a write of the handover

Given a call that writes a file of `.rt-handoff`
When the action of the call is read
Then it is a write of the handover, as one of `.claude/handoff` is

Covered: `projects/agent-kit/tests/handoff-write.test.sh`.

### SC-AK-2071 — the launch makes the hidden directory

Given a repository whose profile names no directory of handovers
When the session starts
Then `.rt-handoff` holds the file that hides it, and a repository whose profile names its own
directory gets neither

Covered: `projects/agent-kit/tests/turn-entry-load.test.sh`.

### SC-AK-2072 — the rules gate asks no rule for a write into the new directory

Given a session that has loaded no rule
When it writes a text file of `.rt-handoff`
Then the gate lets the call through

Covered: `projects/agent-kit/tests/skill-gate.test.sh`.

### SC-AK-1105 — the line about the run of the main branch arrives in the context at the launch

Given a tree with a laid-out reading of the main branch run in the checks directory it named
When the session starts
Then the entry prints the line the reading gave, names the reading as the first action and the
command to repeat it by hand; a red run is printed the same and does not refuse the launch; no
reading laid out, an empty answer or a directory outside a repository — the entry stays silent

Covered: `projects/agent-kit/tests/main-run-context.test.sh`.

### SC-AK-1106 — the reading names the run of the main branch in one line

Given a tree whose pipeline wakes on a push to the main branch, and the last run of that branch
When the reading is called
Then a red run is named by its commit, its day and its address with the exit code 1; a cancelled
one with zero steps — as pushed out, with the exit code 1; a green one, a running one and no run
at all — each by its own line with the exit code 0. A tree without a pipeline file, one whose
pipeline sleeps on a push to the main branch, and a hosting that does not answer get the line
«not read» and the exit code 0

Covered: `projects/agent-kit/tests/checks-main-run.test.sh`.
