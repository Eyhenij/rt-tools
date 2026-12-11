# The findings of the review of the closed works of the epic RT-4089

The findings of the rules review of every closed task of the epic "Кит: правки по ревью вёрстки на
телефоне" accumulate here and wait for the owner's word. The file lies next to the plan of the epic —
`docs/plans/phone-review-fixes.md`.

## RT-4097 — the review of 9 December 2026

Loaded: `task-flow`, `task-delivery-loop`, `task-flow-plan`, `task-flow-archive`, `archive-record`,
`git-workflow-pr-body`, `ui-component-tests`, `ui-component-tests-screens`, `ui-component-tests-visual`,
`rt-tools-storybook`, `component-structure`, `styling-bem`, `rt-tools-styling`, `angular-patterns`,
`doc-style`, `browser-verification`, `git-workflow`, `git-workflow-push`. No edit of the gate map is
needed.

1. **The cost lines and the handover section before the push set** — tree,
   `.claude/skills/task-delivery-loop-run/SKILL.md`, section «9, 11–12». The demand of «Цена» and
   «Отменено» stands after the run, and the run section does not say that a handover section written by
   a compaction makes the copy dirty (code 3). Here the set ran again after the cost lines, and once
   stopped at code 3 on the handover. Proposed: the opening of the run section says the last round's
   commit already holds both lines and the copy is clean, the handover section included; the code 3
   line names the dirty copy. Medium.
2. **The visual gate runs at the stage** — tree, the same file, the lines about the showcase frames. A
   stage that moves a story's layout or order runs `visual-gate.mjs ui-kit-v2 --affected <base>` before
   its commit: here three stale references showed up only in the third push set. Medium.
3. **The live check of a kit edit is a finger in Safari on the iPhone simulator** — tree, the same file,
   the line «The live check runs in the pinned Chrome». The owner's word of 9 December lives only in a
   memory note; the box defect of the showcase was invisible in Chrome. Medium.
4. **A pinned sheet in a `contain: paint` box stands `absolute`** — tree,
   `.claude/skills/rt-tools-storybook/SKILL.md`, the article on the containing box, with its companion
   line naming `projects/ui-kit-v2/.storybook/storybook.scss`. Safari on iOS hit a fixed sheet only where
   the box stood before the page scrolled. Low.
5. **What to do until the engine is fixed** — tree, `.claude/skills/task-delivery-loop/GUARDS.md`: a
   refusal «роль не сверила итог с планом» after a `qa-engineer` answer ending in `PLAN-DIFF … match` goes
   to the owner, not to the role again; lines a step's check counts are committed before the commit that
   marks the step. Medium.
6. **The engine reads a role's answer only from a hand-back record** — package,
   `projects/agent-kit/assets/task-flow/source/session.mjs:roleRecords` and `hooks/role-calls.sh`. This
   host ends a role with plain text, so the push check never sees the answer. The spec of plan-read gets:
   where the host writes no hand-back, the text of the last assistant entry ended by `end_turn` is read.
   For the engine's developer. High.
7. **The final rerun of a step reads the progress before its first mark** — package,
   `projects/agent-kit/assets/checks/flow-step.mjs:progressOfStep`. Lines counted by the check and
   committed with the mark read as 0, the step loses its mark, the PR is refused. The spec of step-mark
   gets: the rerun sees the progress of the commit that first marks the step, with its marks taken back.
   For the engine's developer. High.
8. **Small engine notes** — package: a hand run with `RT_FLOW_TRANSCRIPT` reads nothing (one sentence in
   the open question of the plan-read spec); `plan-text.mjs` `LIFT.added` takes one path per line, and a
   line with three paths should be refused by name. Low.

## RT-4098 — the review of 10 December 2026

Loaded: `task-flow`, `task-delivery-loop`, `task-delivery-loop-run`, `task-flow-plan`, `task-flow-owner`,
`task-flow-start`, `task-flow-handover`, `task-flow-archive`, `archive-record`, `code-design`,
`code-design-choose`, `kit-approval`, `spec-driven`, `doc-style`, `doc-style-human`, `testing`,
`component-structure`, `angular-patterns`, `ui-component-tests`, `browser-verification`,
`browser-verification-stand`, `git-workflow`, `git-workflow-push`, `git-workflow-hosting`,
`git-workflow-pr-body`. Findings 3 of RT-4097 and the engine items 6–7 above came back and are not
repeated.

