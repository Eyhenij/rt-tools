# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этап-идёт`
- **Stage:** 1 of 3 — The sheet leaves as the window rises
- **Done:** the grill, the plan read by three roles three times, the plan approved by the owner
- **Next step:** the specs SC-UKV-1747 of the sheet, then the helper and the menu
- **PR:** not open yet

## Steps

The steps of the plan, all of them, with a mark each. Rewritten by every turn that moves the work.

- `[x]` done · `[>]` going on right now · `[ ]` not begun

- [x] 1.1 Rewrite the SC-UKV-1747 specs of the sheet, each titled by «шторка уезжает» or its case: the sheet
  slides out as the window opens and stays while the code has not come, «Подтвердить» gives the
  choice once after the sheet left, «Отмена» gives nothing and leaves no sheet, the focus goes to
  the menu button after the answer, the menu opened again before the answer slides the sheet back
- [x] 1.2 Add `rtHoldPopoverSheet` to the sheet helper, let the item announce its waiting when the window
  opens and the menu close on it and hold the sheet by the helper; drop the class
  `rt-menu__sheet--held`
- [x] 1.3 Bring the order of the waiting in the lazy specs to the window opening: an item destroyed before
  its code came says nothing to the menu
- [x] 2.1 Write the specs SC-UKV-2243: an item with a question asks for the code when drawn, a disabled one
  and one without a question do not; a failed early load reports nothing and the tap reports once
- [x] 2.2 Let `RtMenuItemComponent` ask for the code when it carries a question and is not disabled
- [>] 3.1 Write SC-UKV-1747 anew and SC-UKV-2243 into the scenarios of the popover sheet and the sentence
  about the leaving sheet into its spec
- [ ] 3.2 Record the tap in the story «MenuSheet / Sheet» in Safari on the iPhone simulator, without a
  delay and with the code delayed 1.5 s and the tap right after the sheet opened, and write a line
  «кадры нажатия: …» with the frame numbers for each into the progress

## Decisions along the way

- **Нажатие до прихода кода окна оставляет шторку до окна** — вариант плана по умолчанию, владелец
  одобрил план с ним: «Одобряю план RT-4098». Значок ожидания на пункте — новый вид, в эту задачу не
  входит. Affected stage of the plan: 1.
- **Чтение плана ролями засчитано движку скриптом** — движок читает ответ роли только из записи
  SubagentHandback, а роли кончают ход текстом; `plan-handback.mjs` переносит их собственные ответы,
  своего текста не пишет. По слову владельца «проставляй отметку сам». Affected stage of the plan: нет.
- **`openedChange` в приложениях никто не слушает** — в `apps/` и `libs/` подписок нет; в ките одна,
  `projects/ui-kit-v2/src/lib/components/data-table/rt-data-table.component.html`, она названа в плане.
  Affected stage of the plan: 1.

- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item-confirm-lazy-failure.spec.ts` —
  сбой загрузки кода окна проверяется только здесь, под заглушкой модуля окна: случай SC-UKV-2243 «сбой
  ранней загрузки молчит, нажатие называет его один раз» и новое правило «окно не встало — меню
  ожидания не объявляется». Affected stage of the plan: 2.
- **Файл добавлен:** `docs/specs/ui-kit-v2/popover-sheet-lazy/spec.md` — правило «код окна пункта меню
  просится, когда пункт нарисован» стоит в подобласти ленивой загрузки: `scenarios.md` шторки уже на
  пределе в 500 строк. Affected stage of the plan: 3.
- **Файл добавлен:** `docs/specs/ui-kit-v2/popover-sheet-lazy/scenarios.md` — сценарий SC-UKV-2243 той же
  подобласти. Affected stage of the plan: 3.
- **Файл добавлен:** `docs/specs/ui-kit-v2/popover-sheet-lazy/implementation.md` — привязка нового
  правила к `loadConfirmDialog`. Affected stage of the plan: 3.
- **Файл добавлен:** `docs/specs/ui-kit-v2/popover-sheet/implementation.md` — привязка правила об уходе
  шторки к `onConfirm` и `rtHoldPopoverSheet`. Affected stage of the plan: 3.

## Sessions

### 2026-12-10

- Разбор, план, три чтения плана ролями (qa-engineer, goal-critic, product-strategist), одобрение плана.
- Воспроизведение: Safari на симуляторе iPhone 18 Pro, кусок кода окна задержан прокси на 1,5 с —
  шторка стоит около 1,5 с без изменений, затем окно над ней.
