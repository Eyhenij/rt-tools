# Binding — a plan reaches the owner only after the roles read its last text

A statement of the spec and the place where it is carried out. The link goes by the text of the
statement: a removed statement is removed together with its line.

## The proofs

- **A role proves the reading only by the canonical command over every part, in a finished record of a role of the path.** — `projects/agent-kit/assets/checks/plan-proof.mjs:planProofFault` — the proof; `projects/agent-kit/assets/task-flow/source/session.mjs:roleRecords` — the records of the roles; scenarios `SC-AK-2124`, `SC-AK-2125`
- **Role records cannot be written by a tool or by a shell command naming their path.** — `projects/agent-kit/assets/checks/task-flow-script.mjs:GUARD_SETTINGS` — the role records among the guarded paths; `projects/agent-kit/assets/checks/flow-guard-run.mjs:guardContext`; scenario `SC-AK-2126`
- **`qa-engineer` proves the run only by `plan-run` ending with `PLAN-RUN-END <H>`, without `dirty` and `timeout`.** — `projects/agent-kit/assets/checks/plan-run.mjs:runPlanText`; `projects/agent-kit/assets/checks/plan-proof.mjs:planProofFault`; `projects/agent-kit/assets/checks/plan-proof.mjs:runProof` — the step or the suite the limit ran out on; `projects/agent-kit/assets/checks/flow-step.mjs:replacedCheck` — the replaced check a step runs; scenarios `SC-AK-2127`, `SC-AK-2184`, `SC-AK-2185`
- **`plan-run` writes nothing.** — `projects/agent-kit/assets/checks/plan-run.mjs:runPlanText` — the fingerprints of the files before and after; scenario `SC-AK-2127`
- **The suites of the row «Input» run side by side in the root of the tree, each in what is left of the limit.** — `projects/agent-kit/assets/checks/plan-run.mjs:checkRunner` — the suites side by side; `projects/agent-kit/assets/checks/plan-run.mjs:runPlanText`; `projects/agent-kit/assets/checks/flow-step.mjs:runCheckAsync` — the folder of the run; `projects/agent-kit/assets/checks/task-flow-script.mjs` — awaits the run; scenario `SC-AK-2280`
- **A suite of the Input row runs once per run.** — `projects/agent-kit/assets/checks/plan-run.mjs:checkRunner` — the kept output; `projects/agent-kit/assets/checks/plan-run.mjs:suitesOf`; scenario `SC-AK-2336`
- **`plan-run` stops at the run limit and ends with `timeout`.** — `projects/agent-kit/assets/checks/plan-commands.mjs:runLimitMs` — the limit of the main branch; `projects/agent-kit/assets/checks/plan-run.mjs:runPlanText`; scenario `SC-AK-2336`
- **`plan-red` gives no mark to a plan whose red run is longer than the run limit.** — `projects/agent-kit/assets/checks/flow-plan.mjs:runPlanRed`; `projects/agent-kit/assets/checks/plan-run.mjs:checkRunner` — `overrun()` names the longest suite or step; scenario `SC-AK-2337`
- **A run with no end line is refused with its move.** — `projects/agent-kit/assets/checks/plan-proof.mjs:runProof` — `background`; `projects/agent-kit/assets/checks/plan-proof.mjs:planProofFault`; scenario `SC-AK-2419`
- **`goal-critic` proves the reading by the fingerprint of the grill.** — `projects/agent-kit/assets/checks/plan-proof.mjs:planProofFault`; scenario `SC-AK-2418`
- **`plan-run` of the branch plan runs the replacements of its course of work under the fingerprint of the plan text.** — `projects/agent-kit/assets/checks/plan-commands.mjs:runPlanCommand`; `projects/agent-kit/assets/task-flow/source/plan-text.mjs:planOf`; scenario `SC-AK-2411`
- **A verdict line with blockers above zero refuses the window, and the refusal gives a ready prompt for the role.** — `projects/agent-kit/assets/checks/plan-proof.mjs:planProofFault`; scenario `SC-AK-2135`
- **The answer of a background role is read from the hand-back record of the same agent id.** — `projects/agent-kit/assets/task-flow/source/session.mjs:roleRecords`; scenario `SC-AK-2134`

## The window and the exit

