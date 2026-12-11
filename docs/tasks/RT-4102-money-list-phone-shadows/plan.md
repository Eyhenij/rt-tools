# Plan

**Task:** RT-4102 · **Branch:** RT-4102-money-list-phone-shadows
**Draft:** `docs/specs/ui-kit-v2/proposed/table-sticky-header/spec.md`
**Behaviour:** changes
**Путь:** полный · около 400 строк · новое свойство таблицы кита: липкая шапка, тень закреплённой колонки в шапке
**Cause:** the kit table has no header that stays under the page header while the page scrolls, so the application keeps its own header there and takes the `::after` of every header cell for the line under it, which erases the kit's pinned-column shadow in the header — the owner's word «не хватает бордера и тени у ячейки в хедере! ну очевидно же!» and the application directive's own note «Снимается, когда липкая шапка появится в самом ките»

## Points

- **A:** on a phone the table «По каналам» scrolls sideways under a pinned column «Канал»; the body
  cells carry the 12 px edge shadow, the header cell carries none, so the strip breaks off at the
  header. The application keeps the header under the page header by a directive and a rule over the
  kit's `.cdk-header-cell:after`.
- **This task reaches:** `rt-table` with `stickyHeader` keeps its header row under the page strip
  while the page scrolls, draws the line under the header itself, and the header cell of a pinned
  column keeps the edge shadow and border in both looks; the application can drop its rule and directive.
- **Sign:** the story «Organisms/Table/Table» `StickyHeader` at 375 in Safari on the iPhone simulator:
  scrolled down, the header stands under the strip and the header strip of the pinned shadow equals the
  first row by pixels; the computed `::after` of the pinned header cell is 12 px wide and as high as the
  cell; the Figma frame and the story approved by the owner.
- **Milestone G of the epic:** RT-4089 — the kit components behave on a phone without the application
  overriding them; this task is its point G: no stray shadows and borders in the table on a phone.