1. **What the push set refuses before its first step is asked at the end of the stages** — tree,
   `.claude/skills/task-delivery-loop-run/SKILL.md`, the stage block. The readiness question
   (`rt_push_ready_unmet`, here a missing approvals record), `plan-drift-call --push` and
   `check:kit-weight` run once when the stages end. Here the set refused three times before its first
   step. Metric: «not started» runs per branch of `tools/push-set-runs.mjs`, 3 → 0. High.
2. **The plan-diff gives `qa-engineer` paths the drift check never judges** —
   `tools/plan-drift.mjs:224` cuts only the task folder and the archive from the diff, while its `SERVICE`
   list also skips `docs/plans/`, the proposals, the analyses and the assignments. The role reported drift
   for the epic's findings file; a «Файл добавлен» line and a second reading followed. Metric: drift
   answers naming only a service path, → 0. High.
3. **The simulator check has no rule** — tree, an override of `browser-verification` and of
   `browser-verification-measure`: a phone-facing kit edit is accepted in Safari on the iOS simulator; two
   calls of the simulator tool stand about ten seconds apart, so a timing sign is held by a proxy delay of
   the one awaited chunk; a screen record has a variable frame rate and is read by `ffprobe` timestamps.
   The gate map sends the simulator tool to `browser`. Metric: recordings redone per task, 1 → 0. High.
4. **A stand stop demands the stand pattern** — tree, `.claude/rt-kit/gate-map.sh`, the `stop` verb and
   the `docker … stop` line: the stop the machine rules order was refused until a 309-line pattern was
   read. Metric: gate refusals on a lone `stop`, → 0. Medium.
