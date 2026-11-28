# Plan

**Task:** RT-3748 · **Branch:** RT-3748-sheet-fields-layout
**Draft:** `docs/specs/ui-kit-v2/proposed/sheet-fields-layout/spec.md`
**Behaviour:** changes

After it is written this file is not edited. A stage revision goes to `progress.md` as a decision
along the way.

## Points

- **A:** шторки полей кита ставят «Применить» или «Готово» справа в шапке залитой кнопкой `sm`;
  справка периода, даты и «Выбрано: N» лежит в теле панели слева, «Сбросить» — кнопкой с подписью;
  Select, автодополнение, фильтр заголовка таблицы, выбор цвета и выбор нескольких пишут значение
  касанием; шторка панели выбора не знает мест подвала и шаблона «Ещё».
- **This task reaches:** на телефоне у всех шторок выбора значения «Применить» или «Готово» стоит в
  подвале на всю ширину, справка — над ней по центру, «Сбросить» — значком в шапке; касание в
  Select, автодополнении, фильтре заголовка, выборе цвета и выборе нескольких только отмечает,
  закрытие с неприменённой отметкой спрашивает; язык на странице входа выбирается одним касанием;
  отборы второго экрана страницы стоят за «⋮»; Escape на втором экране «⋮» панели выбора
  возвращает к первому.
- **Sign:** истории шторок всех полей в витрине на ширине 375 совпадают по числам с кадрами рядов
  RT-3746 и RT-3748 и с прежними кадрами, переведёнными в RT-3747 (`node tools/kit-match.mjs
numbers`), владелец одобрил витрину — строка «Витрина» в `approvals.md`.
- **Milestone G of the epic:** все правки эпика RT-3746 влиты в главную ветку и готовы к выпуску кита.
- **Metric:** нет: новая раскладка шторок кита, не правка правила или проверки.

## Decision

