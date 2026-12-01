# Plan

**Task:** RT-2883 · **Branch:** RT-2883-core-without-component-models
**Spec:** `docs/specs/ui-kit-v2/shared-models/`
**Behaviour:** unchanged — карточка переносит типы между модулями кита; экраны, значения, сохранённое у людей и прежние имена остаются

## Points

- **A:** `core.ts` отдаёт шесть моделей из каталогов компонентов, и правка колонки таблицы меняет общую точку входа кита
- **This task reaches:** настройки кита, среда исполнения и общие типы не зависят от компонентов; `core` зависит от модели таблицы одной помеченной строкой и становится независимым, когда её снимут после выпуска; прежние импорты приложений работают
- **Sign:** `git grep` по `core.ts` не находит `components/`, тесты SC-UKV-2091…2093 и `typecheck` зелёные; видит разработчик кита
- **Milestone G of the epic:** RT-2863, точка D плана `docs/plans/ui-kit-v2-foundations.md`
- **Metric:** нет: починено направление импорта; человек за экраном разницы не видит

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/models/rt-button.model.ts:IButton` — типы кнопки; `projects/ui-kit-v2/src/lib/models/rt-input.model.ts:IRtInput` — типы поля ввода; `projects/ui-kit-v2/src/lib/models/rt-radius.model.ts:TRtRadius` — шкала скругления; `projects/ui-kit-v2/src/lib/models/rt-icon.model.ts:IRtIcon` — типы значка; `projects/ui-kit-v2/src/lib/models/rt-icon-names.ts:iconsName` — имена значков; `projects/ui-kit-v2/src/lib/models/rt-tooltip.model.ts:IRtTooltip` — сторона подсказки; `projects/ui-kit-v2/src/lib/models/rt-label-case.model.ts:TRtLabelCase` — регистр подписи; `projects/ui-kit-v2/src/lib/models/rt-preset.model.ts:TRtDataTableLook` — вид таблицы в настройках и класс набора; `projects/ui-kit-v2/src/lib/components/data-table-model/rt-data-table.model.ts:IRtDataTable` — описание колонки таблицы и её перечисления |
| Dependencies | компоненты → `core` → `models`; `data-table` и `data-list` → `data-table-model`; `core` → `data-table-model` одной устаревшей строкой до её снятия; `models` и `data-table-model` не импортируют ни `core`, ни компоненты |
| Coupling | `projects/ui-kit-v2/src/lib/core.ts` outgoing 14 → 10; `projects/ui-kit-v2/src/lib/config/rt-kit-config.model.ts` outgoing 8 → 2; `projects/ui-kit-v2/src/lib/platform/notification.model.ts` outgoing 2 → 2; `projects/ui-kit-v2/src/lib/models/` outgoing 0 → 0; `projects/ui-kit-v2/src/lib/components/data-table-model/` outgoing 0 → 1; `projects/ui-kit-v2/src/lib/components/data-table/index.ts` outgoing 13 → 14; `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector.model.ts` outgoing 0 → 1; `projects/ui-kit-v2/src/lib/components/data-list/rt-data-list-settings.logic.ts` outgoing 3 → 3; `projects/ui-kit-v2/src/lib/components/data-list/rt-data-list.component.ts` outgoing 16 → 17; `projects/ui-kit-v2/src/lib/components/data-list/settings/rt-data-list-settings-aside.component.ts` outgoing 9 → 10; `projects/ui-kit-v2/src/lib/components/data-table/cell/rt-data-table-cell.component.ts` outgoing 9 → 10; `projects/ui-kit-v2/src/lib/components/data-table/filter-cell/rt-data-table-filter-cell.component.ts` outgoing 11 → 12; `projects/ui-kit-v2/src/lib/components/data-table/header-cell/rt-data-table-header-cell.component.ts` outgoing 8 → 9; `projects/ui-kit-v2/src/lib/components/data-table/rt-data-table-cell.logic.ts` outgoing 3 → 4; `projects/ui-kit-v2/src/lib/components/data-table/rt-data-table-config.service.ts` outgoing 3 → 4; `projects/ui-kit-v2/src/lib/components/data-table/rt-data-table-icon.directive.ts` outgoing 1 → 1; `projects/ui-kit-v2/src/lib/components/data-table/rt-data-table.component.ts` outgoing 14 → 15; cycles none; imports past an entry none |
| Patterns | Indirection — `projects/ui-kit-v2/src/lib/components/data-table-model/rt-data-table.model.ts:IRtDataTable`, `core` и `data-table` нужны одни и те же имена, а брать их друг у друга значит круг; dropped: копия имён в `core`, жетон набора раздвоился бы. Protected Variations — `projects/ui-kit-v2/src/lib/models/rt-preset.model.ts:TRtDataTableLook`, настройкам нужно одно значение, а не описание колонок; dropped: импорт модели таблицы в настройки |
| Terms | новых слов нет: «точка входа» и «модель» в спеках кита уже есть |
| Input | от приложения: имя из корня, из `core`, из `data-table`, из `data-table-model`; жетон, поставленный списком и прочитанный таблицей; новый импорт из каталога компонента в общем модуле — отказ; типы тест берёт строками `import type`, их держит `typecheck`. SC-UKV-2091, SC-UKV-2092, SC-UKV-2093, `projects/ui-kit-v2/src/lib/models/rt-shared-models.spec.ts` |
| Bounds | каждое прежнее имя корня и `core` остаётся, перечисления и жетон те же объекты; ключи сохранённых настроек, шаблоны, стили и значения по умолчанию не меняются; вид кита не меняется |
| Priority | сохранность прежних импортов приложений выше краткости: старая строка обязана собираться |
| Budget | `projects/ui-kit-v2/src/lib/models/rt-shared-models.spec.ts` up to 140 lines; `projects/ui-kit-v2/src/lib/models/index.ts` up to 12 lines; `projects/ui-kit-v2/src/lib/models/rt-icon-names.ts` up to 385 lines; `projects/ui-kit-v2/src/lib/models/rt-preset.model.ts` up to 20 lines; `projects/ui-kit-v2/src/lib/models/rt-label-case.model.ts` up to 6 lines; `projects/ui-kit-v2/src/lib/components/data-table-model/rt-data-table.model.ts` up to 170 lines; `projects/ui-kit-v2/src/lib/core.ts` plus 12; `projects/ui-kit-v2/src/public-api.ts` plus 12; new code files: 12; new dependencies: 0 |

## Файлы кита без смены вида

Правится только место объявления типа и строка импорта; шаблон, стили и значения прежние.

- `projects/ui-kit-v2/src/lib/core.ts`, `projects/ui-kit-v2/src/public-api.ts`, `projects/ui-kit-v2/src/lib/config/rt-kit-config.model.ts`, `projects/ui-kit-v2/src/lib/platform/notification.model.ts`
- файлы каталога `projects/ui-kit-v2/src/lib/models/` и прежние места этих файлов: `components/button/rt-button.model.ts`, `components/input/rt-input.model.ts`, `components/radius/rt-radius.model.ts`, `components/icon/rt-icon.model.ts`, `components/icon/rt-icon-names.ts`, `components/tooltip/rt-tooltip.model.ts`, `components/data-table/rt-data-table.model.ts`
- `projects/ui-kit-v2/src/lib/components/data-table-model/rt-data-table.model.ts`
- `projects/ui-kit-v2/src/lib/components/tooltip/rt-tooltip.directive.ts`, `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector.model.ts`
- `projects/ui-kit-v2/src/lib/components/data-list/rt-data-list.component.ts`, `projects/ui-kit-v2/src/lib/components/data-list/settings/rt-data-list-settings-aside.component.ts`
- `projects/ui-kit-v2/src/lib/components/data-table/cell/rt-data-table-cell.component.ts`, `projects/ui-kit-v2/src/lib/components/data-table/filter-cell/rt-data-table-filter-cell.component.ts`, `projects/ui-kit-v2/src/lib/components/data-table/header-cell/rt-data-table-header-cell.component.ts`, `projects/ui-kit-v2/src/lib/components/data-table/rt-data-table-icon.directive.ts`, `projects/ui-kit-v2/src/lib/components/data-table/rt-data-table.component.ts`

Не считаются видом, но правятся: `rt-tooltip.logic.ts`, `rt-data-table-cell.logic.ts`, `rt-data-list-settings.logic.ts`, `rt-data-table-config.service.ts`, `index.ts` подсказки, таблицы и её модели, тесты и истории.

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/shared-models/`, `docs/specs/ui-kit-v2/spec.md`, `docs/specs/ui-kit-v2/scenarios.md`, `docs/specs/ui-kit-v2/input/implementation.md`, `docs/specs/ui-kit-v2/radius-scale/implementation.md`, `docs/specs/ui-kit-v2/table-full-port/implementation.md`, `docs/specs/ui-kit-v2/table-material-theme/implementation.md` |
| Laws | `docs/constitution/code-structure.md`, `docs/constitution/verifiability.md` |
| Rules | `.claude/skills/typescript-conventions/`, `.claude/skills/kit-approval/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/models/`, `projects/ui-kit-v2/src/lib/components/data-table-model/`, `projects/ui-kit-v2/data-table-model/ng-package.json`, `projects/ui-kit-v2/src/lib/core.ts`, `projects/ui-kit-v2/src/lib/config/rt-kit-config.model.ts`, `projects/ui-kit-v2/src/lib/platform/notification.model.ts`, `projects/ui-kit-v2/src/lib/components/data-table/`, `projects/ui-kit-v2/src/lib/components/data-list/`, `projects/ui-kit-v2/src/lib/components/tooltip/`, `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector.model.ts`, `projects/ui-kit-v2/src/public-api.ts` |
| Tools (правится) | `tools/check-icon-map.mjs`, `tools/tests/check-icon-map.test.sh`, `tools/kit-coverage-allowlist.json`, `tools/preset-stories-allowlist.json`, `.claude/rt-kit/push-inputs.json` |
| Texts (правится) | `projects/ui-kit-v2/README.md`, `projects/ui-kit-v2/CHANGELOG.md`, `projects/ui-kit-v2/src/lib/components/icon/CONTEXT.md`, `projects/ui-kit-v2/src/lib/components/icon/Overview.mdx` |
| Thresholds | `tools/kit-weight-threshold.json`, `tools/ngdoctor-threshold.json` |

