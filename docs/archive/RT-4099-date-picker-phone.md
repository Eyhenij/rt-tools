# RT-4099 — Выбор даты на телефоне: касание поля открывает шторку, календарь во всю ширину, «Сегодня» outlined

Задача RT-4099 эпика RT-4089, запись от 2026-12-11. Прежний адрес: `docs/tasks/RT-4099-date-picker-phone/`.

## Согласия владельца по киту

### Одобрения RT-4099

- **Макет:** «Одобряю макет» — https://www.figma.com/design/vyV42sJXccfKNG8yFSCpSL/?node-id=9213-1859
- **Совпадение:** 40 из 40 чисел
- **Витрина:** «Если матчится с макетами то одобряю»

## Просьба владельца

> Выполни эту задачу здесь: «RT-4099: выбор даты на телефоне»

Карточка RT-4099 (#4099) «Кит: выбор даты на телефоне — касание поля, крупный календарь, «Сегодня»», дословно:

> На телефоне касание поля даты открывает цифровую клавиатуру, она поднимает подвал и закрывает поле;
> календарь в шторке мелкий для пальца; «Сегодня» не переносит к текущему месяцу, пока дата не
> выбрана. Нужно: касание поля открывает шторку, ячейки и кнопки крупнее, «Сегодня» — outlined-кнопка
> и переносит к сегодняшнему месяцу всегда (`date-picker/rt-date-picker.component.html`,
> `date-picker/panel/rt-date-panel.component.ts`).

Пункт D плана эпика `docs/plans/phone-review-fixes.md`: «касание поля даты на телефоне открывает
шторку, ячейки и кнопки календаря под палец, «Сегодня» стоит outlined-кнопкой и переносит к текущему
месяцу без выбранной даты. Признак: истории выбора даты на ширине 375, макет и витрина одобрены
владельцем».

## Вопросы и ответы

1. **Как работает касание поля на телефоне (до 480 px)?** Рекомендация — поле работает как кнопка:
   любое касание открывает шторку, клавиатура не поднимается, набор с клавиатуры на телефоне
   недоступен, крестик очистки остаётся; шире телефона поле принимает набор, как раньше. Ответ
   владельца: «Шторка, без набора (Recommended)».
2. **Насколько крупнее календарь в шторке телефона?** Рекомендация — семь колонок дней на всю ширину
   шторки (около 48 px на 375, около 52 px на 402), ячейка квадратная, цифры дня и кнопки листания
   месяца крупнее, кнопки 44 px. Ответ владельца: «Во всю ширину (Recommended)».
3. **Как поставить «Сегодня» в шторке телефона?** Рекомендация — outlined-кнопка высотой 44 px на всю
   ширину шторки над «Применить»; касание переносит календарь к текущему месяцу и отмечает сегодняшний
   день, применяет по-прежнему «Применить». Ответ владельца: «Outlined на всю ширину (Recommended)».

## Договорённость

**Spec:** `docs/specs/ui-kit-v2/date-panel/spec.md` — новые правила (касание поля на телефоне, календарь
шторки во всю ширину, «Сегодня» outlined и перенос к текущему месяцу) встают в спецификацию панели
даты и её сценарии этой же веткой.

## Решения разбора

- Касание поля открывает шторку у всех трёх типов поля (`date`, `time`, `datetime-local`): шторку
  открывает одно поле, и тип меняет только её содержимое.
- «Сегодня» переносит к текущему месяцу и тогда, когда отмеченный день уже сегодняшний, а человек
  пролистал месяцы: месяц ставится касанием, а не пересчётом от отмеченного дня.
- Шире телефона (поповер у поля) ячейки, «Сегодня» и набор с клавиатуры не меняются.
- Правка меняет вид кита: до кода — кадр в Figma и одобрение владельца, после — витрина и второе
  одобрение (правило `kit-approval`).

**Tasks of the grill:** 1

## Решения по ходу

- **Файл добавлен:** `docs/specs/ui-kit-v2/snapshots/scenarios.md` — слияние главной в ветку эпика
  принесло два сценария с номерами SC-UKV-2240 и SC-UKV-2241, которые эпик взял раньше (RT-4097);
  сценарии главной перенумерованы в SC-UKV-2244 и SC-UKV-2245, после слияния 11.12 — в SC-UKV-2250 и
  SC-UKV-2251. Ремонт слияния идёт в ветку задачи по
  правилу эпика. Affected stage of the plan: нет.
- **Файл добавлен:** `tools/tests/affected-stories.test.sh` — заголовки проверок того же сценария
  перенумерованы в SC-UKV-2244, после слияния 11.12 — в SC-UKV-2250. Affected stage of the plan: нет.
- **Файл добавлен:** `tools/tests/suite-env.test.sh` — заголовки проверок перенумерованы в SC-UKV-2245, после слияния 11.12 — в SC-UKV-2251.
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
- **Второй круг ревью:** блокирующих нет. Исправлено: правило спецификации и сценарий SC-UKV-2248
  называют, что строка даты стоит только при «Применить» снаружи панели, название теста говорит о
  том же. Списано: размер стрелок других календарей (`--rt-control-height-md` равен шагу кнопки по
  умолчанию, `rt-icon-button.component.scss:44`); перемер стрелок и регрессионная строка спека —
  вычисленный размер 44 px не изменился, его держат снимки историй DateSheet в наборе push.
  Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/stories/component/test-date-panel-matrix.component.html`
  — обёртка витрины повторяет подвал поля даты и печатала строку даты в подвале и для типа «дата»,
  поэтому дата стояла дважды; подвал теперь, как у поля, печатает её только у даты со временем и
  времени. Affected stage of the plan: 4.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/stories/component/test-date-panel-opening.component.html`
  — та же правка подвала в обёртке открытия панели. Affected stage of the plan: 4.
- **Справка панели при своей строке пуста:** находка qa-engineer после снятия эталонов — правило
  «подвал не печатает дату у даты без времени» стояло скопированным условием в шаблоне поля и двух
  обёртках витрины, и приложение со своей шторкой напечатало бы дату дважды. Теперь панель решает
  сама: `drawsInfo` рисует строку над «Сегодня», публичная `sheetInfo` в этом случае пуста, текст —
  `infoText`; условия по типу из трёх шаблонов убраны. `rt-date-panel.component.ts` 493 строки при
  плане до 495. Affected stage of the plan: 3.
- **Файл добавлен:** `docs/specs/ui-kit-v2/sheet-fields/implementation.md` — привязка правила одной
  высоты даты названа по `infoText`: `sheetInfo` у даты в шторке теперь пуста. Affected stage of the plan: 4.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/CONTEXT.md` — справка подвала
  у даты без времени стоит в панели над «Сегодня». Affected stage of the plan: 4.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-picker/panel/CONTEXT.md` — `sheetInfo`
  пуста, когда строку рисует сама панель. Affected stage of the plan: 4.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datepanel--sheet.png`
  — эталон снят заново под одобренный вид шторки. Affected stage of the plan: 4.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datepanelopening--bottom-sheet.png`
  — эталон снят заново под одобренный вид шторки. Affected stage of the plan: 4.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datepanelopening--bottom-sheet-date-time.png`
  — эталон снят заново под одобренный вид шторки. Affected stage of the plan: 4.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datepanelopening--bottom-sheet-time.png`
  — шторка вкладки «Время» выше на 18 px: панель держит высоту календаря. Affected stage of the plan: 4.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datepanelopening--bottom-sheet-without-today.png`
  — эталон снят заново под одобренный вид шторки. Affected stage of the plan: 4.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datesheet--date-chosen.png`
  — эталон снят заново под одобренный вид шторки. Affected stage of the plan: 4.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datesheet--date-marked.png`
  — эталон снят заново под одобренный вид шторки. Affected stage of the plan: 4.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datesheet--date-time.png`
  — эталон снят заново под одобренный вид шторки. Affected stage of the plan: 4.
- **Проверка шага 2.1 заменена:** `grep -c "SC-UKV-2252" projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet.spec.ts` → >= 3
- **Проверка шага 3.1 заменена:** `grep -cE "SC-UKV-225[34]" projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.spec.ts` → >= 5
- **Проверка шага 4.1 заменена:** `grep -cE "^### SC-UKV-225[234]" docs/specs/ui-kit-v2/date-panel/scenarios.md` → = 3
- **Почему заменены проверки 2.1, 3.1 и 4.1:** главная 11.12 заняла номера SC-UKV-2246…2248 под виджет
  чата; те же сценарии перенумерованы в SC-UKV-2252…2254, и проверки ищут новые номера с прежними
  порогами. Affected stage of the plan: 2, 3, 4.
- **Проверка шага 4.3 заменена:** `set -o pipefail; git show 75cb5dd67:docs/tasks/RT-4099-date-picker-phone/progress.md | grep -cE "кадры касания: .*[0-9]"` → >= 1
- **Почему заменена проверка 4.3:** строка «кадры касания» записана тем же коммитом 75cb5dd67, что
  отметил шаг, а замер перед PR читает ход работы до отметки, где строки ещё нет. Новая проверка
  читает ту же строку в коммите записи живой проверки. Affected stage of the plan: 4.
- **Слияние главной 11.12:** главная ещё раз влита в ветку эпика, а та — в эту ветку. Главная заняла
  под виджет чата номера SC-UKV-2243…2248; ленивая загрузка окна пункта меню перенумерована в
  SC-UKV-2249, снимки — в SC-UKV-2250 и SC-UKV-2251, шторка даты — в SC-UKV-2252…2254 (коммит
  734c2f7e1). В таблице назначений папка `rt-tools` оставлена за эпиком по слову владельца
  «Ну ты работаеш над задачей для тебя этот эпик!!!!». Affected stage of the plan: нет.
- `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet.spec.ts` — отказ от номеров
  SC-UKV-2246…2248 плана: главная заняла их под виджет чата, те же сценарии стоят в наборе под
  SC-UKV-2252…2254. Affected stage of the plan: 2.
- `projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.spec.ts` — отказ от
  номеров SC-UKV-2246…2248 плана: главная заняла их под виджет чата, те же сценарии стоят в наборе
  под SC-UKV-2252…2254. Affected stage of the plan: 3.
- **Файл добавлен:** `docs/specs/ui-kit-v2/aside/phone-sheet/implementation.md` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `docs/specs/ui-kit-v2/aside/phone-sheet/scenarios.md` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `docs/specs/ui-kit-v2/aside/phone-sheet/spec.md` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `docs/specs/ui-kit-v2/popover-sheet-lazy/implementation.md` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `docs/specs/ui-kit-v2/popover-sheet-lazy/scenarios.md` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `docs/specs/ui-kit-v2/popover-sheet-lazy/spec.md` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `docs/specs/ui-kit-v2/popover-sheet/implementation.md` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `docs/specs/ui-kit-v2/popover-sheet/scenarios.md` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `docs/specs/ui-kit-v2/popover-sheet/spec.md` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `docs/specs/ui-kit-v2/scenarios.md` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `docs/specs/ui-kit-v2/sheet-header-cards/spec.md` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-aside-asidesheet--tabs-carousel.png` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-breakpoint--phone-details-dark.png` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/__snapshots__/organisms-workspace-breakpoint--phone-details.png` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/.storybook/storybook.scss` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/CONTEXT.md` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-keys.spec.ts` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-tabs.spec.ts` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-tabs.ts` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.scss` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/stories/component/test-rt-aside-sheet-panel.component.html` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/aside/stories/component/test-rt-aside-sheet-panel.component.ts` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.spec.ts` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.ts` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.spec.ts` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.ts` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item-confirm-lazy-failure.spec.ts` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной); здесь перенумерован заголовок сценария. Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item-confirm-lazy.spec.ts` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной); здесь перенумерован заголовок сценария. Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item.component.ts` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/menu/rt-menu-sheet.spec.ts` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.scss` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.ts` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet.helper.ts` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs-motion.spec.ts` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs.motion.ts` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/util/index.ts` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/util/scroll-rest.spec.ts` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `projects/ui-kit-v2/src/lib/util/scroll-rest.ts` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной). Affected stage of the plan: нет.
- **Файл добавлен:** `tools/kit-weight-threshold.json` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной); порог пересчитан командой `check:kit-weight -- --write`. Affected stage of the plan: нет.
- **Файл добавлен:** `tools/ngdoctor-threshold.json` — пришёл слиянием ветки эпика с главной 11.12 (правки RT-4097, RT-4098 и главной); порог пересчитан командой `check-ngdoctor.mjs --write`. Affected stage of the plan: нет.
- **Цена:** сверх плана — второй круг ревью и шесть повторных чтений дифа `qa-engineer`; ответы роли
  записаны для движка скриптом; набор перед отправкой запускался шесть раз: остановлен под
  правки круга, движок не видел ответа роли, проверка типов спеков, снимки витрины, второе слияние
  главной с перенумерацией сценариев; восемь эталонов сняты заново; папка дважды возвращалась
  откатом коммита разбора.