| Part         | What is chosen                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Modules      | `projects/ui-kit-v2/src/lib/components/popover/rt-sheet-pick.ts:RtSheetPick` — отметка шторки до главной кнопки: отмеченное, признак неприменённого, применить; `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet-options.directive.ts:RtPopoverSheetOptionsDirective` — входы `rtPopoverSheetPrimary`, `rtPopoverSheetInfo`, `rtPopoverSheetMore`; `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet.component.ts:RtPopoverSheetComponent` — ставит их в места шторки; `projects/ui-kit-v2/src/lib/components/popover/rt-sheet-templates.directive.ts:RtSheetTemplatesDirective` — вход поля `sheetMoreTemplate`; `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-sheet-more-screen.ts:RtSheetMoreScreen` — Escape закрывает второй экран; `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect-sheet.ts:RtMultiselectSheet` — отметки выбора нескольких до «Готово» и строка «Выбрано: N»; `projects/ui-kit-v2/src/lib/components/page-header/bar/rt-page-bar-slots.directive.ts:RtPageBarFilterDirective` — признак отбора второго экрана `rtPageBarFilterSecond`; `projects/ui-kit-v2/src/lib/components/select/rt-select.component.ts:RtSelectComponent` — вход `sheetTapApplies`; поля `rt-autocomplete`, `rt-table-filter-header`, `rt-color-palette`, `rt-dynamic-selector`, `rt-date-picker`, `rt-date-range`, `rt-page-bar` — переходят на места подвала                                                                                                                      |
| Dependencies | поля импортируют `RtSheetPick` из `popover`; `popover` импортирует `RtSheetMoreDirective` из `bottom-sheet`; `bottom-sheet` не импортирует ни `popover`, ни поля; тема входа ставит вход Select разметкой, нового импорта нет                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Coupling     | `projects/ui-kit-v2/src/lib/components/popover/rt-sheet-pick.ts` исходящие 0 → 0; `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect-sheet.ts` исходящие 0 → 2; `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet.component.ts` исходящие 2 → 3; `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet-options.directive.ts` исходящие 2 → 3; `projects/ui-kit-v2/src/lib/components/popover/rt-sheet-templates.directive.ts` исходящие 1 → 2; `projects/ui-kit-v2/src/lib/components/select/rt-select.component.ts` исходящие 13 → 14; `projects/ui-kit-v2/src/lib/components/autocomplete/rt-autocomplete.component.ts` исходящие 14 → 15; `projects/ui-kit-v2/src/lib/components/table/filter-header/rt-table-filter-header.component.ts` исходящие 13 → 14; `projects/ui-kit-v2/src/lib/components/color-palette/rt-color-palette.component.ts` исходящие 8 → 9; `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect.component.ts` исходящие 19 → 20; `projects/ui-kit-v2/src/lib/components/date-range/rt-date-range.component.ts` исходящие 12 → 13; `projects/ui-kit-v2/src/lib/components/page-header/bar/rt-page-bar.component.ts` исходящие 10 → 12; `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector.component.ts` исходящие 14 → 14; `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker.component.ts` исходящие 12 → 12; `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet.component.ts` исходящие 15 → 15 |
| Patterns     | Pure Fabrication — `projects/ui-kit-v2/src/lib/components/popover/rt-sheet-pick.ts:RtSheetPick`: одна отметка до главной кнопки нужна пяти полям, у трёх из них файл у предела 500 строк; отброшено: свой сигнал отметки в каждом поле — пять копий одного решения. Проекция по селектору — `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet.component.ts:RtPopoverSheetComponent`, шаблоны входов встают в `[sheetPrimary]` и `[sheetInfo]` шторки; отброшено: свой подвал шаблоном — он заменил бы подвал приложения                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Terms        | «отметка шторки» — выбранное касанием, ещё не записанное в поле; «отбор второго экрана» — отбор страницы, который на телефоне стоит за «⋮»; оба определяются в спеке `sheet-fields` этой задачей                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Input        | касание строки, Enter и пробел по строке, Enter в поиске шторки, главная кнопка, «Сбросить», «×», подложка, свайп, Escape, повторное касание при уходе шторки; значение поля при открытии — пустое, из списка, вне списка; значение, записанное формой при открытой шторке; пункт отключён; список пуст, грузится, с ошибкой; панель у поля вместо шторки. Сценарии SC-UKV-1943…1990, `popover/rt-popover-sheet-places.spec.ts`, `select/rt-select-sheet-pick.spec.ts`, `autocomplete/rt-autocomplete-sheet-pick.spec.ts`, `table/filter-header/rt-table-filter-header-sheet-pick.spec.ts`, `color-palette/rt-color-palette-sheet-pick.spec.ts`, `multiselect/rt-multiselect-sheet-review.spec.ts`, `dynamic-selector/rt-dynamic-selector-sheet.spec.ts`, `date-picker/rt-date-picker-sheet-footer.spec.ts`, `date-range/rt-date-range-sheet-footer.spec.ts`, `page-header/bar/rt-page-bar-sheet-more.spec.ts`, `bottom-sheet/rt-bottom-sheet-keyboard.spec.ts`, `apps/message-bus-admin-e2e/src/list-state-filter-sheet.narrow.spec.ts`, `apps/auth-example-e2e/src/locale-sheet.spec.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Bounds       | панель у поля (широкий экран или выключенная шторка) не меняется ни в одном поле; входы и выходы полей остаются, `rtPopoverSheetAction` остаётся местом значков шапки; шторки-меню не трогаются; формы получают значение тем же `emitChange`, что и сейчас                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Priority     | одно поведение для всех шторок выбора выше краткости кода: расхождение двух полей правится в пользу общего правила                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Budget       | `projects/ui-kit-v2/src/lib/components/popover/rt-sheet-pick.ts` до 90; `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect-sheet.ts` до 90; `rt-popover-sheet.component.ts` плюс 25; `rt-popover-sheet-options.directive.ts` плюс 25; `rt-popover-sheet.helper.ts` плюс 6; `rt-sheet-templates.directive.ts` плюс 6; `rt-sheet-more-screen.ts` плюс 12; `rt-bottom-sheet.component.ts` плюс 4; `rt-select.component.ts` плюс 40; `rt-autocomplete.component.ts` плюс 40; `rt-table-filter-header.component.ts` плюс 30; `rt-color-palette.component.ts` плюс 30; `rt-multiselect.component.ts` до 500; `rt-dynamic-selector.component.ts` плюс 10; `rt-date-picker.component.ts` плюс 15; `rt-date-range.component.ts` плюс 15; `rt-date-panel.component.ts` плюс 15; `rt-date-range-panel.component.ts` плюс 15; `rt-page-bar.component.ts` плюс 25; `rt-page-bar-slots.directive.ts` плюс 6; новых файлов кода: 2, новых зависимостей: 0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

## Task footprint

| What             | Where                                                                    |
| ---------------- | ------------------------------------------------------------------------ |
| Specs (правится) | `docs/specs/ui-kit-v2/proposed/sheet-fields-layout/`                     |
| Specs (правится) | `docs/specs/ui-kit-v2/sheet-header-cards/`                               |
| Specs (правится) | `docs/specs/ui-kit-v2/popover-sheet/`                                    |
| Specs (правится) | `docs/specs/ui-kit-v2/color-palette/`                                    |
| Specs (правится) | `docs/specs/ui-kit-v2/sheet-more/`                                       |
| Specs (правится) | `docs/specs/ui-kit-v2/spec.md`                                           |
| Plans (правится) | `docs/plans/sheet-actions-layout.md`                                     |
| Laws             | `docs/constitution/mockups.md`                                           |
| Rules            | `.claude/skills/kit-approval/`                                           |
| Code (правится)  | `projects/ui-kit-v2/src/lib/components/popover/`                         |
| Code (правится)  | `projects/ui-kit-v2/src/lib/components/bottom-sheet/`                    |
| Code (правится)  | `projects/ui-kit-v2/src/lib/components/select/`                          |
| Code (правится)  | `projects/ui-kit-v2/src/lib/components/autocomplete/`                    |
| Code (правится)  | `projects/ui-kit-v2/src/lib/components/table/filter-header/`             |
| Code (правится)  | `projects/ui-kit-v2/src/lib/components/color-palette/`                   |
| Code (правится)  | `projects/ui-kit-v2/src/lib/components/multiselect/`                     |
| Code (правится)  | `projects/ui-kit-v2/src/lib/components/dynamic-selector/`                |
| Code (правится)  | `projects/ui-kit-v2/src/lib/components/date-picker/`                     |
| Code (правится)  | `projects/ui-kit-v2/src/lib/components/date-range/`                      |
| Code (правится)  | `projects/ui-kit-v2/src/lib/components/page-header/`                     |
| Code (правится)  | `projects/ui-kit-v2/src/lib/i18n/rt-kit-labels.en.ts`                    |
| Code (правится)  | `projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.html` |
| Code (правится)  | `libs/message-bus-admin/common/core/util/src/lib/admin-labels.ts`        |
| Code (правится)  | `apps/message-bus-admin-e2e/src/list-state-filter-sheet.narrow.spec.ts`  |
| Code (правится)  | `apps/auth-example-e2e/src/locale-sheet.spec.ts`                         |
| Code (правится)  | `tools/kit-weight-threshold.json`                                        |

## What counts as done

- У шторок периода, даты, даты со временем, времени, выбора нескольких, динамического выбора, Select,
  автодополнения, фильтра заголовка таблицы, своего цвета и отборов страницы «Применить» или
  «Готово» стоит в подвале на всю ширину, справка — над ней по центру, «Сбросить» — значком в шапке;
  с открытой клавиатурой подвал стоит над ней.
- Касание в Select, автодополнении, фильтре заголовка, выборе цвета и выборе нескольких на телефоне
  только отмечает; главная кнопка записывает; закрытие с неприменённой отметкой спрашивает; язык на
  странице входа — одним касанием. Панель у поля ведёт себя как было.
- Дата без времени держит одну высоту с днём и без дня, справка «Дата не выбрана», «Применить»
  недоступна; «Сбросить» периода снимает отметки, «Применить» пишет пустой период.
- Отбор второго экрана страницы стоит за «⋮»; Escape на втором экране «⋮» панели выбора возвращает
  к первому экрану; админка показывает шторки по-русски.
- Истории совпадают с кадрами по числам, владелец одобрил витрину, договорённость влита в спеку.

## Stages

### 1. Места шторки панели выбора

- **Steps:**
    1. Входы `rtPopoverSheetPrimary`, `rtPopoverSheetInfo`, `rtPopoverSheetMore` и вход поля `sheetMoreTemplate` доходят до мест шторки
       Check: `grep -c 'rtPopoverSheetPrimary\|rtPopoverSheetInfo\|rtPopoverSheetMore' projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet-options.directive.ts` → >= 3
    2. Escape на втором экране «⋮» возвращает к первому, подвал над клавиатурой
       Check: `test -f projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet-places.spec.ts && pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testPathPatterns='rt-popover-sheet-places|rt-bottom-sheet-keyboard' --testNamePattern='SC-UKV-19(58|89)'` → exit 0
    3. Тесты мест, шторок-меню и своего шаблона шапки, SC-UKV-1959, SC-UKV-1960, SC-UKV-1988
       Check: `test -f projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet-places.spec.ts && pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testPathPatterns=rt-popover-sheet-places` → exit 0
- **Readiness sign:** шаблоны главного действия, справки и «Ещё» поля встают в места шторки.
- **Verified by:** `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testPathPatterns='popover|bottom-sheet'` — выход 0.

### 2. Отметка касанием

- **Steps:**
    1. `RtSheetPick` — отметка до главной кнопки
       Check: `grep -c 'export class RtSheetPick' projects/ui-kit-v2/src/lib/components/popover/rt-sheet-pick.ts` → = 1
    2. Select: касание и клавиши отмечают, «Применить» в подвале пишет, неприменённое спрашивает; вход `sheetTapApplies`
       Check: `test -f projects/ui-kit-v2/src/lib/components/select/rt-select-sheet-pick.spec.ts && pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testPathPatterns=rt-select-sheet-pick` → exit 0
    3. Автодополнение — то же, с загрузкой и ошибкой подсказок
       Check: `test -f projects/ui-kit-v2/src/lib/components/autocomplete/rt-autocomplete-sheet-pick.spec.ts && pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testPathPatterns=rt-autocomplete-sheet-pick` → exit 0
    4. Фильтр заголовка таблицы — радиокнопки и то же
       Check: `test -f projects/ui-kit-v2/src/lib/components/table/filter-header/rt-table-filter-header-sheet-pick.spec.ts && pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testPathPatterns=rt-table-filter-header-sheet-pick` → exit 0
    5. Свой цвет — «Применить» в подвале, без «Отмена», с вопросом
       Check: `test -f projects/ui-kit-v2/src/lib/components/color-palette/rt-color-palette-sheet-pick.spec.ts && pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testPathPatterns=rt-color-palette-sheet-pick` → exit 0
    6. Язык на странице входа — одним касанием
       Check: `grep -c 'sheetTapApplies' projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.html` → = 1
- **Readiness sign:** пять полей отмечают касанием, пишут главной кнопкой, панель у поля прежняя, старые тесты этих полей зелёные.
- **Verified by:** `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testPathPatterns='select|autocomplete|filter-header|color-palette'` — выход 0.

### 3. Выбор нескольких и динамический выбор

- **Steps:**
    1. Выбор нескольких в обоих видах: отметки до «Готово» в подвале, «Выбрано: N» над ней, «Сбросить» значком в шапке снимает отметки
       Check: `grep -c 'export class RtMultiselectSheet' projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect-sheet.ts` → = 1
    2. Динамический выбор: «Применить» в подвале, «Выбрано: N» у выбора нескольких
       Check: `grep -c 'rtPopoverSheetPrimary' projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector.component.html` → >= 2
    3. Тесты SC-UKV-1947, 1948, 1963, 1964, 1967, 1968, 1969, 1982, 1985, 1987
       Check: `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testPathPatterns='rt-multiselect-sheet-review|rt-dynamic-selector-sheet' --testNamePattern='SC-UKV-19(47|48|63|64|67|68|69|82|85|87)'` → exit 0
- **Readiness sign:** обе шторки по новой раскладке, выбор нескольких пишет только по «Готово».
- **Verified by:** `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testPathPatterns='multiselect|dynamic-selector'` — выход 0.

### 4. Дата, время и период

- **Steps:**
    1. Дата, дата со временем и время: кнопка в `[sheetPrimary]`, справка в `[sheetInfo]`; дата без времени получает «Применить» и «Дата не выбрана»; «Сегодня» отмечает
       Check: `grep -c 'sheetPrimary' projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker.component.html` → >= 1
    2. Период: «Применить» в подвале, период над ней, «Сбросить» значком снимает отметки и «Применить» пишет пустой период
       Check: `grep -c 'sheetPrimary' projects/ui-kit-v2/src/lib/components/date-range/rt-date-range.component.html` → >= 1
    3. Тесты SC-UKV-1943…1946, 1962, 1972, 1984
       Check: `test -f projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet-footer.spec.ts && test -f projects/ui-kit-v2/src/lib/components/date-range/rt-date-range-sheet-footer.spec.ts && pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testPathPatterns=sheet-footer` → exit 0
- **Readiness sign:** шторки даты и периода по новой раскладке.
- **Verified by:** `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testPathPatterns='date-picker|date-range'` — выход 0.

### 5. Отборы страницы

- **Steps:**
    1. «Применить» в подвале, «Сбросить» значком, отбор второго экрана `rtPageBarFilterSecond` за «⋮»
       Check: `grep -c 'rtPageBarFilterSecond' projects/ui-kit-v2/src/lib/components/page-header/bar/rt-page-bar-slots.directive.ts` → >= 1
    2. Тесты SC-UKV-1955…1957, 1965, 1986
       Check: `test -f projects/ui-kit-v2/src/lib/components/page-header/bar/rt-page-bar-sheet-more.spec.ts && pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testPathPatterns=rt-page-bar-sheet-more` → exit 0
- **Readiness sign:** шторка отборов по кадрам 8736:1906, 8762:2095 и 8762:2124.
- **Verified by:** `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testPathPatterns=page-header` — выход 0.

### 6. Приложения

- **Steps:**
    1. Русские подписи админки: «Применить», «Готово», «Сбросить», «Выбрано: N», «Дата не выбрана», вопрос о несохранённом, «Ещё»
       Check: `grep -c 'bottomSheetMore\|bottomSheetUnsavedTitle\|uiApply' libs/message-bus-admin/common/core/util/src/lib/admin-labels.ts` → >= 3
    2. E2E отборов админки в шторке: касание, затем «Применить», подписи по-русски, SC-UKV-1961
       Check: `grep -c 'SC-UKV-1961' apps/message-bus-admin-e2e/src/list-state-filter-sheet.narrow.spec.ts` → >= 1
    3. E2E языка страницы входа одним касанием, SC-UKV-1971
       Check: `grep -c 'SC-UKV-1971' apps/auth-example-e2e/src/locale-sheet.spec.ts` → >= 1
- **Readiness sign:** обе сквозные проверки идут по новому поведению.
- **Verified by:** набор перед отправкой — шаги e2e админки и приложения входа зелёные (лог `push ahead`).

### 7. Спека и план эпика

- **Steps:**
    1. Договорённость влита в поддомен `docs/specs/ui-kit-v2/sheet-fields/`; `sheet-header-cards`, `popover-sheet`, `color-palette` и `sheet-more` поправлены по её истории
       Check: `test -f docs/specs/ui-kit-v2/sheet-fields/spec.md && node tools/check-specs.mjs` → exit 0
    2. В составе эпика — задача отборов списка переписок и панели инструментов, её карточка заведена
       Check: `grep -c 'отбор.*переписок' docs/plans/sheet-actions-layout.md` → >= 1
- **Readiness sign:** спека называет новую раскладку, сценарии связаны с тестами, эпик знает четвёртую задачу.
- **Verified by:** `node tools/check-specs.mjs` — выход 0.

### 8. Витрина и сверка с макетом

- **Steps:**
    1. Истории: дата пустая и выбранная, время, отборы с отбором второго экрана и их второй экран, отметка до «Применить»
       Check: `grep -c 'export const DateEmpty\|export const DateChosen' projects/ui-kit-v2/src/lib/components/date-picker/stories/date-sheet.stories.ts` → = 2
    2. Снимки историй шторок пересняты
       Check: `node tools/visual-gate.mjs ui-kit-v2 --affected origin/RT-3746-sheet-actions-layout` → exit 0
    3. Файлы замера: пары «кадр — история» для всех шторок полей, рядов RT-3746, RT-3748 и прежних кадров RT-3747, на ширине 375
       Check: `test -s /private/tmp/claude-501/rt-3748-match/figma.json && test -s /private/tmp/claude-501/rt-3748-match/showcase.json` → exit 0
    4. Замер историй против кадров
       Check: `node tools/kit-match.mjs numbers /private/tmp/claude-501/rt-3748-match/figma.json /private/tmp/claude-501/rt-3748-match/showcase.json` → exit 0
    5. Владелец одобрил витрину
       Check: `grep -c '^- \*\*Витрина:\*\*' docs/tasks/RT-3748-sheet-fields-layout/approvals.md` → = 1
- **Readiness sign:** числа совпали, снимки сняты, витрина одобрена.
- **Verified by:** `node tools/kit-match.mjs numbers` — все числа равны.

## What this work does not do

- Панель отборов списка переписок и отборы панели инструментов: отдельная задача эпика, по слову
  владельца; здесь только её строка в плане эпика и карточка.
- Шаблон «Ещё» у полей даты: просьба его не называет.
- Асайд-шторка: RT-3749.
