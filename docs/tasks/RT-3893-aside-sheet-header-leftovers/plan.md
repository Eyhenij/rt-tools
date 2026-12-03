# План

**Task:** RT-3893 · **Branch:** RT-3893-aside-sheet-header-leftovers
**Spec:** `docs/specs/ui-kit-v2/aside/sheet-actions/spec.md`
**Behaviour:** changes

## Точки

- **A:** на телефоне в шапке асайда-шторки меню кита «⋮» стоит без серого круга рядом с «×»; «Удалить», которую панель сама положила в шапку, стоит левее значков, перенесённых из подвала; страницы витрины о шторках местами описывают прежнюю раскладку.
- **Эта задача доводит до:** на ширине 375 меню, «Дублировать» и «Удалить» стоят в шапке серыми кругами 40 на 40 через 8 точек, «Удалить» крайняя справа; тексты витрины о шторках говорят то же, что показывают истории.
- **Признак:** история `Organisms/Aside/AsideSheet/HeaderActions` на 375 совпадает с кадром 8893:3533 по числам, владелец одобрил витрину словом в `approvals.md`.
- **Milestone G of the epic:** правки эпика влиты в главную ветку; эта задача снимает три невыполненных места из описания PR эпика #3809. После её слияния описание сверяется заново и правится.
- **Metric:** нет: правится вид кита, не правило.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/icon-button/rt-icon-button-place.ts:RT_ICON_BUTTON_PLACE` — токен компонента, который принимает вид места; `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.ts:setPlaceLook` — отдаёт вид места кнопке меню; `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header.component.ts:RtAsideHeaderComponent` — ставит вид и переносит «Удалить» слота в своё место правее значков из подвала |
| Dependencies | меню и шапка асайда импортируют токен из входа `icon-button`; шапка не импортирует меню, меню не импортирует асайд |
| Coupling | `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header.component.ts` outgoing 11 → 11; `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.ts` outgoing 7 → 7; `projects/ui-kit-v2/src/lib/components/icon-button/rt-icon-button-place.ts` outgoing 0 → 1 |
| Patterns | Dependency Inversion — `projects/ui-kit-v2/src/lib/components/icon-button/rt-icon-button-place.ts:RT_ICON_BUTTON_PLACE`, шапке нужен вид места, а не меню целиком; dropped: поиск меню прямо в шапке |
| Terms | новых нет: «вид места» уже объявлен у `setPlaceLook` значка, «опасное действие» — в спеке раскладки |
| Input | из разметки приложения: меню кита в слоте; `rt-icon-button` с видом `danger`; `rtButton` с темой `danger` и значком; `rtButton` без значка и неопасные значки — остаются на месте. SC-UKV-2108 и SC-UKV-2109, `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header-sheet-actions-look.spec.ts` |
| Bounds | входы меню, значка и шапки не меняются; вне шторки узлы стоят и выглядят как прежде; порядок кнопок подвала считает прежняя функция, опасная из подвала стоит левее опасной из слота |
| Priority | простота над общностью: токен несёт один метод, перенос узлов — готовый `RtAsideNodePlace` |
| Budget | `projects/ui-kit-v2/src/lib/components/icon-button/rt-icon-button-place.ts` up to 25 lines; `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.ts` plus 20; `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header.component.ts` plus 60; new code files: 3; new dependencies: 0 |

## След задачи

| What | Where |
| --- | --- |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/icon-button/rt-icon-button-place.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/icon-button/index.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.html` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header.component.html` |
| Tests (правится) | `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header-sheet-actions-look.spec.ts` |
| Stories (правится) | `projects/ui-kit-v2/src/lib/components/aside/stories/aside-sheet.stories.ts` |
| Stories (правится) | `projects/ui-kit-v2/src/lib/components/aside/stories/component/test-rt-aside-sheet-panel.component.html` |
| Stories (правится) | `projects/ui-kit-v2/src/lib/components/aside/stories/component/test-rt-aside-sheet-panel.component.ts` |
| Stories (правится) | `projects/ui-kit-v2/src/lib/components/multiselect/stories/multiselect-sheet.stories.ts` |
| Stories (правится) | `projects/ui-kit-v2/src/lib/components/service-block/stories/service-block-panel.stories.ts` |
| Stories (правится) | `projects/ui-kit-v2/src/lib/components/service-block/stories/component/test-service-block-panel-sheet.component.ts` |
| Stories (правится) | `projects/ui-kit-v2/src/showcase/story-window.ts` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-serviceblock-panel--phone.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/organisms-aside-asidesheet--header-actions.png` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/aside/header/CONTEXT.md` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/menu/CONTEXT.md` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/bottom-sheet/CONTEXT.md` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/aside/header/Overview.mdx` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/bottom-sheet/Overview.mdx` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/multiselect/Overview.mdx` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/page-header/Overview.mdx` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/toolbar/Overview.mdx` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/select/Overview.mdx` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/autocomplete/Overview.mdx` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/dynamic-selector/Overview.mdx` |
| Docs (правится) | `projects/ui-kit-v2/src/lib/components/popover/Overview.mdx` |
| Specs (правится) | `docs/specs/ui-kit-v2/aside/sheet-actions/spec.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/aside/sheet-actions/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/aside/sheet-actions/implementation.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/scenarios.md` |
| Weight (правится) | `tools/kit-weight-threshold.json` |
| Plans (правится) | `docs/plans/sheet-actions-layout.md` |

## Что считается сделанным

- В шторке меню кита в `[asideActions]` — серый круг 40 на 40, как «×»; вне шторки — прежний вид с размером `triggerSize`.
- «Удалить» из `[asideActions]` стоит крайней справа, правее перенесённых из подвала значков, и остаётся там, когда кнопки подвала сменились; фокус идёт в видимом порядке; вне шторки она стоит там, где её поставила панель.
- История `HeaderActions` показывает меню, «Дублировать» из подвала и «Удалить» слота; замер совпал с кадром 8893:3533, владелец одобрил витрину.
- История панели подключения службы на телефоне показывает её шторкой, как приложение; её макеты на 375 перерисованы.
- Тексты витрины и правила спеки описывают новую раскладку; другие снимки витрины не сдвинулись.
- В плане эпика стоят строка и точка RT-3893, а RT-3808 отмечена влитой.

## Этапы

### 1. Правила и сценарии

- **Steps:**
    1. В спеке раскладки записаны вид меню в шапке и место «Удалить» из слота, сценарии SC-UKV-2108 и SC-UKV-2109 заведены
       Check: `grep -cE "^### SC-UKV-210[89] " docs/specs/ui-kit-v2/aside/sheet-actions/scenarios.md` → = 2
- **Readiness sign:** оба сценария стоят в файле сценариев.
- **Verified by:** тот же вызов — «2».

### 2. Вид и порядок в шапке

- **Steps:**
    1. Меню кита в слоте шапки получает вид «×» в шторке и возвращает свой вид вне неё
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-aside-header-sheet-actions-look -t SC-UKV-2108 --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1` → `2 passed`
    2. «Удалить» из слота стоит крайней справа в шторке, остаётся там при смене кнопок подвала и возвращается на место вне неё
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-aside-header-sheet-actions-look -t SC-UKV-2109 --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1` → `3 passed`
- **Readiness sign:** пять тестов двух сценариев зелёные.
- **Verified by:** те же вызовы — «2 passed» и «3 passed».

### 3. Витрина

- **Steps:**
    1. История `HeaderActions` показывает шапку с меню, «Дублировать» и «Удалить», история `ServiceBlock/Panel/Phone` — панель подключения, открытую шторкой; сняты только их снимки, они лежат в индексе
       Check: `set -o pipefail; git diff --name-only c640d1629 -- projects/ui-kit-v2/.storybook/__snapshots__/ | sed -E 's|.*/||' | LC_ALL=C sort | paste -sd' ' -` → `molecules-serviceblock-panel--phone.png organisms-aside-asidesheet--header-actions.png`
    2. Телефонные макеты панели подключения перерисованы под шторку, владелец их одобрил
       Check: `grep -c "Макет:" docs/tasks/RT-3893-aside-sheet-header-leftovers/approvals.md` → = 2
    3. Замер обеих историй на 375 совпал с кадрами макета
       Check: `grep -c "Совпадение:" docs/tasks/RT-3893-aside-sheet-header-leftovers/approvals.md` → = 1
    4. Владелец одобрил витрину, слово записано
       Check: `grep -c "Витрина:" docs/tasks/RT-3893-aside-sheet-header-leftovers/approvals.md` → = 1
- **Readiness sign:** снимков два, замер и слова владельца записаны.
- **Verified by:** `node tools/check-kit-approval.mjs` → exit 0.

### 4. Тексты

- **Steps:**
    1. Описаний прежней раскладки шторки на витрине нет
       Check: `awk '/null. (→|—) подвала нет|RT-3748|через 8 главная кнопка|«Готово» стоит справа в|«Сбросить» в подвале шторки|шторке, без подвала|подвал «Выбрано: 2/{n++} END{print n+0}' $(git ls-files 'projects/ui-kit-v2/src/lib/components/*.mdx' 'projects/ui-kit-v2/src/lib/components/*CONTEXT.md' 'projects/ui-kit-v2/src/lib/components/*.stories.ts')` → = 0
    2. Страницы шапки асайда, выбора нескольких и панели инструментов называют главное действие в подвале
       Check: `awk '/подвале на всю ширину/{f[FILENAME]=1} END{n=0; for(i in f) n++; print n}' projects/ui-kit-v2/src/lib/components/aside/header/Overview.mdx projects/ui-kit-v2/src/lib/components/multiselect/Overview.mdx projects/ui-kit-v2/src/lib/components/toolbar/Overview.mdx` → = 3
    3. В составе плана эпика стоит RT-3893, RT-3808 отмечена влитой
       Check: `grep -cE "^\| (9 +\| RT-3808 .*влито|10 +\| RT-3893 )" docs/plans/sheet-actions-layout.md` → = 2
- **Readiness sign:** старых описаний нет, план эпика назвал задачу.
- **Verified by:** те же вызовы — «0», «3» и «2».

## Чего эта работа не делает

- Порядок значков в общей шторке `rt-bottom-sheet` не меняется: «Удалить» там ставит приложение.
- Значки внутри своих компонентов приложения шапка не видит, как и раньше; кнопка слота без значка остаётся с подписью.
- Список значков слота, который приложение меняет через `@for` при открытой шторке, держит ту же границу, что кнопки подвала.
- Вид панели шире 480 точек не меняется.
