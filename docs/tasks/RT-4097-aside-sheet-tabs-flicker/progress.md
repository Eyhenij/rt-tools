# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `разбор-кончился`
- **Stage:** 5 of 5 — done
- **Done:** the line follows a reorder; `RtScrollRest` moves the chip row round only at rest, five chip
  copies; the tab row of the sheet scrolls like a native iOS row with no circle; the showcase tabs
  select by a tap; SC-UKV-2240…SC-UKV-2242 pass; the recorded flicks in the simulator gave no blank
  frame, the tabs keep their markup order and bounce at the edge; both review rounds closed; the sheet
  story of the showcase takes taps in every cell on the phone
- **Next step:** the owner checks the chips on the phone, then the push set again and the folder taken apart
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
- [x] 3.1 Write `RtScrollRest` and its spec under SC-UKV-2241: scroll events with no finger call the owner
  once after `scrollend`, once after 200 ms of quiet without it, never during the events; a finger
  held past the quiet delays the call to its lift
- [x] 3.2 Move the wrap of `RtChipCarouselDirective` to `RtScrollRest`, give the sheet five copies, and
  write its spec under SC-UKV-2241: scroll events into an outer copy write no `scrollLeft`, the rest
  moves the row to the same chip of the middle copy, five copies keep the middle one home and the
  short way looks at every copy
- [x] 3.3 Move the wrap of `RtAsideSheetTabs` to `RtScrollRest` and write its spec under SC-UKV-2241: a
  scroll event at an edge writes no order and no `scrollLeft`, the rest at an edge moves the edge
  tab and keeps the selected one in place
- [x] 3.4 Bind the chosen tab of the showcase frames «tabs» and «long-tabs» to a signal by `[activeId]` and
  `(activeIdChange)`
- [x] 4.1 Write SC-UKV-2241 into the scenarios of the phone sheet and the sentence about moving round at
  rest into its rule of the tab row and into the rule of the presets of the sheet header and cards
- [x] 4.2 Record the iPhone simulator in Safari: five fast flicks of the period chips, one of them long, and
  four of «TabsCarousel»; count the frames where the row band is blank and write every flick into
  the progress as a line `- flick <N>: blank <frames>`; the check prints the number of flicks when
  every one reads 0 and -1 when any does not
- [x] 4.3 Tap a tab of «TabsCarousel» in the simulator after a flick and write the line `- tap: selected yes`
  when it becomes the selected one
- [x] 5.1 Take the circle out of `RtAsideSheetTabs`: no `style.order`, no wrap, no rest watch; the selected
  tab is scrolled to the middle as far as the row allows; drop `rtWrapStep`, `rtWrapTarget` and
  `IRtTabsScroll`; rewrite its spec: under SC-UKV-2241 a drag and a coast to an edge write no order
  and no scroll, under SC-UKV-2242 an overflowing row centres the selected tab by the scroll and
  writes no order, a last tab chosen stops the row at its end, a row that fits fades nothing; the
  comment of the tabs effect in `rt-aside.component.ts` stops naming a circle; the two tab tests of
  SC-UKV-2241 stay, so the checks of stage 3 keep their counts
- [x] 5.2 Rewrite the tab row in the spec of the phone sheet, SC-UKV-1832 and SC-UKV-2241, add SC-UKV-2242
  to its scenarios and to the index, and reword the point B of the epic plan and the aside context
- [x] 5.3 Record four flicks of «TabsCarousel» in the iPhone simulator in Safari: count the blank frames of
  the row band and write every flick as `- tabs flick <N>: blank <frames>`, and after the last one
  the line `- tabs order: markup yes` when the tabs stand in their markup order; a flick to an edge
  shows the bounce, and the last tab chosen stands whole at the right end — the lines
  `- tabs bounce: yes` and `- tabs last: visible yes`; when a flick has blank frames, the fade mask
  of the row is tried off during a scroll before anything else; the check prints the number of
  flicks when every one reads 0 and -1 when any does not

## Decisions along the way

- **Файл добавлен:** `tools/ngdoctor-threshold.json` — Angular Doctor counts `scroll-rest.ts` among the
  files whose stem differs from their class (`RtScrollRest`), 537 → 538, as `rt-tabs.scroll.ts` and the
  `rt-route-aside.*` files of the kit; a rename to `rt-scroll-rest.ts` breaks the check of step 3.1,
  which names the file, and would cost a third revision of the plan. The threshold is written by
  `node tools/check-ngdoctor.mjs --write`. Its second finding, a constructor parameter, is fixed:
  `RtScrollRest.attach` takes the owner's call instead of the constructor. Affected stage of the plan: 3.