- **Metric:** нет: the kit lacked a sticky header, and the application's substitute broke the kit's shadow.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.ts:stickyHeaderRange` — the scroll range and the shifts at its ends for a header that rides with the page scroll, pure numbers; `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.ts:stickyHeaderShift` — the shift for a browser without scroll-driven animation; `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.ts:RtTableStickyHeader` — measures the header, the table and the stuck bottom of the element given, and writes the range into properties of the host; `projects/ui-kit-v2/src/lib/components/table/rt-table.component.ts:RtTableComponent` вызовы не меняются — two new inputs with defaults that keep the old behaviour, `stickyHeader` and `stickyHeaderUnder`, the host class `rt-table--sticky-header`, starts and stops the watcher |
| Dependencies | the component imports the watcher, the watcher imports the logic, the logic imports nobody; the kit never reads a selector of an application page: the element to stay under comes as an input |
| Coupling | `projects/ui-kit-v2/src/lib/components/table/rt-table.component.ts` outgoing 24 → 25; `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.ts` outgoing 0 → 1; `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.ts` outgoing 0 → 0; `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.spec.ts` outgoing 0 → 1; `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.styles.spec.ts` outgoing 0 → 0; `projects/ui-kit-v2/src/lib/components/table/rt-table.component.spec.ts` outgoing 6 → 6; `projects/ui-kit-v2/src/lib/components/table/stories/table-sticky-header.stories.ts` outgoing 0 → 1; `projects/ui-kit-v2/src/lib/components/table/stories/component/test-table-sticky-header.component.ts` outgoing 0 → 3; `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item-confirm-lazy-failure.spec.ts` outgoing 3 → 3; `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item-confirm-lazy.spec.ts` outgoing 4 → 4; `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet.spec.ts` outgoing 5 → 5; `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.spec.ts` outgoing 4 → 4; `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet-footer.spec.ts` outgoing 6 → 6; cycles none; imports past the entry none |
| Patterns | Pure Fabrication — `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.ts:RtTableStickyHeader`; measuring the page and the scroll is no duty of the table component, as with `RtTablePinnedEdges`; dropped: the code inside the component, which is near its size limit. Strategy by support — `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.ts:RtTableStickyHeader`; a browser with scroll-driven animation moves the header in the scroll frame, another gets the shift from a scroll handler; dropped: the handler alone, which lagged a frame in the application |
| Terms | sticky header, top edge, stuck bottom — defined in the terminology of the agreement `docs/specs/ui-kit-v2/proposed/table-sticky-header/spec.md` |
| Input | from the consumer: `stickyHeader` off — nothing changes; on with no `stickyHeaderUnder` — the header stays under the top of the window; on with an element — under its stuck bottom; the cards view — no header, no shift; a table shorter than the window — the header leaves with the last row. SC-UKV-2265…SC-UKV-2269 of the agreement; `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.spec.ts`, `projects/ui-kit-v2/src/lib/components/table/rt-table.component.spec.ts`, `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.styles.spec.ts` |
| Bounds | the table without `stickyHeader` keeps its look and behaviour to the pixel; the pinned column, its shadow and tokens stay; no new dependency; the side scroll stays at the consumer's wrapper |
| Priority | reliability over size: the header must never lag the rows or leave a gap through which rows show; the application's measured fixes (a 1 px tuck, tenths of a pixel) are kept |
| Budget | `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.ts` up to 80 lines; `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.ts` up to 160 lines; `projects/ui-kit-v2/src/lib/components/table/rt-table.component.ts` plus 25; `projects/ui-kit-v2/src/lib/components/table/rt-table.component.scss` plus 45; new code files: 2 — a test suite is not counted; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/proposed/table-sticky-header/spec.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/proposed/table-sticky-header/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/proposed/table-sticky-header/implementation.md` |
| Specs | `docs/specs/ui-kit-v2/table-pinned-column/spec.md` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.spec.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.styles.spec.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/table/rt-table.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/table/rt-table.component.scss` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/table/rt-table.component.spec.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/table/Overview.mdx` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/table/stories/table-sticky-header.stories.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/table/stories/component/test-table-sticky-header.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item-confirm-lazy-failure.spec.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item-confirm-lazy.spec.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet.spec.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.spec.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet-footer.spec.ts` |
| Specs (правится) | `docs/specs/ui-kit-v2/date-panel/implementation.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/date-panel/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/popover-sheet-lazy/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/popover-sheet/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/snapshots/scenarios.md` |
| Plans (правится) | `docs/plans/review-findings-to-checks.md` |
| Tools (правится) | `tools/tests/affected-stories.test.sh` |
| Tools (правится) | `tools/tests/suite-env.test.sh` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-table-table--sticky-header.png` |
| Approvals (правится) | `docs/tasks/RT-4102-money-list-phone-shadows/approvals.md` |
| Progress (правится) | `docs/tasks/RT-4102-money-list-phone-shadows/progress.md` |
| Rules | `.claude/skills/kit-approval/` |

## What counts as done

- `rt-table` with `stickyHeader` keeps its header row under the given element while the page scrolls
  and lets it go with the last row; without the input nothing changes.
- The line under a sticky header is drawn by the kit without the `::after` of the header cells; the
  pinned header cell keeps its 12 px edge shadow, equal to the rows' in Safari.
- The scenario numbers SC-UKV-2249…SC-UKV-2254 the merge of main doubled carry free numbers of the
  kit in the specs of the epic, and `node tools/check-specs.mjs` passes.
- The Figma frame and the story are approved by the owner, the match is measured.

## Stages

### 1. The mockup

- **Steps:**
    1. Draw at the width 375 a page strip and a table scrolled down with its header stuck under the strip and the pinned column's edge shadow running through the header in the Figma file of the second kit, measure it and record the owner's approval with the frame link in the approvals of the task
       Check: `grep -cE "^- \*\*Макет:\*\* «.+» — https://www.figma.com/" docs/tasks/RT-4102-money-list-phone-shadows/approvals.md` → = 1
- **Readiness sign:** the approvals of the task hold the mockup line.
- **Verified by:** `grep -cE "^- \*\*Макет:\*\*" docs/tasks/RT-4102-money-list-phone-shadows/approvals.md` — 1.

### 2. The scenario numbers of the merge

