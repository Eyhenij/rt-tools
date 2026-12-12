# Scenarios: the fork decider

The scenarios of the command that closes a fork of the executor by written rules. They merge into
`docs/specs/agent-kit/decision-table/` with the same numbers.

### SC-AK-2110 — the owner's written word picks its option, an outward one too

Given a fork marked outward, the ground `--by owner` with a quotation that stands in the grill of the
branch and `--pick` naming one of the options
When the fork decider is called
Then it picks that option, gives the reason «the owner's word» and writes the line marked
`(fork.mjs)` into the decisions of the progress.

Covered: `projects/agent-kit/tests/fork.test.sh`.

### SC-AK-2111 — irreversible, outward or payment without the owner's word is postponed

Given a fork marked irreversible, outward or payment and no owner's word
When the fork decider is called
Then it picks nothing, writes the line «postponed — waits for the owner's word at planning» and
exits without a question; the work goes on without that fork.

Covered: `projects/agent-kit/tests/fork.test.sh`.

### SC-AK-2112 — a law or the mission picks its option

Given a reversible fork, the ground `--by law` with a quotation from a law or `--by mission` with a
quotation from the missions, and `--pick` naming an option
When the fork decider is called
Then it picks that option with the reason naming the ground and its file; without the cost to redo
of that option it refuses.

Covered: `projects/agent-kit/tests/fork.test.sh`.

### SC-AK-2113 — without a ground the cheaper option to redo wins, then the recommended one

Given a reversible fork with no ground and the cost to redo of each option in minutes
When the fork decider is called
Then the option with the fewest minutes is picked; at equal minutes the one marked «(Recommended)».

Covered: `projects/agent-kit/tests/fork.test.sh`.

### SC-AK-2114 — the fork decider refuses instead of guessing

Given a fork with no sign or two signs, or no ground and no cost of every option, or `--pick` outside
the options or without a ground, or a cost that is not whole minutes, or a quotation that is not a
whole sentence of four words at least in the owner's request of the grill above any subheading, in
the answers of the grill, in the owner's word of the epic plan, in the base, in the laws or in the
missions and not an answer in a window, or a quotation sharing no word with the question, or the
owner's word not naming the picked option, or no progress of the branch
When the fork decider is called
Then it refuses, names what is missing and writes no line.

Covered: `projects/agent-kit/tests/fork.test.sh`.

### SC-AK-2115 — after the approved plan a question window is refused and handed to the decider

Given a task branch whose plan carries the approval mark, by day
When the executor opens a question window to the owner
Then the window is refused; the refusal names `fork.mjs` with a ready call for every question of the
window — its question and options filled in — and says to write a postponed fork as a line and go on
without asking in the chat.

Covered: `projects/agent-kit/tests/after-plan-ask-guard.test.sh`.

### SC-AK-2116 — before the approval, at night and without a task the window passes this check

Given a task branch without the approval mark, or the night, or a branch without a task number, or an
engine that fails
When the executor opens a question window to the owner
Then this check lets the window pass: planning asks, the night check judges the night, and a broken
engine never locks the conversation.

Covered: `projects/agent-kit/tests/after-plan-ask-guard.test.sh`.

### SC-AK-2117 — every word of the owner lands verbatim in the knowledge base

Given a tree that enabled the base
When the owner types a message or answers a window
Then the word lies verbatim under its date in the file of the branch, a pasted block too, a key cut.
The question of the window stands apart. On a task branch the file is committed by its path alone,
the copy is clean and a passed push set stays in force. Off a task branch, on a detached head and while
git is busy the word waits outside the working tree, and the next word on a task branch commits it.
A message of the application, a report of a role or of a session, a block it appends and a tree
without the setting write nothing.

Covered: `projects/agent-kit/tests/owner-words.test.sh`.

### SC-AK-2118 — the decider finds the owner's word in the knowledge base