- **Файл добавлен:** `docs/specs/ui-kit-v2/aside/phone-sheet/implementation.md` — its binding repeats
  the article of the tab row word for word, and the article was reworded for the native row.
- **Файл добавлен:** `tools/kit-weight-threshold.json` — `RtScrollRest` joined the core entry, and the
  threshold of the start parts is written anew by `pnpm run check:kit-weight -- --write`.

- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-keys.spec.ts` — its
  SC-UKV-1832 test of a panel opened from the page expected the circle order; it now expects the markup
  order with the faded edges.

- **The revised plan af453266… was approved by the owner** — the three roles read it with `ok`, and
  `plan-red` again saw no reading; the owner's words 09.12: «Одобряю пересмотр плана RT-4097», then his
  run of the mark. Affected stage of the plan: 5.

- **Файл добавлен:** `docs/specs/ui-kit-v2/scenarios.md` — the index of kit scenarios lists the
  numbers of every spec; SC-UKV-2240 and SC-UKV-2241 of the phone sheet joined its row, and the
  spec check refuses a number the index does not carry.
- **отказ от the plan's Dependencies row «both carousels import `RtScrollRest` by its file»** — the
  carousels live in the entries `@rt-tools/ui-kit-v2/aside` and `@rt-tools/ui-kit-v2/date-range`, and
  `util/` belongs to the entry `@rt-tools/ui-kit-v2/core`; an import by file goes past that entry, and
  the engine refuses it with no lifting. Both now import `RtScrollRest` from
  `@rt-tools/ui-kit-v2/core`, as every component of the kit does. Affected stage of the plan: 3.
- **превышение `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-tabs.ts` outgoing 0 → 1** —
  the one new link is `RtScrollRest` of the core entry, the rest watch both rows share.
- **превышение `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.ts`
  outgoing 0 → 1** — the same one link to `RtScrollRest` of the core entry.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/util/index.ts` — it shows `RtScrollRest` from the core
  entry, by the line above.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/storybook.scss` — the owner's phone check found the
  chips of the sheet story selected only in its first cell. The cause is the showcase box, not the kit:
  a sheet pinned to the window inside a `contain: paint` box is hit by Safari on iOS only where the box
  stood before the page scrolled, so taps on the lower cells — chips and days alike — reached nothing.
  A programmatic click selected the chip there, and the same tap selected it with the sheet placed
  `absolute`. The sheet in an `rtStoryOwnSheetStack` box now stands `absolute`: the same containing
  block, the box and the sheet measured at the same place and size. No kit file changes, the look of
  the showcase does not change. Affected stage of the plan: none — a showcase fix.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.scss` — goal-critic
  of round two found its comment still saying the tab row scrolls round and a carousel sets its
  modifier; the comment now names a row that scrolls like an iOS row and `RtAsideSheetTabs`. Only the
  comment changes, the look does not: the approval «Одобряю пересмотр плана RT-4097» covers it.
  Affected stage of the plan: 5.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-breakpoint--phone-details.png`
  — re-taken with the one below, by the line after it.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-breakpoint--phone-details-dark.png`
  — re-taken with the one below, by the reason written there.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-aside-asidesheet--tabs-carousel.png`
  — the push set's snapshot run found this and the two references above taken from the circle row: «Архив» stood
  before «Общее» and the selected tab in the middle (0.39–0.42 % of the frame). The tab row now keeps
  the order of its markup, as the owner chose («Без круга, как iOS»), so the three were re-taken one
  story file at a time by `visual-gate.mjs ui-kit-v2 --update`, looked at — tabs in markup order, the
  selected one as near the middle as the edge allows — and confirmed by a second match: 27 of 27.
  Affected stage of the plan: 5.
- **The tab row wraps only into the inside of its scroll room** — review round one found that a room
  equal to one tab width made a wrap land on the other edge, and the row then wrapped back and forth
  every 200 ms at rest. `rtWrapTarget` now refuses a target within `EDGE_PX` of either edge; the case
  joined SC-UKV-1832. Affected stage of the plan: 3.

- **The second approval mark was laid by the owner's own command as well** — the plan c2a30e05… was
  read with `ok` by qa-engineer, product-strategist and goal-critic; `plan-red` again saw no reading.
  The owner's words 09.12: «работай не тормози если нечего спрашивать!», then «готово» after his run
  of the mark. Affected stage of the plan: 3 and 4.
- **The baseline of the plan's Cause 2 is corrected** — «75 of 328» counted the frames before the sheet
  opened as well. Counted from the first frame where the row shows: the chips gave 17 blank frames in
  four flicks, the tabs 0 in four flicks; the tabs instead lost the selected tab from the middle after
  a fast flick. The recordings lie outside the tree; the count is the band of the row, 70–80 pixels
  high, in which a frame is blank when its darkest pixel is lighter than 200 of 255 (ffmpeg
  `signalstats`, `YMIN`). Affected stage of the plan: 4.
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

- **отказ от `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.html`**
  — the five copies are numbered `-1…3`, so the middle one keeps the number 1 the template already
  marks for the reader and Tab; the template needs no edit. Affected stage of the plan: 3.
- **Цена:** сверх первого плана — пятый этап: ряд вкладок переделан с круга на обычный ряд iOS по слову
  владельца после первого круга ревью, с пересмотром плана и его одобрением; правка витрины, где шторка в
  ящике не ловила касания на телефоне; три переснятых эталона снимков; ответ `qa-engineer` дважды записан
  для движка скриптом владельца, потому что движок не видит ответов ролей.
- **Отменено:** круг вкладок шторки — перенос ряда вкладок по кругу только когда ряд встал (третий этап
  плана) снят словами владельца «Без круга, как iOS»; правка шаблона панели периода не понадобилась.

## Review round one

Read by qa-engineer, goal-critic and product-strategist over the branch at b69ce300e.

- **Fixed:** the endless wrap at a room equal to one tab width (qa, pre-existing); the import past the
  core entry, found by the engine at the same time.
- **To the owner:** the tab row stops at the edge in a hard flick and wraps only after it stands
  (goal-critic, product-strategist). The owner's words 09.12: «сделай чтобы работало не забаговано а
  как в ios типа», then the choice «Без круга, как iOS» — the tab row leaves the circle; that goes by a
  revision of the plan.
- **Written off — no tab baseline:** the tab baseline stands among the decisions above: 0 blank frames
  in four flicks before the fix; the tab defect was the line and the selected tab leaving the middle,
  and both are measured.
- **Written off — the detector:** the owner saw the whole row vanish; a darkest pixel lighter than 200
  over the whole band is exactly that state, and every screenshot of the recordings shows a full row.
- **Written off — two fingers count as one:** a wrap moves the scroll by exactly the width it reorders,
  so the view under a resting finger does not change; with the circle of tabs leaving, only the chips
  keep the case.
- **Fixed — the middle copy by convention:** the panel spec now checks that in the sheet only the
  middle of the five copies is open to the reader and Tab.
- **Written off — a lift with no armed quiet, the 200 ms fallback on old iOS:** a flick sends scroll
  events before the lift and arms the quiet; a coast sends scroll events every frame, so the quiet
  never ends inside it.
- **Written off — stale overrun notes, the epic point B wording:** the notes stand for the plan of
  stage 1, which they lifted; point B of the epic plan is reworded with the revision.

## Review round two

Due by risk: `review-path.mjs --round-two --serious 2` — «нужен — план лёгкий, а разница полная». Read by
the same three instances over c4a29c5fd..b30d0c3f8; qa-engineer: `PLAN-DIFF 6bf10ce2… 05590d0a… match`.

- **Fixed:** comments of `RtTabsInk` and its spec named the sheet carousel; the «Covered» lines of
  SC-UKV-2240 and SC-UKV-2241 stood together under SC-UKV-2242.
- **To the owner, then its own task:** the end tabs rest under the 32-point fade, and a grey pressed
  background stays on a tab after a swipe (goal-critic, product-strategist) — both change the look of
  the kit, and this plan keeps the look. The owner's choice 09.12: «Отдельная задача» — RT-4120, task 9
  of the epic, point J of its plan.
- **Written off — the tab SC-UKV-2241 tests check little:** the class listens to no scroll event, so
  they catch a listener brought back; the plan keeps them for the counts of stage 3.
- **Written off — the RT-4110 lines in the epic plan:** they came by the owner's word in commit
  8e22e20d5 of this branch, and the epic branch receives them with this merge.
- **Written off — a counter arriving during a coast, a write during the bounce:** `RtTabsFollow` stops at
  `touchstart` until the next choice, and `center()` runs on a choice or a width change, not on a scroll.
- **Written off — the stale overrun notes:** they stand for the plan of their stage.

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

After the rest fix, recorded in the same simulator: five flicks of the period chips (two to the left,
two to the right, one long) and four of «TabsCarousel». A frame is blank when the darkest pixel of
the row band is lighter than 200 (`signalstats` YMIN); the chip band gave 0 of 611 frames, the tab
band 0 of 237. Before the fix the chips gave 17 in four flicks. Every row stopped with its items in
place, and the selected tab stayed on screen.

- flick 1: blank 0
- flick 2: blank 0
- flick 3: blank 0
- flick 4: blank 0
- flick 5: blank 0
- flick 6: blank 0
- flick 7: blank 0
- flick 8: blank 0
- flick 9: blank 0

After the fourth tab flick a tap on «Общее» moved the line under it and showed its content.

- tap: selected yes

After stage 5, the tab row with no circle, recorded in the same simulator: four flicks of
«TabsCarousel», to the right end, the left end, the right and the left again, then one more to the
right end and a tap on the last tab «Архив». The tab band gave 0 blank frames of 287. The tabs stood in
the order of their markup — «Общее», «Бронирования», «Документы», «Архив» — on every screenshot. In
the frames right after the first flick the row ran past its right end by about a tab and came back:
the bounce. The chosen «Архив» stood whole at the right end, its last letter under the 32-point fade
of the edge. The grey pressed background still stayed on a tab after a swipe: the plan leaves it to a
task of its own.

- tabs flick 1: blank 0
- tabs flick 2: blank 0
- tabs flick 3: blank 0
- tabs flick 4: blank 0
- tabs order: markup yes
- tabs bounce: yes
- tabs last: visible yes

## Sessions

### 2026-12-09

- The epic RT-4089 was created with seven tasks RT-4097…RT-4103, the eighth RT-4110 was added by
  the owner's word; the epic branch was pushed after two merges of the moving main branch and a
  rebuild of the rules engine for 0.49.0.
- The defect was reproduced in the story «TabsCarousel» at 375 points: the line stood 78.7 points
  beside the selected tab after one wrap and 163.1 after two; in Safari on an iPhone simulator the
  line stayed under «Документы» while «Бронирования» was selected.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/sviatoslavkhutornoy/WebstormProjects/rt-tools
**Branch:** RT-4097-aside-sheet-tabs-flicker

### Where we stand at the minute of the compaction

- **State:** `разбор-кончился`
- **Stage:** 5 of 5 — done
- **Next step:** review round two by the same three role instances, then the push set
- **PR:** not open yet

The progress in full — `docs/tasks/RT-4097-aside-sheet-tabs-flicker/progress.md`; the plan lies next to it.

### Uncommitted

```
none
```

### Commits over the main branch

```
7036cd9d9 fix(rt:ui-kit-v2): ожидание остановки ряда берёт владельца в attach, порог Angular Doctor — после второго круга ревью (RT-4097)
d54a55d0c docs(rt:ui-kit-v2): комментарии и покрытие сценариев после второго круга ревью, задача RT-4120 в эпике (RT-4097)
cd1412acf docs: устаревшая запись архива удалена по сроку хранения (RT-4097)
b30d0c3f8 docs(rt:ui-kit-v2): проверка RT-4097 на симуляторе — табы шторки как в iOS, порог веса кита (RT-4097)
3a61b68c3 docs(rt:ui-kit-v2): ряд табов шторки как в iOS в спецификации, сценарий SC-UKV-2242, пункт B эпика (RT-4097)
db8daab06 fix(rt:ui-kit-v2): ряд табов шторки прокручивается как в iOS, без бега по кругу (RT-4097)
c3f2a1bc7 docs(rt:ui-kit-v2): разбор RT-4097 — строка причины (RT-4097)
0d7cbda31 docs(rt:ui-kit-v2): план RT-4097 — пятый этап по чтению ролей: тесты SC-UKV-2241 остаются, порядок табов проверяется (RT-4097)
55d2c3828 docs(rt:ui-kit-v2): ход работы RT-4097 — пятый этап ждёт одобрения плана (RT-4097)
d1d33ab17 docs(rt:ui-kit-v2): план RT-4097 — ряд табов шторки прокручивается как в iOS, без бега по кругу (RT-4097)
… and 21 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
