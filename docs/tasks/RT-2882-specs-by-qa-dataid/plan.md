# Plan

**Task:** RT-2882 · **Branch:** RT-2882-specs-by-qa-dataid
**Spec:** `docs/specs/ui-kit-v2/side-menu/`
**Behaviour:** unchanged — карточка переводит тесты на `qa-dataid` и роли и дописывает недостающие; экраны, значения и сохранённое у людей остаются

## Points

- **A:** тесты выбора из списка, выпадающего списка, бокового меню, кнопки-значка и правки на месте ищут узлы по CSS-классу: 107 строк-селекторов и три поиска через `classList` в пяти каталогах; у избранного меню и строки подменю своих тестов нет
- **This task reaches:** правка раскладки этих компонентов не роняет их тесты, пока поведение прежнее; запись порядка избранного в настройки человека держит тест. Проверки вида по модификатору остаются, и переименование класса их роняет
- **Sign:** `bash tools/tests/spec-selectors-lint.test.sh` — линтер отвергает поиск по классу в каждом из пяти каталогов и пропускает законные строки; `pnpm exec eslint` по ним зелёный; тесты SC-UKV-2095…2102 зелёные; видит разработчик кита
- **Milestone G of the epic:** RT-2863, точка E плана `docs/plans/ui-kit-v2-foundations.md`
- **Metric:** нет: починено, чем тест находит узел; человек за экраном разницы не видит

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/side-menu/favorites/rt-side-menu-favorites.component.ts:RtSideMenuFavoritesComponent` — блок избранного, получает тест, код не правится; `projects/ui-kit-v2/src/lib/components/side-menu/sub-item/rt-side-menu-sub-item.component.ts:RtSideMenuSubItemComponent` — строка подменю, получает тест, правится её разметка |
| Dependencies | тесты → компонент и помощники `projects/ui-kit-v2/src/testing`; рабочий код тестов не импортирует; правило линтера знает только каталоги |
| Coupling | no code: в рабочем коде меняется разметка, импортов у неё нет |
| Patterns | no pattern: замена строк-селекторов и новые тесты, варьировать нечего |
| Terms | новых слов нет: `qa-dataid` и «роль» есть в правилах дерева |
| Input | от меню: раздел с избранным и без, поиск, настройки есть и нет, тяга строки; от человека: нажатие звезды, «убрать», заголовка, стрелка на ручке у края; отказ — переход, который роутер не выполнил. SC-UKV-2095, SC-UKV-2096, SC-UKV-2097, SC-UKV-2100, SC-UKV-2101, `projects/ui-kit-v2/src/lib/components/side-menu/favorites/rt-side-menu-favorites.component.spec.ts`; SC-UKV-2098, SC-UKV-2099, SC-UKV-2102, `projects/ui-kit-v2/src/lib/components/side-menu/sub-item/rt-side-menu-sub-item.component.spec.ts`. Строка теста для линтера: плохая отвергнута, хорошая принята, `tools/tests/spec-selectors-lint.test.sh` |
| Bounds | классы, стили, роли, подписи, входы, выходы и прежние `qa-dataid` не меняются; в разметку только добавляются атрибуты `qa-dataid`; ключи и записи настроек не трогаются; разметка соседей (`input`, `popover`, `multiselect`, `bottom-sheet`) не правится; прежние запреты линтера для этих файлов остаются |
| Priority | сохранность проверок выше краткости: каждая прежняя проверка остаётся, меняется только поиск узла |
| Budget | `projects/ui-kit-v2/src/lib/components/side-menu/favorites/rt-side-menu-favorites.component.spec.ts` up to 280 lines; `projects/ui-kit-v2/src/lib/components/side-menu/sub-item/rt-side-menu-sub-item.component.spec.ts` up to 200 lines; `tools/tests/spec-selectors-lint.test.sh` up to 90 lines; `eslint/ui-kit-v2.config.mjs` plus 60; `projects/ui-kit-v2/src/lib/components/select/rt-select.component.html` plus 14; new code files: 4; new dependencies: 0 |

Четвёртый файл — тест, отделённый от `rt-select.component.spec.ts`: там 499 строк при пределе 500.

## Чем ищется узел

- Роль, `aria-*`, тег (`rt-icon`, `mark`) или `qa-dataid`. Новый `qa-dataid` ставится, только когда ничего из этого нет.
- Новые: `select-label`, `select-readonly`, `select-option-label`, `select-toggle-space`, `select-clear-slot`, `select-clear-inline` (крестик внутри кнопки; имя `select-clear` занято крестиком рядом с ней); `dynamic-selector-foot`, `dynamic-selector-title`; `side-menu-rail-title`, `side-menu-rail-icon`, `side-menu-panel-body`, `side-menu-sub-item-title`, `side-menu-sub-item-icon`, `side-menu-sub-item-match`; `icon-button-indicator`; `inline-edit-chip`, `inline-edit-middle`, `inline-edit-head`, `inline-edit-tail`.
- Состояние ищется через ARIA: `aria-selected`, `aria-activedescendant`. Модификатор вида проверяется в `expect` у найденного узла; в `find` и `filter` класса нет.
- Чужие узлы: открытая панель поля — `select-panel` вне `popover-sheet`; открытая шторка — `popover-sheet` и её модификатор, «шторки нет или она закрыта» остаётся; панель слоя — потомок `OverlayContainer`, в котором лежит шторка; значок поля ввода — `rt-icon` внутри `select-filter`; `multiselect` — по его `qa-dataid`.
- Текст правила в собранном CSS (`rt-select.component.spec.ts:31`) — не поиск узла: тест остаётся, правило ищется регулярным выражением и обязано найтись.
- Отрицательная проверка по якорю стоит рядом с положительной по тому же якорю; «нет модификатора» проверяется у непустого набора.

## Файлы кита без смены вида

Добавляются только атрибуты `qa-dataid`; вид, роли и поведение прежние.

- `projects/ui-kit-v2/src/lib/components/select/rt-select.component.html`
- `projects/ui-kit-v2/src/lib/components/dynamic-selector/popup/rt-dynamic-selector-popup.component.html`, `projects/ui-kit-v2/src/lib/components/dynamic-selector/list/rt-dynamic-selector-list.component.html`
- `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu.component.html`, `projects/ui-kit-v2/src/lib/components/side-menu/sub-item/rt-side-menu-sub-item.component.html`
- `projects/ui-kit-v2/src/lib/components/icon-button/rt-icon-button.component.html`
- `projects/ui-kit-v2/src/lib/components/inline-edit/rt-inline-edit.component.html`

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/side-menu/scenarios.md`, `docs/specs/ui-kit-v2/scenarios.md` |
| Laws | `docs/constitution/verifiability.md` |
| Rules | `.claude/skills/ui-component-tests/`, `.claude/skills/component-structure/`, `.claude/skills/kit-approval/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/select/`, `projects/ui-kit-v2/src/lib/components/dynamic-selector/`, `projects/ui-kit-v2/src/lib/components/side-menu/`, `projects/ui-kit-v2/src/lib/components/icon-button/`, `projects/ui-kit-v2/src/lib/components/inline-edit/` |
| Tools (правится) | `eslint/ui-kit-v2.config.mjs`, `tools/tests/spec-selectors-lint.test.sh` |
| Thresholds | `tools/kit-weight-threshold.json`, `tools/ngdoctor-threshold.json` |
| Texts (правится) | `projects/ui-kit-v2/CHANGELOG.md` |