Given a quotation of the owner in the base
When the fork decider is called with `--by owner`
Then a word of the same branch closes any fork; a word of another branch closes a reversible fork and
is refused on an outward one; a sentence of a window question is refused; a short answer of a window
counts with its question; a forbidding word postpones an irreversible fork.

Covered: `projects/agent-kit/tests/fork.test.sh`.

### SC-AK-2119 — a line of the direction is a ground when its quotation is the owner's

Given a line of the direction of the product
When the fork decider is called with `--by direction`
Then the line picks its option when its quotation stands among the owner's words, of any epic too, and
holds most stems of the line; a line without such a quotation is refused; an irreversible fork is
postponed.

Covered: `projects/agent-kit/tests/fork.test.sh`.

### SC-AK-2742 — after the plan a refusal names the fork decider

Given the plan of the branch is approved and no night runs
When a check refuses a call with the common closing words, on the path of the binary or of node
Then the text of the refusal names the fork decider instead of the owner, and the move of the decider
marks no step by hand and puts a step off only by the option «отложить шаг N.M» after two red commits.

Covered: `projects/agent-kit/tests/after-plan-refusal.test.sh`.

### SC-AK-2743 — before the plan, at night and with a broken engine the text stays

Given the plan of the branch is not approved, or a night runs, or the engine is broken
When a check refuses a call
Then the text of the refusal keeps its words, the call of the owner included.

Covered: `projects/agent-kit/tests/after-plan-refusal.test.sh`.

### SC-AK-2744 — no refusal of the table calls the owner after the plan

Given every row of the table of decisions with the decision `deny`, its own text, the text the check
puts in and the common closing words
When the text goes through the words after the plan
Then none of them holds a phrase of the list that calls the owner, while without it they do; a ground
`--by owner` stays as it was.

Covered: `projects/agent-kit/tests/after-plan-refusal.test.sh`.

### SC-AK-2745 — one answer about the approved plan

Given the guard of questions after the plan and the text of a refusal
When either needs to know whether the plan of the branch is approved by day
Then both take the answer of `after-plan-call.sh`, and no other hook asks the engine about it.

Covered: `projects/agent-kit/tests/after-plan-refusal.test.sh`.

### SC-AK-2746 — after the plan the verdict of the turn names the fork decider

Given the plan of the branch is approved and no night runs
When the turn stops on a step a check refused twice, or idle after a refusal
Then the verdict names `fork.mjs` with ways to do what the check names, the option «отложить шаг N.M»
only for a step whose own check the engine measured red at two commits, or the move of the state for an
idle stop; it holds no owner's menu. Before the approval and at night the text stays as it was.

Covered: `projects/agent-kit/tests/turn-exit-guard.test.sh`.

### SC-AK-2747 — the decider writes a deferral only after two red commits

Given a step of the approved plan and the record of its red runs
When `fork.mjs` picks the option «отложить шаг N.M»
Then the record of deferral is written with the fingerprint of the plan only while the approval mark
stands and the step was red at two commits; a postponement, another option, one red commit or no
approval mark writes none.

Covered: `projects/agent-kit/tests/fork.test.sh`.

### SC-AK-2748 — the engine accepts a step the decider put off

Given a step whose check is red and a record of deferral
When `step N.M`, `step --done`, `step --done --pr` or the stage measures it
Then the step is marked done with «отложен решателем» in its line when the record is of this plan; a
record of an earlier plan, a line `(fork.mjs)` in the progress without a record, or no record leaves it
red. Two runs at one commit count one red run.

Covered: `projects/agent-kit/tests/flow-stage.test.sh`.

### SC-AK-2749 — the exit of the turn with the decider's text calls no owner

Given the verdict of the turn after the approved plan names the fork decider
When `turn-exit-guard.sh` hands it to the table of decisions, on the path of the binary and of node
Then the refusal names the decider and calls no owner.

Covered: `projects/agent-kit/tests/decide-binary.test.sh`.
