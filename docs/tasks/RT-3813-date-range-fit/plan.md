# План

**Task:** RT-3813 · **Branch:** RT-3813-date-range-fit
**Spec:** `docs/specs/ui-kit-v2/date-range/spec.md`
**Behaviour:** changes

## Точки

- **A:** на окнах 481–1080 панель выбора периода (два месяца, 814 точек) прижата правым краем к полю и в окно не сдвигается; если правее поля дат стоят ещё поля, на окне 818 левая часть панели с подписью выбранных дат уходит за левый край окна (левый край −304).
- **Эта задача доводит до:** на окнах шире 600 панель периода целиком стоит в окне; там, где два месяца не помещаются (окна 601–859), всплывающая панель показывает один месяц, быстрые варианты — колонкой слева; сетки месяцев и лет не шире одного месяца; стрелки клавиатуры и «вперёд» считают показанный месяц; на окнах до 600 поле периода открывает шторку.
- **Признак:** тесты SC-UKV-2103…2107 зелёные; живой замер в витрине (история `FieldsToTheRight`: поле дат и два поля правее) на окнах 500, 600, 601, 818, 859, 861, 1024 и 1440, в виде кита и в материальном наборе:
  - на 500 и 600 — шторка; на остальных левый край панели не меньше 0, правый не больше ширины окна;
  - на 601, 818 и 859 — один месяц, на 861 и шире — два; ширина панели на 861 в обоих видах записана;
  - на 818 ширина сеток месяцев и лет (`date-range-months`, `date-range-years`) не больше ширины тела панели с одним месяцем;
  - на окне 1024×420 панель прокручивается (`scrollHeight > clientHeight`), нижний край не ниже окна;
  - на 818 стрелка вправо с последнего дня месяца перелистывает месяц, фокус виден на первом дне следующего;
  - открытие ставит фокус в панель, закрытие возвращает его на кнопку `date-range-open`.
  Числа — в ходе; витрина показана владельцу, его слово записано в ход до ревью.
- **Milestone G of the epic:** все правки эпика влиты в главную ветку и готовы к выпуску; задача входит в эпик словом владельца «добавь в эпик, только проверь что проблема реальна».
- **Metric:** нет: исправляется поведение компонента, не правило.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.ts:RtDateRangePanelComponent` — панель; получает вход `single`, `#shown` отдаёт один месяц при `sheet() \|\| single()`. `projects/ui-kit-v2/src/lib/components/date-range/rt-date-range.component.ts:RtDateRangeComponent` — поле; включает поповеру `rtPopoverFitViewport`, решает `single` и шторку по ширине окна |
| Dependencies | поле уже импортирует панель; ширина окна приходит в поле одним источником — `BreakpointObserver` из `@angular/cdk/layout`, тем же, на котором стоит `BreakpointsService`; панель новых импортов не берёт; поповер не знает о поле |
| Coupling | `projects/ui-kit-v2/src/lib/components/date-range/rt-date-range.component.ts` outgoing 12 → 12; `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.ts` outgoing 9 → 9; cycles none; imports past the entry none |
| Patterns | no pattern: один месяц — та же ветка `#shown`, что у шторки, сдвиг в окно — режим поповера `fitViewport`, который уже есть; dropped: прятать второй месяц стилем — стрелки и «вперёд» уводили бы в скрытый месяц; dropped: свой расчёт места в поповере — CDK `withPush` уже это делает; dropped: менять порог `BreakpointsService.phone` — он общий для всех шторок кита |
| Terms | один месяц (`single`) — панель показывает один месяц не в шторке; новых слов глоссария нет |
| Input | ширина окна из `BreakpointObserver`: `(max-width: 600px)` — шторка, `(max-width: 859.98px)` — один месяц; 1440 и 1024 — два месяца, 859, 818 и 601 — один, 600 и 500 — шторка; вход `sheet` false и `RT_POPOVER_SHEET` false оставляют поповер на любой ширине. SC-UKV-2103…2105, `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.spec.ts`; SC-UKV-2106, SC-UKV-2107, `projects/ui-kit-v2/src/lib/components/date-range/rt-date-range.component.spec.ts` |
| Bounds | входы и события поля и панели прежние; значение формы прежнее; порог шторки других компонентов (480) и `RT_POPOVER_SHEET` прежние; поповер других компонентов не трогается; новый вход панели `single` не экспортируется наружу кита |
| Priority | простота и надёжность: один путь для одного месяца, без стилевого прятания; один источник ширины окна |
| Budget | `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.ts` plus 6; `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.html` plus 2; `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.scss` plus 30; `projects/ui-kit-v2/src/lib/components/date-range/rt-date-range.component.ts` plus 16; `projects/ui-kit-v2/src/lib/components/date-range/rt-date-range.component.html` plus 2; `projects/ui-kit-v2/src/lib/components/date-range/rt-date-range.component.scss` plus 6; new code files: 0; new dependencies: 0 |

