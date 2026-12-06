# Scenarios: a plan reaches the owner only after the roles read its last text

A subdomain of the domain "The guards of the end of a turn".

### SC-AK-2124 — the canonical reading prints the fingerprint and every part

Given a plan of 10 000 bytes and a plan of 50 000 bytes
When `plan-read` runs on each, and on the second with `--part 2`
Then the first prints one part, numbered «1/1», between `PLAN-SHA256 <H>` and `PLAN-END <H>`, the second prints parts of at most 24 000 bytes numbered «N/K», and the fingerprint is the SHA-256 of the text without `\r` and trailing spaces

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2125 — only the canonical reading of every part is a proof

Given role records that read the plan by `cat`, by the read tool, by `plan-read … | head`, by a forged `PLAN-END` in an echo, by one part of two, and by the canonical command over all parts
When the gate judges the proofs for `H`
Then only the last counts as a reading

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2126 — a role record cannot be written

Given a write by the edit tool and by a shell command naming a file in the folder of role records of the session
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

### SC-AK-2132 — a working plan that differs from its last commit refuses any window

Given a committed plan read by all roles and a working `plan.md` rewritten after them, without a mark and with a holding one
When the hook judges any window
Then it is refused in both cases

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

### SC-AK-2136 — the mark holds the plan text and the taking-apart of the folder

Given an approved plan with a mark of its plan text, a word of an overrun outside the section of the decisions, and the commit that takes the folder apart
When the mark is checked and the effective plan is taken
Then the mark holds, and the taking-apart changes no fingerprint

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2138 — a legacy mark holds from the list while the plan text is the same

Given a mark without `H` before the list is written, the same mark in the legacy list, a mark outside the list, and a mark without `H` whose window the measure counts unread
When each is checked
Then the first two hold, the third is refused naming the list, and the last does not enter the list

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2139 — only the chosen option of the exact form gives a mark

