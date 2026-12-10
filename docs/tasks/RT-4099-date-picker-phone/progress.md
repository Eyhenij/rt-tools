# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этапы-кончились`
- **Stage:** 4 of 4 — done
- **Done:** all steps; frame and showcase approved (40 of 40); live check on the iPhone simulator recorded; review round one closed by db984fa88
- **Next step:** review round two (`review-path --round-two`: нужен — серьёзных находок первого круга 1) by the same instances, the push set beside it
- **PR:** not open yet

## Steps

The steps of the plan, all of them, with a mark each. Rewritten by every turn that moves the work.

- `[x]` done · `[>]` going on right now · `[ ]` not begun

- [x] 1.1 Draw the phone sheet of the date field at the width 375 in the Figma file of the second kit, measure it and record the owner's approval with the frame link in the approvals of the task
- [x] 2.1 Write the specs SC-UKV-2246: where the sheet is in use a press on the field opens the sheet for each of the three types and the field is read-only with no keyboard mode, the icon and the cross work as before; on a phone with the sheet input off and wider than a phone the field takes typing
- [x] 2.2 Let `RtDatePickerComponent` make the field read-only where the sheet is in use and open the sheet on a press of the field
- [x] 3.1 Write the specs SC-UKV-2247 and SC-UKV-2248: «Сегодня» after paging shows the days of the current month and marks today with no chosen day, with today chosen, with another day of the current month chosen and from the months view, and stays disabled with today out of the bounds; in the sheet «Сегодня» takes the outlined look
- [x] 3.2 Let `pickToday` return the view to the days and set the shown month and the active key to today, declare the two calendar properties, give «Сегодня» the outlined look across the width in the sheet and make the days of the sheet square across the width, matching the frame
- [x] 4.1 Write SC-UKV-2246…SC-UKV-2248 and the rules into the spec of the date panel
- [x] 4.2 Measure the stories «Molecules/Forms/DateSheet» at the width 375 against the frame, show them to the owner and record the match and the showcase approval
- [x] 4.3 Record a tap on the field and «Сегодня» after paging in Safari on the iPhone simulator and write a line «кадры касания: …» with the times into the progress

## Decisions along the way

- **Файл добавлен:** `docs/specs/ui-kit-v2/snapshots/scenarios.md` — слияние главной в ветку эпика
  принесло два сценария с номерами SC-UKV-2240 и SC-UKV-2241, которые эпик взял раньше (RT-4097);
  сценарии главной перенумерованы в SC-UKV-2244 и SC-UKV-2245. Ремонт слияния идёт в ветку задачи по
  правилу эпика. Affected stage of the plan: нет.
- **Файл добавлен:** `tools/tests/affected-stories.test.sh` — заголовки проверок того же сценария
  перенумерованы в SC-UKV-2244. Affected stage of the plan: нет.
- **Файл добавлен:** `tools/tests/suite-env.test.sh` — заголовки проверок перенумерованы в SC-UKV-2245.
  Affected stage of the plan: нет.
- **Файл добавлен:** `docs/plans/review-findings-to-checks.md` — две строки таблицы того же плана
  называют перенумерованные сценарии. Affected stage of the plan: нет.
- **Размер числа дня:** `--rt-calendar-day-number-size` задаёт размер и `.rt-calendar__day-num`, и
  `.rt-calendar__outside` — иначе дни соседнего месяца в шторке останутся мелкими (замечание qa-engineer
  при чтении плана). Affected stage of the plan: 3.
- **Размер стрелок:** `--rt-calendar-nav-size` (по умолчанию средний шаг кнопки-значка) пишется в
  частный шаг `--rt-icon-button-size-step` стрелок, как у постраничной навигации кита: публичное
  `--rt-icon-button-size`, заданное приложением выше, доходит до стрелок. Первая запись (публичное
  свойство) перебивала значение приложения — находка первого круга ревью. Affected stage of the plan: 3.
