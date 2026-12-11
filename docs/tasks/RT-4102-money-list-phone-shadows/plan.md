# Plan

**Task:** RT-4102 · **Branch:** RT-4102-money-list-phone-shadows
**Draft:** `docs/specs/ui-kit-v2/proposed/table-sticky-header/spec.md`
**Behaviour:** changes
**Путь:** полный · около 400 строк · новая директива таблицы кита: липкая шапка, тень закреплённой колонки в шапке
**Cause:** the kit table has no header that stays under the page header while the page scrolls, so the application keeps its own header there and takes the `::after` of every header cell for the line under it, which erases the kit's pinned-column shadow in the header — the owner's word «не хватает бордера и тени у ячейки в хедере! ну очевидно же!» and the application directive's own note «Снимается, когда липкая шапка появится в самом ките»

## Points

- **A:** on a phone the table «По каналам» scrolls sideways under a pinned column «Канал»; the body
  cells carry the 12 px edge shadow, the header cell carries none, so the strip breaks off at the
  header. The application keeps the header under the page header by a directive and a rule over the
  kit's `.cdk-header-cell:after`; the kit draws the shadow right without that rule.
- **This task reaches:** `rt-table` with `rtTableStickyHeader` keeps its header rows under the page
  strip while the page scrolls, above the rows, with all their lines, and the header cell of a pinned
  column keeps the edge shadow in both looks and both themes; the owner gets the text of the
  application's edit that drops its rule and directive.
- **Sign:** the story «Organisms/Table/Table» `StickyHeader` at 375 in Safari on the iPhone simulator,
  scrolled down and sideways: the header stands under the strip, its column lines stand, the header
  strip of the pinned shadow equals the first row by pixels; the play function of the story measures
  the `::after` of the pinned header cell 12 px wide and as high as the cell; the Figma frame and the
  story approved by the owner.
- **Milestone G of the epic:** RT-4089 — the kit components behave on a phone without the application
  overriding them; this task is its point G, reworded by this task from «the money list» to «the table
  header with a pinned column»: no stray or missing shadows and borders in the table on a phone.
- **Metric:** нет: the kit lacked a sticky header, and the application's substitute broke the kit's shadow.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.ts:stickyHeaderRange` — the scroll range and the shifts at its ends, pure numbers; `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.ts:stickyHeaderShift` — the shift for a browser without scroll-driven animation; `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.ts:stuckBottom` — the stuck bottom from a sticky offset string and a height; `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.directive.ts:RtTableStickyHeaderDirective` — the attribute `rtTableStickyHeader` of `rt-table` with the input `rtTableStickyHeaderUnder`: the host class, the measurement of the header, the table and the top element, the range properties on the host |
| Dependencies | the directive imports the logic, the logic imports nobody; the barrel of the table exports the directive; `rt-table.component.ts` is not edited; the kit never reads a selector of an application page |
| Coupling | `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.directive.ts` outgoing 0 → 1; `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.ts` outgoing 0 → 0; `projects/ui-kit-v2/src/lib/components/table/index.ts` outgoing 18 → 19; `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.spec.ts` outgoing 0 → 1; `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.directive.spec.ts` outgoing 0 → 2; `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.styles.spec.ts` outgoing 0 → 0; `projects/ui-kit-v2/src/lib/components/table/stories/table-sticky-header.stories.ts` outgoing 0 → 1; `projects/ui-kit-v2/src/lib/components/table/stories/component/test-table-sticky-header.component.ts` outgoing 0 → 3; `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item-confirm-lazy-failure.spec.ts` outgoing 3 → 3; `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item-confirm-lazy.spec.ts` outgoing 4 → 4; `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet.spec.ts` outgoing 5 → 5; `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.spec.ts` outgoing 4 → 4; `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet-footer.spec.ts` outgoing 6 → 6; cycles none; imports past the entry none |
| Patterns | Decorator — `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.directive.ts:RtTableStickyHeaderDirective`; an attribute adds the behaviour to `rt-table` without a line of the component, which stands at the line limit of the tree; dropped: two inputs of the component, past the limit. Strategy by support — `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.directive.ts:RtTableStickyHeaderDirective`; a browser with scroll-driven animation moves the header in the scroll frame, another gets the shift from a scroll handler; dropped: the handler alone, which lagged a frame in the application |
| Terms | sticky header, top edge, stuck bottom — defined in the terminology of the domain spec `docs/specs/ui-kit-v2/table-sticky-header/spec.md` |
| Input | from the consumer: no attribute — nothing changes; the attribute with no `rtTableStickyHeaderUnder` — the header stays under the top of the window; with an element — under its stuck bottom, 1 px tucked; the cards view — idle range; filter and skeleton rows — the filter row moves with the header, skeleton rows count as rows; content above the table growing — the range is set again by a resize of the document. SC-UKV-2265…SC-UKV-2269 of the agreement; `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.spec.ts`, `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.directive.spec.ts`, `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.styles.spec.ts` |
| Bounds | a table without the attribute keeps its look and behaviour to the pixel, its snapshots unchanged; `rt-table` gets no new input; the pinned column, its shadow and tokens stay; no new dependency; the side scroll stays at the consumer's wrapper |
| Priority | reliability over size: the header must never lag the rows, lose a line or leave a gap through which rows show; the application's measured fixes (a 1 px tuck, tenths of a pixel) are kept |
| Budget | `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.ts` up to 80 lines; `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.directive.ts` up to 180 lines; `projects/ui-kit-v2/src/lib/components/table/rt-table.component.scss` plus 55; `projects/ui-kit-v2/src/lib/components/table/index.ts` plus 1; new code files: 2 — a test suite is not counted; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/proposed/table-sticky-header/spec.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/proposed/table-sticky-header/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/proposed/table-sticky-header/implementation.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/table-sticky-header/spec.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/table-sticky-header/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/table-sticky-header/implementation.md` |
| Specs | `docs/specs/ui-kit-v2/table-pinned-column/spec.md` |
| Plans (правится) | `docs/plans/phone-review-fixes.md` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.spec.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.directive.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.directive.spec.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.styles.spec.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/table/rt-table.component.scss` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/table/index.ts` |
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

