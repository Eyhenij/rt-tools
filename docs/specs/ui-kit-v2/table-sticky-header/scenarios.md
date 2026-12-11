# Scenarios — a sticky header of the second kit's table

The numbers continue the numbering of the second kit. A scenario not covered by a test carries a
`Not covered:` mark with the reason.

### SC-UKV-2265 — the sticky header rides with the page scroll inside its range

Given a table whose header stands 600 px from the top of the document, 50 px high, ending at 2000 px,
under a top edge whose stuck bottom is 101 px, tucked by 1 px to 100 px
When the range of the scroll is computed
Then the header starts to move at the scroll 500 and stops at the scroll 1850, the shift at the start
is 0 and at the end 1350
Covered: `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.spec.ts`.

### SC-UKV-2266 — the header never goes below the last row

Given a table shorter than the window under the top edge
When the shift is computed for a scroll past its end
Then the shift is the room between the header and the last row, not more; before the table reaches
the edge the shift is 0
Covered: `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.logic.spec.ts`.

### SC-UKV-2267 — the directive sets the range only where a header is shown

Given `rt-table` with `rtTableStickyHeader`
When it renders with rows
Then the host carries `rt-table--sticky-header` and the range properties; in the cards view the range
is idle; a table without the directive carries neither
Covered: `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.directive.spec.ts`.

### SC-UKV-2268 — the sticky header draws its lines without borders and `::after`, above the rows

Given the stylesheet of the table
When the rules of `rt-table--sticky-header` are read
Then the header and filter rows move by the range properties and stand on a layer above the pinned body
cells, the header cells draw their lines by inset shadows, and no rule of the sticky header names `:after`
Covered: `projects/ui-kit-v2/src/lib/components/table/rt-table-sticky-header.styles.spec.ts`.

### SC-UKV-2269 — the pinned header cell keeps the edge shadow under a sticky header

Given the story `organisms-table-table--sticky-header` at 375 with the first column pinned
When the page is scrolled until the header stands under the strip and the table is scrolled sideways
Then the `::after` of the pinned header cell is 12 px wide and as high as the cell, and its pixels in
Safari equal those of the first row
Not covered: a unit test has no layout. The play function of the story measures the pseudo element in
all four frames, and its snapshot holds the shadow through the header; the Safari pixels were measured
live on 11 December 2026 — `#dadada` in the header and in the first row alike.