- **Первый круг ревью:** qa-engineer, goal-critic, product-strategist — блокирующих нет. Исправлено:
  размер стрелок через частный шаг (средняя у qa, низкая у goal-critic); строка выбранной даты только
  при `applyOutside` — панель в своей шторке приложения её не рисует (низкая, qa); `aria-haspopup="dialog"`
  у поля, открывающего шторку (низкая, qa). Списано: `onFieldPress` назван планом; живая проверка на
  402 точках, а не 375 — ширину 375 закрывает замер витрины 40 из 40; перенос строки даты назван в
  спецификации и войдёт в тело PR; Enter на поле — шторку открывает значок с клавиатуры, как раньше.
  Affected stage of the plan: 3.
- **Ширина ячейки:** формула через `cqi` стоит в незарегистрированном свойстве, рядом комментарий, что
  регистрировать его через `@property` нельзя: зарегистрированная длина считается на узле объявления,
  вне контейнера. Ширина и высота ячейки меряются на шаге 4.2, остальные календари — тем же замером без
  шторки. Affected stage of the plan: 3, 4.
- **Выбранная дата над «Сегодня»:** на первый показ кадра владелец ответил «выбранная дата над
  сегодня»; в одобренном кадре строка выбранной даты стоит под календарём над «Сегодня», в подвале
  шторки только «Применить». В коде строка `sheetInfo` уходит из подвала шторки в панель над её
  подвалом — правка в `projects/ui-kit-v2/src/lib/components/date-picker/`, в следе плана. «Сегодня»
  высотой 40 px, как «Применить» (размер md кита), а не 44 px из рекомендации разбора: у кнопки кита
  нет размера 44. Affected stage of the plan: 3.
- **Превышение:** `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.html`
  278 → 284 строк вместо 281 по плану — строка выбранной даты над «Сегодня» с комментарием пришла с
  правкой владельца к макету «выбранная дата над сегодня». Affected stage of the plan: 3.
- **Файл добавлен:** `docs/specs/ui-kit-v2/date-panel/implementation.md` — привязка правил шага 4.1
  к коду. Affected stage of the plan: 4.
- **Файл добавлен:** `docs/specs/ui-kit-v2/date-panel/scenarios.md` — сценарии SC-UKV-2246…2248
  шага 4.1. Affected stage of the plan: 4.
- **Файл добавлен:** `docs/specs/ui-kit-v2/date-panel/spec.md` — правила шага 4.1. Affected stage of
  the plan: 4.