- `rt-table` with `rtTableStickyHeader` keeps its header rows under the given element while the page
  scrolls, above the rows, and lets them go with the last row; without the attribute nothing changes.
- The lines of a sticky header are drawn by its cells without borders and without their `::after`;
  the pinned header cell keeps its 12 px edge shadow, equal to the rows' in Safari, in both looks and
  both themes.
- The owner holds the text of the application's edit.
- The epic's point G and task row name the table header, not the money list.
- The scenario numbers SC-UKV-2249…SC-UKV-2254 the merge of main doubled carry free numbers of the
  kit in the specs of the epic, and `node tools/check-specs.mjs` passes.
- The Figma frame and the story are approved by the owner, the match is measured.

## Stages

Stage 1 waits for the owner; stages 2 and 3 (scenario numbers and pure logic, no look) do not wait for it; stage 4 (the directive and the styles) starts after the mockup approval of stage 1.

### 1. The mockup

- **Steps:**
    1. Draw at the width 375 a page strip and a table scrolled down and sideways with its header stuck under the strip, its column lines standing and the pinned column's edge shadow running through the header in the Figma file of the second kit, measure it and record the owner's approval with the frame link in the approvals of the task
       Check: `grep -cE "^- \*\*Макет:\*\* «.+» — https://www.figma.com/" docs/tasks/RT-4102-money-list-phone-shadows/approvals.md` → = 1
- **Readiness sign:** the approvals of the task hold the mockup line.
- **Verified by:** `grep -cE "^- \*\*Макет:\*\*" docs/tasks/RT-4102-money-list-phone-shadows/approvals.md` — 1.

### 2. The scenario numbers of the merge and the epic point