## What counts as done

- В тестах пяти каталогов нет поиска узла по классу; новый такой поиск отвергает линтер, прежние запреты линтера на месте (`--print-config` до и после).
- Прежние тесты на месте: 451 тест в 42 файлах, 424 вызова `it` и 995 вызовов `expect` — не меньше.
- У избранного меню и строки подменю есть свои тесты поведения; каждая сломанная ветка из сценариев их роняет, поломки записаны в ход.
- Снимки витрины затронутых историй не изменились, ключи сохранённых настроек прежние.
- Вес стартового набора записан в порог, прирост — только байты атрибутов; журнал кита называет новые якоря.
- Полный набор зелёный, ревью прочитано.

## Stages

### 1. Тесты ищут по `qa-dataid` и роли

- **Steps:**
    1. Запретить линтером поиск по классу в тестах пяти каталогов, проверить правило сценарием, перевести `icon-button` и `inline-edit`
       Check: `bash tools/tests/spec-selectors-lint.test.sh && pnpm exec eslint projects/ui-kit-v2/src/lib/components/icon-button projects/ui-kit-v2/src/lib/components/inline-edit` → exit 0
    2. Перевести тесты `select`, кроме шторки
       Check: `bash tools/tests/spec-selectors-lint.test.sh && grep -q 'qa-dataid="select-label"' projects/ui-kit-v2/src/lib/components/select/rt-select.component.html && pnpm exec eslint projects/ui-kit-v2/src/lib/components/select --ignore-pattern '**/rt-select-sheet.spec.ts'` → exit 0
    3. Перевести тесты `side-menu`
       Check: `bash tools/tests/spec-selectors-lint.test.sh && grep -q 'qa-dataid="side-menu-rail-title"' projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu.component.html && pnpm exec eslint projects/ui-kit-v2/src/lib/components/side-menu` → exit 0
    4. Перевести тесты `dynamic-selector`, кроме шторки
       Check: `bash tools/tests/spec-selectors-lint.test.sh && grep -q 'qa-dataid="dynamic-selector-title"' projects/ui-kit-v2/src/lib/components/dynamic-selector/list/rt-dynamic-selector-list.component.html && pnpm exec eslint projects/ui-kit-v2/src/lib/components/dynamic-selector --ignore-pattern '**/rt-dynamic-selector-sheet.spec.ts'` → exit 0
    5. Перевести тесты двух шторок
       Check: `bash tools/tests/spec-selectors-lint.test.sh && grep -q 'qa-dataid="dynamic-selector-foot"' projects/ui-kit-v2/src/lib/components/dynamic-selector/popup/rt-dynamic-selector-popup.component.html && pnpm exec eslint projects/ui-kit-v2/src/lib/components/select projects/ui-kit-v2/src/lib/components/dynamic-selector` → exit 0
