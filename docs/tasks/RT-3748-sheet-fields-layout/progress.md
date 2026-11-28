# Progress

## Where we stand

- **State:** `этап-идёт`
- **Stage:** 7 of 8 — спека и план эпика
- **Done:** этапы 1–6: места шторки поля; select, автодополнение, фильтр колонки и свой цвет
  отмечают касанием и пишут «Применить» в подвале; язык страницы входа — одним касанием; выбор
  нескольких отмечает до «Готово», сброс — значок шапки; динамический выбор — «Применить» в
  подвале и «Выбрано: N»; дата, время и период — кнопка и справка в подвале, «Сбросить» периода —
  значок шапки; отборы страницы — «Применить» в подвале, сброс значком, отборы второго экрана за
  «⋮»; русские подписи админки и e2e админки и страницы входа написаны. E2E ещё не запускались:
  их прогон — шаг набора перед отправкой
- **Next step:** шаг 7.1 — договорённость в поддомен `sheet-fields`
- **PR:** not open yet

## Steps

- [x] 1.1 Входы `rtPopoverSheetPrimary`, `rtPopoverSheetInfo`, `rtPopoverSheetMore` и вход поля `sheetMoreTemplate` доходят до мест шторки
- [x] 1.2 Escape на втором экране «⋮» возвращает к первому, подвал над клавиатурой
- [x] 1.3 Тесты мест, шторок-меню и своего шаблона шапки, SC-UKV-1959, SC-UKV-1960, SC-UKV-1988
- [x] 2.1 `RtSheetPick` — отметка до главной кнопки
- [x] 2.2 Select: касание и клавиши отмечают, «Применить» в подвале пишет, неприменённое спрашивает; вход `sheetTapApplies`
- [x] 2.3 Автодополнение — то же, с загрузкой и ошибкой подсказок
- [x] 2.4 Фильтр заголовка таблицы — радиокнопки и то же
- [x] 2.5 Свой цвет — «Применить» в подвале, без «Отмена», с вопросом
- [x] 2.6 Язык на странице входа — одним касанием
- [x] 3.1 Выбор нескольких в обоих видах: отметки до «Готово» в подвале, «Выбрано: N» над ней, «Сбросить» значком в шапке снимает отметки
- [x] 3.2 Динамический выбор: «Применить» в подвале, «Выбрано: N» у выбора нескольких
- [x] 3.3 Тесты SC-UKV-1947, 1948, 1963, 1964, 1967, 1968, 1969, 1982, 1985, 1987
- [x] 4.1 Дата, дата со временем и время: кнопка в `[sheetPrimary]`, справка в `[sheetInfo]`; дата без времени получает «Применить» и «Дата не выбрана»; «Сегодня» отмечает
- [x] 4.2 Период: «Применить» в подвале, период над ней, «Сбросить» значком снимает отметки и «Применить» пишет пустой период
- [x] 4.3 Тесты SC-UKV-1943…1946, 1962, 1972, 1984
- [x] 5.1 «Применить» в подвале, «Сбросить» значком, отбор второго экрана `rtPageBarFilterSecond` за «⋮»
- [x] 5.2 Тесты SC-UKV-1955…1957, 1965, 1986
- [x] 6.1 Русские подписи админки: «Применить», «Готово», «Сбросить», «Выбрано: N», «Дата не выбрана», вопрос о несохранённом, «Ещё»
- [x] 6.2 E2E отборов админки в шторке: касание, затем «Применить», подписи по-русски, SC-UKV-1961
- [x] 6.3 E2E языка страницы входа одним касанием, SC-UKV-1971
- [>] 7.1 Договорённость влита в поддомен `docs/specs/ui-kit-v2/sheet-fields/`; `sheet-header-cards`, `popover-sheet`, `color-palette` и `sheet-more` поправлены по её истории
- [ ] 7.2 В составе эпика — задача отборов списка переписок и панели инструментов, её карточка заведена
- [ ] 8.1 Истории: дата пустая и выбранная, время, отборы с отбором второго экрана и их второй экран, отметка до «Применить»
- [ ] 8.2 Снимки историй шторок пересняты
- [ ] 8.3 Файлы замера: пары «кадр — история» для всех шторок полей, рядов RT-3746, RT-3748 и прежних кадров RT-3747, на ширине 375
- [ ] 8.4 Замер историй против кадров
- [ ] 8.5 Владелец одобрил витрину

## Decisions along the way

