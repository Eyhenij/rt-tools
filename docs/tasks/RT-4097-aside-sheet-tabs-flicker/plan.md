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
**Cause 2:** the preset chips of the period sheet are a carousel of three copies
(`projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.ts:RtChipCarouselDirective`),
and its scroll handler writes `scrollLeft` back by a copy while the finger drives the row and while
the row coasts after a flick. Safari on iOS keeps the coasting going from the written place, so the row
spins on, blanks out for a moment and comes back, and a chip has to be caught. Seen on 09.12 by the owner
on a phone: «если смахнуть чипы в сторону они начинают крутися и исчезают потом появляются»; seen in the
iPhone simulator the same day as the row blank for a moment after a fast flick. Source: the owner's word
on 09.12, the same remark of the reviewer.

## Points

- **A:** in a panel sheet on a phone the selection line of the tab row leaves the selected tab every
  time the carousel moves a tab to the other edge, and jumps back when it moves the tab again; the
  preset chips of the period sheet spin and blank out after a flick.
- **This task reaches:** the line stands under the selected tab at every position of the row,
  including after every wrap at an edge; the preset chips of the period sheet coast after a flick and
  stop by themselves, never blank out, and the row moves to the middle copy only once it stands still.
- **Sign:** the story «TabsCarousel» of the panel sheet at 375 points: the row is driven to both edges
  twice, and the offset between the line and the selected tab is 0 at every stop; the spec next to
  `RtTabsInk` holds the same. The period field in Safari on the iPhone simulator: a fast flick to each
  side twice, the row stops and shows chips in the screenshot after every flick; the spec next to
  `RtChipCarouselDirective` holds that no `scrollLeft` is written while the row scrolls.
- **Milestone G of the epic:** RT-4089 — the kit components behave on a phone without the
  application overriding them; this task is its point B.
- **Metric:** нет: the line lost its tab after a reorder, the chip row spun after a flick.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.ts:RtChipCarouselDirective` вызовы не меняются — keeps the chip row round; its scroll handler only waits for quiet, and the move to the middle copy runs once at the end of the scroll (the `scrollend` event or 200 ms of quiet), never during a drag or a coast; the number of copies is read from the row (children over the loop) and the middle copy is the home. `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.ts:presetCopies` вызовы не меняются — gives the sheet five copies instead of three, so a flick has two copies of room each way, and the template keeps the middle copy for the reader and Tab. `projects/ui-kit-v2/src/lib/components/aside/stories/component/test-rt-aside-sheet-panel.component.ts:TestRtAsideSheetPanelComponent` вызовы не меняются — binds the chosen tab of the two tab frames to a signal, so a tap selects a tab in the showcase. `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.motion.ts:RtTabsInk` вызовы не меняются — keeps the selection line under the selected tab; it gains a `MutationObserver` on the `style` attribute of every `[data-tabitem]` node (each node observed by itself, never the strip's subtree, so the line's own span does not trigger it; set up apart from the `ResizeObserver` guard). The effect that places the line on a change of the selected tab marks that frame as a selection frame and clears the mark on the next animation frame. A mutation outside a selection frame that moves the selected box places the line without motion: the new box and `animated` false go in one pass, motion comes back on the next frame. A mutation inside a selection frame — the carousel's `center()` that runs after the click's render, the «More» binding — places the line with motion; one that does not move the box changes nothing |
| Dependencies | `RtChipCarouselDirective` imports nothing new and the panel imports it as before; `RtTabsInk` imports nothing new; the carousel `aside/rt-aside-sheet-tabs.ts` stays unaware of the line and is not edited; the strip never imports the aside |
| Coupling | `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.ts` outgoing 0 → 0; `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.spec.ts` outgoing 2 → 2; `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.ts` outgoing 9 → 9; `projects/ui-kit-v2/src/lib/components/aside/stories/component/test-rt-aside-sheet-panel.component.ts` outgoing 20 → 20; `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.motion.ts` outgoing 2 → 2; `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs-motion.spec.ts` outgoing 5 → 5; cycles none; imports past an entry none |
| Patterns | State — `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.ts:RtChipCarouselDirective`, moving or standing decides whether the row may be moved by a copy; dropped: a wrap on every scroll event, the cause itself. Observer — `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.motion.ts:RtTabsInk`, the line follows a reorder made by any code without that code knowing the line; dropped: a call from the carousel into the strip, which would tie the aside to the internals of `rt-tabs` |
| Terms | no new words: selection line, carousel, preset, copy and panel sheet stand in the specs of the phone sheet, of the sheet header and cards and of the tabs |
| Input | scroll events of the chip row: a drag and a coast — no `scrollLeft` written; the end of the scroll in an outer copy — one move to the same chip of the middle copy; the end in the middle copy — nothing; a browser without `scrollend` — the end found by 200 ms of quiet. SC-UKV-2241, `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.spec.ts`. The `style` attribute of a tab item: an order written by a carousel wrap with the selection unchanged — the line jumps under the selected tab without motion; an order written together with a change of the selection (the carousel's `center()` after a click, the `[style.order]` binding of the «More» mode) — the line keeps its motion; an order that does not move the selected box (a wrap undone by a shift back) — nothing changes. SC-UKV-2240, `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs-motion.spec.ts` |
| Bounds | the inputs of `RtChipCarouselDirective` and of the period panel stay; the chosen chip still rolls to the centre the short way; the chips keep their look; the inputs and outputs of `rt-tabs` stay; the motion of the line on a change of the selection stays; the carousel's order and scroll stay as the spec declares them; the look of the kit does not change — the line keeps its size, colour and place under the selected tab, so no frame is drawn |
| Priority | a row that coasts and stops over an endless row: a long flick may reach the end of the five copies and stop there, and the row moves home once it stands; reliability over smoothness for the line, only where the selection stays: after a wrap the selected tab does not move on screen, so the line jumps to it at once rather than sliding through the row; a change of the selection keeps its slide, in the carousel and in the «More» mode alike |
| Budget | `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.ts` up to 225 lines; `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.spec.ts` up to 200 lines; `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.ts` plus 3; `projects/ui-kit-v2/src/lib/components/aside/stories/component/test-rt-aside-sheet-panel.component.ts` plus 6; `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.motion.ts` up to 420 lines; `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs-motion.spec.ts` up to 320 lines; new code files: 0; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/aside/phone-sheet/spec.md`, `docs/specs/ui-kit-v2/aside/phone-sheet/scenarios.md`, `docs/specs/ui-kit-v2/sheet-header-cards/spec.md`, `docs/specs/ui-kit-v2/sheet-header-cards/scenarios.md` |
| Specs | `docs/specs/ui-kit-v2/tab-additions/scenarios.md` |
| Laws | `docs/constitution/verifiability.md` |
| Rules | `.claude/skills/ui-component-tests/SKILL.md` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.motion.ts`, `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs-motion.spec.ts`, `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.ts`, `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.spec.ts`, `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.ts`, `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.html`, `projects/ui-kit-v2/src/lib/components/aside/stories/component/test-rt-aside-sheet-panel.component.ts`, `projects/ui-kit-v2/src/lib/components/aside/stories/component/test-rt-aside-sheet-panel.component.html` |
| Code | `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-tabs.ts` |

## What counts as done

- After every wrap of the carousel the selection line stands under the selected tab: offset 0 in
  the story «TabsCarousel» at 375 points, both edges, twice each.
- The spec next to `RtTabsInk` reproduces a reorder and holds the line under the selected tab, with
  no motion of the line.
- The spec of the phone sheet says that the selection line follows the selected tab when the row
  wraps, under the scenario SC-UKV-2240.
- The chip row of the period sheet writes no `scrollLeft` while it scrolls and moves home once at the
  end, under the scenario SC-UKV-2241; in Safari on the iPhone simulator four fast flicks end with chips
  on screen.
- A tap on a tab in the showcase frames «TabsCarousel» and «Tabs» selects it.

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

### 3. The chip row moves home only when it stands

- **Steps:**
    1. Rewrite the spec of `RtChipCarouselDirective` under SC-UKV-2241: scroll events into an outer copy
       write no `scrollLeft`; `scrollend` there moves the row to the same chip of the middle copy; 200 ms
       of quiet does the same without `scrollend`; a row of five copies keeps the middle one home
       Check: `grep -c "SC-UKV-2241" projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.spec.ts` → >= 3
    2. Move the wrap of `RtChipCarouselDirective` to the end of the scroll and give the sheet five copies
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/date-range/panel --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | tail -1 | grep -o '[0-9]*'` → >= 6
    3. Bind the chosen tab of the showcase frames «tabs» and «long-tabs» to a signal
       Check: `grep -c "activeIdChange" projects/ui-kit-v2/src/lib/components/aside/stories/component/test-rt-aside-sheet-panel.component.html` → >= 2
