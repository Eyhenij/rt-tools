# Plan

**Task:** RT-4103 · **Branch:** RT-4103-dropzone-coarse-hint
**Draft:** `docs/specs/ui-kit-v2/proposed/empty-state-drag-hint/spec.md`
**Behaviour:** changes
**Путь:** полный · около 80 строк · новый вход `dragHint` у `rt-empty-state`
**Cause:** в ките нет способа сказать, что текст внутри зоны перетаскивания относится к перетаскиванию, поэтому подсказка «перетащите» остаётся на устройствах касания, где перетащить файл нельзя — замечание ревьюера «нужно убрать “Перетащите...” на мобилках», карточка #4103

## Points

- **A:** on a phone the file drop zone of the application and the kit's image upload show the title
  «Перетащите … или выберите файл» above the choose button, and a file cannot be dragged there.
- **This task reaches:** an empty state marked `dragHint` hides its title on a touch device and keeps
  it with a mouse; the kit's image upload is marked; the application marks its own zones by the text
  the owner gets.
- **Sign:** the story `DragHint` of the empty state in Safari on the iPhone simulator shows the icon
  and the button without the title, and in the pinned Chrome with the title; the Figma frame and the
  story approved by the owner. A snapshot of this tree cannot emulate `pointer: coarse` (the note at
  `projects/ui-kit-v2/src/lib/components/ai-prompt-input/stories/ai-prompt-queue-matrix.stories.ts:76`), so the touch case is held
  by the manual line «Касания:» and the assertion on the text of the media rule; this replaces the
  epic's wording «история области с эмуляцией касания».
- **Milestone G of the epic:** RT-4089 — the kit components behave on a phone without the application
  overriding them; this task is its point G: the kit can hide a drag hint on a phone. The reviewer's
  screen changes after the kit release and the application's edit, which the owner gets as text.
- **Metric:** нет: a text that is right or wrong on a device, nothing to count.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.ts:RtEmptyStateComponent` вызовы не меняются — gets the input `dragHint` with the default `false` and the host class `rt-empty-state--drag-hint`; `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.scss` — hides the title of a marked empty state under `pointer: coarse`; `projects/ui-kit-v2/src/lib/components/image-upload/rt-image-upload.component.ts:RtImageUploadComponent` вызовы не меняются — its template marks the drop zone title |
| Dependencies | the empty state imports nothing new; the image upload already imports the empty state; the kit reads no page of the application |
| Coupling | `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.ts` outgoing 4 → 4; `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.spec.ts` outgoing 2 → 2; `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.styles.spec.ts` outgoing 0 → 0; `projects/ui-kit-v2/src/lib/components/empty-state/stories/empty-state.stories.ts` outgoing 2 → 2; `projects/ui-kit-v2/src/lib/components/empty-state/stories/component/test-empty-state.component.ts` outgoing 2 → 2; `projects/ui-kit-v2/src/lib/components/image-upload/rt-image-upload.component.spec.ts` outgoing 6 → 6; cycles none; imports past the entry none |
| Patterns | no pattern: one boolean input and one media rule, the way `framed` and `danger` already stand |
| Terms | drag hint, touch device — defined in the terminology of the agreement `docs/specs/ui-kit-v2/proposed/empty-state-drag-hint/spec.md` |
| Input | from the consumer: no input — the title as before everywhere; `dragHint` with a fine pointer — the title shown; `dragHint` on a touch device — the title hidden, the icon, the description and the action stay; `dragHint` with an empty title — nothing to hide; the hidden title leaves the accessibility tree, the action keeps its own name by its label, so the mark is for a zone with an action. SC-UKV-2273…SC-UKV-2275 of the agreement; `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.spec.ts`, `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.styles.spec.ts`, `projects/ui-kit-v2/src/lib/components/image-upload/rt-image-upload.component.spec.ts` |
| Bounds | an empty state without the input keeps its look to the pixel, its snapshots unchanged; no new text and no new translation; no new dependency; the touch sign stays the kit's `pointer: coarse` |
| Priority | simplicity: one media rule, no script and no listener of the pointer |
| Budget | `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.ts` plus 6; `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.scss` plus 10; `projects/ui-kit-v2/src/lib/components/image-upload/rt-image-upload.component.html` plus 1; new code files: 0 — a test suite is not counted; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/proposed/empty-state-drag-hint/spec.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/proposed/empty-state-drag-hint/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/proposed/empty-state-drag-hint/implementation.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/empty-state-drag-hint/spec.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/empty-state-drag-hint/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/empty-state-drag-hint/implementation.md` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.scss` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.spec.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.styles.spec.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/empty-state/Overview.mdx` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/empty-state/stories/empty-state.stories.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/empty-state/stories/component/test-empty-state.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/image-upload/rt-image-upload.component.html` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/image-upload/rt-image-upload.component.spec.ts` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-emptystate--drag-hint.png` |
| Approvals (правится) | `docs/tasks/RT-4103-dropzone-coarse-hint/approvals.md` |
| Progress (правится) | `docs/tasks/RT-4103-dropzone-coarse-hint/progress.md` |
| Rules | `.claude/skills/kit-approval/` |

## What counts as done

- `rt-empty-state` with `dragHint` hides its title under `pointer: coarse` and shows it otherwise;
  without the input nothing changes.
- The kit's image upload marks the title of its drop zone.
- The owner holds the text of the application's edit.
- The Figma frame and the story are approved by the owner, the match is measured.

## Stages

Stage 1 waits for the owner; stage 2 starts after the mockup approval.

### 1. The mockup

- **Steps:**
    1. Draw at the width 375 the framed drop zone with the icon and the choose button and without the title, next to the same zone at the desktop width with the title, in the Figma file of the second kit, measure it and record the owner's approval with the frame link in the approvals of the task
       Check: `grep -cE "^- \*\*Макет:\*\* «.+» — https://www.figma.com/" docs/tasks/RT-4103-dropzone-coarse-hint/approvals.md` → = 1
- **Readiness sign:** the approvals of the task hold the mockup line.
- **Verified by:** `grep -cE "^- \*\*Макет:\*\*" docs/tasks/RT-4103-dropzone-coarse-hint/approvals.md` — 1.

### 2. The mark and its styles

- **Steps:**
    1. Write the spec SC-UKV-2273 of the input and SC-UKV-2275 of the image upload
       Check: `grep -c "SC-UKV-2273" projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.spec.ts` → >= 1
    2. Add the input `dragHint` and its host class to `RtEmptyStateComponent`, and mark the drop zone of the image upload
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/empty-state/rt-empty-state.component.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static --verbose 2>&1 | grep -c "✓ SC-UKV-2273"` → >= 1
    3. Write the styles spec SC-UKV-2274 and the rule that hides the title of a marked empty state under `pointer: coarse`
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/empty-state/rt-empty-state.styles.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static --verbose 2>&1 | grep -c "✓ SC-UKV-2274"` → >= 1
    4. Run the image upload suite with the mark
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/image-upload/rt-image-upload.component.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static --verbose 2>&1 | grep -c "✓ SC-UKV-2275"` → >= 1
- **Readiness sign:** the three suites are green.
- **Verified by:** the test commands of steps 2.2–2.4.