## След задачи

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/date-range/` |
| Specs (правится) | `docs/specs/ui-kit-v2/scenarios.md` |
| Plans (правится) | `docs/plans/sheet-actions-layout.md` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.html` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.scss` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/date-range/panel/rt-date-range-panel.component.spec.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/date-range/rt-date-range.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/date-range/rt-date-range.component.html` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/date-range/rt-date-range.component.scss` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/date-range/rt-date-range.component.spec.ts` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/date-range/rt-date-range-sheet-footer.spec.ts` |
| Stories (правится) | `projects/ui-kit-v2/src/lib/components/date-range/stories/date-range.stories.ts` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/date-range/CONTEXT.md` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/date-range/Overview.mdx` |

## Что считается сделанным

- На окнах шире 600 панель периода целиком в окне на 601, 818, 859, 861, 1024 и 1440 рядом с двумя полями правее; низкая панель прокручивается, а не уходит за нижний край.
- На окнах 601–859 всплывающая панель показывает один месяц, быстрые варианты колонкой слева; стрелка вправо с последнего дня месяца перелистывает месяц, «вперёд» гаснет по показанному месяцу.
- Сетки месяцев и лет в узкой панели не шире одного месяца.
- На окнах до 600 поле периода открывает шторку; у других полей кита порог шторки прежний.
- Спека поля: правило о двух месяцах получает исключение для узкого окна, правила о панели в окне и о шторке до 600; сценарии SC-UKV-2103…2107 закреплены тестами; история витрины с полями правее.
- В плане эпика RT-3813 стоит исключением в обеих строках «Чего эпик не делает», которые задача меняет: «вид на широком экране не меняется» и «порог шторки (480) прежний», — и точкой в «Точках».
- Владелец одобрил витрину словом, записанным в ход.

## Этапы

### 1. Один месяц в панели

- **Steps:**
    1. Панель показывает один месяц по входу `single`: стрелки, «вперёд» и сетки месяцев и лет считают его
       Check: `set -o pipefail; FORCE_COLOR=0 pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=date-range/panel/rt-date-range-panel.component.spec --maxWorkers=2 --output-style=stream 2>&1 | grep -a "Tests:"` → /17 passed, 17 total/
- **Readiness sign:** тесты панели зелёные, 17 из 17.
- **Verified by:** тот же вызов — «17 passed, 17 total».

### 2. Поле: панель в окне, один месяц и шторка по ширине окна

- **Steps:**
    1. Поле ставит поповеру `rtPopoverFitViewport`, панель прокручивается по высоте, `single` включается на окнах уже 860, шторка — на окнах до 600; тесты папки поля, что подменяли `BreakpointsService.phone`, подменяют ширину окна
       Check: `set -o pipefail; FORCE_COLOR=0 pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=lib/components/date-range/ --maxWorkers=2 --output-style=stream 2>&1 | grep -a "Tests:"` → /63 passed, 63 total/
    2. История витрины `FieldsToTheRight`: поле дат и два поля правее
       Check: `grep -c "FieldsToTheRight" projects/ui-kit-v2/src/lib/components/date-range/stories/date-range.stories.ts` → >= 1
- **Readiness sign:** тесты папки поля зелёные; живой замер признака в обоих видах записан в ход; владелец одобрил витрину словом, записанным в ход.
- **Verified by:** тесты папки — «63 passed, 63 total»; числа замера и слово владельца в ходе.

### 3. Тексты

- **Steps:**
    1. Сценарии SC-UKV-2103…2107 записаны в спеку поля, каждый своим номером
       Check: `set -o pipefail; grep -o "SC-UKV-210[3-7]" docs/specs/ui-kit-v2/date-range/scenarios.md | sort -u | wc -l` → = 5
    2. Правило о двух месяцах получает исключение для окон уже 860, правила панели в окне и шторки до 600 записаны в спеку поля
       Check: `grep -c "600" docs/specs/ui-kit-v2/date-range/spec.md` → >= 1
    3. Сводный список сценариев кита называет SC-UKV-2103…2107
       Check: `grep -c "SC-UKV-2103" docs/specs/ui-kit-v2/scenarios.md` → >= 1
    4. Порог шторки до 600 записан в `CONTEXT.md` и `Overview.mdx` поля
       Check: `grep -c "600" projects/ui-kit-v2/src/lib/components/date-range/CONTEXT.md` → >= 1
    5. В плане эпика обе строки «Чего эпик не делает», которые задача меняет, получают исключение для RT-3813
       Check: `grep -c "кроме RT-3813" docs/plans/sheet-actions-layout.md` → = 2
    6. В «Точках» плана эпика — точка RT-3813
       Check: `grep -c "(RT-3813):" docs/plans/sheet-actions-layout.md` → >= 1
- **Readiness sign:** `node tools/check-specs.mjs` без расхождений.
- **Verified by:** `node tools/check-specs.mjs` → exit 0.

## Чего эта работа не делает

- Порог шторки других полей кита и общий `BreakpointsService.phone` не меняются.
- Поповеры других компонентов не получают `fitViewport`.
- Поле с выключенной шторкой (вход `sheet` false или `RT_POPOVER_SHEET` false) на окнах уже 520 по-прежнему не помещает панель с одним месяцем; это записывается в спеку поля как известное ограничение.
