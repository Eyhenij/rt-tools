# Plan

**Task:** RT-4097 · **Branch:** RT-4097-aside-sheet-tabs-flicker
**Spec:** `docs/specs/ui-kit-v2/aside/phone-sheet/spec.md`
**Behaviour:** changes
**Путь:** лёгкий · 60 строк · API и вид не меняются
**Cause:** the selection line of `rt-tabs` is placed in the coordinates of the strip's content and
is measured again only on a change of the selection or of a size
(`projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.motion.ts:RtTabsInk`). The carousel of the
panel sheet moves tabs by `style.order` (`aside/rt-aside-sheet-tabs.ts:RtAsideSheetTabs`), which
changes no size, so the line stays where the moved tab used to be. Measured on 09.12 in the story
«TabsCarousel» at 375 points: the line stands under the selected tab with an offset of 0 until the row
wraps at its right edge, then 79 points beside it — the width of the tab that moved; while a finger
drives the row, the line jumps from tab to tab at every wrap. Source: the reviewer's remark «на
бронял табы мельтешат бесконечно», the card RT-4097.

## Points

- **A:** in a panel sheet on a phone the selection line of the tab row leaves the selected tab every
  time the carousel moves a tab to the other edge, and jumps back when it moves the tab again.
- **This task reaches:** the line stands under the selected tab at every position of the row,
  including after every wrap at an edge.
- **Sign:** the story «TabsCarousel» of the panel sheet at 375 points: the row is driven to both edges
  twice, and the offset between the line and the selected tab is 0 at every stop; the spec next to
  `RtTabsInk` holds the same.
- **Milestone G of the epic:** RT-4089 — the kit components behave on a phone without the
  application overriding them; this task is its point B.
- **Metric:** нет: the line lost its tab after a reorder.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.motion.ts:RtTabsInk` вызовы не меняются — keeps the selection line under the selected tab; it gains a watch of the tabs' order and places the line again without motion when the order changes |
| Dependencies | `RtTabsInk` imports nothing new; the carousel `aside/rt-aside-sheet-tabs.ts` stays unaware of the line and is not edited; the strip never imports the aside |
| Coupling | `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.motion.ts` outgoing 2 → 2; `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs-motion.spec.ts` outgoing 5 → 5; cycles none; imports past an entry none |
| Patterns | Observer — `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.motion.ts:RtTabsInk`, the line follows a reorder made by any code without that code knowing the line; dropped: a call from the carousel into the strip, which would tie the aside to the internals of `rt-tabs` |
| Terms | no new words: selection line, carousel and panel sheet stand in the spec of the phone sheet and of the tabs |
| Input | the `style` attribute of a tab item changed by the carousel: an order that moves the selected tab, an order that moves another tab, a change of another style property. SC-UKV-2240, `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs-motion.spec.ts` |
| Bounds | the inputs and outputs of `rt-tabs` stay; the motion of the line on a change of the selection stays; the carousel's order and scroll stay as the spec declares them; the look of the kit does not change — `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.motion.ts` is the only kit file the approval check counts, and the line keeps its size, colour and place under the selected tab, so no frame is drawn |
| Priority | reliability over smoothness: after a reorder the line jumps to its place at once rather than sliding, because the selected tab itself does not move on screen |
| Budget | `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.motion.ts` up to 380 lines; `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs-motion.spec.ts` up to 270 lines; new code files: 0; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/aside/phone-sheet/spec.md`, `docs/specs/ui-kit-v2/aside/phone-sheet/scenarios.md` |
| Specs | `docs/specs/ui-kit-v2/tab-additions/scenarios.md` |
| Laws | `docs/constitution/verifiability.md` |
| Rules | `.claude/skills/ui-component-tests/SKILL.md` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.motion.ts`, `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs-motion.spec.ts` |
| Code | `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-tabs.ts` |

## What counts as done

- After every wrap of the carousel the selection line stands under the selected tab: offset 0 in
  the story «TabsCarousel» at 375 points, both edges, twice each.
- The spec next to `RtTabsInk` reproduces a reorder and holds the line under the selected tab, with
  no motion of the line.
- The spec of the phone sheet says that the selection line follows the selected tab when the row
  wraps, under the scenario SC-UKV-2240.

## Stages

### 1. The line follows a reorder

- **Steps:**
    1. Write the spec SC-UKV-2240 next to `RtTabsInk`: a reorder of the tab items by `style.order`
       places the line under the selected tab again, without the motion modifier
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
    2. Measure the story «TabsCarousel» at 375 points: drive the row to each edge twice and record the
       offset between the line and the selected tab in the progress
       Check: `grep -c "offset 0" docs/tasks/RT-4097-aside-sheet-tabs-flicker/progress.md` → >= 1
- **Readiness sign:** the spec names the behaviour, and the live offset is 0 at every stop.
- **Verified by:** `grep -c "SC-UKV-2240" docs/specs/ui-kit-v2/aside/phone-sheet/scenarios.md` — 1 or more.

## What this work does not do

- The grey pressed background that stayed on a tab after a swipe in Safari: it is the press state of
  the tab, not the carousel; if it remains after this fix, it becomes a task of its own in the epic.
- Nothing of the six other tasks of the epic RT-4089.
