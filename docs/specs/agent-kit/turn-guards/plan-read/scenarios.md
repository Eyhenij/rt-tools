# Scenarios: a plan reaches the owner only after the roles read its last text

A subdomain of the domain "The guards of the end of a turn".

### SC-AK-2124 — the canonical reading prints the fingerprint and every part

Given a plan of 10 000 bytes and a plan of 50 000 bytes
When `plan-read` runs on each, and on the second with `--part 2`
Then the first prints one part `1/1` between `PLAN-SHA256 <H>` and `PLAN-END <H>`, the second prints parts of at most 24 000 bytes with `N/K`, and the fingerprint is the SHA-256 of the text without `\r` and trailing spaces

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2125 — only the canonical reading of every part is a proof

Given role records that read the plan by `cat`, by the read tool, by `plan-read … | head`, by a forged `PLAN-END` in an echo, by one part of two, and by the canonical command over all parts
When the gate judges the proofs for `H`
Then only the last counts as a reading

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2126 — a role record cannot be written

Given a write by the edit tool and by a shell command naming a file under `subagents/`
When the guard judges the call
Then both are refused

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2127 — the canonical run checks Modules, counts red checks and refuses `dirty`

Given a plan whose Modules row names an existing symbol, a new file and a broken file, with red step checks, and a run that changes a file of the tree
When `plan-run` runs
Then it prints `MODULE … ok`, `new` and `broken`, the red checks count, the changed file gives `dirty`, and only a run without `dirty`, `timeout` and `broken` is a proof

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2128 — the roles of the path and their switch are read from the main branch

Given a branch that adds `rolesOff: goal-critic` and removes a role file, while the main branch has all three roles
When the roles of the path are taken
Then they are the three roles of the main branch

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2129 — a light plan needs `qa-engineer` and is not light past its signs

Given a light plan read by `qa-engineer` alone, the same plan read by nobody, and a light plan on a branch that edits `tools/review-path.mjs`
When the window is judged
Then the first passes, the second is refused naming `qa-engineer`, and the third is refused as a full plan

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2130 — a window about the plan stands only in the exact form

Given a branch with a plan and windows: the exact form; two questions; options without the key; a preview with another text
When the hook judges each
Then only the exact form passes

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2131 — any window on a branch without a holding mark needs a committed plan

Given a branch whose `plan.md` is written but not committed, and a window «Начинаем?» with «Да» and «Нет»
When the hook judges the window
Then it is refused with «правка — в коммит плана, затем роли»

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2132 — a working plan that differs from the plan commit refuses any window

Given a committed plan read by all roles and a working `plan.md` rewritten after them
When the hook judges any window
Then it is refused

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2133 — the incident: roles read an older fingerprint

Given the record of the incident cut before the second window of RT-3866: the roles finished, then the plan was rewritten, then the window
When the hook judges that window
Then it is refused naming the roles without a proof for the current `H`; on the cut before the first window it passes

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2134 — the answer of a background role is read from its hand-back record

Given a background role whose `Agent` result holds no text and whose hand-back record of the same agent id ends with the verdict line
When the gate looks for the verdict
Then it reads it from the hand-back record

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2135 — the verdict line decides the window

Given answers ending with no verdict line, with `PLAN-REVIEW <H> blockers 2`, with `PLAN-REVIEW <old H> ok` and with `PLAN-REVIEW <H> ok`
When the window is judged
Then only the last passes, and the refusal of the second gives a ready prompt for the role

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2136 — a replacement line changes the fingerprint and the mark stops holding

Given an approved plan with a mark, then a replacement line of the progress written to the working file and not committed
When the effective plan is taken and the mark is checked
Then `H` changes, the mark does not hold, and the window asks for roles and a new approval

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2137 — the mark holds both fingerprints

Given a mark with `planSha256`, `grillSha256` and `planPath`, then a grill edited after it
When the mark is checked
Then it does not hold

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2138 — a legacy mark holds only from the list and until the first revision

Given a mark without `H` in the legacy list, the same mark after a replacement line, and a mark without `H` whose window the measure counts unread
When each is checked
Then only the first holds

Coverage: partial — `projects/agent-kit/tests/plan-proof.test.sh` checks a mark from the list, a revised one and one left out; the list does not yet leave out a mark whose window the measure counts unread.

### SC-AK-2139 — only the chosen option of the exact form gives a mark

Given answers: the chosen «Одобряю план <key>» of an exact-form window with the current `H`; the same with an old `H`; a typed «Одобряю»; the «Other» field with «одобряю»
When `plan-red` looks for the approval
Then only the first gives a mark

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`.

### SC-AK-2140 — the exit from plan mode needs the proofs or a pointer

Given an exit whose plan the roles read by `plan-read`, an exit with a plan nobody read, and an exit whose plan is one line pointing to the task plan
When the hook judges each
Then the first and the third pass and the second is refused

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2141 — a broken check refuses the window and the exit

Given an engine that throws, an empty input and a run over the time limit
When the hook judges a window about a plan and an exit
Then all are refused, and an edit of the engine is not refused

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2142 — the day of the owner's waits replays with role readings

Given the recorded day of waits with role calls that run `plan-read`
When the replay measures the windows
Then the windows after a canonical reading pass and the others are counted unread

Covered: `projects/agent-kit/tests/owner-waits-replay.test.sh`.

### SC-AK-2143 — the measure counts unread windows

Given the session record of the incident
When `plan-ask-live.sh --count` runs
Then it reports `unread: 8 of 8`

Not covered: the record of the incident lies only on this machine; `projects/agent-kit/tests/real-data/plan-ask-live.sh --count` is run by hand, and step 5.4 of RT-3887 measured `unread: 8 of 8`.
