# Plan

**Task:** RT-4099 · **Branch:** RT-4099-date-picker-phone
**Spec:** `docs/specs/ui-kit-v2/date-panel/spec.md`
**Behaviour:** changes
**Путь:** полный · около 80 строк · смена вида кита: поле, ячейки и кнопка «Сегодня» шторки
**Cause:** on a phone the date field is a text field with a numeric keyboard and only its icon opens the
sheet, and «Сегодня» with no chosen day leaves the source of the shown month unchanged, so the calendar
stays on the paged month — the card #4099 and `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.ts`

## Points

- **A:** on a phone a tap on the date field raises the numeric keyboard, which lifts the footer and covers
  the field; the sheet opens only from the icon at the end of the field; the days of the sheet are 44 px
  high and «Сегодня» is a small text button; paged to another month with no chosen day, «Сегодня» leaves
  the calendar on that month.
- **This task reaches:** on a phone a tap anywhere on the date field opens the calendar sheet and no
  keyboard rises; the seven columns of days fill the width of the sheet with square cells and larger
  numbers, the month arrows are finger-sized; «Сегодня» is an outlined button across the width of the
  sheet, and a tap on it always shows the current month and marks today. Wider than a phone nothing
  changes.
- **Sign:** the Figma frame of the phone sheet approved by the owner; the stories «Molecules/Forms/DateSheet»
  at the width 375 measured against the frame and approved by the owner; a recording in Safari on the
  iPhone simulator: a tap on the field opens the sheet with no keyboard frame, «Сегодня» after paging
  shows the current month.
- **Milestone G of the epic:** RT-4089 — the kit components behave on a phone without the application
  overriding them; this task is its point D.
- **Metric:** нет: the field raised the keyboard and «Сегодня» did not bring the month back.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker.component.ts:RtDatePickerComponent` — on a phone the field takes no typing and a press on it opens the sheet (new protected `onFieldPress`); inputs and outputs stay, вызовы не меняются; `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.ts:RtDatePanelComponent` — `pickToday` also sets the shown month to the month of today, вызовы не меняются; `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.scss` — the sheet look: square day cells across the width, larger numbers and arrows, «Сегодня» across the width; `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.html` — «Сегодня» takes the outlined look in the sheet |
| Dependencies | the field imports nothing new; the panel imports nothing new; the calendar `rt-calendar` is not edited — the panel sets its declared properties |
| Coupling | `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker.component.ts` outgoing 12 → 12; `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.ts` outgoing 11 → 11; cycles none; imports past the entry none |
| Patterns | no pattern: a read-only flag and a press handler on the field, one more signal write in `pickToday` and sheet styles; nothing is wrapped or chosen by a table |
| Terms | none new: «шторка», «поле даты», «Сегодня» stand in the spec of the panel |
| Input | from a person on a phone: a tap on the field, a tap on the icon, a tap on the clear cross; on a wider screen: typing in the field — kept. «Сегодня» with no chosen day after paging, with today chosen after paging, with today out of the bounds — refused as before. new: SC-UKV-2246…SC-UKV-2248; `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet.spec.ts`, `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.spec.ts` |
| Bounds | inputs and outputs of `rt-date-picker` and `rt-date-panel` stay; the value form stays; wider than a phone the field, the popover and the cells do not change; the calendar component and the range field are not edited |
| Priority | the finger over density: the cells fill the width even if the sheet grows taller |
| Budget | `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker.component.ts` up to 320 lines; `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker.component.html` plus 4; `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.ts` up to 490 lines; `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.scss` up to 320 lines; `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.html` plus 3; new code files: 0; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/date-panel/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/date-picker/` |
| Plans (правится) | `docs/plans/phone-review-fixes-findings.md` |
| Approvals (правится) | `docs/tasks/RT-4099-date-picker-phone/approvals.md` |
| Rules | `.claude/skills/kit-approval/`, `.claude/skills/rt-tools-storybook/` |

## What counts as done

- On a phone a tap on the date field opens the sheet and the field takes no typing; wider than a phone it
  takes typing as before.
- In the sheet the days fill the width with square cells; «Сегодня» is outlined across the width and
  always shows the current month.
- The Figma frame and the showcase are approved by the owner, the match is measured.

## Stages

### 1. The mockup

- **Steps:**
    1. Draw the phone sheet of the date field at the width 375 in the Figma file of the second kit, measure it and record the owner's approval with the frame link in the approvals of the task
       Check: `grep -cE "^- \*\*Макет:\*\* «.+» — https://www.figma.com/" docs/tasks/RT-4099-date-picker-phone/approvals.md` → = 1
- **Readiness sign:** the approvals of the task hold the mockup line.
- **Verified by:** `grep -cE "^- \*\*Макет:\*\*" docs/tasks/RT-4099-date-picker-phone/approvals.md` — 1.

### 2. The field opens the sheet

- **Steps:**
    1. Write the specs SC-UKV-2246: on a phone a press on the field opens the sheet and the field is read-only with no keyboard mode, the icon and the cross work as before; wider than a phone the field takes typing
       Check: `grep -c "SC-UKV-2246" projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet.spec.ts` → >= 2
    2. Let `RtDatePickerComponent` make the field read-only on a phone and open the sheet on a press of the field
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/date-picker/rt-date-picker-sheet.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | grep -o '[0-9]*'` → >= 15
- **Readiness sign:** the sheet spec is green with SC-UKV-2246.
- **Verified by:** the same test command — 15 or more passed.

### 3. The calendar of the sheet and «Сегодня»

- **Steps:**
    1. Write the specs SC-UKV-2247 and SC-UKV-2248: «Сегодня» after paging shows the current month with no chosen day and with today chosen; in the sheet «Сегодня» takes the outlined look
       Check: `grep -cE "SC-UKV-224[78]" projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.spec.ts` → >= 3
    2. Let `pickToday` set the shown month to the month of today, give «Сегодня» the outlined look across the width in the sheet and make the days of the sheet square across the width, matching the frame
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/date-picker/panel/rt-date-panel.component.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | grep -o '[0-9]*'` → >= 37
- **Readiness sign:** the panel spec is green with SC-UKV-2247 and SC-UKV-2248.
- **Verified by:** the same test command — 37 or more passed.

### 4. The texts, the showcase and the live check

- **Steps:**
    1. Write SC-UKV-2246…SC-UKV-2248 and the rules into the spec of the date panel
       Check: `grep -cE "^### SC-UKV-224[678]" docs/specs/ui-kit-v2/date-panel/scenarios.md` → = 3
    2. Measure the stories «Molecules/Forms/DateSheet» at the width 375 against the frame, show them to the owner and record the match and the showcase approval
       Check: `grep -cE "^- \*\*(Совпадение|Витрина):\*\*" docs/tasks/RT-4099-date-picker-phone/approvals.md` → = 2
    3. Record a tap on the field and «Сегодня» after paging in Safari on the iPhone simulator and write a line «кадры касания: …» with the times into the progress
       Check: `grep -cE "кадры касания: .*[0-9]" docs/tasks/RT-4099-date-picker-phone/progress.md` → >= 1
- **Readiness sign:** the spec, the approvals and the recording stand.
- **Verified by:** `node tools/check-specs.mjs` — exit 0.

## What this work does not do

- The range field `rt-date-range` and its sheet: the same keyboard on a phone is a task of its own if the
  owner names it.
- The popover wider than a phone and the calendar component itself.
- The time wheels of the sheet keep their size.
