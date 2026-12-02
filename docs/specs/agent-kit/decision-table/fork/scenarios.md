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
the owner's word of the epic plan, in the laws or in the missions, or a quotation sharing no word
with the question, or the owner's word on an outward fork sharing no word with the picked option,
or no progress of the branch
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
