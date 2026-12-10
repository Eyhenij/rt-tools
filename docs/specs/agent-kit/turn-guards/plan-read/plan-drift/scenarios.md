# Scenarios — the files of a branch against its plan

The scenarios of `spec.md` next to this file.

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

### SC-AK-2156 — a deleted and a renamed file are judged as changed

Given a branch that deletes an unnamed file and renames a named file to an unnamed path
When `plan-drift-call` runs
Then it refuses and names the deleted file and the new name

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

### SC-AK-2163 — the line «Файл добавлен» widens the footprint

Given an approved plan and a progress line `- **Файл добавлен:** src/c.mjs — <reason>`
When the effective plan is taken and `plan-drift-call` runs
Then src/c.mjs is named, and the mark keeps holding: the plan text is plan.md alone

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
Then it exits 8 with «роль не сверила итог с планом» and the ready command; a check of an older diff or a command with a prefix does not count, and the matching check passes

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2169 — the role found an edit outside the plan

Given a finished `qa-engineer` turn that read every part of the current diff and ended with `PLAN-DIFF <D> <H> drift`
When `plan-drift-call --push` runs
Then it exits 1 with «роль нашла правку мимо плана: пересмотр или откат»

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2566 — a push that waits for the role alone has a code of its own

Given a task branch with an approved plan and a code commit inside it, and no answer of the role that counts about this diff. There is none, or the reading is still going, judged a former diff, left a part unread or went through a pipe
When `plan-drift-call --push` runs
Then it exits 8; with an answer `drift`, or with a file outside the plan beside the lacking answer, it exits 1, and with `match` it exits 0

Covered: `projects/agent-kit/tests/plan-drift-pending.test.sh`.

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

### SC-AK-2182 — a file of the root is named by its name

Given a plan whose footprint names `package.json`, `.npmrc` and the bare word `delivery`, and a branch that changes `package.json`, `.npmrc`, `delivery` and sub/package.json
When `plan-drift-call` runs
Then `package.json` and `.npmrc` pass, while `delivery` and sub/package.json are refused by name; a plan without `package.json` refuses the branch with «файлы вне плана: package.json»

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2406 — a merged task is judged by the last version of its plan

Given an epic branch with a task merged by the button. Its plan was edited after the first commit, and its folder was taken apart before the merge
When the end of the turn judges the epic branch
Then a file the edit added to the footprint passes. A file only the first version named is refused with the task key, and a file outside both versions is refused as before

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2407 — a task branch from a merge of the main branch the server epic lacks

Given an epic branch with the main branch merged into it locally and not sent, and a task branch taken from that merge
When `plan-drift-call` judges the task branch
Then the files of the main branch and of the epic are not the task's, and the branch passes. Its own file outside the plan is refused. An edit inside that merge, in a file only one side changed, is refused too. A merge of a branch the main branch does not hold is no merge of the main branch: its files stay outside the plan

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2408 — a merge by the button carries a merge of the main branch

Given a task branch carrying a merge of the main branch, merged into the server epic by the button
When the end of the turn judges the epic branch
Then the files the main branch brought are not «вне плана задачи». The task's own file outside the plan is refused with its key, and so is an edit inside the merge of the main branch

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2409 — the main branch merged straight into a task over its own commits

Given a task branch with its own commit outside the plan and the main branch merged straight into it after that commit
When `plan-drift-call` judges the task branch, and later the epic branch after the merge by the button
Then that merge is no merge of the main branch. The own file is refused on the task branch, and in the epic while the server epic stands on the merge by the button

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2413 — the refusal names the form of the line it reads and the window only where the mark does not hold

Given a branch with files outside the plan and a holding mark, then a branch whose mark does not hold
When `plan-drift-call` runs, and the line of the printed form is added to the progress for each file
Then the refusal prints `- **Файл добавлен:** \`<путь>\` — <причина>` and names no window; the added lines lift it; where the mark does not hold the refusal names `plan-window` and `plan-ask-guard` with its move

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2414 — a repeated stop is released and written to the journal

Given a branch with a file outside the plan
When the end-of-turn hook runs with `stop_hook_active` true after its own refusal, then false, then `plan-drift-call --push` runs, then a new file outside the plan comes and the hook runs with `stop_hook_active` true twice
Then the repeat of its refusal passes and stands in the journal; the first stop is refused, the push exits with 1. The new refusal is given first and released only on its repeat. A clean answer forgets the last refusal, and a repeat in another session of the same repository is refused

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2415 — a file outside the history is no file of the branch