Given answers: the chosen «Одобряю план <key>» of an exact-form window with the current `H`; the same with an old `H`; a typed «Одобряю»; the «Other» field with «одобряю»
When `plan-red` looks for the approval
Then only the first gives a mark

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`.

### SC-AK-2140 — the exit from plan mode needs the proofs

Given an exit whose plan the roles read by `plan-read`, an exit with a plan nobody read, and an exit whose plan is one line pointing to the task plan
When the hook judges each
Then only the first passes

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

### SC-AK-2154 — a file the plan names passes

Given an approved plan whose footprint names src/a.mjs by its exact path and whose Modules row names src/b.mjs:run
When the branch changes both files and `plan-drift-call` runs
Then the verdict is `{"refuse":false}`

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2155 — a file outside the plan is refused by name

Given the same plan and a branch that also changes src/c.mjs, which the plan names neither by path nor by a directory
When `plan-drift-call` runs
Then it refuses and names src/c.mjs; a directory or a mask in the footprint names nothing, and a bare file name names only the file of that name in the root

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2156 — a deleted, an untracked and a renamed file are judged as changed

Given a branch that deletes an unnamed file, leaves an unnamed untracked file and renames a named file to an unnamed path
When `plan-drift-call` runs
Then it refuses and names the deleted file, the untracked file and the new name

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2157 — a copy laid out from the package is named by its resource

Given a plan naming projects/agent-kit/assets/hooks/x.sh and a branch changing it and its copy .claude/hooks/x.sh, whose header names the resource hooks/x.sh
When `plan-drift-call` runs
Then the copy passes; a copy whose resource the plan does not name is refused

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2158 — the service directories pass

Given a branch changing files under `docs/tasks/`, `docs/archive/`, `docs/plans/` and the proposals of the tree
When `plan-drift-call` runs
Then none of them is named

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2159 — a branch without a plan and with code is refused

Given a task branch with no plan commit and a branch without a task key, each changing a file outside the documents, and the main branch doing the same
When `plan-drift-call` runs on each
Then the first two are refused with «план не одобрен», and the main branch is not judged

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2160 — a mark that does not hold refuses

Given a plan approved for an older fingerprint and a branch whose files the plan names
When `plan-drift-call` runs
Then it refuses with «план изменён после одобрения: роли и окно»

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2161 — a light plan with a diff of the full path refuses

Given a plan with `**Path:** лёгкий` and a branch whose diff the review path calls full
When `plan-drift-call` runs
Then it refuses with «роли и окно»

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2162 — a file past its budget refuses

Given a Budget row with src/a.mjs up to 10 lines and the branch growing it to 12
When `plan-drift-call` runs
Then it refuses and names the file with both numbers

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2163 — the line «Файл добавлен» widens the footprint and asks for the roles again

Given an approved plan and a progress line `- **Файл добавлен:** src/c.mjs — <reason>`
When the effective plan is taken and `plan-drift-call` runs
Then src/c.mjs is named, the fingerprint changes and the mark stops holding until the roles read it and `plan-red` runs

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2164 — a merge brings no file of the base, and an edit inside it stands only in a file of both sides

Given a branch that merged its base, a merge that resolved a conflict in a file both sides changed, and a merge that edited a third file
When `plan-drift-call` runs
Then the files of the base are not judged, the resolved file passes, and the third file is refused

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2165 — the epic branch judges the tasks merged after the hook and its own commits

Given an epic branch with a task merged before the first commit carrying `plan-drift-stop.sh`, the merge that carried it, a task merged after it with a file outside its plan and an own commit with code
When `plan-drift-call` runs on the epic branch
Then the earlier task is history, the carrying merge is judged by its task plan, the later task is refused with its key, and the own commit is refused with «код эпика приходит слиянием задачи»

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2166 — a branch on the server ahead of the check refuses

Given a branch whose server copy holds a commit with a file outside the plan that the local branch no longer has
When `plan-drift-call` runs at the end of a turn
Then it refuses with «ветка ушла мимо проверки»

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2167 — the key `--branch` judges a named branch without checking it out

Given the checked-out branch A and a branch B with a file outside its plan
When `plan-drift-call --branch B` runs
Then it judges B by its own plan and leaves the working copy on A

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2168 — a push without the role's check of the result against the plan refuses

Given a task branch with an approved plan and a code commit, and no finished `qa-engineer` turn that read every part of `plan-diff-read` by the bare command and ended with `PLAN-DIFF <D> <H> match` for the current diff
When `plan-drift-call --push` runs
Then it exits 1 with «роль не сверила итог с планом» and the ready command; a check of an older diff or a command with a prefix does not count, and the matching check passes

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2169 — the role found an edit outside the plan

Given a finished `qa-engineer` turn that read every part of the current diff and ended with `PLAN-DIFF <D> <H> drift`
When `plan-drift-call --push` runs
Then it exits 1 with «роль нашла правку мимо плана: пересмотр или откат»

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2170 — a window about a plan on the main branch refuses

Given the checked-out main branch
When a window with «Одобряю» about a plan is asked
Then it is refused with «an epic plan on its epic branch, a task plan on its task branch», and a window about anything else passes

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2171 — a window about the epic plan stands after the roles and only in the exact form

Given an epic branch whose plan of the epics names it in its branch field
When a window about the plan is asked
Then it is refused while a role of the path has no canonical reading of the epic plan fingerprint. It is refused in any form but the one `plan-window` prints, and passes in that form. The fingerprint ignores the column «Состояние» and changes with a new task row

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2172 — plan-red on the epic branch writes the epic plan mark

Given the roles read the epic plan and the owner chose «Одобряю план <epic>» in the exact window
When `plan-red` runs on the epic branch
Then it writes the approval mark of the branch with the epic plan fingerprint and the sign `epic`

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2173 — the end of a turn and the push judge the branch by the same command

Given a task branch with an approved plan
When the turn ends after a commit with a file outside the plan, or the engine of the check is broken
Then `plan-drift-stop.sh` refuses the end of the turn and names the file or the broken check. A turn inside the plan ends silently, and the push set prints `plan-drift-call --push`

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2180 — an epic branch finds the task of a merge made by the button

Given an epic branch with a merge whose text names the task key and no branch, `[RT-1] … (#N)`
When the end of the turn judges the epic branch
Then the folder `docs/tasks/RT-1-*/plan.md` added in the history of the second parent gives the plan, and a merge inside it passes; a text with no key or no such folder is refused as before

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2181 — the rerun of a step on an older progress sees the decisions of the last one

Given a step whose rerun before the PR puts back the progress from before its mark
When the effective plan is taken
Then the revisions of the committed progress count, and a new decision of the working copy counts too

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2182 — a file of the root is named by its name

Given a plan whose footprint names `package.json`, `.npmrc` and the bare word `delivery`, and a branch that changes `package.json`, `.npmrc`, `delivery` and sub/package.json
When `plan-drift-call` runs
Then `package.json` and `.npmrc` pass, while `delivery` and sub/package.json are refused by name; a plan without `package.json` refuses the branch with «файлы вне плана: package.json»

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2322 — the course of work keeps the mark

Given an approval mark of the plan text, then a replaced step check, an overrun and a waiver among the decisions, a line «Файл добавлен» and an overrun item in a commit text
When the mark is judged after each
Then it holds every time

Covered: `projects/agent-kit/tests/approval-holds.test.sh`, `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2323 — the grill keeps the mark

Given an approval mark, then the grill edited on the disk, the edit committed, the grill gone from the disk and another grill on the disk than in the history
When the mark is judged after each
Then it holds every time

Covered: `projects/agent-kit/tests/approval-holds.test.sh`, `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2324 — only an edit of plan.md takes the mark off

Given an approval mark, then plan.md edited on the disk, plan.md with trailing spaces only, the edit committed, a new mark of the new text, and the folder taken apart
When the mark is judged after each
Then the edit on the disk refuses with the move «commit the edit of the plan», trailing spaces hold, the committed edit refuses, the new mark holds, and the taken-apart folder holds

Covered: `projects/agent-kit/tests/approval-holds.test.sh`.

### SC-AK-2325 — a mark of the former edition holds while the text is the same

Given a mark with a fingerprint of the effective plan of its time, a mark without a fingerprint in the list after a replacement line, and one outside the list
When the mark is judged with the plan text unchanged
Then the first two hold, and the third is refused naming the list

Covered: `projects/agent-kit/tests/approval-holds.test.sh`, `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2326 — the session record is confirmed when the mark is written, not on every reading

Given a mark whose session record is deleted, one whose record no longer holds the answer, one without a place, and `plan-red` with no session record
When the mark is judged, an edit of the engine is made, exit 5 is measured, and `plan-red` runs
Then the first two hold and pass, the third is refused, and `plan-red` writes no mark

Covered: `projects/agent-kit/tests/approval-holds.test.sh`, `projects/agent-kit/tests/task-flow-script-steps.test.sh`, `projects/agent-kit/tests/flow-step-guard.test.sh`, `projects/agent-kit/tests/task-flow-script.test.sh`.

### SC-AK-2327 — the roles and the window read the plan text

Given roles that read the plan, then a revision line in the progress and an overrun item in a commit text
When `plan-read`, `plan-window` and `plan-ask-call` run
Then the fingerprint is the same, the preview holds no course of work, and the reading of the roles still opens the window

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2328 — «план изменён после одобрения» only after an edit of plan.md

Given an approved plan and code on the branch, then revision lines in the progress, then an edit of plan.md
When `plan-drift-call` runs after each
Then the first names no change of the plan, and the second names it

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2329 — a rebase keeps the mark, and `plan-red` judges the plan text

Given a branch rebased with the same plan text, an old mark from the list after the rebase, and plan.md edited on the disk
When the mark is judged and `plan-red` runs
Then the marks hold, and `plan-red` refuses the edit on the disk before any check

Covered: `projects/agent-kit/tests/approval-holds.test.sh`, `projects/agent-kit/tests/flow-step-guard.test.sh`.

### SC-AK-2330 — the readers of the plan take the new text and the old start of the work

Given a plan edited by a later commit, then the folder taken apart
When `git.lastChangedBy`, `planOfBranch` and `planTextAt` read the plan
Then they name one commit of the text, the start of the work stays the commit that added the plan, and after the taking-apart the text is that of the last edit

Covered: `projects/agent-kit/tests/approval-holds.test.sh`.

### SC-AK-2331 — the step reads the last edit of the plan, and the grill grows

Given a new branch with a committed edit of the plan, an uncommitted edit of plan.md, and a grill edited after the plan, also in a taken-apart folder
When the engine measures a step
Then the first measures the check of the last edit, the second is refused naming plan.md, and the grill refuses nothing

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`, `projects/agent-kit/tests/task-flow-script-archive.test.sh`.

### SC-AK-2332 — a replacement line of an old check does not cover the edited check

Given a replacement line committed before an edit of plan.md that changed its step, one of a step the edit did not touch, one written in the commit of the edit, and an old line repeated after it
When the engine measures the step, the stage and the effective plan
Then the first line is dropped and a done step is not measured again for it, and the other three act

Covered: `projects/agent-kit/tests/approval-holds.test.sh`.

### SC-AK-2336 — `plan-run` stops at the run limit, an Input suite runs once

Given a run limit of 0.5 s on the main branch and 30 s on the branch, a value that is no number, a check that sleeps 5 s, and an Input suite that three step checks read
When `plan-run` runs the plan
Then it ends with `PLAN-RUN-END <H> 1/1 timeout` in under 4 s, and a bad value gives 150 s. The suite runs once. A step over the kept output gives the line of the whole step, a failed suite too

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2337 — `plan-red` over the run limit gives no mark

Given a run limit of 0.5 s, a plan whose red check takes 0.7 s, and one whose Input suite takes 0.7 s
When `plan-red` runs
Then no mark is written for either, and the refusal names the time and the slowest step or suite

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2338 — the guard asks the owner about a new line of the owner

Given an approved plan whose Sign line names a suite and the range SC-AK-90001…SC-AK-90003, and a progress edit that adds a waiver of a step or a stage, a replacement of a step of the Sign line, a replacement that reads the task folder, a line with the owner's word, or an overrun about the suite or a number inside the range
And, apart, a replacement outside the Sign line, an overrun about another suite and number, and a line «Файл добавлен»
When the guard of the course of work judges each edit
Then each line of the first group is the owner's decision with its reason, and each of the second passes

Covered: `projects/agent-kit/tests/plan-revised.test.sh`.

### SC-AK-2339 — `plan-red` after a committed edit runs on the tree of the start of the work

Given a step done and committed, then a committed edit of the plan that adds a step over the same output
When `plan-red` runs, then runs with a former mark of the same plan text, then with a mark of the former text
Then both checks are red on the tree of the commit that added the plan; the mark of the same text gives its red output and no check runs; the mark of the former text runs the new text whole

Covered: `projects/agent-kit/tests/approval-holds.test.sh`.

### SC-AK-2184 — the run of a plan names where its limit ran out

Given a limit under the 180 s after which the host sends a call to the background, a step whose check outlives it, and a suite of the row «Input» that outlives what is left
When `plan-run` runs
Then the output names the place, `STEP <n> timeout` or `SUITE <path> timeout`, before `PLAN-RUN-END <H> 1/1 timeout`. The proof of the run says `timeout on step <n>` or `timeout on suite <path>`. The refusal asks to shorten that check in the plan, not to run again

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2185 — the run of a plan takes the replaced check of a step

Given an effective plan whose step check is `false`, and a replacement line for it with `true`
When `plan-run` runs
Then the step runs `true` and is green while the line stands under «Revisions». A line elsewhere in the text is not read, and the step runs `false`

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2186 — only the writing subcommands of `gh pr` are commands of the work

Given `gh pr view`, `gh pr checks`, `gh pr merge`, `gh pr checkout` and `gh pr update-branch`. Also `gh pr merge` with `-R <repo>`, `-R<repo>`, `-R '<repo>'` or `--repo=<repo>`
When they are judged against `words.write` of the description
Then `view` and `checks` read, and every other form is a command of the work

Covered: `projects/agent-kit/tests/task-flow-script-steps.test.sh`.

### SC-AK-2187 — a range of scenarios in the row «Input» is read whole

Given the row «Input» with `SC-AK-1…SC-AK-5`, `SC-AK-1...5`, `SC-AK-1–5` and `SC-AK-1 — SC-AK-5`, a reversed range, a range over 100 and a range with two prefixes
When the scenarios of the row are read
Then each of the first four names five numbers, and the last three name their two ends only. The numbers after «new:» are read as the new ones

Covered: `projects/agent-kit/tests/flow-decision.test.sh`.

### SC-AK-2189 — a new test suite is not a new code file of the Budget

Given a Budget of «new code files: 1», a head that adds one code file and one test suite
When the code of the head is compared with the decision of the plan
Then the Budget holds; a second new code file breaks it. «new code files: 0» quoted in another row is no number of the Budget

Covered: `projects/agent-kit/tests/flow-design.test.sh`.

### SC-AK-2192 — the guard asks the owner on the replacement of a step of the Sign line

Given a progress edit that adds a replacement line of a step, in a plan whose Sign line names the step's command, and in a plan whose Sign line does not
When the guard of the course of work judges each
Then the first gets the decision `ask` and names the Sign line, and the second passes

Covered: `projects/agent-kit/tests/flow-step-guard.test.sh`.

### SC-AK-2280 — the suites of the row «Input» run side by side in the root

Given two suites of the row «Input» of 3 s each, green only in the root of the tree, and a run called from a subdirectory
When the plan is run with a limit of 20 s, and apart with a limit of 1 s
Then the first run takes under 6 s and names both suites green; the second names each suite `timeout` on a line of its own, and the end carries `timeout`

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.

### SC-AK-2281 — an item «Файл добавлен» over two lines is read whole

Given an approved plan, then a progress with an item «Файл добавлен» whose reason goes on the next line, and a replacement line of a step with a tail on the next line
When the effective plan is read
Then the item stands in it as one line with both parts of the reason, and the replacement stands without its tail

Covered: `projects/agent-kit/tests/plan-revised.test.sh`.
