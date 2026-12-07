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
