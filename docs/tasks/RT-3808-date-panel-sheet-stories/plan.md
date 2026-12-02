# План

**Task:** RT-3808 · **Branch:** RT-3808-date-panel-sheet-stories
**Spec:** `docs/specs/ui-kit-v2/date-panel/spec.md`
**Behaviour:** unchanged — правятся только обёртки историй витрины и снимки; компоненты кита не меняются, слово владельца «Делай #3808 в эпике (Recommended)»

## Точки

- **A:** в шести историях витрины шторка панели выбора стоит со старым подвалом — значение слева и малая «Применить» или «Готово» справа в одной строке. Это четыре истории `Molecules/Forms/DatePanelOpening` со шторкой (`BottomSheet`, `BottomSheetWithoutToday`, `BottomSheetDateTime`, `BottomSheetTime`) и две «Раскладки шторки»: `Molecules/Forms/DatePanel/Sheet` и `Molecules/Forms/DateRangePanel/Sheet`, у периода ещё «Сбросить» текстом. Поле даты и поле периода в приложении так шторку уже не рисуют.
- **Эта задача доводит до:** на ширине 375 эти шесть историй показывают шторку так же, как её рисуют поле даты и поле периода: справка по центру над кнопкой, «Применить» или «Готово» в подвале на всю ширину, у периода «Сбросить» значком в шапке; в историях `DatePanelOpening` кнопка подвала применяет выбор.
- **Признак:** живой замер в витрине на ширине 375 в шести историях, в обоих наборах — ширина главной кнопки, ширина подвала и его отступы, `info.bottom ≤ primary.top`, у периода значок «Сбросить» в шапке; в `BottomSheet` выбор дня и «Применить», в `BottomSheetTime` выбор времени и «Готово» закрывают шторку, и кнопка истории показывает новое значение; числа в ходе; снимки шести историй пересняты, другие снимки не сдвинулись; владелец одобрил витрину словом, записанным в `approvals.md`.
- **Milestone G of the epic:** все правки эпика влиты в главную ветку и готовы к выпуску; задача входит в эпик словом владельца «Делай #3808 в эпике (Recommended)».
- **Metric:** нет: правятся истории витрины, не правило.

## Решение

No decision: правятся только обёртки историй `TestRtDatePanelOpeningComponent`, `TestRtDatePanelMatrixComponent` и `TestRtDateRangePanelMatrixComponent` — они подключают готовые входы шторки и панели (`applyOutside`, `sheetInfo`, `sheetPrimary`, `sheetAction`, `unsaved`, `applyRequest`) так, как это уже делают поле даты и поле периода; символов и модулей кита задача не добавляет.

## След задачи