5. **The draft guard names another developer's draft** — tree,
   `.claude/hooks/git-guard-draft-ready.sh`: a head with no local branch was made on another machine
   (#4146) and is skipped. Metric: draft-guard refusals naming a head with no local branch, → 0. Medium.
6. **The single-spec command replays from the nx cache** — tree, `CLAUDE.md` and the companions of
   `testing`, `component-structure`, `ui-component-tests`: the command gets `--skip-nx-cache
   --output-style=static`. Here a 95 ms run with no jest output read as a pass. Medium.
7. **A behaviour edit rereads the comments of the symbols it changed** — package, pattern
   `doc-style-write`: a comment nobody touched keeps the old behaviour, and nothing loads the rule for it.
   The review found four such comments. Low.
8. **A new rule is bound to the symbol that carries the new behaviour** — package, pattern
   `spec-driven-domain`, the miss «A rule inferred from the call graph errs silently». Here the binding
   pointed at a function older than the change. Low.
9. **Commit scopes are the `scope-enum` list** — tree, `git-workflow-push` «This tree»: `rt:docs` is no
   scope. Low.

## RT-4099 — the review of 11 December 2026

1. **The plan template asks for folders in the footprint, and the drift check counts exact paths
   only** — package, the plan template and the cold part of `task-flow-plan`: the footprint row names
   library and application files by exact path, and a folder, a mask or a stub names nothing. Here 12
   of 26 «Файл добавлен» lines were files under folders the plan named. Metric: such lines → 0. High.
2. **A change of look does not name the snapshot references and CONTEXT.md in the plan** — tree,
   `task-delivery-loop-run`: the footprint of a look change names `__snapshots__/<story>.png` and the
   CONTEXT.md files by exact path. Here 10 lines. Metric: such lines → 0. Medium.
3. **Revision lines are not gathered into one commit, and qa rereads the diff for each** — tree,
   `task-delivery-loop`: every «Файл добавлен» line and replaced check goes into the commit of the
   round's fixes. Here five rereadings. Metric: `plan-diff-read` runs per task, ≤ 2. Medium.
4. **A step check that reads the progress fails before the PR when its proof line lands in the same
   commit as the step mark** — package, the cold part of `task-flow-plan`: the record the check reads
   is committed apart, before `step N`. Here the take-apart was reverted once. Metric: take-apart
   reverts per task → 0. High.
5. **The engine takes a role's answer only from a SubagentHandback call, which this host does not
   make** — tree, `task-delivery-loop-run`: how the answer is recorded by a script until the package
   is fixed; to the package: read the text answer as `hooks/role-calls.sh` already does. Whether the
   script goes to `tools/` is the owner's decision. Third task in a row. Metric: set refusals for an
   unseen answer → 0. High.
6. **Showcase wrappers copied the field template's condition, and the date stood twice** — tree,
   `rt-tools-storybook`: a wrapper repeating a consumer's markup copies its conditions; a condition
   both need lives in the component. Metric: red wrapper snapshots in the set. Medium.
7. **The spec typecheck was red** — no edit: the rule already asks for `lint typecheck test` at every
   stage, and it was skipped.

## RT-4100 — the review of 11 December 2026

1. **The gate map never loads `mockups` for this machine's Figma server** — package, hook
   `skill-gate.sh`: it matches `mcp__figma__use_figma` only, and the server here registers under a
   UUID name. Match `mcp__*__use_figma`. Metric: sessions with a Figma call and `mockups` loaded, now 0.
   High.
2. **A look number in the plan is read from the approved frame while the plan is written** — package,
   rule `mockups`: here the phone title went 32 → 28 → 32 → 28. Metric: look edits reverted inside a
   task. Medium.
3. **A step check counts statements, not matching lines** — package, `task-flow-plan`: `grep -c` over
   a table kept one rule as two binding rows. Low.
4. **The footprint names files the work changes after the plan commit** — package, `task-flow-plan`: a
   file written by the grill commit read as untouched, and the set refused. Medium.
5. **The plan names the e2e suite of the change or the `E2E-skip` reason** — package, `task-flow-plan`:
   the set refused before start for a missing e2e test. Metric: set runs refused before start. Medium.
6. **The archive pruning breaks plan links** — tree, `task-delivery-loop-ship`: run
   `check-doc-paths` right after the pruning; better, `archive-prune --apply` refuses a still-linked
   record (package tool). Medium.
7. **The executor wrote the role's answer into its journal by a script** — tree, `task-delivery-loop`:
   the answer reaches the engine only from the role, and decisions that change the effective plan land
   in one commit before the `qa-engineer` read. Fourth task in a row (see RT-4099 item 5); the
   package fix is to read the role's text answer. Metric: qa re-reads per task. High.
8. **A claim that a diff is empty carries the command it was read by** — package,
   `git-workflow-pr-body`: «разница пуста» went into the body unchecked and was false; goal-critic
   caught it. Low.
9. **A play that moves focus ends with `blur()` before the frame** — tree, `rt-tools-storybook-story`:
   a synthetic press left a focus ring a touch never shows; four references were re-shot twice. Medium.

## RT-4101 — the review of 11 December 2026

1. **A look edit re-takes every reference the branch moves** — tree, `ui-component-tests-screens`, after
   «A reference is re-taken deliberately and one at a time»: `node tools/visual/affected-stories.mjs
   --base <base>` before the first re-take, and each moved reference enters the footprint by a plan
   revision. The push set went red on `organisms-aside-bottomsheet--header.png`, which draws the same
   question. Metric: push-set runs red on a snapshot per task.
2. **A ready launch frame for reading the plan** — tree, pattern `task-delivery-loop-run`, after the
   `plan-check` block: the bare `plan-read` call, no pipe; `goal-critic` reads the grill. Two readings were
   not counted. Metric: `plan_unread` refusals per task.
3. **An owner's question about an approved look is answered before a redraw** — tree, `kit-approval`,
   after «The showcase is shown to the owner and approved by a second answer». The question «а кнопка
   сохранить не должна быть акент!» was met with a menu of accents; three looks followed and were turned
   down. Metric: reverted redraws after an approval.
4. **A notice is answered by a call before the turn ends again** — package, `turn-conduct`, article
   «Waiting for someone else's step is never the last action of a turn»; the sentence about the CI watch
   goes to `pitfalls.md` for room. Metric: `turn-exit-guard` refusals in a row while waiting.
5. **The e2e suites the coverage guard will demand are named at plan time** — tree,
   `task-delivery-loop-run`: `rt_kit2_reaches` over the footprint; an `E2E-skip` line goes in the first
   code commit. Related: `.claude/hooks/e2e-coverage-guard.sh:125` passes an application folder named
   without its `-admin` suffix, which does not exist; `apps/auth-example-admin` is meant. Metric: refusals before any check runs.
6. **The critic's file is not taken from the prompt** — package, agent `goal-critic`: the engine counts the
   grill's fingerprint, a reading of the plan is none. Metric: as 2.
7. **An enabled action in grey reads as disabled** — package, `interface-review-principles`, table «UI
   polish»: an action keeps the action or danger colour. The owner: «юзер может подумать что задизеблена
   кнопка». Metric: looks taken back at the showcase.
8. **`kit-approval` comes with a kit component style edit** — tree, `.claude/rt-kit/gate-map.sh`, a branch
   for `*/projects/ui-kit-v2/src/lib/components/*.scss` before the generic `*.scss`. Metric: sessions with a
   kit scss edit and no `kit-approval` loaded.