- **Readiness sign:** линтер по пяти каталогам и тесты кита зелёные, счёт `it` и `expect` не меньше исходного
- **Verified by:** `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2` — «Tests: … passed» без «failed»

### 2. Недостающие тесты и тексты

- **Steps:**
    1. Написать тесты избранного меню SC-UKV-2095, SC-UKV-2096, SC-UKV-2097, SC-UKV-2100, SC-UKV-2101
       Check: `grep -q "SC-UKV-2095" projects/ui-kit-v2/src/lib/components/side-menu/favorites/rt-side-menu-favorites.component.spec.ts && grep -q "SC-UKV-2096" projects/ui-kit-v2/src/lib/components/side-menu/favorites/rt-side-menu-favorites.component.spec.ts && grep -q "SC-UKV-2097" projects/ui-kit-v2/src/lib/components/side-menu/favorites/rt-side-menu-favorites.component.spec.ts && grep -q "SC-UKV-2100" projects/ui-kit-v2/src/lib/components/side-menu/favorites/rt-side-menu-favorites.component.spec.ts && grep -q "SC-UKV-2101" projects/ui-kit-v2/src/lib/components/side-menu/favorites/rt-side-menu-favorites.component.spec.ts && pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testPathPatterns=rt-side-menu-favorites.component` → exit 0
    2. Написать тесты строки подменю SC-UKV-2098, SC-UKV-2099, SC-UKV-2102
       Check: `grep -q "SC-UKV-2098" projects/ui-kit-v2/src/lib/components/side-menu/sub-item/rt-side-menu-sub-item.component.spec.ts && grep -q "SC-UKV-2099" projects/ui-kit-v2/src/lib/components/side-menu/sub-item/rt-side-menu-sub-item.component.spec.ts && grep -q "SC-UKV-2102" projects/ui-kit-v2/src/lib/components/side-menu/sub-item/rt-side-menu-sub-item.component.spec.ts && pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testPathPatterns=rt-side-menu-sub-item.component` → exit 0
    3. Записать сценарии в спеку меню, строку в журнал кита и вес в порог
       Check: `grep -q "RT-2882" projects/ui-kit-v2/CHANGELOG.md && node tools/check-specs.mjs && pnpm run check:kit-weight` → exit 0
- **Readiness sign:** спека связана с тестами, снимки затронутых историй совпали с эталонами
- **Verified by:** `node tools/check-specs.mjs` и `node tools/visual-gate.mjs ui-kit-v2 --affected origin/RT-2863-ui-kit-v2-foundations` — код 0 у обеих

## Сценарии новых тестов

| Номер | Что держит |
| --- | --- |
| SC-UKV-2095 | нажатие заголовка блока пишет свёрнутость в `localStorage` под прежним ключом, во время поиска не пишет |
| SC-UKV-2096 | число строк в заголовке на экране стоит по входу меню |
| SC-UKV-2097 | без настроек меню и в поиске с выключенным показом блока нет |
| SC-UKV-2098 | «убрать» снимает строку, фокус уходит на следующую, у последней на предыдущую; единственная строка убирает блок |
| SC-UKV-2099 | звезда переключает избранное и ни перехода, ни нажатия строки не даёт |
| SC-UKV-2100 | тяга строки держит подменю, конец тяги и уничтожение блока отпускают; бросок за панель закрывает подменю |
| SC-UKV-2101 | бросок внутри блока и стрелка пишут новый порядок в `localStorage`, скрытый номер остаётся на месте; стрелка у края и бросок за блок ничего не пишут |
| SC-UKV-2102 | отказ перехода по строке уходит обработчику ошибок приложения |

## Порядок с соседями

- Эпик шторок RT-3746 правит `rt-select-sheet.spec.ts`, `rt-dynamic-selector-sheet.spec.ts` и разметку `select` и `dynamic-selector`, добавляет тест `rt-select-sheet-pick.spec.ts`. Сейчас с их веткой конфликтуют только пороги; тесты двух шторок переводятся последним шагом своим коммитом. Кто вливается вторым, переводит строки второго: линтер их назовёт.
- Номера SC-UKV-2095…2102 свободны во всех ветках; занявший их раньше оставляет их себе.
- Порог веса пересчитывает тот, кто вливается позже.

## What this work does not do

- Тест `rt-table-card-activation` уже есть и заново не пишется.
- Тесты остальных компонентов кита ищут по классам по-прежнему: карточка назвала пять каталогов.
- Рабочий код меню сам ищет строку и панель по классу (`FAVORITE_ROW`, `FAVORITE_BUTTON`, `SUB_MENU_PANEL`); его переименование роняет новые тесты законно, код не правится.
- Нажатие папки держит прежний тест меню, второй не пишется.
- RT-3084 — следующая задача эпика.
