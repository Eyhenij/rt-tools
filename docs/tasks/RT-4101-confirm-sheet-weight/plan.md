# Plan

**Task:** RT-4101 · **Branch:** RT-4101-confirm-sheet-weight
**Spec:** `docs/specs/ui-kit-v2/sheet-header-cards/spec.md`
**Behaviour:** changes
**Путь:** полный · около 25 строк · смена вида кита: жирность строки «Остаться» шторки подтверждения
**Cause:** the confirm sheet gives one answer row, «Остаться», a semibold weight of its own while the other answer rows are regular, so the rows of one sheet differ in weight — #4101

## Points

- **A:** in the confirm sheet on a phone «Не сохранять» and «Сохранить» are 16 regular and «Остаться» is
  16 semibold; the owner: «шрифты и размеры должны быть одинаковые у одинаковых типов элементов».
- **This task reaches:** the three answer rows of the confirm sheet are 16 regular, «Остаться» included;
  the title stays 16 semibold, «Не сохранять» stays red.
- **Sign:** the computed `font-weight` of the three answer rows is one number in the story
  «Organisms/Aside/AsideSheet» `UnsavedQuestion` at 375 and in the admin app's narrow filter sheet
  (end-to-end test); the Figma frame of the confirm sheet at 375 and the story approved by the owner;
  a recording in Safari on the iPhone simulator of the same story.
- **Milestone G of the epic:** RT-4089 — the kit components behave on a phone without the application
  overriding them; this task is its point F, whose sign is the computed `font-weight` of the rows.
- **Metric:** нет: one answer row had a weight of its own.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/bottom-sheet/confirm/rt-bottom-sheet-confirm.component.scss` — the answer row keeps one weight, regular, in its one rule; the modifier rule of «Остаться» goes and the comment above the row stops naming it; `projects/ui-kit-v2/src/lib/components/bottom-sheet/confirm/rt-bottom-sheet-confirm.component.html` — the «Остаться» row loses its modifier binding; the class `projects/ui-kit-v2/src/lib/components/bottom-sheet/confirm/rt-bottom-sheet-confirm.component.ts:RtBottomSheetConfirmComponent` keeps its inputs and outputs, вызовы не меняются |
| Dependencies | nothing new is imported: the change is a stylesheet rule, a template binding and two tests in suites that exist |
| Coupling | `projects/ui-kit-v2/src/lib/components/bottom-sheet/confirm/rt-bottom-sheet-confirm.component.ts` outgoing 3 → 3; `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet.styles.spec.ts` outgoing 0 → 0; `apps/message-bus-admin-e2e/src/list-state-filter-sheet.narrow.spec.ts` outgoing 1 → 1; cycles none; imports past the entry none |
| Patterns | no pattern: one modifier rule and its binding are removed, nothing is added |
| Terms | none new: «шторка подтверждения», «строка ответа» stand in the spec of the sheet header cards |
| Input | no input: the rows draw the labels the sheet gives, and the weight does not depend on them. new: SC-UKV-2258; `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet.styles.spec.ts`, `apps/message-bus-admin-e2e/src/list-state-filter-sheet.narrow.spec.ts` |
| Bounds | the answers, their order, the focus on «apply», the red of «do not apply», the title weight and the row height stay; the menu confirm window and the dialog confirm are not edited |
| Priority | simplicity: the rows of one type share one rule, no modifier per row |
| Budget | `projects/ui-kit-v2/src/lib/components/bottom-sheet/confirm/rt-bottom-sheet-confirm.component.scss` up to 112 lines, сокращается; `projects/ui-kit-v2/src/lib/components/bottom-sheet/confirm/rt-bottom-sheet-confirm.component.html` plus 0; new code files: 0; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/sheet-header-cards/spec.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/sheet-header-cards/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/sheet-header-cards/implementation.md` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/bottom-sheet/confirm/rt-bottom-sheet-confirm.component.html` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/bottom-sheet/confirm/rt-bottom-sheet-confirm.component.scss` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet.styles.spec.ts` |
| Code (правится) | `apps/message-bus-admin-e2e/src/list-state-filter-sheet.narrow.spec.ts` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-aside-asidesheet--unsaved-question.png` |
| Approvals (правится) | `docs/tasks/RT-4101-confirm-sheet-weight/approvals.md` |
| Progress (правится) | `docs/tasks/RT-4101-confirm-sheet-weight/progress.md` |
| Rules | `.claude/skills/kit-approval/` |

## What counts as done

- The three answer rows of the confirm sheet are 16 regular, the title 16 semibold, «Не сохранять» red.
- The computed weight of the three rows is one number in the story and in the admin app's sheet.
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
    1. Write the stylesheet spec SC-UKV-2258 in the styles suite of the phone sheet: the answer row rule sets the regular weight, and no rule of the row — the «Остаться» modifier, `:last-child`, `:only-child` — sets a weight of its own
       Check: `grep -c "SC-UKV-2258" projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet.styles.spec.ts` → >= 1
    2. Remove the semibold modifier of «Остаться» from the stylesheet and the template of `RtBottomSheetConfirmComponent` and drop it from the comment above the row
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/aside/rt-aside-sheet.styles.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | tail -1 | grep -o '[0-9]*'` → >= 13
    3. Add to the admin app's narrow filter sheet test that the computed `font-weight` of «Отмена» equals that of «Применить» and «Не применять»
       Check: `grep -c "SC-UKV-2258" apps/message-bus-admin-e2e/src/list-state-filter-sheet.narrow.spec.ts` → >= 1
- **Readiness sign:** the styles suite is green with SC-UKV-2258, the end-to-end test names it.
- **Verified by:** the test command of step 2.2 — 13 or more passed; the end-to-end suite runs in the push set.

### 3. The texts, the showcase and the live check

- **Steps:**
    1. Write SC-UKV-2258 and the rule into the spec of the sheet header cards and bind it in its implementation table
       Check: `set -o pipefail; cat docs/specs/ui-kit-v2/sheet-header-cards/scenarios.md docs/specs/ui-kit-v2/sheet-header-cards/implementation.md | grep -c "SC-UKV-2258"` → >= 2
    2. Measure `UnsavedQuestion` at the width 375 against the frame, the computed weight of the three rows included, retake its snapshot, show the story to the owner and record the match and the showcase approval
       Check: `grep -cE "^- \*\*(Совпадение|Витрина):\*\*" docs/tasks/RT-4101-confirm-sheet-weight/approvals.md` → = 2
    3. Record `UnsavedQuestion` in Safari on the iPhone simulator and write a line «кадры шторки: …» naming «Остаться», the file of the recording and its times into the progress
       Check: `grep -cE "кадры шторки: .*Остаться.*phone-sheet-4101\.mov.*[0-9]" docs/tasks/RT-4101-confirm-sheet-weight/progress.md` → >= 1
- **Readiness sign:** the spec, the approvals and the recording stand.
- **Verified by:** `node tools/check-specs.mjs` — exit 0, and the checks of steps 3.2 and 3.3.

## What this work does not do

- The title weight and the red colour of «Не сохранять»: another type of element and a colour of
  meaning; the owner named fonts and sizes of one type.
- The size of the question message (13) against the help line of the sheet footer (14): they stand on
  different screens of the sheet.
- The menu confirm window and the dialog confirm: other components, not on the card; their answer rows
  carry no weight of their own.
