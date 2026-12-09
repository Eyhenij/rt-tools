# Plan

**Task:** RT-4097 · **Branch:** RT-4097-aside-sheet-tabs-flicker
**Spec:** `docs/specs/ui-kit-v2/aside/phone-sheet/spec.md`
**Behaviour:** changes
**Cause:** the selection line of `rt-tabs` is placed in the coordinates of the strip's content and
is measured again only on a change of the selection or of a size
(`projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.motion.ts:RtTabsInk`). The carousel of the
panel sheet moves tabs by `style.order` (`aside/rt-aside-sheet-tabs.ts:RtAsideSheetTabs`), which
changes no size, so the line stays where the moved tab used to be. Measured on 09.12 in the story
«TabsCarousel» at 375 points: the line stands under the selected tab with an offset of 0 until the row
wraps at its right edge, then 79 points beside it — the width of the tab that moved; while a finger
drives the row, the line jumps from tab to tab at every wrap. Source: the reviewer's remark «на
бронял табы мельтешат бесконечно», the card RT-4097.
**Cause 2:** both carousels of the sheet write `scrollLeft` inside their own scroll handler, while the
finger drives the row and while the row coasts after a flick: the preset chips of the period sheet move
back by a copy of three
(`projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.ts:RtChipCarouselDirective`),
the tab row moves a tab to the other edge and shifts the scroll by its width
(`projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-tabs.ts:RtAsideSheetTabs`). Safari on iOS
keeps the coasting going from the written place, so the row spins on, blanks out for a moment and comes
back, and an item has to be caught. Seen on 09.12 by the owner on a phone: «если смахнуть чипы в сторону
они начинают крутися и исчезают потом появляются»; measured the same day in a recording of the iPhone
simulator: 75 of 328 frames show the chip row blank during two flicks. Source: the owner's word on 09.12,
the same remark of the reviewer.
**Revision 09.12:** a tab row that moves round only at rest stops at its edge in a hard flick and jumps
round after it stands; the review named it, and the owner chose a native row: «сделай чтобы работало не
забаговано а как в ios типа», then «Без круга, как iOS». The tab row of the sheet leaves the circle:
it scrolls like a native iOS row, bounces at its edges, keeps the order of its tabs, and the selected tab
comes to the middle as far as the row allows. The chips of the period sheet keep their circle of five
copies. Cause 1 stays a cause in the strip itself: its «More» mode writes `style.order` on the tab items
(`projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.component.html:50`), so the line keeps following a
reorder. That binding writes the order in a render, and the line already measures after a render, so
the style watch of `RtTabsInk` stays as a guard of a reorder made outside a render; it is kept rather
than taken out, because stages 1 and 2 are done and checked, and taking them out costs a third revision
for 56 lines. `RtScrollRest` is shown by the core entry because an import past an entry is refused in this
tree; the core part grows, and the kit weight threshold is written anew by
`pnpm run check:kit-weight -- --write` in this branch.

## Points

- **A:** in a panel sheet on a phone the selection line of the tab row leaves the selected tab every
  time the carousel moves a tab to the other edge; the preset chips of the period sheet and the tab row
  spin and blank out after a flick.
- **This task reaches:** the line stands under the selected tab at every position of the row; both rows
  coast after a flick, stop by themselves and never blank out; the chip row is moved round only once it
  stands and no finger holds it; the tab row scrolls like a native iOS row and never reorders its tabs.
- **Sign:** a recording of the iPhone simulator in Safari: the period field takes five fast flicks, one
  of them long, and the story «TabsCarousel» takes four; no frame of the row band is blank in any of
  them, while the same flicks on the code before the fix gave blank frames; the line stands under the
  selected tab at 8 stops; a tap on a tab of «TabsCarousel» selects it.
- **Milestone G of the epic:** RT-4089 — the kit components behave on a phone without the
  application overriding them; this task is its point B.