| What | Where |
| --- | --- |
| Stories (правится) | `projects/ui-kit-v2/src/lib/components/date-picker/stories/component/test-date-panel-opening.component.html` |
| Stories (правится) | `projects/ui-kit-v2/src/lib/components/date-picker/stories/component/test-date-panel-opening.component.ts` |
| Stories (правится) | `projects/ui-kit-v2/src/lib/components/date-picker/stories/component/test-date-panel-matrix.component.html` |
| Stories (правится) | `projects/ui-kit-v2/src/lib/components/date-picker/stories/component/test-date-panel-matrix.component.ts` |
| Stories (правится) | `projects/ui-kit-v2/src/lib/components/date-range/stories/component/test-date-range-panel-matrix.component.html` |
| Stories (правится) | `projects/ui-kit-v2/src/lib/components/date-range/stories/component/test-date-range-panel-matrix.component.ts` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datepanelopening--bottom-sheet.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datepanelopening--bottom-sheet-without-today.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datepanelopening--bottom-sheet-date-time.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datepanelopening--bottom-sheet-time.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-datepanel--sheet.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-forms-daterangepanel--sheet.png` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/date-picker/Overview.mdx` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/date-range/Overview.mdx` |
| Plans (правится) | `docs/plans/sheet-actions-layout.md` |

## Что считается сделанным

- Четыре истории `DatePanelOpening` со шторкой: панель стоит в шторке с `applyOutside`, справка — в `sheetInfo`, «Применить» или «Готово» — в `sheetPrimary` на всю ширину подвала; шторка получает `unsaved` и `applyRequest`, кнопка и просьба шторки вызывают `apply()` панели, как у поля даты.
- Истории `DatePanel/Sheet` и `DateRangePanel/Sheet` показывают открытую шторку в рамке ширины телефона в обоих наборах: справка и главная кнопка в подвале, у периода «Сбросить» значком в шапке, как у полей.
- Снимки шести историй пересняты, другие снимки не сдвинулись; кадр историй `DatePanelOpening` захватывает подвал шторки, а не только панель.
- Живой замер на 375 и проверка «Применить» записаны в ход; владелец одобрил витрину словом, записанным в `approvals.md`.
- `Overview.mdx` поля даты говорит потребителю, который сам ставит панель в `rt-bottom-sheet`: нужен `applyOutside`, справка и главная кнопка — в подвал шторки; `Overview.mdx` поля периода называет новый вид истории `Sheet`.
- В плане эпика — строка RT-3808 в составе и точка H с признаком.
- Макеты Figma эта задача не трогает: кадры шторок эпика одобрены (RT-3747, RT-3812), и старого подвала в них нет.

## Этапы

### 1. Истории шторки панели даты

- **Steps:**
    1. Хозяин историй `DatePanelOpening` кладёт панель в шторку так же, как поле даты: `applyOutside`, справка в `sheetInfo`, «Применить» или «Готово» в `sheetPrimary`, `unsaved` и `applyRequest` у шторки, кнопка и просьба шторки вызывают `apply()`
       Check: `set -o pipefail; grep -oE "applyOutside|sheetInfo|sheetPrimary|\[unsaved\]|\(applyRequest\)|\.apply\(\)" projects/ui-kit-v2/src/lib/components/date-picker/stories/component/test-date-panel-opening.component.html | sort -u | wc -l | tr -d ' '` → = 6
- **Readiness sign:** в хозяине историй стоят все шесть привязок.
- **Verified by:** тот же вызов — «6».

### 2. «Раскладки шторки» панели даты и периода

- **Steps:**
    1. Случай `sheet` матрицы панели даты рисует открытую шторку в рамке ширины телефона: справка и главная кнопка в подвале
       Check: `set -o pipefail; grep -oE "rt-bottom-sheet|applyOutside|sheetInfo|sheetPrimary" projects/ui-kit-v2/src/lib/components/date-picker/stories/component/test-date-panel-matrix.component.html | sort -u | wc -l | tr -d ' '` → = 4
    2. Случай `sheet` матрицы периода рисует открытую шторку в рамке ширины телефона: «Сбросить» значком в шапке, справка и «Применить» в подвале
       Check: `set -o pipefail; grep -oE "rt-bottom-sheet|applyOutside|sheetAction|sheetInfo|sheetPrimary" projects/ui-kit-v2/src/lib/components/date-range/stories/component/test-date-range-panel-matrix.component.html | sort -u | wc -l | tr -d ' '` → = 5
- **Readiness sign:** в обеих матрицах стоит шторка с местами подвала, у периода ещё значок «Сбросить».
- **Verified by:** те же вызовы — «4» и «5».

### 3. Снимки, замер и показ владельцу

- **Steps:**
    1. Снимки шести историй пересняты, другие снимки не сдвинулись; кадр `DatePanelOpening` берёт шторку целиком
       Check: `set -o pipefail; git diff --name-only 35d774b8e -- projects/ui-kit-v2/.storybook/__snapshots__/ | sed -E 's|.*/||' | LC_ALL=C sort | paste -sd' ' -` → `molecules-forms-datepanel--sheet.png molecules-forms-datepanelopening--bottom-sheet-date-time.png molecules-forms-datepanelopening--bottom-sheet-time.png molecules-forms-datepanelopening--bottom-sheet-without-today.png molecules-forms-datepanelopening--bottom-sheet.png molecules-forms-daterangepanel--sheet.png`
    2. Живой замер на 375 записан в ход строкой на каждую из шести историй, с числами обоих наборов
       Check: `grep -c "^- Замер на 375:" docs/tasks/RT-3808-date-panel-sheet-stories/progress.md` → >= 6
    3. В `BottomSheet` «Применить», в `BottomSheetTime` «Готово» закрывают шторку, и кнопка истории показывает новое значение; записано в ход
       Check: `grep -c "шторка закрыта, кнопка показывает" docs/tasks/RT-3808-date-panel-sheet-stories/progress.md` → >= 2
    4. Владелец одобрил витрину, слово записано
       Check: `grep -c "Витрина:" docs/tasks/RT-3808-date-panel-sheet-stories/approvals.md` → = 1
- **Readiness sign:** шесть снимков пересняты и только они, замер в ходе, слово владельца в `approvals.md`.
- **Verified by:** `node tools/check-kit-approval.mjs` → exit 0.

### 4. Тексты

- **Steps:**
    1. `Overview.mdx` поля даты говорит, что панели в шторке нужен `applyOutside`, а справка и главная кнопка идут в подвал шторки
       Check: `grep -c "в подвал шторки" projects/ui-kit-v2/src/lib/components/date-picker/Overview.mdx` → >= 1
    2. `Overview.mdx` поля периода говорит, что история `Sheet` показывает открытую шторку со «Сбросить» в шапке
       Check: `grep -c "Сбросить» в шапке" projects/ui-kit-v2/src/lib/components/date-range/Overview.mdx` → >= 1
    3. В составе плана эпика — строка RT-3808
       Check: `grep -c "| RT-3808" docs/plans/sheet-actions-layout.md` → >= 1
    4. В «Точках» плана эпика — точка H (RT-3808) с признаком
       Check: `grep -c "H (RT-3808)" docs/plans/sheet-actions-layout.md` → = 1
- **Readiness sign:** `node tools/check-showcase-links.mjs` без расхождений.
- **Verified by:** `node tools/check-showcase-links.mjs` → exit 0.

## Чего эта работа не делает

- Компоненты кита — шторка, панель даты, панель периода, поля — не меняются; режим панели `sheet` без `applyOutside` остаётся, о нём говорит `Overview.mdx`.
- Истории поповера (`Popover`, `PopoverFromIconButton`) и остальные истории матриц панелей не меняются.
- Истории `Molecules/Forms/DateSheet` открывают сами поля и уже стоят по новой раскладке; шторки других полей кита — тоже (RT-3748); здесь они не трогаются.
- Макеты Figma не правятся: кадры шторок эпика одобрены и старого подвала не рисуют.