- **Файл добавлен:** `docs/specs/ui-kit-v2/sheet-fields/spec.md` — место строки выбранной даты над
  «Сегодня» по слову владельца к макету; правило полей шторки говорило «над главной кнопкой».
  Affected stage of the plan: 4.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.spec.ts`
  — спеки SC-UKV-2247 и SC-UKV-2248 шага 3.1. Affected stage of the plan: 3.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet-footer.spec.ts`
  — справка даты без времени читается в панели; проверка места строки SC-UKV-2248. Affected stage of
  the plan: 3.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet.spec.ts`
  — спеки SC-UKV-2246 шага 2.1. Affected stage of the plan: 2.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker.component.html`
  — поле только для чтения без клавиатуры и касание поля (шаг 2.2), справка даты без времени уходит
  из подвала шторки (шаг 3.2). Affected stage of the plan: 2, 3.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/stories/date-sheet.stories.ts`
  — подписи историй DateSheet о новом месте строки выбранной даты. Affected stage of the plan: 4.
- **Тесты подвала шторки:** `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet-footer.spec.ts`
  читает справку даты без времени в панели, а не в подвале шторки (SC-UKV-1945, SC-UKV-1984), и
  держит проверку SC-UKV-2248 о месте строки: спек панели упёрся в предел 500 строк. Affected stage of
  the plan: 3.
- **Копия кита в кадре поправлена под код:** замер витрины на 375×812 нашёл в кадре 9213:1859
  расхождения там, где задача ничего не меняла: не было отступа 16 над шапкой месяца, сентябрь 2026
  стоял шестью неделями вместо пяти с полустрочными полями, строка дней недели была 16 вместо 24.
  Кадр поправлен под код, владелец знал это при одобрении витрины. Совпадение 40 из 40 чисел;
  наложение снято с JPEG-снимка панели браузера и показано как картинка. Affected stage of the plan: 4.
- **Набор с клавиатуры в шторке:** SC-UKV-1993 «после ошибки набора» на телефоне набором больше не
  воспроизвести — поле только для чтения; спек остаётся, он проверяет возврат текста полю.
  Affected stage of the plan: нет.

## Sessions

### 2026-12-10

- Слияние главной в ветку эпика (196 коммитов, конфликты `assignments.md` и порога веса кита), ветка
  задачи от его вершины, ремонт номеров сценариев.
- Разбор: три ответа владельца; план прочитан тремя ролями и одобрен владельцем.
- Макет и витрина одобрены, совпадение 40 из 40 чисел. Живая проверка в Safari на симуляторе iPhone
  18 Pro (402 точки), история Molecules/Forms/DatePicker Playground — кадры касания: 20:18:14 касание
  текста поля — клавиатура не поднялась, через ~1 с открыта шторка «Декабрь 2026»; три стрелки
  вперёд — «Март 2027», 20:18:32 «Сегодня» — «Декабрь 2026» с отмеченным 10-м, справка «10.12.2026»;
  две стрелки вперёд при отмеченном сегодняшнем дне — «Февраль 2027», 20:18:44 «Сегодня» — снова
  «Декабрь 2026» с отмеченным 10-м.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/sviatoslavkhutornoy/WebstormProjects/rt-tools
**Branch:** RT-4099-date-picker-phone

### Where we stand at the minute of the compaction

- **State:** `этапы-кончились`
- **Stage:** 4 of 4 — done
- **Next step:** review round one — qa-engineer, goal-critic, product-strategist (the same instances that read the plan)
- **PR:** not open yet

The progress in full — `docs/tasks/RT-4099-date-picker-phone/progress.md`; the plan lies next to it.

### Uncommitted

```
none
```

### Commits over the main branch

```
db984fa88 fix(rt:ui-kit-v2): стрелки календаря через частный шаг, строка даты только у шторки поля, aria-haspopup после первого круга ревью (RT-4099)
c0e463f83 docs(rt:ui-kit-v2): ход работы RT-4099 — превышение шаблона панели в форме «было → стало» (RT-4099)
ba5c371eb docs(rt:ui-kit-v2): ход работы RT-4099 — файлы шагов вне списка модулей плана и превышение бюджета шаблона панели (RT-4099)
75cb5dd67 docs(rt:ui-kit-v2): живая проверка шторки даты на симуляторе iPhone — касание поля и «Сегодня» (RT-4099)
68d6af087 docs(rt:ui-kit-v2): витрина шторки даты одобрена — совпадение с макетом 40 из 40 (RT-4099)
e0a83a107 docs(rt:ui-kit-v2): правила и сценарии шторки даты на телефоне — касание поля, календарь во всю ширину, «Сегодня» (RT-4099)
450637a5b feat(rt:ui-kit-v2): календарь шторки даты во всю ширину, «Сегодня» outlined и возвращает текущий месяц (RT-4099)
c8e927b31 feat(rt:ui-kit-v2): касание поля даты на телефоне открывает шторку без клавиатуры (RT-4099)
ba1a4d63d docs(rt:ui-kit-v2): макет шторки даты на телефоне одобрен — календарь во всю ширину, выбранная дата над «Сегодня» (RT-4099)
15f3bad2e docs(rt:ui-kit-v2): ход работы RT-4099 — план одобрен, решения по замечаниям чтения, этап макета (RT-4099)
… and 71 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
