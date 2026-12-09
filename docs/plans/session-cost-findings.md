# Findings of the epic about the time and money of agent sessions

The findings accumulate here, next to the plan `docs/plans/session-cost.md`. The owner reads them
when the epic is over.

## RT-4017 — the money meter in `session:time`

The review of the rules by the role `skill-curator`, 08.12. Ready texts of each edit stand in its
reply; the lines below name the finding, its price and its address.

- **A number or an exit code in backticks passes the plan check and never matches.** `formProblems`
  of `tools/flow-plan.mjs` takes `` `>= 20` `` for the line form; `plan-red` and `plan-run` show it as
  an honest red. Steps 3.4 and 3.5 could never pass: two replacement lines in the progress and one
  more reading of the plan by the roles. The warning lives only in the cold part `pitfalls-2.md` of
  `task-flow`, written there in backticks itself. **Address:** rules layer — refuse such a step on the
  write in `checks/flow-plan.mjs:formProblems`; the companion line of `task-flow-plan`; the template
  line of the tree pattern `task-delivery-loop-run` names the four forms.
- **The state table orders `plan-red` once, after the approval, while the window needs it before.**
  `plan-commands.mjs:218` refuses the window until a ready record exists, which only `plan-red`
  writes; run from a shell without `RT_FLOW_TRANSCRIPT`, a task plan reports «no canonical reading»
  for every role, which reads as roles that never read. **Address:** rules layer — the action of the
  state `задача-взята` in `task-flow/flow.js`; a section of `patterns/task-flow-start.md` with the
  call that names the journal; `checks/flow-plan.mjs:runPlanRed` refuses an unnamed journal as the
  epic branch of the same code does.
- **A line of overrun without an arrow lifts no budget.** «превышение `tools/session-time.mjs`: плюс
  189 против плюс 140» parsed to nothing in `budgetsOf` of `tools/plan-drift.mjs`; the refusal does
  not say which form lifts it, and «140 → 189» would set a limit shorter than the file. The session
  rewrote the code by hand to fit 392 lines. **Address:** rules layer — a paragraph of
  `patterns/code-design-choose.md` with the form `` `path` 392 → 441 строк, превышение: <reason> ``;
  the refusal of `checks/plan-drift.mjs` names that form.
- **A review role answered with its own background run still going.** The answer of round two then
  waited over an hour. **Address:** rules layer — `agents/qa-engineer.md`, `goal-critic.md`,
  `product-strategist.md`, section «One instance per task»: no run of the role stays in the
  background when it answers.
- **Untracked drafts in a shared copy refuse every push set of it.** `rt_push_mark_dirt` counts
  untracked files: first seven empty folders of this epic, then the filled drafts of the paused epic
  RT-3980 (its task folders RT-3981…RT-3985 and its epic plan, both on its own branch). The owner was asked
  only after the refusal and allowed a temporary exclusion. The drafts still stand untracked: the next
  push set of the copy refuses again. **Address:** rules layer — an item of «Common misses» of
  `patterns/epic-flow-declare.md`: empty folders leave in the same turn, filled drafts of another
  epic are asked of the owner before the first push set of the new epic.

## RT-4018 — the reasons of the branches off the full course

The review of the rules by the role `skill-curator`, 08.12. Ready texts of each edit stand in its
reply; the lines below name the finding, its price and its address.

- **A suite part its runner sources ran alone and moved HEAD in the working copy.**
  `tools/tests/archive-record-refusals.sh` has no guard on its fixture variable: run by itself,
  `git -C "$R" checkout --detach` and `(cd "$R" && git reset --soft HEAD~1)` ran in the copy, HEAD
  left the branch and went six commits back. Only the detach before the resets kept the branch in
  place. About 2 minutes, recovered by `git symbolic-ref`. **Address:** rules layer — `testing`: a
  part sourced by its runner builds its own fixture or opens with `: "${R:?…}"`; the same line as the
  first command of the part.
- **The step scripts were removed by a commit to get past `task:archive`.** The refusal named no way
  out, and `archive-record` says only that a script of the plan leaves with the folder. The PR guard
  measured the steps again from history, every step failed, two reverts followed. About 3 minutes,
  four extra commits on the host. **Address:** tree — `archive-record`: a step script is never
  removed to let the command pass; a refusal on a script the plan brought is a defect of the command.