### 3. The showcase, the live check and the texts

- **Steps:**
    1. Add the story `DragHint` of the empty state, framed with an icon, a title and a choose button, write the input into the overview, take its snapshot, and shoot the touched story files against their references: the old stories of the empty state stay unchanged
       Check: `set -o pipefail; node tools/visual/visual-gate.mjs ui-kit-v2 --affected origin/RT-4089-phone-review-fixes 2>&1 | grep -cE "^снято [1-9][0-9]* файлов историй"` → = 1
    2. Measure `DragHint` against the frame, show the story to the owner and record the match and the showcase approval
       Check: `grep -cE "^- \*\*(Совпадение|Витрина):\*\*" docs/tasks/RT-4103-dropzone-coarse-hint/approvals.md` → = 2
    3. Open `DragHint` in Safari on the iPhone simulator and in the pinned Chrome and write a line «Касания:» with the title height on each into the progress, in the form «Safari 0 px, Chrome N px»
       Check: `grep -cE "^- \*\*Касания:\*\* .*Safari 0 px, Chrome [1-9][0-9]* px" docs/tasks/RT-4103-dropzone-coarse-hint/progress.md` → = 1
    4. Write the text of the application's edit into the progress under «Текст для приложения»: a line «Место:» for each drop zone of the application (the payout file, the photos), with `dragHint` where it is a `rt-empty-state` with an action and its own touch rule where it is not; that the edit works after the kit release and the package update; that iPad hides the hint too
       Check: `test "$(grep -cE "^- \*\*Место:\*\*" docs/tasks/RT-4103-dropzone-coarse-hint/progress.md)" -ge 2 && grep -q "iPad" docs/tasks/RT-4103-dropzone-coarse-hint/progress.md` → exit 0
    5. Bind the rules of the agreement to the code, mark the covered scenarios and merge the agreement into the domain spec `docs/specs/ui-kit-v2/empty-state-drag-hint/`, removing its directory under `proposed/`
       Check: `test "$(grep -c "carried out yet" docs/specs/ui-kit-v2/empty-state-drag-hint/implementation.md)" -eq 0 && test "$(grep -c "RtEmptyStateComponent" docs/specs/ui-kit-v2/empty-state-drag-hint/implementation.md)" -ge 1 && test ! -d docs/specs/ui-kit-v2/proposed/empty-state-drag-hint` → exit 0
- **Readiness sign:** the spec is merged and bound, the approvals, the touch line and the text stand.
- **Verified by:** `node tools/check-specs.mjs` — exit 0, `node tools/verify-ui-kit-v2-docs.cjs` — exit 0, and the checks of steps 3.2–3.4.

## What this work does not do

- The application's own edit: the owner gets it as text.
- The overlay of `rt-file-drop` while a file is dragged: a touch device never shows it.
