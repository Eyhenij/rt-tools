# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `замысел-записан`
- **Stage:** 1 of 5 — the plan `72b213500656` is approved by the owner («Одобряю план RT-4102»)
- **Done:** the source of the remark found (remark 20 of the reviewer's thread, the table «По каналам»);
  the cause measured in Safari on the iPhone simulator: the application takes the kit's
  `.cdk-header-cell:after` for its sticky header line, and the kit's pinned shadow in the header is
  gone; the owner chose the best fix — the kit gets a sticky header of its own; the card is retitled.
  The plan, the grill and the agreement passed four readings of the three roles; the last verdicts are
  all ok on plan `f5fe3a6f…` and grill `6c23177a…`.
- **Next step:** stage 1 — the Figma frame to the owner; meanwhile stage 2 — the renumbering (the
  docs part lies uncommitted in the working copy) and stage 3 — the logic. The engine file
  `tools/task-flow/source/session.mjs` carries the owner's local patch (roles without the hand-back
  tool): never committed, `git checkout` before the take-apart commit.
- **PR:** not open yet

## Steps

- [>] 1.1 Draw at the width 375 a page strip and a table scrolled down and sideways with its header stuck under the strip, its column lines standing and the pinned column's edge shadow running through the header in the Figma file of the second kit, measure it and record the owner's approval with the frame link in the approvals of the task
- [ ] 2.1 Give the epic's scenarios SC-UKV-2249…SC-UKV-2254 free numbers in the five spec files of the kit that still carry the doubled ones
- [ ] 2.2 Run the scenario check over the whole tree
- [ ] 2.3 Reword point G, the retold list of remarks (a retelling by the session, not the owner's quote), the plan's opening and the task row of RT-4102 in the epic plan from the money list to the table header with a pinned column
- [ ] 3.1 Write the specs SC-UKV-2265 and SC-UKV-2266 of the range and the shift: no shift before the table reaches the edge, a shift equal to the scroll inside the range, a stop at the last row, a table shorter than the window, the 1 px tuck
- [ ] 3.2 Write `stickyHeaderRange`, `stickyHeaderShift` and `stuckBottom` in the logic file of the table
- [ ] 4.1 Write the spec SC-UKV-2267 of the directive: the host class and the range properties with the attribute, the idle range in the cards view, a recompute on a resize of the document
- [ ] 4.2 Write `RtTableStickyHeaderDirective` and export it from the barrel of the table
- [ ] 4.3 Write the styles spec SC-UKV-2268: the header and filter rows move by the range, are positioned (`position: relative`) and stand at `z-index: 2` above the pinned body cells, the header cells draw the top line, the column lines and the line under the header as inset shadows, and no rule of the sticky header names `:after`
- [ ] 4.4 Add the sticky header rules to the stylesheet of the table
- [ ] 4.5 Run the snapshots of the table stories that exist, unchanged
- [ ] 5.1 Add the story `StickyHeader` in both looks and the dark theme with a page strip, a pinned column and enough rows to scroll, its play function measuring the `::after` of the pinned header cell, the computed `z-index` of the moved header row over the pinned body cell and the x of a header column line against the body line within 0.5 px, and take its snapshot
- [ ] 5.2 Measure `StickyHeader` at the width 375 against the frame in both looks and the dark theme, show the story to the owner and record the match and the showcase approval
- [ ] 5.3 Record `StickyHeader` scrolled down and sideways in Safari on the iPhone simulator, with the application's rule over `:after` added and without it, into the scratchpad of the session (the recording goes to the owner as a file, not into the tree), and write a line «Кадры шапки:» with the colours of the pinned strip of the header and of the first row into the progress
- [ ] 5.4 Write the text of the application's edit — the rule and the border to drop, the directive to drop, the kit attribute with the page strip to put, the `z-index` above 2 of the page strip — into the progress under «Текст для приложения»
- [ ] 5.5 Bind the rules of the agreement to the code, mark the covered scenarios, write the directive into the table overview and merge the agreement into the domain spec `docs/specs/ui-kit-v2/table-sticky-header/`, removing its directory under `proposed/`

## Decisions along the way

- **Файл добавлен:** `docs/specs/ui-kit-v2/aside/phone-sheet/implementation.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/aside/phone-sheet/scenarios.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/aside/phone-sheet/spec.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/date-panel/spec.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/popover-sheet-lazy/implementation.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/popover-sheet-lazy/spec.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/popover-sheet/implementation.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/popover-sheet/spec.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/scenarios.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/sheet-fields/implementation.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/sheet-fields/spec.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `docs/specs/ui-kit-v2/sheet-header-cards/spec.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datepanel--sheet.png` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datepanelopening--bottom-sheet-date-time.png` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datepanelopening--bottom-sheet-time.png` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datepanelopening--bottom-sheet-without-today.png` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datepanelopening--bottom-sheet.png` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datesheet--date-chosen.png` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datesheet--date-marked.png` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datesheet--date-time.png` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-aside-asidesheet--tabs-carousel.png` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-breakpoint--phone-details-dark.png` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-breakpoint--phone-details.png` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/storybook.scss` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/CONTEXT.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-keys.spec.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-tabs.spec.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-tabs.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.scss` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/stories/component/test-rt-aside-sheet-panel.component.html` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/stories/component/test-rt-aside-sheet-panel.component.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/calendar/rt-calendar.component.scss` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/CONTEXT.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/panel/CONTEXT.md` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.html` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.scss` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker.component.html` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker.component.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/stories/date-sheet.stories.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.spec.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.spec.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item.component.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/menu/rt-menu-sheet.spec.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.scss` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet.helper.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs-motion.spec.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.motion.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/util/index.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/util/scroll-rest.spec.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/util/scroll-rest.ts` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `tools/kit-weight-threshold.json` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Файл добавлен:** `tools/ngdoctor-threshold.json` — пришёл в ветку эпика задачами RT-4097…RT-4100 и слиянием главной; эта задача его не правит.
- **Цена:** —
- **Отменено:** нет

## Sessions

### 2026-12-11

- The card's «money list» was a wrong retelling; the reviewer's screenshot shows the table header.
- Safari snapshot of the story: the header shadow pixels equal the first row's; with the
  application's rule added the header loses the shadow and the line, as on the reviewer's screen.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/sviatoslavkhutornoy/WebstormProjects/rt-tools
**Branch:** RT-4102-money-list-phone-shadows

### Where we stand at the minute of the compaction

- **State:** `задача-взята`
- **Stage:** 0 of 0 — the plan is not written yet
- **Next step:** write the plan (full path): a sticky header input of `rt-table` with the top edge
- **PR:** not open yet

The progress in full — `docs/tasks/RT-4102-money-list-phone-shadows/progress.md`; the plan lies next to it.

### Uncommitted

```
 M docs/plans/review-findings-to-checks.md
 M docs/specs/ui-kit-v2/date-panel/implementation.md
 M docs/specs/ui-kit-v2/date-panel/scenarios.md
 M docs/specs/ui-kit-v2/popover-sheet-lazy/scenarios.md
 M docs/specs/ui-kit-v2/popover-sheet/scenarios.md
 M docs/specs/ui-kit-v2/snapshots/scenarios.md
 M tools/tests/affected-stories.test.sh
 M tools/tests/suite-env.test.sh
```

### Commits over the main branch

```
9b1661e6d docs(rt:ui-kit-v2): план и договорённость RT-4102 после чтения ролями (RT-4102)
b1a2a2c90 docs(rt:ui-kit-v2): ход RT-4102 — файлы ветки эпика вне плана (RT-4102)
732c92662 docs(rt:ui-kit-v2): план RT-4102 — липкая шапка таблицы кита (RT-4102)
31f8be1e6 docs(rt:ui-kit-v2): договорённость о липкой шапке таблицы кита (RT-4102)
2ae6294ca docs(rt:ui-kit-v2): файлы, пришедшие слиянием главной в ветку эпика, вне плана (RT-4102)
864d5e349 docs(rt:ui-kit-v2): разбор RT-4102 — причина в шапке таблицы, решение: липкая шапка в ките (RT-4102)
b686e9937 Merge remote-tracking branch 'origin/main' into RT-4089-phone-review-fixes
da35e6634 [RT-4099] Выбор даты на телефоне: касание поля открывает шторку, календарь во всю ширину, «Сегодня» outlined (#4166)
d925346fb docs(rt:ui-kit-v2): папка RT-4099 разобрана в запись архива (RT-4099)
028809d64 docs(rt:ui-kit-v2): проверки шагов и история спецификаций по новым номерам сценариев (RT-4099)
… and 103 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
