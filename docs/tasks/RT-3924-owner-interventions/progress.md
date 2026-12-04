# Progress

## Where we stand

- **State:** `задача-взята`
- **Stage:** 0 of 2 — the plan rewritten after the roles' first reading, rewritten after an outside review: plan-check clean, every check red; waiting for the owner's approval
- **Done:** the grill closed by assumptions, the task RT-3924, the branch, the plan
- **Next step:** the roles read the plan, then the owner approves it
- **PR:** not open yet

## Steps

- [>] 1.1 The spec: terms, the label codes, rules and scenarios SC-AK-2260…2264 of the measure per merged PR
- [ ] 1.2 The bindings of the new rules in the spec's implementation
- [ ] 1.3 The functions and the mode `--per-pr` in `owner-nudges.mjs`
- [ ] 1.4 The cases of the scenarios in the set
- [ ] 2.1 The script `owner:pr` in `package.json` as `node tools/owner-nudges.mjs --per-pr --harness .claude/,docs/constitution/,tools/,projects/agent-kit/,docs/specs/agent-kit/`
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

## Sessions

### 2026-12-04

- The task, the branch and the plan; the draft of v2 copied into the branch.
- The plan rewritten three times before approval: the roles' two rounds, then an outside review that ran `plan-check` (five refusals) and found checks green before the work. Lesson: `plan-check` runs before the roles read a plan.