- **The menu of a stuck step passes whatever the state of the plan.** — `projects/agent-kit/assets/checks/plan-proof.mjs:stuckMenu`; `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk`; `projects/agent-kit/assets/checks/flow-verdict.mjs:holdReason` — the same menu again after a bare «подскажу путь»; scenario `SC-AK-2461`
- **A working plan.md that differs from its last commit refuses any other window, with a holding mark too.** — `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk`; scenario `SC-AK-2132`
- **While the plan of the branch has no holding mark, any other window is refused when the plan is not committed or the proofs for `H` are missing.** — `projects/agent-kit/assets/checks/plan-proof.mjs:planWindow`; `projects/agent-kit/assets/checks/plan-commands.mjs:runPlanCommand` — `plan-ask-call`; `projects/agent-kit/assets/hooks/plan-ask-guard.sh`; scenarios `SC-AK-2131`, `SC-AK-2133`
- **On a branch with a plan, a window about the plan stands only in the exact form.** — `projects/agent-kit/assets/checks/plan-proof.mjs:planWindow`; scenario `SC-AK-2130`
- **The exit from the host's plan mode passes only with the proofs for `H` of its plan.** — `projects/agent-kit/assets/checks/plan-proof.mjs:planProofFault`; `projects/agent-kit/assets/hooks/plan-ask-guard.sh`; scenario `SC-AK-2140`
- **A broken engine, an empty input or the time limit refuses the windows about a plan and the exit.** — `projects/agent-kit/assets/hooks/plan-ask-guard.sh:broken`; `projects/agent-kit/assets/checks/plan-commands.mjs:runPlanCommand` — an empty input; scenario `SC-AK-2141`

## The order before the window

- **`plan-red` needs no answer of the owner: after the roles of the path read the plan and every check ran red, it writes the ready record.** — `projects/agent-kit/assets/checks/flow-plan.mjs:runPlanRed`; `projects/agent-kit/assets/task-flow/source/marks.mjs:writeReady`; `projects/agent-kit/assets/checks/flow-guard.mjs:shellGuards` — no shell write into the directory of ready records; `projects/agent-kit/assets/checks/plan-run.mjs:snapshot` — the ready records among the guarded marks; scenario `SC-AK-2400`
- **`plan-red` without a session record names it.** — `projects/agent-kit/assets/checks/flow-plan.mjs:runPlanRed`; scenario `SC-AK-2420`
- **The window of a task after the hand-off of its file and the window of an epic plan after the reading of its roles stand.** — `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk`; `projects/agent-kit/assets/checks/plan-proof.mjs:planWindow`; scenario `SC-AK-2421`
- **A window about a task plan without a ready record of the current plan text is refused, and the refusal names `plan-red`.** — `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk`; `projects/agent-kit/assets/checks/flow-plan.mjs:planAskInput` — `ready(branch)`; `projects/agent-kit/assets/task-flow/source/marks.mjs:ready`; scenario `SC-AK-2401`
- **A window about a plan text the approval mark holds is refused, and so is one after an approving answer of an exact-form window about the current text.** — `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk`; `projects/agent-kit/assets/checks/flow-plan.mjs:planAskInput` — `approved(hash, text)`; scenario `SC-AK-2402`
- **After the window `plan-red` takes the red output of the ready record and writes the mark by the owner's answer.** — `projects/agent-kit/assets/checks/flow-plan.mjs:runPlanRed`; `projects/agent-kit/assets/checks/flow-plan.mjs:approvingEntry`; scenario `SC-AK-2403`
- **The roles of the path are named in one place: three on the full path, `qa-engineer` alone on the light path.** — `projects/agent-kit/assets/checks/flow-plan.mjs:PATH_ROLES`; `projects/agent-kit/assets/checks/flow-plan.mjs:pathRoles`; `projects/agent-kit/assets/checks/plan-commands.mjs:lightOf`; scenario `SC-AK-2404`
- **The write of plan.md and `plan-red` judge the decision and the claims while no mark holds the text.** — `projects/agent-kit/assets/checks/flow-plan.mjs:writtenPlanProblem`; `projects/agent-kit/assets/checks/flow-plan.mjs:runPlanRed`; scenario `SC-AK-2405`

## The mark

