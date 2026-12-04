# Progress

## Where we stand

- **State:** `этап-идёт`
- **Stage:** 1 of 2 — the measure in the package
- **Done:** the grill closed by assumptions, the task RT-3924, the branch, the plan approved by the owner with the mark of `plan-red`
- **Next step:** the spec of the measure per merged PR, step 1.1
- **PR:** not open yet

## Steps

- [x] 1.1 The spec: terms, the label codes, rules and scenarios SC-AK-2260…2264 of the measure per merged PR
- [x] 1.2 The bindings of the new rules in the spec's implementation
- [x] 1.3 The functions and the mode `--per-pr` in `owner-nudges.mjs`
- [x] 1.4 The cases of the scenarios in the set
- [>] 2.1 The script `owner:pr` in `package.json` as `node tools/owner-nudges.mjs --per-pr --harness .claude/,docs/constitution/,tools/,projects/agent-kit/,docs/specs/agent-kit/`
- [ ] 2.2 The package built and laid out: the tree's copy of the counter carries the mode
- [ ] 2.3 The frozen labels of the baseline in `docs/plans/agent-kit-v2-baseline-labels.tsv`, without text
- [ ] 2.4 The labels are matched to the session records
- [ ] 2.5 The recount in the progress: a table of the six numbers of «Baseline, step 0» for product and harness — sessions, PRs, interventions, wrong results, Esc, approved again — each row in the form `| product sessions | <old> | <new> | <reason> |`, the second word one of sessions, PRs, interventions, wrong, Esc, approved
- [ ] 2.6 «Baseline, step 0» of the draft takes the numbers of the recount, names the command, the labels file and the cut-off of 3 December, and says the labelling by a model stays outside the command

## Decisions along the way

- **The draft of v2 enters the tree with this branch** — it was an untracked file of the main
  checkout, and stage 2 edits it. Affected stage of the plan: 2.

- **The scenarios take SC-AK-2260…2264, not the next free number** — the live branch RT-3871 took
  2231…2238 while this plan was written; `spec-next-id` names the next free number only at the
  moment it runs. Affected stage of the plan: 1.
- **`META` is not an intervention** — it is the owner ordering work on the harness, not correcting
  the agent; decided by the owner by menu; the draft's hand count included it, the recount states the difference. Affected stage
  of the plan: 2.

- **git gets the bounds of the window as UTC moments, not as days** — `git log --since 2026-11-10`
  reads the day at the current hour of the local zone, so the set of PRs would depend on the hour
  of the run; the bounds come from `windowOf` as `@<seconds>`, and the code keeps the committer
  date check. Found by `product-strategist` on the plan. Affected stage of the plan: 1.
- **A label row outside the window is neither in the window nor «without a record»** — 34 rows of
  the frozen file are from 4 December, after the cut-off; «without a record» names only a row
  inside the window that matches no entry, as the sample line of the plan shows. Found by
  `goal-critic` on the plan. Affected stage of the plan: 1.
- **Every check of the plan keeps its command, and its expected result loses the backticks** — the
  plan wrote each expected result in backticks, `= 5`, and the engine reads a backticked result as
  one exact line, so `= 5` waits for the line «= 5» and no step can match; `plan-check` takes the
  form as known, and `plan-red` saw red for that reason too. The command of each step stays as
  approved. Affected stages of the plan: 1, 2.

- **Check of step 1.1 replaced:** `set -o pipefail; grep -o 'SC-AK-226[0-4]' docs/specs/agent-kit/turn-guards/flow-script/metric/scenarios.md | sort -u | wc -l` → = 5
- **Check of step 1.2 replaced:** `set -o pipefail; grep -oE 'ownerEventOf|sessionKindOf|mergedPrs|readLabels|measurePerPr|perPrLines' docs/specs/agent-kit/turn-guards/flow-script/metric/implementation.md | sort -u | wc -l` → = 6
- **Check of step 1.3 replaced:** `node projects/agent-kit/assets/checks/owner-nudges.mjs --per-pr --since 2026-11-10 --until 2026-12-03 --harness .claude/,docs/constitution/,tools/,projects/agent-kit/,docs/specs/agent-kit/` → /^coverage: \d+ of \d+ merged PRs tied to a session$/
- **Check of step 1.4 replaced:** `set -o pipefail; grep -o 'SC-AK-226[0-4]' projects/agent-kit/tests/owner-nudges.test.sh | sort -u | wc -l` → = 5
- **Check of step 2.1 replaced:** `grep -c '"owner:pr"' package.json` → = 1
- **Check of step 2.2 replaced:** `grep -c 'per-pr' tools/owner-nudges.mjs` → >= 1
- **Check of step 2.3 replaced:** `awk -F'\t' 'END{print NR-1}' docs/plans/agent-kit-v2-baseline-labels.tsv` → = 734
- **Check of step 2.4 replaced:** `pnpm run -s owner:pr -- --since 2026-11-10 --until 2026-12-03 --labels docs/plans/agent-kit-v2-baseline-labels.tsv` → /^labels: 734 rows, \d+ in the window, 0 without a record/
- **Check of step 2.5 replaced:** `grep -cE '^\| (product|harness) (sessions|PRs|interventions|wrong|Esc|approved) ' docs/tasks/RT-3924-owner-interventions/progress.md` → = 12
- **Check of step 2.6 replaced:** `grep -c 'owner:pr -- --since 2026-11-10 --until 2026-12-03 --labels docs/plans/agent-kit-v2-baseline-labels.tsv' docs/plans/agent-kit-v2-design.md` → >= 1

## Sessions

### 2026-12-04

- The task, the branch and the plan; the draft of v2 copied into the branch.
- The plan rewritten three times before approval: the roles' two rounds, then an outside review that ran `plan-check` (five refusals) and found checks green before the work. Lesson: `plan-check` runs before the roles read a plan.
