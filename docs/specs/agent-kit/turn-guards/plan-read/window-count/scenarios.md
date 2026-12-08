# Scenarios: the count of the plan windows

A subdomain of the plan gate, `docs/specs/agent-kit/turn-guards/plan-read/`.

### SC-AK-2426 — the windows are counted by the key of the task

Given records with one window about RT-7 and two windows about the same text of RT-8
When the command counts them
Then RT-7 has one window, RT-8 two, and RT-8 is named among the tasks with more than one window

Covered: `projects/agent-kit/tests/plan-window-count.test.sh`.

### SC-AK-2427 — the windows of an epic go in a row of their own

Given a plan of the plans directory naming RT-10 as its epic and a window about RT-10
When the command counts them
Then RT-10 is not among the tasks and stands in the row of epics with one window

Covered: `projects/agent-kit/tests/plan-window-count.test.sh`.

### SC-AK-2428 — a window about a new text of the plan is counted apart

Given a window about RT-9 the owner did not approve, then a window about another text of the plan
When the command counts them
Then RT-9 has one window and one window about a new text

Covered: `projects/agent-kit/tests/plan-window-count.test.sh`.

### SC-AK-2436 — a new text after an approved window counts against the task

Given a window about RT-14 the owner approved, then a window about another text of the plan
When the command counts them
Then RT-14 has two windows, none about a new text, and is named among the tasks with more than one window

Covered: `projects/agent-kit/tests/plan-window-count.test.sh`.

### SC-AK-2429 — a refused call of the window is no window

Given two calls of the window about RT-11 refused by a check, then one answered
When the command counts them
Then RT-11 has one window

Covered: `projects/agent-kit/tests/plan-window-count.test.sh`.

### SC-AK-2430 — the longest series of plan-drift-stop refusals

Given a record with two `plan-drift-stop` refusals, a refusal of another check, then four `plan-drift-stop` refusals
When the command counts them
Then the longest series is four

Covered: `projects/agent-kit/tests/plan-window-count.test.sh`.

### SC-AK-2431 — only the entries of the period count

Given windows and a series on several days
When the command counts with `--since` and `--until`
Then a window of a day outside the period is not counted, and a series outside it is not either

Covered: `projects/agent-kit/tests/plan-window-count.test.sh`.

### SC-AK-2432 — the records of a removed copy count, another clone's do not

Given a record directory of a removed copy in the worktrees directory of the tree and one of a clone named `<main>-2`
When the command counts them
Then the window of the removed copy is counted and the window of the clone is not

Covered: `projects/agent-kit/tests/plan-window-count.test.sh`.