- **Steps:**
    1. Give the epic's scenarios SC-UKV-2249…SC-UKV-2254 free numbers in the five spec files of the kit that still carry the doubled ones
       Check: `grep -rqE "SC-UKV-2249|SC-UKV-225[0-4]" projects/ui-kit-v2/src/lib/components/menu projects/ui-kit-v2/src/lib/components/date-picker` → exit 1
    2. Run the scenario check over the whole tree
       Check: `node tools/check-specs.mjs` → exit 0
    3. Reword point G, the retold list of remarks (a retelling by the session, not the owner's quote), the plan's opening and the task row of RT-4102 in the epic plan from the money list to the table header with a pinned column
       Check: `grep -qE "списк[а-я]* сумм" docs/plans/phone-review-fixes.md` → exit 1
- **Readiness sign:** no scenario number is used twice; the epic plan names the table header.
- **Verified by:** `node tools/check-specs.mjs` — exit 0.

### 3. The logic of the sticky header

- **Steps:**
    1. Write the specs SC-UKV-2265 and SC-UKV-2266 of the range and the shift: no shift before the table reaches the edge, a shift equal to the scroll inside the range, a stop at the last row, a table shorter than the window, the 1 px tuck
       Check: `grep -c "SC-UKV-226[56]" projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.spec.ts` → >= 2
    2. Write `stickyHeaderRange`, `stickyHeaderShift` and `stuckBottom` in the logic file of the table
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/table/rt-table-sticky-header.logic.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | tail -1 | grep -o '[0-9]*'` → >= 6
- **Readiness sign:** the logic suite is green.
- **Verified by:** the test command of step 3.2.

### 4. The sticky header directive and its styles

- **Steps:**
    1. Write the spec SC-UKV-2267 of the directive: the host class and the range properties with the attribute, the idle range in the cards view, a recompute on a resize of the document
       Check: `grep -c "SC-UKV-2267" projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.directive.spec.ts` → >= 1
    2. Write `RtTableStickyHeaderDirective` and export it from the barrel of the table
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/table/rt-table-sticky-header.directive.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | tail -1 | grep -o '[0-9]*'` → >= 3
    3. Write the styles spec SC-UKV-2268: the header and filter rows move by the range, are positioned (`position: relative`) and stand at `z-index: 2` above the pinned body cells, the header cells draw the top line, the column lines and the line under the header as inset shadows, and no rule of the sticky header names `:after`
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/table/rt-table-sticky-header.styles.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | tail -1 | grep -o '[0-9]*'` → >= 3
    4. Add the sticky header rules to the stylesheet of the table
       Check: `grep -c "&--sticky-header" projects/ui-kit-v2/src/lib/components/table/rt-table.component.scss` → >= 1
    5. Run the snapshots of the table stories that exist, unchanged
       Check: `node tools/visual/visual-gate.mjs ui-kit-v2 'ui-kit-v2/src/lib/components/table/stories/table'` → exit 0
- **Readiness sign:** the directive and styles suites are green, the old table snapshots unchanged.
- **Verified by:** the test commands of steps 4.2 and 4.3, the snapshot command of step 4.5.

### 5. The texts, the showcase and the live check

- **Steps:**
    1. Add the story `StickyHeader` in both looks and the dark theme with a page strip, a pinned column and enough rows to scroll, its play function measuring the `::after` of the pinned header cell, the computed `z-index` of the moved header row over the pinned body cell and the x of a header column line against the body line within 0.5 px, and take its snapshot
       Check: `test -f projects/ui-kit-v2/.storybook/__snapshots__/organisms-table-table--sticky-header.png` → exit 0
    2. Measure `StickyHeader` at the width 375 against the frame in both looks and the dark theme, show the story to the owner and record the match and the showcase approval
       Check: `grep -cE "^- \*\*(Совпадение|Витрина):\*\*" docs/tasks/RT-4102-money-list-phone-shadows/approvals.md` → = 2
    3. Record `StickyHeader` scrolled down and sideways in Safari on the iPhone simulator, with the application's rule over `:after` added and without it, into the scratchpad of the session (the recording goes to the owner as a file, not into the tree), and write a line «Кадры шапки:» with the colours of the pinned strip of the header and of the first row into the progress
       Check: `node -e "const m=require('fs').readFileSync('docs/tasks/RT-4102-money-list-phone-shadows/progress.md','utf8').match(/^- \*\*Кадры шапки:\*\* .*?(#[0-9a-f]{6}).*?(#[0-9a-f]{6})/im); process.exit(m && m[1].toLowerCase() === m[2].toLowerCase() ? 0 : 1)"` → exit 0
    4. Write the text of the application's edit — the rule and the border to drop, the directive to drop, the kit attribute with the page strip to put, the `z-index` above 2 of the page strip — into the progress under «Текст для приложения»
       Check: `grep -c "rtTableStickyHeaderUnder" docs/tasks/RT-4102-money-list-phone-shadows/progress.md` → >= 1
    5. Bind the rules of the agreement to the code, mark the covered scenarios, write the directive into the table overview and merge the agreement into the domain spec `docs/specs/ui-kit-v2/table-sticky-header/`, removing its directory under `proposed/`
       Check: `test "$(grep -c "rt-table-sticky-header" docs/specs/ui-kit-v2/table-sticky-header/implementation.md)" -ge 3 && test ! -d docs/specs/ui-kit-v2/proposed/table-sticky-header` → exit 0
- **Readiness sign:** the spec is merged and bound, the approvals, the line of the header frames and the text stand; the recording went to the owner as a file.
- **Verified by:** `node tools/check-specs.mjs` — exit 0, `node tools/verify-ui-kit-v2-docs.cjs` — exit 0, and the checks of steps 5.2–5.4.

## What this work does not do

- The application's own edit: the owner gets it as text.
- The money list: the remark did not concern it, and it has no shadow.
- The scroll-handler path of browsers without scroll-driven animation is checked by the unit suites
  only: the simulator's Safari and the pinned Chrome both have the animation.
- The scenario numbers SC-UKV-2255…SC-UKV-2257 of RT-4100 that collide with main: they are repaired
  in the branch of RT-4100.
- The branch name `money-list-phone-shadows` stays: the card is retitled, the branch is not renamed.
