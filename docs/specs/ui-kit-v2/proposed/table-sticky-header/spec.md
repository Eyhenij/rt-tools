# A sticky header of the second kit's table

**Status:** proposed · **Revision:** 11 December 2026 · **Scenario prefix:** `SC-UKV`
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

- **Sticky header** — the header row of the table that stays under a given top edge while the page
  scrolls, and leaves with the last row.
- **Top edge** — where the sticky header stops: the stuck bottom of an element the application names,
  or the top of the window.
- **Stuck bottom** — the bottom of that element where it stands once stuck to the top: its sticky
  offset plus its height.

### What it is called in the interface

The person sees no label: only the header staying in place and the line under it.

## Rules

### The header

- **A table without `stickyHeader` keeps its header in place as before.** Nothing in its look or
  layout changes.
- **With `stickyHeader` the header row stays under the top edge while the page scrolls.** Before the
  table reaches the edge the header stands in its place; past it the header moves down by as much as
  the table went under the edge.
- **The sticky header never goes below the last row.** It leaves the window together with the end of
  the table.
- **The sticky header tucks 1 px under the top edge.** Without it a rounding gap showed the rows
  through.
- **The cards view has no header and no shift.**
- **The side scroll stays at the application's wrapper:** the header row moves sideways with its columns.

### The line and the shadow

- **The line under a sticky header is drawn by the header cell itself, not by its `::after`.** The
  collapsed grid line belongs to the table and stays with the rows while the header moves.
- **The header cell of a pinned column keeps the edge shadow and the line of the body cells**, in the
  sticky header and in a header in place, in both themes.

### Motion

- **Where the browser has scroll-driven animation, the header moves in the scroll frame.** The table
  sets the range of the page scroll and the shift at its ends; the browser moves the header itself.
- **Elsewhere the shift comes from a scroll handler.**
- **The range is set again when the page is resized, when the top element changes height and after
  every render of the table.** Rows come from the server and change the height without a scroll.

## What is out of scope

- `rt-data-table` is a separate table and stays outside.
- The application's own edit: dropping its directive and its rule, and passing `stickyHeader` with
  its page strip.
- A sticky header inside a container that scrolls vertically by itself: the kit tracks the page scroll.

## Contract

Two new inputs of `rt-table`:

| Input | Type | Default | What it does |
| --- | --- | --- | --- |
| `stickyHeader` | `boolean` | `false` | keeps the header row under the top edge while the page scrolls |
| `stickyHeaderUnder` | `HTMLElement \| null` | `null` | the element whose stuck bottom is the top edge; `null` — the top of the window |

The host gets the class `rt-table--sticky-header`. No output changes.

## Data

Not applicable: nothing is stored.

## Screens and states

| State | Header | Pinned header cell |
| --- | --- | --- |
| the table has not reached the top edge | in its place | shadow while content is hidden behind it |
| the table runs under the top edge | under the top edge | the same shadow as the rows |
| the end of the table passes the top edge | leaves with the last row | the same shadow as the rows |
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

With scroll-driven animation no handler runs per frame. Without it one handler reads three bounds per
scroll event and writes one property only when its value changes by a tenth of a pixel.

## Decisions

- **The kit moves the header row by a transform, not by `position: sticky`.** The table lies in a
  wrapper that scrolls sideways, and a sticky header clings to that wrapper and never sees the window.
  Rejected: CSS stickiness — it does not work inside the side scroll.
- **The element to stay under comes as an input.** The kit knows no page of the application.
  Rejected: selectors of a page strip, which belong to the application.
- **The line under the header is an inset shadow of the cell.** Then the `::after` of a header cell
  stays the pinned edge's shadow alone. Rejected: a pseudo element, which is the very conflict of the task.

## Open questions

None left.

## History of changes

- 11 December 2026 — proposed by task RT-4102.