- **Readiness sign:** the specs of the period panel pass, and no `scrollLeft` is written while the row
  scrolls.
- **Verified by:** `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/date-range/panel --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | tail -1 | grep -o '[0-9]*'` — 6 or more.

### 4. The spec and the phone check of the chips

- **Steps:**
    1. Write SC-UKV-2241 into the scenarios of the sheet header and cards and the sentence about the
       row moving home at rest into its rule of the presets
       Check: `grep -c "SC-UKV-2241" docs/specs/ui-kit-v2/sheet-header-cards/scenarios.md` → >= 1
    2. Flick the chip row of the period field in Safari on the iPhone simulator four times, two each way,
       and write every flick into the progress as a line `- flick <N>: chips <shown|blank>`; the check
       prints the number of flicks when every one shows chips and -1 when any does not
       Check: `awk '/^- flick [0-9]+: chips /{n++; if ($NF!="shown") bad++} END{print (bad ? -1 : n+0)}' docs/tasks/RT-4097-aside-sheet-tabs-flicker/progress.md` → >= 4
- **Readiness sign:** the spec names the behaviour, and every flick ends with chips on screen.
- **Verified by:** `awk '/^- flick [0-9]+: chips /{n++; if ($NF!="shown") bad++} END{print (bad ? -1 : n+0)}' docs/tasks/RT-4097-aside-sheet-tabs-flicker/progress.md` — 4 or more.

## What this work does not do

- The grey pressed background that stayed on a tab after a swipe in Safari: it is the press state of
  the tab, not the carousel; if it remains after this fix, it becomes a task of its own in the epic.
- The tab carousel of the panel sheet (`RtAsideSheetTabs`) also writes `scrollLeft` in its scroll
  handler; the owner checks it on a phone once its showcase frames select a tab, and a spin there becomes
  a task of its own in the epic.
- Nothing of the six other tasks of the epic RT-4089.