- **Ветка RT-3748 взята от вершины ветки эпика, и в неё влита ветка RT-3747** — сторож потребовал
  сначала влить главную в ветку эпика (74 коммита) и брать ветку задачи от её вершины, а план эпика
  ставит RT-3748 стопкой на RT-3747. Порог веса кита пересчитан `--write` после слияния. Affected
  stage of the plan: все.
- **`projects/ui-kit-v2/src/lib/components/popover/rt-popover.directive.ts` правится вне плана: список
  входов хост-директивы стал константой `RT_POPOVER_SHEET_INPUTS`** — файл в 498 строк, и три новых
  входа в строке списка вывели бы его за предел 500. Файл не вырос. Affected stage of the plan: 1.
- **`projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet.component.ts` исходящие 2 → 2, а не
  2 → 3** — `RtSheetMoreDirective` приходит через тот же вход `@rt-tools/ui-kit-v2/bottom-sheet`, что и
  шторка. Affected stage of the plan: 1.
- **`projects/ui-kit-v2/src/lib/components/select/rt-select.component.ts` плюс 42 при бюджете плюс 40 —
  превышение: снятие отметки ушедшего варианта (SC-UKV-1978) и признак неприменённого без неё** —
  комментарии сжаты, лишняя проверка открытости перед `close()` убрана; файл 478 строк, под пределом.
  Старый тест SC-UKV-1673 теперь касается и жмёт «Применить», как велит история договорённости.
  Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/color-palette/picker/rt-color-picker.component.ts` плюс 6
  вне бюджета плана — превышение: договорённость называет этот файл для «без «Отмена»» и условия
  кнопки, а бюджет его пропустил** — вход `actions` прячет кнопки панели в шторке, `picked` и `changed`
  стали открытыми: по ним подвал включает «Применить». Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet-options.directive.ts` плюс 33 при
  бюджете плюс 25 — превышение: вход `rtPopoverSheetReset` для своей шапки (SC-UKV-1987) и поиск
  шаблонов поля без `host`** — поиск с `host: true` не видел директиву шаблонов на элементе-хозяине
  поля, и свои шапка и подвал поля до шторки не доходили с RT-3531; тест SC-UKV-1754 проходил ложно
  (`null?.closest` давал `undefined`). Теперь тесты SC-UKV-1753 и 1754 сначала проверяют сам узел.
  Ближайший компонент с шаблонами побеждает. Affected stage of the plan: 3.
- **`projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect-sheet.ts` исходящие 0 → 5, а не
  0 → 2 — превышение: файл берёт `rtKitLabel` из ядра, `RtSheetPick` из `popover`, тип опции из
  `select` и два файла переключателей своей папки** — сводить их в два входа значило бы новый вход
  ради одного файла. Циклов нет, импортов мимо входа нет. Affected stage of the plan: 3.
- **Тест SC-UKV-1987 лежит в `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet-templates.spec.ts`,
  а не в наборе выбора нескольких** — он проверяет путь просьбы сброса через шторку поповера, рядом с
  тестами своих шаблонов. Старые тесты SC-UKV-1674, 1633, 1677, 1678, 1679 в
  `projects/ui-kit-v2/src/lib/components/select/rt-select-sheet.spec.ts` переписаны по договорённости:
  касание отмечает, «Готово» в подвале пишет, сброс — значок шапки. Affected stage of the plan: 3.
- **`projects/ui-kit-v2/src/lib/components/date-picker/panel/rt-date-panel.component.ts` плюс 17 при
  бюджете плюс 15 — превышение: справка `sheetInfo` и отметка «Сегодня» вместо записи** — файл 479
  строк, под пределом. Affected stage of the plan: 4.
- **Новая подпись кита `uiDateNotChosen` в `projects/ui-kit-v2/src/lib/i18n/rt-kit-labels.en.ts` и в
  `projects/ui-kit-v2/.storybook/showcase-labels.ru.ts` — вне следа плана** — «Дата не выбрана»
  договорённость требует в шторке кита, а не только в подписях админки шага 6.1. Affected stage of the
  plan: 4, 6.
- **`projects/ui-kit-v2/src/lib/components/page-header/bar/rt-page-bar.component.ts` исходящие 10 → 10,
  а не 10 → 12, и `projects/ui-kit-v2/src/lib/components/date-range/rt-date-range.component.ts`
  исходящие 12 → 12, а не 12 → 13 — отказ от роста связей** — `RtSheetMoreDirective` приходит через
  тот же вход `@rt-tools/ui-kit-v2/bottom-sheet`, значок сброса — через уже взятый
  `@rt-tools/ui-kit-v2/icon-button`. Affected stage of the plan: 4, 5.
