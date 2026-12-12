# The binding — the refusal line

A statement of the spec and the place where it is carried out. The link goes by the text of the
statement: a removed statement is removed together with its line.

- **One definition of a refusal counts every branch, and it carries a version.** — `projects/agent-kit/assets/checks/refusal-line.mjs:refusalCounter` — every line is built here with the version of the schema. Scenario SC-AK-2720
- **A hook past its time limit is refused on its own name, and the start requirement on `skill-gate`.** — `projects/agent-kit/assets/checks/record-count.mjs:CHECK_TABLE` — two rows: both forms of the limit text and the opening of the start requirement. Scenario SC-AK-2746
- **The three sources of the series are a table of rows, and a check stands in one row.** — `projects/agent-kit/assets/checks/refusal-sources.mjs:SERIES_SOURCES` — a row each; `projects/agent-kit/assets/checks/refusal-sources.mjs:sourcesOf` sums them and the lines outside. Scenario SC-AK-2742
- **The window is cut by the local days of the machine, and every print keeps the same lines.** — `projects/agent-kit/assets/checks/refusal-read.mjs:windowOf` — the ends come from `projects/agent-kit/assets/checks/refusal-read.mjs:dayOf`. Scenario SC-AK-2743
- **A number per branch is divided by the named branches.** — `projects/agent-kit/assets/checks/refusal-read.mjs:sourcesTableOf` — the divisor and the line `without refusals:`. Scenario SC-AK-2744
- **An input the command cannot read is refused with the code 1 before any count.** — `projects/agent-kit/assets/checks/refusal-read.mjs:branchesOf` — the list of branches; the dates by `projects/agent-kit/assets/checks/refusal-read.mjs:dayOf`. Scenario SC-AK-2745
- **A refusal of a role counts as a refusal of the session that called it.** — `projects/agent-kit/assets/checks/record-count.mjs:refusals` — the parameter `roles`; the journals of the roles are found by `projects/agent-kit/assets/checks/refusal-read.mjs:journalsOf`. Scenario SC-AK-2722
- **A record repeated in the journals counts once.** — `projects/agent-kit/assets/checks/refusal-line.mjs:refusalCounter` — by the number of the record, a result by the number of its call. Scenario SC-AK-2723
- **The moment and the branch of a result refusal are those of its call.** — `projects/agent-kit/assets/checks/refusal-line.mjs:refusalCounter` — the call is kept with both. Scenario SC-AK-2720
- **A denial of the permission mode is a refusal, its failure to judge is not.** — `projects/agent-kit/assets/checks/record-count.mjs:PERMISSION` — the opening of a denial. Scenario SC-AK-2721
- **The result of a step counts when the command `task-flow-script.mjs step` answered a mismatch or a reason it did not run.** — `projects/agent-kit/assets/checks/refusal-line.mjs:STEP_REFUSED` — the words of the answer; the command is told by `projects/agent-kit/assets/checks/refusal-line.mjs:checksIn`. Scenarios SC-AK-2720, SC-AK-2721, SC-AK-2727
- **The result of a push set counts when `git-guard-push-ahead.sh` ended with a code from 1 to 100.** — `projects/agent-kit/assets/checks/refusal-line.mjs:refusedCode` — the code comes from the answer or from the notice, `projects/agent-kit/assets/checks/refusal-line.mjs:noticeOf`. Scenarios SC-AK-2720, SC-AK-2721
- **A refusal a hook made of such a call is a hook refusal alone.** — `projects/agent-kit/assets/checks/record-count.mjs:refusalClass` — an answer of a hook or of the permission mode gives no result. Scenario SC-AK-2720
- **The lines of rework are not refusals of this count.** — `projects/agent-kit/assets/checks/refusal-line.json:source` — the closed list of sources holds no rework
- **A refusal line not by the schema is refused, with its number and what is wrong.** — `projects/agent-kit/assets/checks/refusal-line.mjs:problemsOf` — called by `projects/agent-kit/assets/checks/refusal-read.mjs:judged`. Scenario SC-AK-2724
- **A line the command makes itself is judged by the same schema.** — `projects/agent-kit/assets/checks/refusal-read.mjs:judged` — every line of the counter passes it. Scenario SC-AK-2724
- **A refusal of a record that names no branch is counted on a line of its own, «нет ветки».** — `projects/agent-kit/assets/checks/refusal-line.mjs:NO_BRANCH` — scenario SC-AK-2722
- **The keys and the sums of the day metrics do not change.** — `projects/agent-kit/assets/checks/record-count.mjs:eventsOf` — it keeps the main thread and calls `refusals` without the parameter. Scenario SC-AK-2726
- **The command prints no text of a message or of a command.** — `projects/agent-kit/assets/checks/refusal-read.mjs:tableOf` — numbers, sources and branches only
