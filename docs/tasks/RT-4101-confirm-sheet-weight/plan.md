# Plan

**Task:** RT-4101 · **Branch:** RT-4101-confirm-sheet-weight
**Spec:** `docs/specs/ui-kit-v2/sheet-header-cards/spec.md`
**Behaviour:** changes
**Путь:** полный · около 10 строк · смена вида кита: жирность строки «Остаться» шторки подтверждения
**Cause:** the confirm sheet gives one answer row, «Остаться», a semibold weight of its own while the other answer rows are regular, so the rows of one sheet differ in weight — #4101

## Points

- **A:** in the confirm sheet on a phone «Не сохранять» and «Сохранить» are 16 regular and «Остаться» is
  16 semibold; the owner: «шрифты и размеры должны быть одинаковые у одинаковых типов элементов».
- **This task reaches:** the three answer rows of the confirm sheet are 16 regular, «Остаться» included;
  the title stays 16 semibold, «Не сохранять» stays red.
- **Sign:** the Figma frame of the confirm sheet at 375 approved by the owner; the story
  «Organisms/Aside/AsideSheet» `UnsavedQuestion` measured against the frame and approved by the owner;
  a recording in Safari on the iPhone simulator of the same story.
- **Milestone G of the epic:** RT-4089 — the kit components behave on a phone without the application
  overriding them; this task is its point F.
- **Metric:** нет: one answer row had a weight of its own.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/bottom-sheet/confirm/rt-bottom-sheet-confirm.component.scss:__confirm-row` — the answer row keeps one weight, regular; the modifier rule `--stay` goes; `projects/ui-kit-v2/src/lib/components/bottom-sheet/confirm/rt-bottom-sheet-confirm.component.html:confirm-row` — the «Остаться» row loses its `stay` modifier binding; the class keeps its inputs and outputs, вызовы не меняются |
| Dependencies | nothing new is imported: the change is a stylesheet rule and a template binding |
| Coupling | `projects/ui-kit-v2/src/lib/components/bottom-sheet/confirm/rt-bottom-sheet-confirm.component.ts` outgoing 3 → 3; `projects/ui-kit-v2/src/lib/components/bottom-sheet/confirm/rt-bottom-sheet-confirm.component.spec.ts` outgoing 4 → 4; cycles none; imports past the entry none |
| Patterns | no pattern: one modifier rule and its binding are removed, nothing is added |
| Terms | none new: «шторка подтверждения», «строка ответа» stand in the spec of the sheet header cards |
| Input | no input: the rows draw the labels the sheet gives, and the weight does not depend on them. new: SC-UKV-2258; `projects/ui-kit-v2/src/lib/components/bottom-sheet/confirm/rt-bottom-sheet-confirm.component.spec.ts` |
| Bounds | the answers, their order, the focus on «apply», the red of «do not apply», the title weight and the row height stay; the menu confirm window and the dialog confirm are not edited |
| Priority | simplicity: the rows of one type share one rule, no modifier per row |
| Budget | `projects/ui-kit-v2/src/lib/components/bottom-sheet/confirm/rt-bottom-sheet-confirm.component.scss` up to 112 lines; `projects/ui-kit-v2/src/lib/components/bottom-sheet/confirm/rt-bottom-sheet-confirm.component.html` plus 0; new code files: 0; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/sheet-header-cards/spec.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/sheet-header-cards/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/sheet-header-cards/implementation.md` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/bottom-sheet/confirm/rt-bottom-sheet-confirm.component.html` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/bottom-sheet/confirm/rt-bottom-sheet-confirm.component.scss` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/bottom-sheet/confirm/rt-bottom-sheet-confirm.component.spec.ts` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-aside-asidesheet--unsaved-question.png` |
| Approvals (правится) | `docs/tasks/RT-4101-confirm-sheet-weight/approvals.md` |
| Progress (правится) | `docs/tasks/RT-4101-confirm-sheet-weight/progress.md` |
| Rules | `.claude/skills/kit-approval/` |

E2E: the admin app draws no confirm sheet of the kit on a phone; the first code commit carries an
`E2E-skip` line with this reason.

## What counts as done

- The three answer rows of the confirm sheet are 16 regular, the title 16 semibold, «Не сохранять» red.
- The Figma frame and the showcase are approved by the owner, the match is measured.

## Stages

### 1. The mockup

- **Steps:**
    1. Draw the confirm sheet at the width 375 with the three answer rows regular and the title semibold in the Figma file of the second kit, measure it and record the owner's approval with the frame link in the approvals of the task
       Check: `grep -cE "^- \*\*Макет:\*\* «.+» — https://www.figma.com/" docs/tasks/RT-4101-confirm-sheet-weight/approvals.md` → = 1
- **Readiness sign:** the approvals of the task hold the mockup line.
- **Verified by:** `grep -cE "^- \*\*Макет:\*\*" docs/tasks/RT-4101-confirm-sheet-weight/approvals.md` — 1.

### 2. The sheet

- **Steps:**
    1. Write the spec SC-UKV-2258: the three answer rows carry the same classes apart from the red modifier of «Не сохранять», and none carries a weight modifier of its own
       Check: `grep -c "SC-UKV-2258" projects/ui-kit-v2/src/lib/components/bottom-sheet/confirm/rt-bottom-sheet-confirm.component.spec.ts` → >= 1
    2. Remove the semibold modifier of «Остаться» from the stylesheet and the template of `RtBottomSheetConfirmComponent`
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/bottom-sheet/confirm/rt-bottom-sheet-confirm.component.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | tail -1 | grep -o '[0-9]*'` → >= 3
- **Readiness sign:** the spec is green with SC-UKV-2258.
- **Verified by:** the test command of step 2.2 — 3 or more passed.

### 3. The texts, the showcase and the live check

- **Steps:**
    1. Write SC-UKV-2258 and the rule into the spec of the sheet header cards and bind it in its implementation table
       Check: `set -o pipefail; cat docs/specs/ui-kit-v2/sheet-header-cards/scenarios.md docs/specs/ui-kit-v2/sheet-header-cards/implementation.md | grep -c "SC-UKV-2258"` → >= 2
    2. Measure `UnsavedQuestion` at the width 375 against the frame, retake its snapshot, show the story to the owner and record the match and the showcase approval
       Check: `grep -cE "^- \*\*(Совпадение|Витрина):\*\*" docs/tasks/RT-4101-confirm-sheet-weight/approvals.md` → = 2
    3. Record `UnsavedQuestion` in Safari on the iPhone simulator and write a line «кадры шторки: …» naming «Остаться», the file of the recording and its times into the progress
       Check: `grep -cE "кадры шторки: .*Остаться.*[0-9]" docs/tasks/RT-4101-confirm-sheet-weight/progress.md` → >= 1
- **Readiness sign:** the spec, the approvals and the recording stand.
- **Verified by:** `node tools/check-specs.mjs` — exit 0.

## What this work does not do

- The title weight and the red colour of «Не сохранять»: another type of element and a colour of
  meaning; the owner named fonts and sizes of one type.
- The menu confirm window and the dialog confirm: other components, not on the card.
