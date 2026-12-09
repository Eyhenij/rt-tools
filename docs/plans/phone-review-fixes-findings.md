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
