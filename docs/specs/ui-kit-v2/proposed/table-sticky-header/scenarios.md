# Scenarios — a sticky header of the second kit's table

The numbers continue the numbering of the second kit. Until a scenario is covered it carries a
`Not covered:` mark with the reason.

### SC-UKV-2265 — the sticky header rides with the page scroll inside its range

Given a table whose header stands 600 px from the top of the document, 50 px high, ending at 2000 px,
under a top edge at 100 px
When the range of the scroll is computed
Then the header starts to move at the scroll 500 and stops at the scroll 1850, the shift at the start
is 0 and at the end 1350
Not covered: the test is written by the task.

### SC-UKV-2266 — the header never goes below the last row

Given a table shorter than the window under the top edge
When the shift is computed for a scroll past its end
Then the shift is the room between the header and the last row, not more; before the table reaches
the edge the shift is 0
Not covered: the test is written by the task.

### SC-UKV-2267 — the table sets the range only with a sticky header

Given `rt-table` with `stickyHeader`
When it renders with rows
Then the host carries `rt-table--sticky-header` and the range properties; without the input, and in
the cards view, it carries neither
Not covered: the test is written by the task.

### SC-UKV-2268 — the line under a sticky header is drawn without the cell's `::after`

Given the stylesheet of the table
When the rules of `rt-table--sticky-header` are read
Then the header row moves by the range properties, the header cell draws its line by an inset shadow,
and no rule of the sticky header names `:after`
Not covered: the test is written by the task.

### SC-UKV-2269 — the pinned header cell keeps the edge shadow under a sticky header

Given the story `organisms-table-table--sticky-header` at 375 with the first column pinned
When the page is scrolled until the header stands under the strip and the table is scrolled sideways
Then the `::after` of the pinned header cell is 12 px wide and as high as the cell, and its pixels in
Safari equal those of the first row
Not covered: the test is written by the task.
