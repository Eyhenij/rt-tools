# Scenarios: the answer of the plan window is seen by the next session

A subdomain of the plan gate, `docs/specs/agent-kit/turn-guards/plan-read/`.

### SC-AK-2422 — the window about a text answered in another session is refused at once

Given a plan read by the role of its path and a ready record of its text
When the window of the exact form is asked from a session record with no readings and no hand-off
Then an answer about the current fingerprint in another session record, after the call of the role, refuses the window and names `plan-red`
And an answer about another fingerprint, or one given before the call of the role, does not refuse it as approved

Covered: `projects/agent-kit/tests/plan-window-last.test.sh`.

### SC-AK-2423 — plan-red writes the mark by the answer of another session

Given a plan read by the role of its path and a ready record of its text
When `plan-red` runs from a session record with no readings and no answer, or with no session record at all
Then the mark is written by the answer of the other record, its place names that record, and no check runs again
And with the answer in one record and the reading of the role in the own record the mark is written too
And with no answer anywhere the ready record stands, there is no mark, and the move is `plan-window`

Covered: `projects/agent-kit/tests/plan-window-last.test.sh`.

### SC-AK-2424 — plan-red on the epic branch writes the mark by the answer of another session

Given an epic plan and the session records of its tree
When `plan-red` runs on the epic branch from a record with no answer, or with no session record at all
Then an answer about the epic plan fingerprint in another record, with the readings of the roles in it or in the own record, writes the mark, and its place names the record of the answer
And with the answer in another record and the readings in neither there is no mark
And with no answer anywhere there is no mark, and the move is `plan-window`

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2425 — the window about an epic plan answered in another session is refused

Given an epic plan and the session records of its tree
When the window of the exact form about it is asked through the hook from a record with no answer
Then an answer about the same fingerprint in another record refuses the window and names `plan-red`
And the window from the record that holds the answer is refused too
And an answer about another fingerprint does not refuse it as approved

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2433 — the window of an epic plan finds the plan in the plans directory of the tree settings

Given a tree whose settings name a plans directory other than the default and an epic plan there naming its branch
When `plan-window` runs on the epic branch, then with `RT_FLOW_PLANS_DIR` naming another directory
Then the window asks «Одобряете план RT-12?», and with the variable it finds no epic plan: the variable stands first

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.
