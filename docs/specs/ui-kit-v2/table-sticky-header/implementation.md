# What it is carried out by — a sticky header of the second kit's table

The rule of the subdomain is on the left, the place where it is carried out is on the right. The
paths are given from the root of the tree.

- **A table without the sticky header directive keeps its header in place as before.** — `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.directive.ts:RtTableStickyHeaderDirective` — the rules live under the host class the directive sets; without it the snapshots of the table stories are unchanged. Scenario `SC-UKV-2267`
- **With the directive the header rows stay under the top edge while the page scrolls.** — `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.ts:stickyHeaderRange`; scenario `SC-UKV-2265`
- **The sticky header never goes below the last row.** — `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.ts:stickyHeaderShift` — the height that must stay above the last row is the header with its filter row, `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.directive.ts:FILTER_ROW_SELECTOR`. Scenarios `SC-UKV-2266`, `SC-UKV-2267`
- **The sticky header tucks 1 px under the top edge.** — `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.ts:STICKY_HEADER_TUCK`; scenario `SC-UKV-2265`
- **The sticky header paints above the rows and the pinned body cells.** — `projects/ui-kit-v2/src/lib/components/table/_rt-table-sticky-header.scss:rt-table-head-stick` — the moved header and filter rows are positioned at `z-index: 2`; the part is included into `rt-table.component.scss` at the same place of the cascade. Scenario `SC-UKV-2268`
- **The cards view has no header and no shift.** — `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.directive.ts:IDLE_RANGE`; scenario `SC-UKV-2267`
- **The side scroll stays at the application's wrapper:** — `projects/ui-kit-v2/src/lib/components/table/_rt-table-sticky-header.scss:rt-table-head-shift` — the header moves only along the page scroll; the story `organisms-table-table--sticky-header` scrolls its wrapper sideways by 120
- **The cells of a sticky header draw their own lines as inset shadows, not as borders and not in their `::after`.** — `projects/ui-kit-v2/src/lib/components/table/_rt-table-sticky-header.scss:sticky-header`; scenario `SC-UKV-2268`
- **The header cell of a pinned column keeps the edge shadow and the lines of the body cells** — `projects/ui-kit-v2/src/lib/components/table/rt-table.component.scss:cdk-table-sticky-border-elem-left` — the sticky header names no `::after`, so the pinned edge keeps its shadow. Scenario `SC-UKV-2269`
- **Where the browser has scroll-driven animation, the header moves in the scroll frame.** — `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.directive.ts:SCROLL_TIMELINE_SUPPORT`; scenario `SC-UKV-2267`
- **Elsewhere the shift comes from a scroll handler.** — `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.ts:stickyHeaderShift`; scenario `SC-UKV-2267`
- **The range is set again when the window is resized and when the table, the top element, the page body or the document changes height.** — `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.directive.ts:ResizeObserver` — a window resize listener and size observers on the table, the page body, the document and the top element. Scenario `SC-UKV-2267`
- **While the page scrolls, the range is checked once per frame, and it is set again when the top element is removed.** — `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.directive.ts:requestAnimationFrame` — a scroll listener that asks one frame at a time where the animation moves the header, and the input effect that places the header when the top element is gone. Scenario `SC-UKV-2267`

The scenarios of the subdomain are bound to the tests by the number in the title of a test, not by a
table here: the bond is checked both ways by the checking of the specs.