- **Metric:** blank frames of the row band in a recording of the flicks: 17 in four chip flicks before,
  0 after; tabs whose place differs from the markup after a flick of the tab row: 0.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/util/scroll-rest.ts:RtScrollRest` — a new module: tells its owner once a scroll row stands, that is no finger rests on it (`touchstart` to `touchend`/`touchcancel`) and its scroll ended (`scrollend`, or 200 ms without a scroll event); a finger lifted after the quiet ran out calls the owner then. `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.ts:RtChipCarouselDirective` вызовы не меняются — keeps the chip row round; the move to the same chip of the middle copy runs from `RtScrollRest`, never from a scroll event; the number of copies is read from the row (children over the loop), the middle copy is the home, and the short way to the chosen chip looks at every copy. `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.ts:presetCopies` вызовы не меняются — gives the sheet five copies instead of three, so a flick has two copies of room each way; the template keeps the middle copy for the reader and Tab. `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-tabs.ts:RtAsideSheetTabs` вызовы не меняются — keeps the tab row of the sheet a plain scroll row: it marks an overflowing row for the faded edges and scrolls the selected tab to the middle as far as the row allows; it writes no `style.order`, has no wrap and no rest watch, and writes the scroll only on attach, a selection, a width change and `fonts.ready`. `projects/ui-kit-v2/src/lib/components/aside/stories/component/test-rt-aside-sheet-panel.component.ts:TestRtAsideSheetPanelComponent` вызовы не меняются — binds the chosen tab of the two tab frames to a signal, so a tap selects a tab in the showcase. `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.motion.ts:RtTabsInk` вызовы не меняются — keeps the selection line under the selected tab; it watches the `style` attribute of every `[data-tabitem]` node by itself; a mutation outside a selection frame that moves the selected box places the line without motion, inside a selection frame with motion, and one that does not move the box changes nothing |
| Dependencies | the chip carousel imports `RtScrollRest` from the entry `@rt-tools/ui-kit-v2/core`, which shows it by `util/index.ts`, as every kit component imports the core; the tab row imports nothing; `RtScrollRest` imports nothing and knows no carousel; `RtTabsInk` imports nothing new; the strip never imports the aside |
| Coupling | `projects/ui-kit-v2/src/lib/util/scroll-rest.ts` outgoing 0 → 0; `projects/ui-kit-v2/src/lib/util/scroll-rest.spec.ts` outgoing 0 → 1; `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.ts` outgoing 0 → 1; `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-tabs.ts` outgoing 0 → 0; `projects/ui-kit-v2/src/lib/util/index.ts` outgoing 28 → 29; `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.spec.ts` outgoing 4 → 4; `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts` outgoing 16 → 16; `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.spec.ts` outgoing 2 → 2; `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-tabs.spec.ts` outgoing 1 → 1; `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.ts` outgoing 9 → 9; `projects/ui-kit-v2/src/lib/components/aside/stories/component/test-rt-aside-sheet-panel.component.ts` outgoing 20 → 21; `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.motion.ts` outgoing 2 → 2; `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs-motion.spec.ts` outgoing 5 → 5; cycles none; imports past an entry none |
| Patterns | State — `projects/ui-kit-v2/src/lib/util/scroll-rest.ts:RtScrollRest`, held or moving or standing decides whether a row may be moved round; dropped: a wrap on every scroll event, the cause itself, and a copy of the same waiting in each carousel. No pattern for the tab row: the native scroll of the browser is the row, the class only centres the selected tab; dropped: a circle of tabs by `style.order`, which stops at the edge in a flick and jumps round after it. Observer — `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.motion.ts:RtTabsInk`, the line follows a reorder made by any code without that code knowing the line; dropped: a call from the carousel into the strip |
| Terms | no new words: selection line, carousel, preset, copy and panel sheet stand in the specs of the phone sheet, of the sheet header and cards and of the tabs |
| Input | events of a scroll row: a drag and a coast — no `scrollLeft` and no order written; a finger held still past 200 ms — nothing until it lifts; `scrollend` with no finger — one move round; a browser without `scrollend` — the end found by 200 ms of quiet; the end in the middle copy or away from an edge — nothing. SC-UKV-2241 in `projects/ui-kit-v2/src/lib/util/scroll-rest.spec.ts`, `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.spec.ts` and `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-tabs.spec.ts`. The `style` attribute of a tab item: a reorder with the selection unchanged — the line jumps under the selected tab; a reorder with a change of the selection — the line keeps its motion; a reorder that does not move the box — nothing. SC-UKV-2240, `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs-motion.spec.ts`. The tab row of the sheet: a row that overflows — the selected tab scrolled to the middle, clamped by the row; a scroll at an edge — no order and no scroll written; a row that fits — no fade, no scroll. SC-UKV-1832 and SC-UKV-2242 in `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-tabs.spec.ts` |
| Bounds | the inputs of `RtChipCarouselDirective`, of the period panel, of `rt-aside` and of `rt-tabs` stay; the chosen chip still rolls to the centre the short way; the selected tab still goes to the middle on a choice; the look of the kit does not change — the chips, the tabs and the line keep their size, colour and place, so no frame is drawn |
| Priority | a row that coasts and stops over an endless row: a long flick may reach the end of the chip copies and stop there, and the chip row moves round once it stands; the native behaviour of iOS over a circle for the tabs, by the owner's choice; reliability over smoothness for the line: after a wrap it jumps under the selected tab rather than sliding |
| Budget | `projects/ui-kit-v2/src/lib/util/scroll-rest.ts` up to 80 lines; `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.ts` up to 215 lines; `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.spec.ts` up to 200 lines; `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-tabs.ts` сокращается, up to 130 lines; `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-tabs.spec.ts` up to 150 lines; `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.ts` plus 3; `projects/ui-kit-v2/src/lib/components/aside/stories/component/test-rt-aside-sheet-panel.component.ts` plus 6; `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.motion.ts` up to 420 lines; `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs-motion.spec.ts` up to 320 lines; new code files: 1 — a test suite is not counted; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/aside/phone-sheet/spec.md`, `docs/specs/ui-kit-v2/aside/phone-sheet/scenarios.md`, `docs/specs/ui-kit-v2/sheet-header-cards/spec.md` |
| Specs | `docs/specs/ui-kit-v2/tab-additions/scenarios.md`, `docs/specs/ui-kit-v2/sheet-header-cards/scenarios.md` |
| Laws | `docs/constitution/verifiability.md` |
| Rules | `.claude/skills/ui-component-tests/SKILL.md` |
| Docs (правится) | `docs/specs/ui-kit-v2/scenarios.md`, `docs/plans/phone-review-fixes.md`, `projects/ui-kit-v2/src/lib/components/aside/CONTEXT.md` |
| Code (правится) | `projects/ui-kit-v2/src/lib/util/scroll-rest.ts`, `projects/ui-kit-v2/src/lib/util/scroll-rest.spec.ts`, `projects/ui-kit-v2/src/lib/util/index.ts`, `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.spec.ts`, `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.motion.ts`, `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs-motion.spec.ts`, `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.ts`, `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.spec.ts`, `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.ts`, `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.html`, `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-tabs.ts`, `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-tabs.spec.ts`, `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts`, `projects/ui-kit-v2/src/lib/components/aside/stories/component/test-rt-aside-sheet-panel.component.ts`, `projects/ui-kit-v2/src/lib/components/aside/stories/component/test-rt-aside-sheet-panel.component.html` |

