# A sticky header of the second kit's table

**Status:** in force · **Revision:** 11 December 2026 · **Scenario prefix:** `SC-UKV`
**Depends on:** the second kit's table `rt-table`; its pinned column; the kit's styling tokens and the dark theme
**Laws:** `frontend-application`, `verifiability`, `reuse-first`
**Procedures:** none

## Why

A long table on a page is read by scrolling the page, and the person loses the column names once the
header leaves the window. An application keeps the header under its page header with a directive and
a rule of its own over the kit: it draws the line under the header in the `::after` of every header
cell. The kit draws the shadow of a pinned column in the same pseudo element, so on a phone the header
cell of a pinned column loses its edge shadow and its line while the rows below keep them. The
application's directive names itself temporary until the kit has a sticky header.

## Terminology

- **Sticky header** — the header rows of the table, the header row and the filter row under it, that
  stay under a given top edge while the page scrolls, and leave with the last row.
- **Top edge** — where the sticky header stops: the stuck bottom of an element the application names,
  or the top of the window.
- **Stuck bottom** — the bottom of that element where it stands once stuck to the top: its sticky
  offset plus its height.

### What it is called in the interface

The person sees no label: only the header staying in place and its lines.

## Rules

### The header

- **A table without the sticky header directive keeps its header in place as before.** Nothing in its
  look or layout changes.
- **With the directive the header rows stay under the top edge while the page scrolls.** Before the
  table reaches the edge they stand in their place; past it they move down by as much as the table
  went under the edge.
- **The sticky header never goes below the last row.** It leaves the window together with the end of
  the table; skeleton rows count as rows, and the filter row that moves with the header stops at the
  last row too.
- **The sticky header tucks 1 px under the top edge.** Without it a rounding gap showed the rows
  through. The element named as the top edge paints above the header.
- **The sticky header paints above the rows and the pinned body cells.** The moved rows are
  positioned and stand at `z-index: 2`; the element named as the top edge needs a `z-index` above 2.
- **The cards view has no header and no shift.**
- **The side scroll stays at the application's wrapper:** the header rows move sideways with their columns.

### The lines and the shadow

- **The cells of a sticky header draw their own lines as inset shadows, not as borders and not in
  their `::after`.** The collapsed grid lines belong to the table and stay behind when the rows move;
  the cells of the header draw the top line, the line between columns and the line under the header.
  A line between header columns stands on the same x as the collapsed line of the body, within 0.5 px.
- **The header cell of a pinned column keeps the edge shadow and the lines of the body cells**, in
  the sticky header and in a header in place, in both looks and both themes of the kit.

### Motion

- **Where the browser has scroll-driven animation, the header moves in the scroll frame.** The
  directive sets the range of the page scroll and the shift at its ends; the browser moves the header.
  Blink moves it by `transform` off the main thread. In WebKit the directive marks the table with
  `rt-table--sticky-header-top`, and the rows move by `top`, computed with the page.
- **Elsewhere the shift comes from a scroll handler.**
- **The range is set again when the window is resized and when the table, the top element, the page
  body or the document changes height.** Rows come from the server, and content above the table can
  grow, which moves the table without a scroll. The directive reads no layout on renders that change
  none of these sizes.
- **While the page scrolls, the range is checked once per frame, and it is set again when the top
  element is removed.** A page that pins its body to the window height grows above the table with no
  size change to observe; the first scroll frame after it puts the range right.

## What is out of scope

- `rt-data-table` is a separate table and stays outside.
- The application's own edit: dropping its directive and its rule, and putting the kit directive with
  its page strip. The kit hands it to the owner as text.
- A sticky header inside a container that scrolls vertically by itself: the kit tracks the page scroll.

## Contract

A new directive of the table, exported with it. Its attribute on `rt-table` keeps the header rows under
the top edge while the page scrolls; absent, nothing changes. Its one input takes the element whose
stuck bottom is the top edge, or `null` for the top of the window, `null` by default. The names stand
in the table overview of the kit. The host gets the class `rt-table--sticky-header`. `rt-table` itself
gets no new input or output.

## Data

Not applicable: nothing is stored.

## Screens and states

| State | Header | Pinned header cell |
| --- | --- | --- |
| the table has not reached the top edge | in its place | shadow while content is hidden behind it |
| the table runs under the top edge | under the top edge, above the rows | the same shadow and lines as the rows |
| the end of the table passes the top edge | leaves with the last row | the same shadow and lines as the rows |
| the cards view | none | none |

## Cross-cutting requirements

### Refusal codes

Not applicable: the edit refuses nothing.

### Locales

The kit adds no text.

### SEO

Not applicable: a page drawn on the server gives the header in its place.

### Mobile layout

The case the task came from: a phone with a pinned first column under a page strip.

### Several objects

Several tables on one page each watch the page scroll and move their own header.

### Performance

With scroll-driven animation the browser moves the header, off the main thread where it moves
`transform`; in WebKit the `top` of the header rows is computed with the page each frame. One check
per scroll frame per table
reads the header and table bounds and the top element's size, writing a range property only when its
value changes. Without it one handler reads three bounds per scroll event and writes one property only
when its value changes by a tenth of a pixel.

## Decisions

- **The kit moves the header rows by an animation, not by `position: sticky`.** The table lies in a
  wrapper that scrolls sideways, and a sticky header clings to that wrapper and never sees the window.
  Rejected: CSS stickiness — it does not work inside the side scroll.
- **The animation moves `transform`, and in WebKit it moves `top`.** Seen in Safari on the iPhone: the
  script read the header under the strip, while the screen showed it about 40 points lower with rows
  above it; a `top` animation in the same place draws the header under the strip. Chrome runs a
  scroll-bound `transform` off the main thread, so the header keeps pace with a fast scroll; a `top`
  animation waits for the main thread. The engine is told by `navigator.vendor`. Rejected: `top`
  everywhere, which can lag in Chrome; `transform` everywhere, which draws the gap in Safari.
- **The sticky header is a directive on the table, not inputs of `rt-table`.** The table component is
  at the line limit of the tree, and the behaviour is one an application turns on. Rejected: two
  inputs of the component, which would push it past the limit.
- **The element to stay under comes as an input.** The kit knows no page of the application.
  Rejected: selectors of a page strip, which belong to the application.
- **The lines of the sticky header are inset shadows of its cells.** The collapsed grid lines stay with
  the table when the rows move, and the `::after` of a header cell stays the pinned edge's shadow alone.
  Rejected: a pseudo element, which is the very conflict of the task; borders, which stay behind.

## Open questions

None left.

## History of changes

- 11 December 2026 — proposed by task RT-4102.
- 11 December 2026 — in force: the directive `rtTableStickyHeader`, its logic and the rules of the
  stylesheet of the table, task RT-4102.