## What counts as done

- `core.ts`, настройки, среда исполнения и `models` не импортируют файлов из каталогов компонентов.
- Каждое имя, которое отдавали корень и `core`, отдаётся по-прежнему; перечисления и жетон из всех входов — один объект.
- Каждое имя модели таблицы в `core` помечено `@deprecated`, таблица «откуда → куда» стоит в README, журнал кита её называет. Доходит ли пометка до собранного пакета, измерено.
- Карточка снятия устаревшей строки заведена в этом же эпике.
- Снимки витрины таблицы и списка не изменились, ключи сохранённых настроек прежние.
- Полный набор зелёный, ревью прочитано.

## Stages

### 1. Типы переезжают

- **Steps:**
    1. Закрепить тестом SC-UKV-2091 имена, которые отдают корень и `core` до правки
       Check: `grep -q "SC-UKV-2091" projects/ui-kit-v2/src/lib/models/rt-shared-models.spec.ts && pnpm exec nx run @rt-tools/ui-kit-v2:typecheck` → exit 0
    2. Перенести общие типы в `models`, настройки и среда исполнения берут их оттуда
       Check: `test -f projects/ui-kit-v2/src/lib/models/rt-icon-names.ts && ! grep -rqE "from '(\.\./)+components/" projects/ui-kit-v2/src/lib --include='*.ts' --exclude-dir=components --exclude='*.spec.ts' && node tools/check-icon-map.mjs && bash tools/tests/check-icon-map.test.sh` → exit 0
    3. Вынести модель таблицы в `data-table-model`, перевести на неё таблицу и список, в `core` оставить имена с пометкой `@deprecated`
       Check: `grep -q "@deprecated" projects/ui-kit-v2/src/lib/core.ts && ! grep -q "components/" projects/ui-kit-v2/src/lib/core.ts && node tools/check-kit-coverage.mjs && node tools/check-preset-stories.mjs` → exit 0
    4. Написать тесты SC-UKV-2092 и SC-UKV-2093: одни и те же объекты из всех входов, общий модуль без импортов из компонентов
       Check: `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testPathPatterns=rt-shared-models && grep -q "SC-UKV-2093" projects/ui-kit-v2/src/lib/models/rt-shared-models.spec.ts && pnpm exec nx run @rt-tools/ui-kit-v2:typecheck` → exit 0