## What counts as done

- After every wrap of the carousel the selection line stands under the selected tab: offset 0 in
  the story «TabsCarousel» at 375 points, both edges, twice each.
- The spec of the phone sheet says that the selection line follows the selected tab and that both rows
  move round only once they stand, under SC-UKV-2240 and SC-UKV-2241.
- The specs of `RtScrollRest`, of the chip row and of the tab row hold SC-UKV-2241: no write during a
  drag or a coast, one move round at rest, a held finger waits.
- A recording of the simulator: five flicks of the chips, one long, and four of the tabs, every one with
  0 blank frames of the row band; a tap on a tab of «TabsCarousel» selects it.
- The tab row of the sheet scrolls like a native iOS row: no `style.order` is written, the selected tab
  comes to the middle as far as the row allows; the spec of the phone sheet says so under SC-UKV-1832
  and SC-UKV-2242, and the point B of the epic plan reads the same; four flicks of «TabsCarousel» in the
  simulator leave every tab in its markup place with 0 blank frames.

## Stages

### 1. The line follows a reorder

- **Steps:**
    1. Write the spec SC-UKV-2240 next to `RtTabsInk`, two tests with `getBoundingClientRect` stubbed
       per item: a reorder by `style.order` with the selection unchanged places the line under the
       selected tab without `rt-tabs__ink--animated`; a change of the selection, then `detectChanges()`,
       then `style.order` written on every item the way the carousel's `center()` writes it, then the
       microtasks flushed — the line keeps `rt-tabs__ink--animated` and stands under the new tab
       Check: `grep -c "SC-UKV-2240" projects/ui-kit-v2/src/lib/components/tabs/rt-tabs-motion.spec.ts` → >= 1
    2. Teach `RtTabsInk` to watch the `style` attribute of the tab items and to place the line without
       motion when it changes
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/tabs/rt-tabs-motion.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | grep -o '[0-9]*'` → >= 15
- **Readiness sign:** the spec of the motion passes 15 tests or more, the line is placed again after a
  reorder.
- **Verified by:** `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/tabs/rt-tabs-motion.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | grep -o '[0-9]*'` — a number of 15 or more.

### 2. The spec and the live measurement

- **Steps:**
    1. Write the scenario SC-UKV-2240 into the scenarios of the phone sheet and the sentence about the
       selection line into its rule of the tab row
       Check: `grep -c "SC-UKV-2240" docs/specs/ui-kit-v2/aside/phone-sheet/scenarios.md` → >= 1
    2. Measure the story «TabsCarousel» at 375 points: drive the row to each edge twice and write
       every stop into the progress as a line `- stop <N>: offset <points rounded to 1>`; the check
       prints the number of stops when every one reads 0 and -1 when any does not
       Check: `awk '/^- stop [0-9]+: offset /{n++; if ($NF!="0") bad++} END{print (bad ? -1 : n+0)}' docs/tasks/RT-4097-aside-sheet-tabs-flicker/progress.md` → >= 8
- **Readiness sign:** the spec names the behaviour, and the live offset is 0 at every one of 8 stops or
  more.
- **Verified by:** `awk '/^- stop [0-9]+: offset /{n++; if ($NF!="0") bad++} END{print (bad ? -1 : n+0)}' docs/tasks/RT-4097-aside-sheet-tabs-flicker/progress.md` — 8 or more.

### 3. The rows move round only when they stand

- **Steps:**
    1. Write `RtScrollRest` and its spec under SC-UKV-2241: scroll events with no finger call the owner
       once after `scrollend`, once after 200 ms of quiet without it, never during the events; a finger
       held past the quiet delays the call to its lift
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/util/scroll-rest.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | grep -o '[0-9]*'` → >= 4
    2. Move the wrap of `RtChipCarouselDirective` to `RtScrollRest`, give the sheet five copies, and
       write its spec under SC-UKV-2241: scroll events into an outer copy write no `scrollLeft`, the rest
       moves the row to the same chip of the middle copy, five copies keep the middle one home and the
       short way looks at every copy
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/date-range/panel/rt-chip-carousel.directive.spec.ts --testNamePattern=SC-UKV-2241 --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | grep -o '[0-9]*'` → >= 3
    3. Move the wrap of `RtAsideSheetTabs` to `RtScrollRest` and write its spec under SC-UKV-2241: a
       scroll event at an edge writes no order and no `scrollLeft`, the rest at an edge moves the edge
       tab and keeps the selected one in place
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/aside/rt-aside-sheet-tabs.spec.ts --testNamePattern=SC-UKV-2241 --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | grep -o '[0-9]*'` → >= 2
    4. Bind the chosen tab of the showcase frames «tabs» and «long-tabs» to a signal by `[activeId]` and
       `(activeIdChange)`
       Check: `grep -c "(activeIdChange)" projects/ui-kit-v2/src/lib/components/aside/stories/component/test-rt-aside-sheet-panel.component.html` → >= 2
