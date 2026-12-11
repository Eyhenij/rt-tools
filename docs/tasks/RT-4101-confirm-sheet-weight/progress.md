# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этапы-кончились`
- **Stage:** 3 of 3 — The texts, the showcase and the live check
- **Done:** code, tests, spec texts; match 47 of 47; the mockup and the showcase approved
- **Next step:** the review round over the branch diff
- **PR:** not open yet

## Steps

- `[x]` done · `[>]` going on right now · `[ ]` not begun

- [x] 1.1 Draw the confirm sheet at the width 375 with the three answer rows regular and the title semibold in the Figma file of the second kit, measure it and record the owner's approval with the frame link in the approvals of the task
- [x] 2.1 Write the stylesheet spec SC-UKV-2258 in the styles suite of the phone sheet: the answer row rule sets the regular weight, and no rule of the row — the «Остаться» modifier, `:last-child`, `:only-child` — sets a weight of its own
- [x] 2.2 Remove the semibold modifier of «Остаться» from the stylesheet and the template of `RtBottomSheetConfirmComponent` and drop it from the comment above the row
- [x] 2.3 Add to the admin app's narrow filter sheet test that the computed `font-weight` of «Отмена» equals that of «Применить» and «Не применять»
- [x] 3.1 Write SC-UKV-2258 and the rule into the spec of the sheet header cards and bind it in its implementation table
- [x] 3.2 Measure `UnsavedQuestion` at the width 375 against the frame, the computed weight of the three rows included, retake its snapshot, show the story to the owner and record the match and the showcase approval
- [x] 3.3 Record `UnsavedQuestion` in Safari on the iPhone simulator and write a line «кадры шторки: …» naming «Остаться», the file of the recording and its times into the progress

## Live check

- Showcase at 375 (`UnsavedQuestion`, a 375-wide frame of the story): «Закрыть без сохранения»,
  «Сохранить и закрыть», «Остаться» — `font-weight` 400, 16px each; the title 600; match with the
  frame 47 of 47 numbers. The reference `organisms-aside-asidesheet--unsaved-question.png` retaken,
  the second run 18 of 18.
- The push set found the question in `organisms-aside-bottomsheet--header.png` changed by this work
  (542 pixels: «Отмена» regular in both presets); the reference retaken, looked at, the second run 6 of 6.
- кадры шторки: «Остаться» той же обычной жирности, что и «Сохранить и закрыть» — Safari на симуляторе iPhone 18 Pro, история `UnsavedQuestion`, запись `/private/tmp/claude-501/s/057979797499/scratchpad/phone-sheet-4101.mov`, 5,5 с: на 0–3 с грузится страница, с 4 по 5,5 с шторка открыта.

## Review rounds

- **Round one** (qa, strategist, critic): blockers 0, serious 0. Fixed: SC-UKV-2258 checks the
  title's semibold and the row's size, and the two absence checks of the corner rules are paired
  with a positive one (qa 1, strategist 4). Written off: the end-to-end assertion is unrun until the
  push set — it runs there; the fixed «400» in it catches the semibold «Отмена» of the base, and the
  regular weight is the rule; the exact count of two weights is the qa finding of the plan reading, it
  catches a weight on any other selector; the RT-4100 findings in the epic findings file came by
  commit 27f7e56f4 by the rule «findings land next to the epic plan», named in the PR; the recording
  lives outside the tree, named in the PR; the «Changed by task» note follows the spec's own form.

- **Round two** (qa, strategist, critic): blockers 0, serious 0. Fixed: the end-to-end test that
  checks the weight names SC-UKV-2258 in its title (qa 1). The count of two weights stays as written
  off in round one (critic, strategist: noted, no step).

## Decisions along the way

- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-aside-bottomsheet--header.png` — эталон шапки шторки рисует тот же вопрос перед закрытием, и «Отмена» в нём стала обычной жирности; план назвал только эталон `UnsavedQuestion`.

- **Цена:** два круга ревью и два запуска набора перед отправкой; после одобрения витрины ещё три
  варианта вида «Сохранить и закрыть» и «Остаться» (заливка в кадре, серая «Остаться» в кадре, коде и
  эталоне) — все сняты владельцем, вид вернулся к одобренному.
- **Отменено:** залитая кнопка «Сохранить и закрыть» — «нет так не оч верни как было»; серая
  «Остаться» — «юзер может подумать что задизеблена кнопка». Одобренные макет и витрина остались в силе.

- **The minor findings of the plan reading are kept in the work, not in the plan** — the styles test
  counts every `font-weight` of the compiled confirm stylesheet and expects two, the title and the row
  (qa); the end-to-end test also asserts `toHaveCSS('font-weight', '400')` (qa); the end-to-end suite
  runs only in the push set (critic). Affected stage: 2.