- **The approval mark holds the fingerprint of the plan text, and holds only while it equals the text of the last commit of plan.md.** — `projects/agent-kit/assets/task-flow/source/records.mjs:approvalFault`; `projects/agent-kit/assets/task-flow/source/plan-text.mjs:planTextAt`; scenario `SC-AK-2136`
- **Only the chosen approving option of an exact-form window whose preview has the current `H` gives a mark.** — `projects/agent-kit/assets/checks/flow-plan.mjs:runPlanRed`; scenario `SC-AK-2139`
- **The approval mark holds while the plan text equals the text it was given for; nothing else takes it off.** — `projects/agent-kit/assets/task-flow/source/records.mjs:approvalFault`; `projects/agent-kit/assets/task-flow/source/plan-text.mjs:heldText`; `projects/agent-kit/assets/checks/flow-plan.mjs:runPlanRed` — the record confirmed at the write; scenarios `SC-AK-2136`, `SC-AK-2322`, `SC-AK-2323`, `SC-AK-2324`, `SC-AK-2326`, `SC-AK-2327`, `SC-AK-2328`, `SC-AK-2329`, `SC-AK-2330`, `SC-AK-2331`
- **A mark of the former edition holds while the plan text equals the text of its plan commit.** — `projects/agent-kit/assets/task-flow/source/records.mjs:approvalFault`; `projects/agent-kit/assets/task-flow/source/plan-text.mjs:heldText` — `sameAt`; `projects/agent-kit/assets/checks/plan-commands.mjs:listLegacy` — the legacy list; scenarios `SC-AK-2138`, `SC-AK-2325`
- **A replacement line written for an old check of a step does not cover the check an edit of plan.md wrote.** — `projects/agent-kit/assets/task-flow/source/plan-text.mjs:freshOf`, called by `projects/agent-kit/assets/task-flow/source/plan-text.mjs:planOf` and `projects/agent-kit/assets/checks/flow-step.mjs:planOfBranch`; scenario `SC-AK-2332`
- **After a committed edit of plan.md, `plan-red` runs the checks of the new text on the tree of the start of the work.** — `projects/agent-kit/assets/checks/flow-plan.mjs:runPlanRed`; `projects/agent-kit/assets/task-flow/source/plan-text.mjs:planTextAt` — `base`; scenario `SC-AK-2339`
- **The guard of the course of work asks the owner about a new line of the owner.** — `projects/agent-kit/assets/checks/flow-guard.mjs:judgeProgress`; `projects/agent-kit/assets/checks/plan-revised.mjs:ownerRevisions`; `projects/agent-kit/assets/checks/flow-decision.mjs:scenariosOf` — the ranges of the Sign line; scenarios `SC-AK-2192`, `SC-AK-2338`
- **A replacement of a step check is read whole by one function, and an item «Файл добавлен» runs to the next item, blank line or heading.** — `projects/agent-kit/assets/checks/work-steps-lib.mjs:replacementsOf`; `projects/agent-kit/assets/task-flow/source/steps.mjs:replacementsOf` — the port of the engine; `projects/agent-kit/assets/task-flow/source/plan-text.mjs:effectivePlan`; `projects/agent-kit/assets/task-flow/source/plan-text.mjs:freshOf`; `projects/agent-kit/assets/checks/flow-step.mjs:replacedCheck`; `projects/agent-kit/assets/checks/flow-step.mjs:withReplacements`; `projects/agent-kit/assets/checks/plan-revised.mjs:ownerRevisions`; scenarios `SC-AK-2281`, `SC-AK-2410`
- **Returning plan.md to the text of its last plan commit is never refused.** — `projects/agent-kit/assets/checks/flow-plan.mjs:writtenPlanProblem`; `projects/agent-kit/assets/checks/flow-guard.mjs:judgeShell` — the shell form, and `projects/agent-kit/rust/src/guard_shell.rs:judge_shell` — the same form in the binary; scenarios `SC-AK-2412`, `SC-AK-2417`

## The claims of the plan

- **A range of scenarios in the row «Input» is read whole.** — `projects/agent-kit/assets/checks/flow-decision.mjs:scenariosOf`; `projects/agent-kit/assets/checks/flow-decision.mjs:newScenariosOf` — the numbers after «new:»; scenario `SC-AK-2187`

## The epic plan

- **A window about a plan on the main branch is refused.** — `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk`; scenario `SC-AK-2170`
- **On an epic branch a window about the plan stands after the roles read the epic plan, and only in the exact form.** — `projects/agent-kit/assets/checks/plan-epic.mjs:epicPlanOf`; `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk`; scenario `SC-AK-2171`
- **`plan-red` on an epic branch writes the approval mark of the epic plan.** — `projects/agent-kit/assets/checks/flow-plan.mjs:runPlanRed`; scenario `SC-AK-2172`

## The measure

- **`plan-ask-live.sh --count` reports the windows and exits that passed without proofs for `H`.** — **Not carried out by a machine:** the measure reads the session records of this machine and is run by hand, `projects/agent-kit/tests/real-data/plan-ask-live.sh --count`; the replay of the day holds it in `projects/agent-kit/tests/owner-waits-replay.test.sh`, scenario `SC-AK-2142`