- **Readiness sign:** the three specs hold SC-UKV-2241, and the specs of the period panel and of the
  aside pass whole.
- **Verified by:** `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib --testNamePattern=SC-UKV-2241 --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | grep -o '[0-9]*'` — 9 or more.

### 4. The spec and the phone check of both rows

- **Steps:**
    1. Write SC-UKV-2241 into the scenarios of the phone sheet and the sentence about moving round at
       rest into its rule of the tab row and into the rule of the presets of the sheet header and cards
       Check: `grep -c "SC-UKV-2241" docs/specs/ui-kit-v2/aside/phone-sheet/scenarios.md` → >= 1
    2. Record the iPhone simulator in Safari: five fast flicks of the period chips, one of them long, and
       four of «TabsCarousel»; count the frames where the row band is blank and write every flick into
       the progress as a line `- flick <N>: blank <frames>`; the check prints the number of flicks when
       every one reads 0 and -1 when any does not
       Check: `awk '/^- flick [0-9]+: blank /{n++; if ($NF!="0") bad++} END{print (bad ? -1 : n+0)}' docs/tasks/RT-4097-aside-sheet-tabs-flicker/progress.md` → >= 9
    3. Tap a tab of «TabsCarousel» in the simulator after a flick and write the line `- tap: selected yes`
       when it becomes the selected one
       Check: `grep -c "^- tap: selected yes" docs/tasks/RT-4097-aside-sheet-tabs-flicker/progress.md` → >= 1
