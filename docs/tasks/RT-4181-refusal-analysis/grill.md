# Grill

## The owner request

> Отложи, делай основную работу эпика

The epic RT-4152 (day 2) was merged into `main` on 12.12 by PR #4170 and its card is closed. The
next epic is day 3 of the series. The owner's answer in the menu on 12.12, to «Брать его в дерево
rt-tools-2?»: «Объявляй день 3 (Recommended)». The other option was «День 3 вместе с RT-4175».
The chosen option said: declare the day 3 epic with its card and all its tasks, assign it to the
copy rt-tools-2, take the first task, which analyses what the agent did before each refusal on the
day 2 base; RT-4175 stays postponed in the queue.

## What the tree already has

- The series plan `docs/plans/step-engine.md`, row 3: «три главных источника отказов — стоп-вызовы,
  дрейф плана, вход из передачи: сначала разбор, что агент делал перед каждым отказом, потом правка
  того, что разбор объяснил». The same plan: the day 3 epic names the refusals of the three sources
  per branch from the day 2 base and a goal. By the owner's word of 10.12 day 3 also takes three
  findings of the rules review RT-4117: reading five lines of a rule counts as loading it; a plan
  refusal names a foreign call; the take-apart of a task folder does not remind that the goal role
  reads the PR body first.
- The day 2 base `docs/plans/series-base.jsonl`: 26 branches of the full course, 10.11–09.12, 50.65
  refusals per branch.
- The refusal lines of that base, by `node tools/refusal-read.mjs --lines` over the journals of every
  copy of the tree, filtered to the base branches and window: 1322 refusals, 50.85 per branch.
  By source: `hook` 803, `stop` 440, `result` 61, `permission` 18.
- The largest checks of the base, per branch: `skill-gate` 12.96 (337), `turn-exit-guard` 6.62 (172),
  `dispatch-broken` at the end of a turn 6.35 (165), `flow-step-guard` 4.12 (107), `prose-style-guard`
  3.08 (80), `turn-judge` 2.19 (57), `task-flow` 2.08 (54).
- `docs/plans/series-report-findings.md` lists the review findings that wait for day 3: the ones that
  change hook refusals could not be made before the base was taken.
- The day 2 G sign passed on 11.12: the report compared the base with the window after 0.51.0, 5
  sessions on task branches. Nothing carries over into day 3 as its first task.

## What the rules already say

- `epic-flow`: an epic is declared with its card and all task cards at once; its plan names the
  capability, the tasks in order and how the branches stand.
- `task-flow-owner`: the assignment row is the owner's; here it is given by the chosen menu option.
- `task-flow-start`: two answers «recommended» in a row close the remaining questions by assumption.
  The last three answers of this session were the recommended ones, so the six questions below are
  closed by assumption, and the owner sees them in the plan window.

**Cause:** the three largest sources of refusals — the end-of-turn checks, the plan and step guards and the rules gate at entry — refuse 38.2 times per branch of the day 2 base, and nobody has read what the agent did right before them — source: `docs/plans/step-engine.md` row 3 and the owner's word «Объявляй день 3 (Recommended)»

**Tasks of the grill:** 6

## Questions and answers

**Which three sources the day means**
Question closed by assumption, from the base numbers: «стоп-вызовы» is the source `stop` (440,
16.92 per branch: `turn-exit-guard` 172, `dispatch-broken` 165, `turn-judge` 57, the rest 46);
«дрейф плана» is the plan and step guards (217, 8.35 per branch: `flow-step-guard` 107, `task-flow`
54, `grill-gate` 32, `plan-drift-stop` 13, `plan-ask-guard` 11); «вход из передачи» is the rules gate
`skill-gate` (337, 12.96 per branch), which refuses an edit before the rules of the step are loaded at
the start of a session or after a handover. Together 994 of 1322, 38.2 per branch.

**Does the work change the application's behaviour**
Question closed by assumption: no product behaviour; the hooks, checks and rules of the package change.

**Does it need an edit of a law or a rule**
Question closed by assumption: rules and patterns yes, by what the analysis explains; laws no.

**What is not part of it**
Question closed by assumption: no hook is removed to lower the count (a removed hook does not lower
it by the series definition); no Rust port; RT-4175 stays apart.

**What will show it is closed**
Question closed by assumption: the series report on at least three branches of the full course after
the day 3 release prints the three sources at no more than half of the base, 19.1 per branch or less.
Fewer than three branches — the report says «данных мало», and the sign moves into the day 4 epic
as its first task, as day 2 did.

**Is there a sample**
Question closed by assumption: the day 2 epic `docs/plans/series-report.md` for the shape of the plan
and the release task; `tools/refusal-read.mjs` for reading the refusals.

## Decisions

- **Six tasks in order:** the analysis of what the agent did before each refusal of the three sources;
  the end-of-turn refusals; the plan and step guards; the rules gate at entry; the three findings of
  RT-4117; the release of the package of day 3. The fixes follow the analysis and change only what it
  explains. Rejected: fixing before the analysis — the series plan forbids it.
- **`dispatch-broken` is analysed first inside the end-of-turn task** — it is a failure of the hook
  dispatcher, not an action of the agent, 6.35 per branch.

## What is left unclear

- Whether the release goes the same day depends on the size of the fixes the analysis names; the plan
  window shows it.
