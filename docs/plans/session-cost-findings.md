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
  RT-3980 (`docs/tasks/RT-3981…RT-3985`, `docs/plans/check-evasion-blocked.md`). The owner was asked
  only after the refusal and allowed a temporary exclusion. The drafts still stand untracked: the next
  push set of the copy refuses again. **Address:** rules layer — an item of «Common misses» of
  `patterns/epic-flow-declare.md`: empty folders leave in the same turn, filled drafts of another
  epic are asked of the owner before the first push set of the new epic.

## Left unresolved

- **The drafts of RT-3980 in the copy rt-tools-2** — the owner decides where they go before the next
  push set of the copy.
- **A row of the table of assignments names another project** — the row of the copy `rt-tools`
  (RT-3989) in `.claude/rt-kit/assignments.md`; the table is the owner's, a session does not edit it.