- **No rule text names the revision by a line «Файл добавлен».** `task-flow-plan` says the plan
  changes only by a commit; the engine keeps the approval for a line «Файл добавлен»
  (`tools/task-flow/source/plan-text.mjs`). The owner's menu described the revision as a new commit
  and a new approval, and the review of the goal marked the answer «частично». **Address:** rules
  layer — `task-flow-plan`: a file outside the plan enters by that line, and the approval holds.
- **`qa-engineer` read the plan diff through a redirect.** The push gate counts only the bare call
  (`tools/plan-drift.mjs:diffProofFault`); the role text says «bare» without saying a redirect
  leaves the read uncounted. One push set, about 6 minutes. **Address:** rules layer — the role text
  of `qa-engineer`, section on checking the result against the plan.
- **The owner was asked to read a threshold of the executor's own plan.** «10% от чего?» about the
  epic plan; the answer came 35 minutes later with the owner's irritation. **Address:** tree — the
  override of `task-flow-owner`: a gap in a text the executor wrote is closed by the executor and
  written as «closed by assumption».
- **The drafts of RT-3980 lie outside the tree, in no branch: one deletion loses them.** The finding
  of RT-4021 on these drafts stands; its priority rises.

## RT-4043 — the menu of a stuck step passes the window guard

The review of the rules by the role `skill-curator`, 08.12. Four review rounds, one revert of the
archive commit.

- **A guard that releases a text the session writes by its exact form is tested on every form the
  session is told to write.** `stuckMenu` matched only the bare labels; rounds two and three found
  quotes, capitals and the « (Recommended)» tail — all already in the windows of 08.12 and in the
  owner's standing instruction. **Address:** tree — `agent-kit-source`. **Metric:** review rounds per
  guard edit, down from 4.
- **A refusal test asserts the condition its refusal names, and its probe carries every input the
  code path reads.** The probe without `menu` passed without reaching `stuckMenu`; only a mutant showed
  it. **Address:** package — `testing`; companion — the example `projects/agent-kit/tests/plan-proof-lib.sh`.
  **Metric:** mutants a round finds alive, down from 1.
- **A count of cases the review may add expects a floor, not an exact number.** Step 1.3 `= 7` turned
  red at 9 cases and cost a revert of the archive commit. **Address:** package — `task-flow-plan`,
  cold part. **Metric:** archive records with a replaced step check, 21 of 69 now.
- **A replacement check is read with spaces folded.** A pattern with three spaces in a row stopped
  matching. **Address:** package — `task-flow-resume`, cold part. **Metric:** second replacements of
  one step, down from 1.
- **The handover section the hook writes is committed before the first edit.** After a compaction it
  left the copy dirty. **Address:** package — the instructions of the handover hook, else the entry
  from a handover in `task-flow-resume`. **Metric:** push sets refused for a dirty copy after a
  compaction, down from 1.

## RT-4020 — the yield of the review roles

The review of the rules by the role `skill-curator`, 08.12. Two review rounds, one revert of the
archive commit.

- **A check reads no line its own step writes into the progress.** The rerun before a PR measures a
  done step on the progress before the commit that first marked it; step 1.3's numbers and mark landed
  in one commit, and the way out cost a revert, a replacement line and a second take-apart. **Address:**
  package — `task-flow-plan`, the hot article on step checks and its cold part; a refusal of
  `plan-check` for a step command that reads the progress. **Metric:** archive records with a replaced
  step check, the same count as in the RT-4043 item above.
- **A read of `plan-diff-read` holds until the code diff or a revision line of the progress moves.**
  A reworded overrun and a replaced check voided the read as a fix commit does; `qa-engineer` read
  every part three times. **Address:** tree — `task-delivery-loop`, cold part: revision lines a round
  brings are committed before the read is asked. **Metric:** `plan-diff-read` calls per task, down
  from 3.

## RT-4023 — the time of the push set

The review of the rules by the role `skill-curator`, 08.12. Two review rounds and a third reading of the
fixes. Ready texts of each edit stand in its reply; the lines below name the finding, its price and its
address.

- **A fix of a review finding replaced the metric the owner named.** Commit `91158c1e2` rewrote the B
  sign of the epic from the median of the step to the set minutes per branch; `goal-critic` of round two
  found it, a second fix and a recount followed. On the light path the substitute would have reached the
  PR. **Address:** tree — `task-delivery-loop`: a finding against a sign the owner named is fixed in the
  work or in the expected shift, never in the metric; a sign the work cannot move goes to the owner by
  menu. **Metric:** round-two findings «owner's metric replaced» per task, down to 0.