- **Readiness sign:** the spec names the behaviour, every flick has 0 blank frames, and a tap selects a
  tab.
- **Verified by:** `awk '/^- flick [0-9]+: blank /{n++; if ($NF!="0") bad++} END{print (bad ? -1 : n+0)}' docs/tasks/RT-4097-aside-sheet-tabs-flicker/progress.md` — 9 or more.

### 5. The tab row scrolls like iOS

- **Steps:**
    1. Take the circle out of `RtAsideSheetTabs`: no `style.order`, no wrap, no rest watch; the selected
       tab is scrolled to the middle as far as the row allows; drop `rtWrapStep`, `rtWrapTarget` and
       `IRtTabsScroll`; rewrite its spec: under SC-UKV-2241 a drag and a coast to an edge write no order
       and no scroll, under SC-UKV-2242 an overflowing row centres the selected tab by the scroll and
       writes no order, a last tab chosen stops the row at its end, a row that fits fades nothing; the
       comment of the tabs effect in `rt-aside.component.ts` stops naming a circle; the two tab tests of
       SC-UKV-2241 stay, so the checks of stage 3 keep their counts
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/aside/rt-aside-sheet-tabs.spec.ts --testNamePattern=SC-UKV-2242 --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | grep -o '[0-9]*'` → >= 2
    2. Rewrite the tab row in the spec of the phone sheet, SC-UKV-1832 and SC-UKV-2241, add SC-UKV-2242
       to its scenarios and to the index, and reword the point B of the epic plan and the aside context
       Check: `grep -c "SC-UKV-2242" docs/specs/ui-kit-v2/aside/phone-sheet/scenarios.md` → >= 1
    3. Record four flicks of «TabsCarousel» in the iPhone simulator in Safari: count the blank frames of
       the row band and write every flick as `- tabs flick <N>: blank <frames>`, and after the last one
       the line `- tabs order: markup yes` when the tabs stand in their markup order; a flick to an edge
       shows the bounce, and the last tab chosen stands whole at the right end — the lines
       `- tabs bounce: yes` and `- tabs last: visible yes`; when a flick has blank frames, the fade mask
       of the row is tried off during a scroll before anything else; the check prints the number of
       flicks when every one reads 0 and -1 when any does not
       Check: `awk '/^- tabs flick [0-9]+: blank /{n++; if ($NF!="0") bad++} END{print (bad ? -1 : n+0)}' docs/tasks/RT-4097-aside-sheet-tabs-flicker/progress.md` → >= 4
- **Readiness sign:** the tab row writes no order, the specs say so, and four flicks keep every tab in
  place without a blank frame.
- **Verified by:** `grep -c "^- tabs order: markup yes" docs/tasks/RT-4097-aside-sheet-tabs-flicker/progress.md` — 1 or more.

## What this work does not do

- The grey pressed background that stayed on a tab after a swipe in Safari: it is the press state of
  the tab, not the carousel; if it remains after this fix, it becomes a task of its own in the epic.
- Nothing of the six other tasks of the epic RT-4089.
