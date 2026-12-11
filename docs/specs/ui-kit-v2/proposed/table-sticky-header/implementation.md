# What it is carried out by — a sticky header of the second kit's table

The rule of the subdomain is on the left, the place where it is carried out is on the right. The
paths are given from the root of the tree. Until the code stands, a row says «not carried out yet».

- **A table without the sticky header directive keeps its header in place as before.** — not carried out yet: `RtTableStickyHeaderDirective`; scenario `SC-UKV-2267`
- **With the directive the header rows stay under the top edge while the page scrolls.** — not carried out yet: `stickyHeaderRange`; scenario `SC-UKV-2265`
- **The sticky header never goes below the last row.** — not carried out yet: `stickyHeaderShift`; scenario `SC-UKV-2266`
- **The cells of a sticky header draw their own lines as inset shadows, not as borders and not in their `::after`.** — not carried out yet: the stylesheet of the table; scenario `SC-UKV-2268`
- **The header cell of a pinned column keeps the edge shadow and the lines of the body cells.** — not carried out yet: the stylesheet of the table; scenario `SC-UKV-2269`