- **Отменено:** условие по типу в шаблоне поля и в двух обёртках витрины — строку решает панель;
  проверка e2e заменена строкой `E2E-skip`.

## Цитаты из разбора и хода работы

- [x] 4.2 Measure the stories «Molecules/Forms/DateSheet» at the width 375 against the frame, show them to the owner and record the match and the showcase approval

## Одобрение плана

«Одобряю план RT-4099»

## Чем подтверждено

- Путь полный, два круга ревью: `qa-engineer`, `goal-critic`, `product-strategist`. Второй круг назначен командой `review-path.mjs --round-two --serious 1`: «нужен — серьёзных находок первого круга 1». План одобрен словами «Одобряю план RT-4099».
- Макет: кадр Figma «RT-4099 · Телефон 375 · Шторка даты во всю ширину», одобрен словами «Одобряю макет». Витрина: истории Molecules/Forms/DateSheet на ширине 375, совпадение с макетом 40 из 40 чисел, одобрена словами «Если матчится с макетами то одобряю».
- Живая проверка в Safari на симуляторе iPhone 18 Pro шириной 402 pt (признак эпика называет 375; ширина 375 закрыта замером витрины), история DatePicker Playground:
  - касание текста поля: клавиатура не поднялась, открылась шторка «Декабрь 2026»;
  - три стрелки вперёд, «Март 2027», «Сегодня»: «Декабрь 2026» с отмеченным 10-м;
  - то же при уже отмеченном сегодняшнем дне из «Февраль 2027».