- **Steps:**
    1. Give the epic's scenarios SC-UKV-2249…SC-UKV-2254 free numbers in the five spec files of the kit that still carry the doubled ones
       Check: `grep -rqE "SC-UKV-2249|SC-UKV-225[0-4]" projects/ui-kit-v2/src/lib/components/menu projects/ui-kit-v2/src/lib/components/date-picker` → exit 1
    2. Run the scenario check over the whole tree
       Check: `node tools/check-specs.mjs` → exit 0
- **Readiness sign:** no scenario number is used twice.
- **Verified by:** `node tools/check-specs.mjs` — exit 0.

### 3. The logic of the sticky header

- **Steps:**
    1. Write the specs SC-UKV-2265 and SC-UKV-2266 of the range and the shift: no shift before the table reaches the edge, a shift equal to the scroll inside the range, a stop at the last row, a table shorter than the window
       Check: `grep -c "SC-UKV-226[56]" projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.spec.ts` → >= 2
    2. Write `stickyHeaderRange`, `stickyHeaderShift` and `stuckBottom` in the logic file of the table
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/table/rt-table-sticky-header.logic.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | tail -1 | grep -o '[0-9]*'` → >= 6
- **Readiness sign:** the logic suite is green.
- **Verified by:** the test command of step 3.2.

### 4. The sticky header of the table

- **Steps:**
    1. Write the spec SC-UKV-2267 of the component: `stickyHeader` sets the host class and the range properties, the cards view and the input off set none
       Check: `grep -c "SC-UKV-2267" projects/ui-kit-v2/src/lib/components/table/rt-table.component.spec.ts` → >= 1
    2. Write `RtTableStickyHeader` and the inputs `stickyHeader`, `stickyHeaderUnder` of `RtTableComponent`
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/table/rt-table.component.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -c "SC-UKV-2267"` → >= 1
    3. Write the styles spec SC-UKV-2268 and SC-UKV-2269: the sticky header row moves by the range, the header line is an inset shadow of the cell and no rule of the sticky header names `:after`; the pinned edge shadow rule keeps the header cell
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/table/rt-table-sticky-header.styles.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | tail -1 | grep -o '[0-9]*'` → >= 2
    4. Add the sticky header rules to the stylesheet of the table
       Check: `grep -c "rt-table--sticky-header" projects/ui-kit-v2/src/lib/components/table/rt-table.component.scss` → >= 2
- **Readiness sign:** the component and styles suites are green.
- **Verified by:** the test commands of steps 4.2 and 4.3.

### 5. The texts, the showcase and the live check

- **Steps:**
    1. Bind the rules of the agreement to the code in its implementation table, mark the covered scenarios and write the inputs into the table overview
       Check: `grep -c "rt-table-sticky-header" docs/specs/ui-kit-v2/proposed/table-sticky-header/implementation.md` → >= 3
    2. Add the story `StickyHeader` with a page strip, a pinned column and enough rows to scroll, and take its snapshot
       Check: `test -f projects/ui-kit-v2/.storybook/__snapshots__/organisms-table-table--sticky-header.png` → exit 0
    3. Measure `StickyHeader` at the width 375 against the frame, show the story to the owner and record the match and the showcase approval
       Check: `grep -cE "^- \*\*(Совпадение|Витрина):\*\*" docs/tasks/RT-4102-money-list-phone-shadows/approvals.md` → = 2
    4. Record `StickyHeader` scrolled in Safari on the iPhone simulator and write a line «кадры шапки: …» naming the pinned shadow, the file of the recording and its times into the progress
       Check: `grep -cE "кадры шапки: .*тень.*sticky-header-4102\.mov.*[0-9]" docs/tasks/RT-4102-money-list-phone-shadows/progress.md` → >= 1
- **Readiness sign:** the agreement is bound, the approvals and the recording stand.
- **Verified by:** `node tools/check-specs.mjs` — exit 0, `node tools/verify-ui-kit-v2-docs.cjs` — exit 0, and the checks of steps 5.3 and 5.4.

## What this work does not do

- The application's own edit — dropping its directive and its rule over `.cdk-header-cell:after` and
  passing `stickyHeader` with its page strip: a text for the owner after the kit release.
- The money list: the remark did not concern it, and it has no shadow.
- The scenario numbers SC-UKV-2255…SC-UKV-2257 of RT-4100 that collide with main: they are repaired
  in the branch of RT-4100.
