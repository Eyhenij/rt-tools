# The binding — the report of the series

A statement of the spec and the place where it is carried out. The link goes by the text of the
statement: a removed statement is removed together with its line.

- **One command prints the four numbers of the milestone with their thresholds.** — `tools/series-report-model.mjs:milestoneOf` — the thresholds stand in `LIMITS`; printed by `tools/series-report.mjs:print`. Scenario SC-AK-2731
- **The threshold of the refusals per branch is a tenth of the base, and not less than two.** — `tools/series-report-model.mjs:milestoneOf` — the share and the floor of `LIMITS`. Scenario SC-AK-2731
- **A branch of the whole course is told by the three roles, the push set and the PR.** — `tools/series-report-model.mjs:branchCollector` — the roles are `REVIEW_ROLES` of `tools/session-time-steps.mjs`. Scenario SC-AK-2729
- **The money and the messages of a branch are those `session:time --cost` answers.** — `tools/series-report.mjs:main` — it runs `tools/session-time.mjs` and takes its `perBranch`. Scenario SC-AK-2728
- **The refusals are those of the refusal line, and none is lost.** — `tools/series-report.mjs:collect` — every line of `refusalCounter` goes to the collector. Scenario SC-AK-2729
- **The refusals per session are all the refusals of the branches over all their different sessions.** — `tools/series-report-model.mjs:numbersOf` — over the sessions the collector joined. Scenario SC-AK-2728
- **What cannot be counted is printed as «нет данных», never as a zero.** — `tools/series-report.mjs:NONE` — the word of every absent value; the means are taken by `tools/series-report-model.mjs:mean`. Scenario SC-AK-2730
- **A branch of the base the journals of its window no longer show is named «нет в журналах», with the reason the file gives.** — `tools/series-report.mjs:main` — only where the window is that of the base. Scenario SC-AK-2733
- **The base is a file of one line per branch, its first line holds the window and the sums.** — `tools/series-report.mjs:baseOf` — read here, written by `--write-base`. Scenario SC-AK-2733
- **The refusals of the rules gate per session stand apart, the base against the time after the release 0.51.0.** — `tools/series-report-model.mjs:gateOf` — the moment is that of the tag `tools/series-report.mjs:RELEASE`. Scenario SC-AK-2732
- **The entry is one number with its commit and date.** — `tools/series-report.mjs:entryNow` — the answer of `agent-kit cost`. Scenarios SC-AK-2728, SC-AK-2730
- **Every branch names the version of the package on the last commit of its task, and the report names its own version.** — `tools/series-report.mjs:historyOf` — the manifest on that commit; the report's is `VERSION`. Scenario SC-AK-2728
- **The command prints no text of a message or of a command.** — `tools/series-report.mjs:print` — numbers, names of branches and the notes of the base only. Scenario SC-AK-2734
