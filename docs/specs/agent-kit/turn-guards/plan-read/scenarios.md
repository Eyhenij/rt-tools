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

### SC-AK-2132 — a working plan that differs from the plan commit refuses any window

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

### SC-AK-2174 — a step check that runs a test suite by its exit code is a false claim

Given a plan whose step check runs a test suite — a suite path, `pnpm test`, `nx test`, `jest` or `vitest` — and expects `exit N`
When the claims of the plan are judged
Then the step is named with «a test run is expected by its count of passed tests». A check `grep -q … → exit 1` and a suite check by its count pass

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2175 — a budget below the lines of the file is a false claim

Given a plan whose Budget gives an existing file «up to N» and the file has more than N lines on the judged tree
When the claims of the plan are judged
Then the path is named with both numbers. «plus N», a new file and a file the row says «сокращается» («shrinks») pass

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2176 — a coupling «was» other than the count of the command is a false claim

Given a plan whose Coupling row names `<path>` outgoing W → M, and `check-coupling.mjs` counts other than W outgoing links on the judged tree
When the claims of the plan are judged
Then the path is named with both numbers. A new file counts 0, and a command that does not answer refuses

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2177 — a code file of the footprint without a coupling number is a false claim

Given a plan whose footprint row «Code (правится)» names a code file the coupling command reads
When the claims of the plan are judged
Then a file with no outgoing number in the Coupling row is named. A file the command does not read passes

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2178 — more new Modules paths than promised is a false claim

Given a plan whose Modules row names paths absent on the judged tree
When their count is above «new code files: N»
Then the plan is refused with the paths and N

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2179 — a false claim refuses the write, the window and the command

Given a plan with a false claim on the branch of its task
When it is written, when a window about it is asked while its mark does not hold, and when `plan-claims` runs
Then the write is refused by a text that starts with «the decision of the plan» or «the check of step», the window is refused before the proofs of the roles, and the command prints the claims and exits 1. A template still filled in and an approved plan are not judged at the write; the last edit of a template is

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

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

### SC-AK-2183 — a code file of the root in the footprint takes a coupling number

Given a plan whose row «Код (правится)» names `eslint.config.mjs`, and a Modules row whose description carries the bare name `plan-drift.mjs`
When the claims of the plan are judged
Then `eslint.config.mjs` without a number in the row Coupling is an error and with one passes; the bare name in Modules is no new path

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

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

### SC-AK-2188 — a taken number after «new:» refuses the write of the plan

Given a tree whose spec has the heading `### SC-AK-7`, and a plan whose row «Input» says `new: SC-AK-7…SC-AK-8`
When the claims of the plan are checked
Then the write is refused, and the refusal names `SC-AK-7` as a scenario of the tree. `SC-AK-8` alone passes

Covered: `projects/agent-kit/tests/plan-claims.test.sh`.

### SC-AK-2189 — a new test suite is not a new code file of the Budget

Given a Budget of «new code files: 1», a head that adds one code file and one test suite
When the code of the head is compared with the decision of the plan
Then the Budget holds; a second new code file breaks it. «new code files: 0» quoted in another row is no number of the Budget

Covered: `projects/agent-kit/tests/flow-design.test.sh`.

### SC-AK-2190 — a revision the roles read keeps the approval

Given an approved plan, then a replacement line of a step outside the Sign line, red on the tree of the plan, or lines «превышение» about a path and «Файл добавлен»
And «превышение» about a suite and a scenario outside the Sign line
And, apart, a line of the owner the window approved, then a new line «превышение» about a path
And the roles read the new `H` canonically in another session than the owner's answer
When `plan-red` runs
Then the mark gets the new fingerprint and keeps the place of the owner's former answer, and the measure meets the exit of the approval

Covered: `projects/agent-kit/tests/plan-revised.test.sh`.

### SC-AK-2191 — a line of the owner, a changed grill or a tree without roles keeps no approval

Given an approved plan, then a revision that waives a step or a stage, replaces a step of the Sign line, reads the task folder, carries the owner's word or replaces a check by one green at the plan commit
And a waiver of a bare «N.M», the owner's word with a typographic apostrophe, and «превышение» about a suite or a scenario of the Sign line
And, apart, roles that read the former `H`, a grill changed after the approval, a tree without roles of the path
When `plan-red` runs
Then the mark keeps its former fingerprint, and the output names the reason and the owner's window

Covered: `projects/agent-kit/tests/plan-revised.test.sh`.

### SC-AK-2192 — the guard asks the owner only on the replacement of a step of the Sign line

Given a progress edit that adds a replacement line of a step, in a plan whose Sign line names the step's command, and in a plan whose Sign line does not
When the guard of the course of work judges each
Then the first gets the decision `ask` and names the Sign line, and the second passes

Covered: `projects/agent-kit/tests/flow-step-guard.test.sh`.

### SC-AK-2265 — a task plan without the cause line is not written

Given the plan of the checked-out task branch without a holding mark
And its header without a line `**Причина:**` or `**Cause:**`, with the line, or with a source path that is not on disk
When the plan is written
Then the write without the line is refused and names the line, the write with a path not on disk names that path, and the write with the line passes

Covered: `projects/agent-kit/tests/flow-decision.test.sh`.

### SC-AK-2266 — the forms of the source of the cause line

Given the cause line with a path in backticks to a file on disk, with a line number too, «#N», a task key, or the owner's word in «»
And the owner's word with a date before the quote, a source carried to the next line, and a code name in backticks inside the cause
And, apart, the line with no source, the template with placeholders, a placeholder path, plain quotes, and an empty cause before the dash
And a key or «#N» inside the cause with no dash, and the line below the first `##`
When the cause line is judged
Then the first nine pass, and the rest are refused as having no source or no line: the source is read after the first dash only

Covered: `projects/agent-kit/tests/flow-decision.test.sh`.

### SC-AK-2267 — a window about an epic plan without the cause or the reading of its analysis is refused

Given the epic plan of RT-3886 from history, without a cause line
And an epic plan whose cause names an analysis path, the roles of the path reading the plan but not the analysis, reading it through a pipe, or answering without a line «Cause:»
And, apart, the analysis file gone from the disk, an analysis edited after the reading, and a plan without the line that the roles have read
When a window of the exact form about the epic plan is asked
Then each is refused, the refusal names the role and gives it the reading command, the missing file is named by its path, and a plan without the line is refused before any reading
And the epic plan draft of the creation command carries the cause line with placeholders

Covered: `projects/agent-kit/tests/plan-proof.test.sh`, `projects/agent-kit/tests/task-new-epic.test.sh`.

### SC-AK-2268 — a window about an epic plan stands once the roles of the path read its analysis

Given an epic plan whose cause names an analysis path
And every role of the path among `product-strategist` and `goal-critic` read the analysis the canonical way and gave the cause in a line «Cause:», plain, bold or in a list
And, apart, a tree with `goal-critic` switched off, and an epic plan whose cause names no path
When a window of the exact form about the epic plan is asked
Then the window stands in each case

Covered: `projects/agent-kit/tests/plan-proof.test.sh`.
