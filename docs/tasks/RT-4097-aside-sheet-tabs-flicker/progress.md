# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этапы-кончились`
- **Stage:** 2 of 2 — The spec and the live measurement
- **Done:** the line follows a reorder, the spec SC-UKV-2240 holds it, the live offset is 0 at 8 stops
- **Next step:** the review round of the light path, then the push set and the PR into the epic branch
- **PR:** not open yet

## Steps

The steps of the plan, all of them, with a mark each. Rewritten by every turn that moves the work.

- `[x]` done · `[>]` going on right now · `[ ]` not begun

- [x] 1.1 Write the spec SC-UKV-2240 next to `RtTabsInk`, two tests with `getBoundingClientRect` stubbed
  per item: a reorder by `style.order` with the selection unchanged places the line under the
  selected tab without `rt-tabs__ink--animated`; a change of the selection, then `detectChanges()`,
  then `style.order` written on every item the way the carousel's `center()` writes it, then the
  microtasks flushed — the line keeps `rt-tabs__ink--animated` and stands under the new tab
- [x] 1.2 Teach `RtTabsInk` to watch the `style` attribute of the tab items and to place the line without
  motion when it changes
- [x] 2.1 Write the scenario SC-UKV-2240 into the scenarios of the phone sheet and the sentence about the
  selection line into its rule of the tab row
- [x] 2.2 Measure the story «TabsCarousel» at 375 points: drive the row to each edge twice and write
  every stop into the progress as a line `- stop <N>: offset <points rounded to 1>`; the check
  prints the number of stops when every one reads 0 and -1 when any does not

## Decisions along the way

- **The approval mark was laid by the owner's own command** — `plan-red` sees no role reading,
  because the host writes no `SubagentHandback` into a role record; qa-engineer read the plan with
  `PLAN-REVIEW f755fc5e… ok`. The owner's words 09.12: «работай по плану движок не трогай
  проставляй отметку сам, движком займется другой разраб». The engine is left to another developer.
  Affected stage of the plan: none.
- **превышение `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.motion.ts`: 411 lines against up to
  380** — the measurement moved out of `#place` into `#measure`, so that a reorder compares the new
  box before it drops the motion, and every new member carries its comment by the house manner; the
  file stays under the limit of 500. Affected stage of the plan: 1.
- **превышение `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs-motion.spec.ts`: 316 lines against
  up to 270** — the two tests need their own frame queue, the rectangle stub and the formatter split
  the stub object over eleven lines. Affected stage of the plan: 1.

## Live measurement

The story «TabsCarousel» in a 375-point frame after the fix, the row driven to each edge four times;
the offset is the left of the selection line minus the left of the selected tab, in points, and the
order of the tabs changed at every stop (`0123` at the right edge, `1230` at the left one). Before
the fix the same stops gave 78.7 and 163.1.

- stop 1: offset 0
- stop 2: offset 0
- stop 3: offset 0
- stop 4: offset 0
- stop 5: offset 0
- stop 6: offset 0
- stop 7: offset 0
- stop 8: offset 0

The same story in Safari on the iPhone 18 Pro simulator (iOS 27.2), driven by a finger: three
swipes — to the right edge, to the left edge, to the right edge again — each wrapped the row, and on
every screenshot the line stands under the selected «Бронирования». Before the fix the same swipe
left the line under «Документы». The owner's word 09.12: «заппускай правки в эмуляции телефона а не
в хроме так протекло много багов» — the simulator is the acceptance, the Chrome numbers back it.

## Sessions

### 2026-12-09

- The epic RT-4089 was created with seven tasks RT-4097…RT-4103, the eighth RT-4110 was added by
  the owner's word; the epic branch was pushed after two merges of the moving main branch and a
  rebuild of the rules engine for 0.49.0.
- The defect was reproduced in the story «TabsCarousel» at 375 points: the line stood 78.7 points
  beside the selected tab after one wrap and 163.1 after two; in Safari on an iPhone simulator the
  line stayed under «Документы» while «Бронирования» was selected.