- Первый круг: стрелки получили размер через частный шаг кнопки, строка даты рисуется только при «Применить» снаружи, у поля появился `aria-haspopup`.
- Второй круг: правило спецификации и сценарий SC-UKV-2254 называют это условие, название теста тоже. После него `qa-engineer` нашёл, что условие «подвал не печатает дату» скопировано в шаблон поля и в две обёртки витрины; теперь его решает панель (`drawsInfo`), а `sheetInfo` в этом случае пуста. Списанные находки с причинами — в телах коммитов кругов.
- Набор перед отправкой трижды был красным, и каждый раз причина исправлена в ветке: движок не видел ответа `qa-engineer` (ответ записан для движка скриптом, сам движок не правился — по слову владельца), проверка типов спеков (спек читал защищённый `value()`) и снимки витрины. Восемь эталонов историй DatePanel, DatePanelOpening и DateSheet сняты заново через `visual-gate --update` после просмотра; повторная сверка — 18 из 18. Две обёртки витрины печатали дату дважды; это видно на снимке и исправлено. У вкладки «Время» шторка выше на 18 px: панель держит одну высоту на обеих вкладках, а календарь стал выше.
- Строка плана «Модули» называет `--rt-calendar-nav-size` «без значения по умолчанию». После первого круга у свойства есть значение по умолчанию, равное прежнему размеру стрелок. План после одобрения не правится, поэтому расхождение названо здесь.
- Тесты кита (прогон исполнителя после последней правки кода): 522 набора из 523 и 5494 теста зелёные, упавший тест спека подвала исправлен и проходит, 11 из 11. `qa-engineer`: «PLAN-DIFF 79fac7fa… 06386a07… match». Причина снята: где используется шторка, поле только для чтения без клавиатуры, и касание открывает шторку; `pickToday` сам ставит вид дней, показанный месяц и активный день.
- E2E: наборы приложений идут на ширине рабочего стола, а изменение видно только на ширине телефона; в коммите первого круга стоит строка `E2E-skip` с этой причиной.
- Набор перед отправкой на последней вершине ветки зелёный целиком (его журнал: «the set is green»): 47 проверок, затронутые тесты, сборки, снимки витрины и e2e (2320 с).

## Оставшийся шаг

Ничего.