- **A refused formatter call on the epic plan was followed by a whole-file write.** `flow-step-guard`
  refused `prettier --write` twice without naming a way; the executor wrote a placeholder over
  `docs/plans/session-cost.md` and restored it byte for byte from a scratch copy. **Address:** package —
  the reason strings of `checks/flow-guard.mjs:shellGuards`: a formatter's output goes to a scratch copy
  and comes back by Edit of the block it changed, never by Write of the whole file. **Metric:** Write
  calls on a guarded plan file shorter than the file, down to 0.
- **A commit landed with an empty author address.** `task:archive` had already taken the folder out of
  the index; `git add` of it failed, the `EM=…` after it was skipped and the commit after `;` still ran.
  The push guard refused, an amend fixed it. **Address:** tree — the commit blocks of
  `task-delivery-loop-run` write the address in each variable, never through a variable set by an earlier
  command; `archive-record`: the commit stages the record alone. **Metric:** push refusals for an
  undeclared commit account per task, down to 0.
- **Comments were cut to keep `.claude/rt-kit/project.sh` under 500 lines.** The tree split the file
  twice before for the same reason; it stands at 499 now. **Address:** package — `agent-kit-extend`: a
  profile at the length limit moves one subject into a part file it sources; tree — move the by-touch
  steps into a part file. **Metric:** file-size refusals on the profile per task.
- **The metrics report renamed checks into sums between two calls.** It names a check by the set its
  copy prints at the moment of the call, and the neighbour copy changed its set in between: the admin
  end-to-end suite came back as a sum. About 10 calls went to matching sums. **Address:** package — the
  cold part of `task-flow-cycle`: names are taken from one call and kept with the table; a code task —
  `metric-marks.sh` records the command with its sum. **Metric:** rows printed as a sum for a command
  present in any call of the period, down to 0.
- **The prose guard bans the word for a set run while the tree's tools print it.** Its replacement does
  not fit the push set, and `tools/epic-table.mjs` prints the word into text meant for plans.
  **Address:** tree — the fix of that word in `.claude/rt-kit/checks.json` becomes «запуск», and
  `tools/epic-table.mjs` prints «запуск на вершине». **Metric:** refusals on the word per task, down
  to 0.

## RT-4022 — the model of the review roles

- **A role edit reaches only sessions started after the layout.** The host reads role definitions at
  session start; the probe in the same session showed the old model, and round two went to the old
  instances. **Address:** package — a section «Role header: one field, not a copy» in
  `agent-kit-extend`: a lone `---` block merges by field; the check of a role edit runs in a new
  session and reads the model from the journal metadata. **Metric:** model probes per role edit, down
  to 1.
- **A move the host takes only from the owner's own message is asked in one line, not by a menu.**
  An answer in the question window starts no session; the exit guard asked four menus in a row.
  **Address:** package — an article in `task-flow-owner` after «A refusal by an external limiter…»,
  with the same exception in `flow-verdict.mjs` and `ask-judge.md`. **Metric:** menus per such move,
  down to 0.
- **A step whose evidence lives outside the branch is proved by a copy in the task folder.** The
  probe session was deleted with its journals, and step 2.2 went red. **Address:** package — an
  article in `task-flow-plan` after the article on checks taken from a run. **Metric:** steps re-run
  after a lost source, down to 0.
- **A finding against a rule the owner worded is never fixed by rewording it.** Round one replaced
  «growth of any limiter» by a noise band; round two reverted it. **Address:** tree —
  `task-delivery-loop` after the article on checking a finding. **Metric:** reverted fixes of a round
  per task, down to 0.
- **A throwaway repository of a suite copies every tree file the code under test calls.** The profile
  called a new script, one suite lacked it, and the first fix hid the gap in the profile.
  **Address:** package — the cold part of `testing`. **Metric:** suites red on a missing fixture
  file at the push, down to 0.
- **The epic table knows no state for a task the owner threw away.** Exit 11 reads only the deferred
  and the merged states; a thrown-away row waits for a branch that never comes, and the thrown-away
  task left the table. **Address:** package — `epic-text.mjs` reads the thrown-away state as not
  waited for. **Metric:** rows removed from an epic table to pass exit 11, down to 0.

## Left unresolved

- **The drafts of RT-3980 in the copy rt-tools-2** — the owner decides where they go before the next
  push set of the copy.
- **A row of the table of assignments names another project** — the row of the copy `rt-tools`
  (RT-3989) in `.claude/rt-kit/assignments.md`; the table is the owner's, a session does not edit it.