Given a branch with an untracked file outside the plan, a file added to the index without a commit, and an uncommitted edit of a named file
When `plan-drift-call` runs
Then the untracked file is not named and a draft alone does not refuse; the added file is named; the edit of the named file passes

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2416 — a light plan with a full diff names the edit of plan.md first

Given a light plan and a diff of the full path
When `plan-drift-call` runs
Then the refusal names the edit of plan.md to the full path and its commit before the roles and the window

Covered: `projects/agent-kit/tests/plan-drift.test.sh`.

### SC-AK-2553 — a reading of `qa-engineer` still going is named apart from a missed one

Given a task branch whose only `qa-engineer` record is not finished yet and has read a part of the current diff by the bare `plan-diff-read`
When the step of the result check judges the reading
Then the refusal says the reading is still going and the set starts on its answer with `PLAN-DIFF <D> <H> match`, and does not call it missed; an unfinished record without that command, or one that read a former diff, is refused as a missed reading

Covered: `projects/agent-kit/tests/cause-steps.test.sh`.

### SC-AK-2554 — an answer about a former diff or plan is told to read again

Given a finished `qa-engineer` record whose answer ends with `PLAN-DIFF <D> <H> match` for a diff or a plan a later commit moved
When the step of the result check judges the reading
Then the refusal says the answer checked the former diff or plan and a commit after the reading moved it. It tells the role to read again by the bare `plan-diff-read` and prints no template of the answer form

Covered: `projects/agent-kit/tests/cause-steps.test.sh`.

### SC-AK-2548 — a reading of the current diff that does not count names what is missing

Given a finished `qa-engineer` record whose answer ends with the current `PLAN-DIFF <D> <H> match`, and whose reading went through a pipe or a prefix, or covered one part of two
When the step of the result check judges the reading
Then the refusal opens with «роль не сверила итог с планом» and names the move. A reading that is not bare is done again without a prefix, a pipe, a redirect or an argument but `--part N`. Unread parts are read by `--part N`. A bare reading of every part passes

Covered: `projects/agent-kit/tests/cause-steps.test.sh`.

### SC-AK-2536 — a role call after one `cd` to an absolute path counts

Given a role that read every part of the plan or of the diff as `cd /abs && node …task-flow-script.mjs plan-read <file> --part N`
When the reading is judged
Then the reading counts, and the prompt of the role asks for a call of its own per part

Covered: `projects/agent-kit/tests/plan-proof-cd.test.sh`.

### SC-AK-2537 — another form of `cd` does not count and the refusal names the bare form

Given a role call after `cd rel`, `cd ~/x`, `cd "$X"`, `cd /a;`, two `cd`, an assignment after `cd` or a pipe
When the reading is judged
Then the call is not counted, and the refusal names the bare form of the call

Covered: `projects/agent-kit/tests/plan-proof-cd.test.sh`.

### SC-AK-2539 — the reading of the diff hides the service directories

Given a branch that edits code, `docs/plans/` and `.claude/rt-kit/assignments.md`
When a role reads the diff by `plan-diff-read`
Then the code stands in the reading, and the directories the verdict does not judge do not

Covered: `projects/agent-kit/tests/plan-drift-base.test.sh`.

### SC-AK-2540 — a branch of a chain is judged against its parent branch

Given a task branch taken from the branch of another task of the same epic
When the diff of the branch is judged
Then the base is the parent branch, not the epic branch, and a file of the parent is not named outside the plan
And the own copy of the branch on the server is never the base, and a parent edited after the branching stays the base
And a pushed child carries the commit of the parent's plan, so it is never the base of the parent, before a fix of the parent and after it

Covered: `projects/agent-kit/tests/plan-drift-base.test.sh`.

### SC-AK-2546 — a branch without its own plan keeps the parent standing on its head

Given a task branch just taken from a parent branch on the server, with no plan of its own yet
When the diff of the branch is judged
Then the parent standing on the head is the base, and no file of the parent is named «план не одобрен»
And code committed before the plan is named against the parent, and a branch on the server ahead of the head is never the base

Covered: `projects/agent-kit/tests/plan-drift-base.test.sh`.
