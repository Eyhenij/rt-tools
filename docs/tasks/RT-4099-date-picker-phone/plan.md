# Plan

**Task:** RT-4099 · **Branch:** RT-4099-date-picker-phone
**Spec:** `docs/specs/ui-kit-v2/date-panel/spec.md`
**Behaviour:** changes
**Путь:** полный · около 90 строк · смена вида кита: поле, ячейки и кнопка «Сегодня» шторки
**Cause:** on a phone the date field is a text field with a numeric keyboard and only its icon opens the
sheet, and «Сегодня» leaves the source of the shown month unchanged whenever the marked day stays in the
same month, so the calendar stays on the paged month — the card #4099 and `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.ts`

## Points

- **A:** on a phone a tap on the date field raises the numeric keyboard, which lifts the footer and covers
  the field; the sheet opens only from the icon at the end of the field; the days of the sheet are 44 px
  high and «Сегодня» is a small text button; paged to another month, «Сегодня» leaves the calendar on that
  month, and from the months view it shows no days at all.
- **This task reaches:** where the sheet is in use a tap anywhere on the date field opens the calendar
  sheet and no keyboard rises; the seven columns of days fill the width of the sheet with square cells and
  larger numbers, the month arrows are finger-sized; «Сегодня» is an outlined button across the width of
  the sheet, and a tap on it always shows the days of the current month and marks today. With the sheet
  off nothing changes.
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
| Modules | `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker.component.ts:RtDatePickerComponent` — where the sheet is in use (`useSheet()`: the sheet allowed, a phone, the `sheet` input on) the field is read-only with no keyboard mode and a press on it opens the sheet (new protected `onFieldPress`), for all three types; with the sheet off the field takes typing as before; inputs and outputs stay, вызовы не меняются; `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.ts:RtDatePanelComponent` — `pickToday` also returns the view to the days and sets the shown month and the active key to today, вызовы не меняются; `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.scss` — the sheet look: the calendar node is an inline-size container, the day size is a length — the container width less six gaps, divided by seven — so cells are square across the width; numbers and arrows grow through the two new calendar properties; «Сегодня» across the width; `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.html` — «Сегодня» takes the outlined look in the sheet; `projects/ui-kit-v2/src/lib/components/calendar/rt-calendar.component.scss` — declares `--rt-calendar-day-number-size` (default the small text size) and `--rt-calendar-nav-size` (handed to the size of the arrow buttons, unset by default) |
| Dependencies | the field imports nothing new; the panel imports nothing new; the panel sets only declared properties of `rt-calendar`, two of them new; no class of the calendar is styled from the panel |
| Coupling | `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker.component.ts` outgoing 12 → 12; `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.ts` outgoing 11 → 11; `projects/ui-kit-v2/src/lib/components/calendar/rt-calendar.component.ts` outgoing 5 → 5; cycles none; imports past the entry none |
| Patterns | no pattern: a read-only flag and a press handler on the field, three signal writes in `pickToday`, two declared style properties and sheet styles; nothing is wrapped or chosen by a table |
| Terms | none new: «шторка», «поле даты», «Сегодня» stand in the spec of the panel |
| Input | from a person where the sheet is in use: a tap on the field of each type, a tap on the icon, a tap on the clear cross; with the sheet off (wider than a phone, sheet input off): typing in the field — kept. «Сегодня» after paging with no chosen day, with today chosen, with another day of the current month chosen, from the months view; today out of the bounds — the button stays disabled, as before. new: SC-UKV-2246…SC-UKV-2248; `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet.spec.ts`, `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.spec.ts` |
| Bounds | inputs and outputs of `rt-date-picker`, `rt-date-panel` and `rt-calendar` stay; the value form stays; the field changes only where the sheet is in use; the popover and its cells do not change; the new sheet look follows the sheet input of the panel, not the width, also for an app that puts the panel into its own sheet; every other calendar keeps its look — the two new properties default to the old values; the range field is not edited |
| Priority | the finger over density: the cells fill the width even if the sheet grows taller |
| Budget | `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker.component.ts` up to 320 lines; `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker.component.html` plus 4; `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.ts` up to 495 lines; `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.scss` up to 325 lines; `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.html` plus 3; `projects/ui-kit-v2/src/lib/components/calendar/rt-calendar.component.scss` plus 10; new code files: 0; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/date-panel/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/date-picker/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/calendar/rt-calendar.component.scss` |
| Plans (правится) | `docs/plans/phone-review-fixes-findings.md` |
| Approvals (правится) | `docs/tasks/RT-4099-date-picker-phone/approvals.md` |
| Rules | `.claude/skills/kit-approval/`, `.claude/skills/rt-tools-storybook/` |

## What counts as done

- Where the sheet is in use a tap on the date field opens it and the field takes no typing; with the sheet
  off — wider than a phone or by the sheet input — it takes typing as before.
- In the sheet the days fill the width with square cells; «Сегодня» is outlined across the width and
  always shows the days of the current month with today marked.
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
    1. Write the specs SC-UKV-2246: where the sheet is in use a press on the field opens the sheet for each of the three types and the field is read-only with no keyboard mode, the icon and the cross work as before; on a phone with the sheet input off and wider than a phone the field takes typing
       Check: `grep -c "SC-UKV-2246" projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet.spec.ts` → >= 3
    2. Let `RtDatePickerComponent` make the field read-only where the sheet is in use and open the sheet on a press of the field
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/date-picker/rt-date-picker-sheet.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | grep -o '[0-9]*'` → >= 16
- **Readiness sign:** the sheet spec is green with SC-UKV-2246.
- **Verified by:** the same test command — 16 or more passed.

### 3. The calendar of the sheet and «Сегодня»

- **Steps:**
    1. Write the specs SC-UKV-2247 and SC-UKV-2248: «Сегодня» after paging shows the days of the current month and marks today with no chosen day, with today chosen, with another day of the current month chosen and from the months view, and stays disabled with today out of the bounds; in the sheet «Сегодня» takes the outlined look
       Check: `grep -cE "SC-UKV-224[78]" projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.spec.ts` → >= 5
    2. Let `pickToday` return the view to the days and set the shown month and the active key to today, declare the two calendar properties, give «Сегодня» the outlined look across the width in the sheet and make the days of the sheet square across the width, matching the frame
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/date-picker/panel/rt-date-panel.component.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | grep -o '[0-9]*'` → >= 39
- **Readiness sign:** the panel spec is green with SC-UKV-2247 and SC-UKV-2248.
- **Verified by:** the same test command — 39 or more passed.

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
- The popover wider than a phone; the year and month pickers of the panel header and the time wheels keep
  their size.