- **Выход `picked` панели периода стал `IRtDateRange.Value | null`** — `null` пишет пустой период
  после «Сбросить» (SC-UKV-1972); поле и так принимало `null` в форму, выходы поля не изменились.
  Affected stage of the plan: 4.

## Sessions

### 2026-11-28

- Главная влита в ветку эпика без конфликтов, набор перед отправкой зелёный, ветка эпика отправлена.
- Шесть новых кадров ряда RT-3748, поправлены по слову владельца о радиокнопках и флажках, одобрены.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/sviatoslavkhutornoy/WebstormProjects/rt-sheet-actions
**Branch:** RT-3748-sheet-fields-layout

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 3 of 8 — выбор нескольких и динамический выбор
- **Next step:** шаг 3.1 — выбор нескольких, `RtMultiselectSheet`
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3748-sheet-fields-layout/progress.md`; the plan lies next to it.

### Uncommitted

```
 M projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet.model.ts
 M projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect-bulk.selection-change.spec.ts
 M projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect-sheet-review.spec.ts
 M projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect-sheet.spec.ts
 M projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect-toggles-keys.spec.ts
 M projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect-views.scss
 M projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect.component.html
 M projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect.component.ts
 M projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet-options.directive.ts
 M projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet-templates.spec.ts
 M projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet.component.html
 M projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet.component.ts
 M projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet.helper.ts
?? projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect-sheet.ts
```

### Commits over the main branch

```
6fba9015a feat(rt:auth): язык страницы входа в шторке меняется одним касанием (RT-3748)
4344155c6 feat(rt:ui-kit-v2): свой цвет в шторке — «Применить» в подвале, без «Отмена», с вопросом (RT-3748)
38e215a34 feat(rt:ui-kit-v2): фильтр колонки в шторке отмечает вид сравнения, «Применить» пишет (RT-3748)
a2641c0c1 feat(rt:ui-kit-v2): автодополнение в шторке отмечает подсказку, «Применить» пишет (RT-3748)
83a1fb3e8 feat(rt:ui-kit-v2): select в шторке отмечает касанием, «Применить» в подвале пишет (RT-3748)
a2529dd54 feat(rt:ui-kit-v2): шторка панели выбора — главное действие, справка и «Ещё» в местах подвала и шапки (RT-3748)
04c2569a7 Merge remote-tracking branch 'origin/RT-3747-sheet-footer-action' into RT-3748-sheet-fields-layout
eee301a16 docs(rt:ui-kit-v2): разбор, договорённость и план RT-3748 — шторки полей кита по новой раскладке (RT-3748)
ac4ecba79 Merge remote-tracking branch 'origin/RT-3746-sheet-actions-layout' into RT-3747-sheet-footer-action
d2d532bdc Merge remote-tracking branch 'origin/RT-3747-sheet-footer-action' into RT-3748-sheet-fields-layout
8e0483878 Merge remote-tracking branch 'origin/main' into RT-3746-sheet-actions-layout
2403daec5 docs(rt:ui-kit-v2): разбор папки задачи RT-3747 в запись архива (RT-3747)
3a9be16ec docs(rt:ui-kit-v2): ход RT-3747 — итоговые «Цена» и «Отменено» (RT-3747)
0ad61c54a chore(rt:ui-kit-v2): замеры сверки с макетом RT-3747 уходят из папки задачи перед разбором — числа в ходе и описании PR (RT-3747)
43fd5bdcb docs(rt:ui-kit-v2): ход RT-3747 — набор зелёный, вопрос об E2E-skip записан (RT-3747)
c12dd77ea docs(rt:ui-kit-v2): входы moreTemplate и rtSheetMoreTitle в таблице «Входы» шторки (RT-3747)
ebd10cc60 fix(rt:ui-kit-v2): поддомен спеки «⋮», покрытие витрины rtSheetMore, формы на сигналах в истории (RT-3747)
8c64e5f05 fix(rt:ui-kit-v2): вход moreTemplate, второй экран со сменой шаблона, «⋮» своей шапки в витрине — после второго круга ревью (RT-3747)
e0cdcb5c0 chore(rt:ui-kit-v2): архив — сняты две старые записи по сроку хранения (RT-3747)
da24839c3 fix(rt:ui-kit-v2): «⋮» своей шапки, inert второго экрана, имя диалога, план эпика — после первого круга ревью (RT-3747)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