- **Readiness sign:** тесты кита и сборка пакета зелёные, тесты таблицы и списка правлены только в строках импорта
- **Verified by:** `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2` — «Tests: … passed» без «failed»

### 2. Тексты и сверка

- **Steps:**
    1. Описать модели спекой `shared-models`, поправить привязки соседних спек, README, журнал и тексты значка
       Check: `grep -q "RT-2883" projects/ui-kit-v2/CHANGELOG.md && grep -q "data-table-model" projects/ui-kit-v2/README.md && node tools/check-specs.mjs` → exit 0
    2. Собрать пакет и сверить: у `core` и `data-table` в объявлениях одни имена, вес стартового набора записан
       Check: `pnpm run check:kit-weight && test -f dist/ui-kit-v2/types/rt-tools-ui-kit-v2-data-table-model.d.ts` → exit 0
- **Readiness sign:** спека связана с кодом, снимки таблицы, списка и подсказки совпали с эталонами, полный список имён корня и `core` до правки входит в список после неё
- **Verified by:** `node tools/check-specs.mjs` и `node tools/visual-gate.mjs ui-kit-v2 --affected origin/RT-2863-ui-kit-v2-foundations` — код 0 у обеих

## Порядок с соседями

- Эпик шторок RT-3746 добавляет поле в `components/button/rt-button.model.ts` и новый тест рядом. Кто вливается вторым, переносит поле в `models/rt-button.model.ts`, правит импорт теста и гоняет `typecheck`.
- Карточки таблицы RT-3705 стоят на паузе; здесь у таблицы меняются только импорты.
- Порог веса пересчитывает тот, кто вливается позже.

## What this work does not do

- Снятие устаревшей строки в `core` — отдельная карточка эпика, после выпуска кита с пометкой. Там же решается, остаётся ли `data-table-model` отдельной точкой входа.
- Кнопка, поле ввода, скругление и значок остаются в `core` без пометки: их берут настройки кита и несколько компонентов, хотя карточка назвала модель кнопки компонентной.
- Зачёркнутое имя в редакторе приложения не обещано: у `RtDynamicSelectorListComponent` сборка пакета пометку потеряла. Если потеряет и здесь, предупреждение несут README и журнал.
- Выпуск кита — ручной шаг владельца после слияния эпика.
- Остальные задачи эпика RT-2863: RT-2882, RT-3084.
