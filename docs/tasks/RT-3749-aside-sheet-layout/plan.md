# Plan

**Task:** RT-3749 · **Branch:** RT-3749-aside-sheet-layout
**Draft:** `docs/specs/ui-kit-v2/proposed/aside-sheet-actions/spec.md`
**Behaviour:** changes

After it is written this file is not edited. A stage revision goes to `progress.md` as a decision
along the way.

## Points

- **A:** асайд в шторке телефона переносит последнюю кнопку `[asidePrimary]` в шапку справа залитой
  кнопкой `sm`; прочие кнопки подвала, «Удалить» с подписью в том числе, остаются в подвале шагом
  `sm`; «⋮» у асайда нет.
- **This task reaches:** на телефоне у асайда «Сохранить» стоит в подвале на всю ширину; кнопки
  подвала со значком — круглыми значками в шапке, не больше трёх, «Удалить» крайней справа; кнопки
  без значка и лишние значки — за «⋮» вторым экраном с подписями; «Сбросить» панели отборов
  инструментов — значком сброса. На планшете и шире асайд не меняется.
- **Sign:** истории асайда в витрине на ширине 375 совпадают по числам с кадрами 8736:1944,
  8736:1990, 8805:584, 8805:617, 8805:657, 8811:460, история отборов панели инструментов — с кадром 8636:3060 (`node tools/kit-match.mjs numbers`), владелец одобрил
  витрину — строка «Витрина» в `approvals.md`.
- **Milestone G of the epic:** все правки эпика RT-3746 влиты в главную ветку и готовы к выпуску кита.
- **Metric:** нет: новая раскладка шторки асайда, не правка правила или проверки.

## Decision

| Part         | What is chosen |
| ------------ | -------------- |
| Modules      | `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-actions.ts:rtAsideSheetActions` — раскладка кнопок подвала шторки по местам: главная, значки шапки (не больше трёх, опасная последней), второй экран «⋮»; `projects/ui-kit-v2/src/lib/components/aside/footer/rt-aside-footer.component.ts:RtAsideFooterComponent` — вид кнопок по месту, главная во всю ширину; `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts:RtAsideComponent` — переносит узлы кнопок в шапку и на второй экран, вход `sheetMoreTemplate`; `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet.ts:RtAsideSheet` — отдаёт шапке асайда `hasMore` и `openMore`, шаблон «Ещё» шторки равен null, когда за «⋮» ничего нет; `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header.component.ts:RtAsideHeaderComponent` — место значков и «⋮» своей шапки; `projects/ui-kit-v2/src/lib/components/button/rt-button.directive.ts:RtButtonDirective` — вид места «только значок»; `projects/ui-kit-v2/src/lib/components/toolbar/filters-panel/rt-toolbar-filters-panel.component.ts:RtToolbarFiltersPanelComponent` — значок сброса в шторке |
| Dependencies | асайд и подвал импортируют `rtAsideSheetActions`; раскладка импортирует только тип вида кнопки; подвал не импортирует ни асайд, ни шапку; кнопка не знает асайда |
| Coupling     | `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-actions.ts` исходящие 0 → 1; `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts` исходящие 15 → 15; `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet.ts` исходящие 1 → 1; `projects/ui-kit-v2/src/lib/components/aside/footer/rt-aside-footer.component.ts` исходящие 4 → 5; `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header.component.ts` исходящие 10 → 10; `projects/ui-kit-v2/src/lib/components/button/rt-button.directive.ts` исходящие 4 → 4; `projects/ui-kit-v2/src/lib/components/toolbar/filters-panel/rt-toolbar-filters-panel.component.ts` исходящие 6 → 7 |
| Patterns     | Pure Fabrication — `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-actions.ts:rtAsideSheetActions`: раскладка по местам — решение без DOM, его читают подвал (вид) и асайд (перенос); отброшено: правила в эффекте подвала — их не проверить без шторки. Перенос узла — `projects/ui-kit-v2/src/lib/components/aside/rt-aside-node-place.ts:RtAsideNodePlace`: кнопка в шапке — тот же узел с обработчиком, подсказкой и вопросом; отброшено: копия кнопки — теряет `rtConfirm` и подсказку |
| Terms        | «значок из подвала» — кнопка подвала, перенесённая в шапку шторки значком; «второй экран асайда» — экран «Ещё» шторки асайда с кнопками без значка; оба определяются в договорённости `aside-sheet-actions` |
| Input        | кнопки подвала: со значком и без, опасная, выключенная, ждущая, с подписью для скринридера, в слоте `[asideDismiss]` и `[asidePrimary]`, только закрывающая; одна, три, пять кнопок со значком; кнопка, добавленная и убранная при открытой шторке; панель без главной кнопки, без шапки кита, открытая из шторки; шаблон `sheetMoreTemplate` один и вместе с кнопками без значка; Escape и смахивание на втором экране; кнопка с `asideSheetPlace` `header`, `more`, `footer` и с чужим значением; красная кнопка без значка; ширина 375 и 600. Сценарии SC-UKV-1995…2022, 2024…2028, `aside/rt-aside-sheet-actions.spec.ts`, `aside/rt-aside-sheet-actions-place.spec.ts`, `button/rt-button-place-look.spec.ts`, `toolbar/filters-panel/rt-toolbar-filters-panel-sheet.spec.ts` |
| Bounds       | асайд от 481 точки не меняется; панель без шапки кита держит прочие кнопки в подвале, как сейчас (SC-UKV-1872), главная — на всю ширину; входы и выходы `rt-aside`, `rt-aside-header`, `rt-aside-footer` и `rtButton` остаются, добавляются только вход `sheetMoreTemplate` и признак кнопки `asideSheetPlace`; вопрос о несохранённом прежний |
| Priority     | надёжность нажатия выше краткости: в шапке стоит тот же узел кнопки, а не копия |
| Budget       | `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-actions.ts` до 90; `rt-aside.component.ts` до 490; `rt-aside-sheet.ts` плюс 15; `rt-aside-footer.component.ts` плюс 30; `rt-aside-header.component.ts` плюс 25; `rt-aside-header.component.html` плюс 15; `rt-aside.component.html` плюс 12; `rt-button.directive.ts` плюс 12; `rt-button.model.ts` плюс 4; `rt-toolbar-filters-panel.component.ts` плюс 8; `rt-aside-main-action.ts` удаляется; новых файлов кода: 1, новых зависимостей: 0 |

## Task footprint

| What             | Where                                                          |
| ---------------- | -------------------------------------------------------------- |
| Specs (правится) | `docs/specs/ui-kit-v2/proposed/aside-sheet-actions/`           |
| Specs (правится) | `docs/specs/ui-kit-v2/aside/phone-sheet/`                      |
| Specs (правится) | `docs/specs/ui-kit-v2/toolbar-filters/`                        |
| Specs (правится) | `docs/specs/ui-kit-v2/spec.md`                                 |
| Plans (правится) | `docs/plans/sheet-actions-layout.md`                           |
| Laws             | `docs/constitution/mockups.md`                                 |
| Rules            | `.claude/skills/kit-approval/`                                 |
| Code (правится)  | `projects/ui-kit-v2/src/lib/components/aside/`                 |
| Code (правится)  | `projects/ui-kit-v2/src/lib/components/button/`                |
| Code (правится)  | `projects/ui-kit-v2/src/lib/components/toolbar/` |
| Code (правится)  | `projects/ui-kit-v2/src/lib/components/table/settings-aside/` |
| Code (правится)  | `projects/ui-kit-v2/src/lib/components/data-list/settings/` |
| Code (правится)  | `tools/kit-weight-threshold.json`                              |

## What counts as done

- На телефоне у асайда главная кнопка стоит в подвале на всю ширину, у панели без шапки кита тоже; панель без главной кнопки — без
  подвала; кнопка «только закрыть» скрыта.
- Кнопки подвала со значком стоят в шапке круглыми значками вида «×», не больше трёх, красная
  кнопка со значком крайней справа; подпись кнопки — имя значка; нажатие, запрет и
  ожидание — те же, что у кнопки.
- Кнопки без значка и лишние значки — за «⋮» вторым экраном с подписями; нажатие делает действие и
  возвращает к первому экрану; второй экран следует за кнопками при открытой шторке.
- «Сбросить» панели отборов инструментов стоит в шторке значком сброса.
- От 481 точки асайд прежний; истории совпадают с кадрами по числам, владелец одобрил витрину,
  договорённость влита в спеку.

## Stages

### 1. Вид места «только значок» у кнопки

- **Steps:**
    1. `IButton.PlaceLook` получает `iconOnly` и значок по умолчанию; кнопка с ним рисует круглый значок вида «×», подпись уходит в имя для скринридера
       Check: `grep -c 'iconOnly' projects/ui-kit-v2/src/lib/components/button/rt-button.model.ts` → >= 1
    2. Тесты вида места: значок, имя из `aria-label` или подписи, спиннер ожидания, SC-UKV-1997, SC-UKV-2015, SC-UKV-2016
       Check: `set -o pipefail; grep -oE 'SC-UKV-(1997|2015|2016)' projects/ui-kit-v2/src/lib/components/button/rt-button-place-look.spec.ts | sort -u | wc -l` → = 3
    3. Тесты вида места проходят
       Check: `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --passWithNoTests=false --testFile=src/lib/components/button/rt-button-place-look.spec.ts` → exit 0
- **Readiness sign:** кнопка с видом места «только значок» стоит кругом 40 × 40 без подписи и с именем.
- **Verified by:** `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --testFile=src/lib/components/button` — exit 0.

### 2. Раскладка кнопок подвала по местам

- **Steps:**
    1. `rtAsideSheetActions` делит кнопки подвала: главная, значки шапки по порядку подвала с опасной последней и пределом три, второй экран
       Check: `grep -c 'export function rtAsideSheetActions' projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-actions.ts` → = 1
    2. Тесты раскладки: SC-UKV-1996, 2000, 2001, 2003, 2004, 2005, 2011, 2013, 2014
       Check: `set -o pipefail; grep -oE 'SC-UKV-(1996|2000|2001|2003|2004|2005|2011|2013|2014)' projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-actions.spec.ts | sort -u | wc -l` → = 9
    3. Тесты раскладки проходят
       Check: `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --passWithNoTests=false --testFile=src/lib/components/aside/rt-aside-sheet-actions.spec.ts` → exit 0
- **Readiness sign:** раскладка отвечает на каждый набор кнопок договорённости без DOM.
- **Verified by:** тест раскладки — exit 0.

### 3. Асайд ставит кнопки на места шторки

- **Steps:**
    1. Главная кнопка остаётся в подвале шторки на всю ширину, `RtAsideMainAction` удалён; панель без главной кнопки — без подвала
       Check: `test ! -e projects/ui-kit-v2/src/lib/components/aside/rt-aside-main-action.ts` → exit 0
    2. Узлы значков переносятся в место шапки, кнопки второго экрана — на второй экран под шаблоном `sheetMoreTemplate`; `RtAsideSheet` отдаёт шапке асайда `hasMore` и `openMore`, шаблон «Ещё» — null, когда за «⋮» ничего нет
       Check: `grep -c 'openMore' projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header.component.html` → >= 1
    3. Нажатие на втором экране делает действие и возвращает к первому; Escape, шеврон и смахивание возвращают к первому без вопроса о несохранённом; порядок шапки и «Удалить» справа — по DOM шапки; места следуют за кнопками при открытой шторке; панель из шторки — свой второй экран; место, назначенное `asideSheetPlace` (`header`, `more`, `footer` на всю ширину над главной), и его смена при открытой шторке
       Check: `set -o pipefail; grep -oE 'SC-UKV-(1995|1998|1999|2000|2002|2003|2004|2005|2006|2007|2008|2009|2010|2011|2017|2018|2019|2020|2021|2022|2024|2025|2026|2027|2028)' projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-actions-place.spec.ts | sort -u | wc -l` → = 25
    4. Старые тесты шторки асайда переписаны по договорённости: SC-UKV-1806, 1808, 1809, 1810, 1812, 1813, 1836, 1837, 1861, 1863, 1865, 1866, 1872
       Check: `grep -rqE 'справа в шапке делает то же|левее главной кнопки|в шапке шторки пишется' projects/ui-kit-v2/src/lib/components/aside --include='*.spec.ts'` → exit 1
       Check: `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --passWithNoTests=false --testFile=src/lib/components/aside` → exit 0
    5. Тесты шторок настроек таблицы и списка переписаны по новой раскладке и проходят: SC-UKV-1808, 1809, 1836
       Check: `grep -rqE '«Сохранить» справа в шапке|левее «Сохранить»' projects/ui-kit-v2/src/lib/components/table/settings-aside projects/ui-kit-v2/src/lib/components/data-list/settings --include='*.spec.ts'` → exit 1
       Check: `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --passWithNoTests=false --testFile=src/lib/components/table/settings-aside` → exit 0
       Check: `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --passWithNoTests=false --testFile=src/lib/components/data-list/settings` → exit 0
- **Readiness sign:** в шторке телефона кнопки асайда стоят по договорённости, от 481 точки — как были.
- **Verified by:** тесты папки `aside` — exit 0.

### 4. Отборы панели инструментов

- **Steps:**
    1. «Сбросить» панели отборов получает `ico-reset` только в шторке, по кадру 8636:3060; SC-UKV-1092 переписан
       Check: `grep -c 'SC-UKV-2012' projects/ui-kit-v2/src/lib/components/toolbar/filters-panel/rt-toolbar-filters-panel-sheet.spec.ts` → >= 1
    2. Тесты папки отборов переписаны и проходят: SC-UKV-1092 больше не ждёт «Сбросить» в подвале, SC-UKV-1806 — «Применить» в шапке
       Check: `grep -rqE 'оставляет «Сбросить», а не «Закрыть»|«Применить» справа в ш' projects/ui-kit-v2/src/lib/components/toolbar --include='*.spec.ts'` → exit 1
       Check: `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --passWithNoTests=false --testFile=src/lib/components/toolbar` → exit 0
- **Readiness sign:** в шторке «Сбросить» — значок сброса с именем «Сбросить», от 481 точки — кнопка с подписью.
- **Verified by:** тесты папки `toolbar` — exit 0.

### 5. Витрина и одобрение

- **Steps:**
    1. Истории асайда-шторки: «Сохранить» в подвале, значки «Дублировать» и «Удалить», кнопки за «⋮», переполненная шапка, второй экран, свой шаблон «Ещё», кнопка приложения в подвале по `asideSheetPlace="footer"`
       Check: `grep -c 'export const' projects/ui-kit-v2/src/lib/components/aside/stories/aside-sheet.stories.ts` → >= 17
    2. В панели историй «Удалить» получает `ico-trash`, «Дублировать» — `ico-copy`, как в кадре 8736:1990
       Check: `grep -q ico-trash projects/ui-kit-v2/src/lib/components/aside/stories/component/test-rt-aside-sheet-panel.component.html && grep -q ico-copy projects/ui-kit-v2/src/lib/components/aside/stories/component/test-rt-aside-sheet-panel.component.html` → exit 0
    3. Пересняты снимки историй шторки ширины 375, они совпадают; снимки асайда шире не меняются
       Check: `set -o pipefail; git diff --name-only origin/RT-3746-sheet-actions-layout -- 'projects/ui-kit-v2/.storybook/__snapshots__/organisms-aside-asidesheet--*' | grep -cv 'sheet-in-sheet\|side-panel-at-600'` → >= 1
       Check: `set -o pipefail; git diff --exit-code --name-only origin/RT-3746-sheet-actions-layout -- 'projects/ui-kit-v2/.storybook/__snapshots__/organisms-aside-aside--*' 'projects/ui-kit-v2/.storybook/__snapshots__/organisms-aside-asidefooter--*' 'projects/ui-kit-v2/.storybook/__snapshots__/organisms-aside-asideheader--*' 'projects/ui-kit-v2/.storybook/__snapshots__/organisms-aside-asidesheet--side-panel-at-600*' | wc -l` → = 0
       Check: `node tools/visual-gate.mjs ui-kit-v2 --affected origin/RT-3746-sheet-actions-layout` → exit 0
    4. Файлы замера записаны ключами вида `<узел>.<элемент>.<свойство>`: узлы кадров 8736:1944, 8736:1990, 8805:584, 8805:617, 8805:657, 8811:460, 8636:3060 и стили тех же элементов в историях на ширине 375, место заголовка в переполненной шапке тоже
       Check: `node -e "const f=require('/private/tmp/claude-501/rt-3749-match/figma.json'),s=require('/private/tmp/claude-501/rt-3749-match/showcase.json');const ids=['8736:1944','8736:1990','8805:584','8805:617','8805:657','8811:460','8636:3060'];process.exit(ids.every(i=>Object.keys(f).some(k=>k.startsWith(i)))&&Object.keys(f).some(k=>k.startsWith('8805:617')&&/title/.test(k))&&Object.keys(f).every(k=>k in s)?0:1)"` → exit 0
    5. Замер историй против кадров
       Check: `node tools/kit-match.mjs numbers /private/tmp/claude-501/rt-3749-match/figma.json /private/tmp/claude-501/rt-3749-match/showcase.json` → exit 0
    6. Число совпадения записано
       Check: `grep -c '^- \*\*Совпадение:\*\*' docs/tasks/RT-3749-aside-sheet-layout/approvals.md` → = 1
    7. Владелец одобрил витрину
       Check: `grep -c '^- \*\*Витрина:\*\*' docs/tasks/RT-3749-aside-sheet-layout/approvals.md` → = 1
- **Readiness sign:** витрина совпадает с кадрами по числам и одобрена владельцем.
- **Verified by:** строка «Витрина» в `approvals.md`.

### 6. Тексты и вес кита

- **Steps:**
    1. Договорённость влита в поддомен `docs/specs/ui-kit-v2/aside/sheet-actions/`; оглавление спеки кита
       Check: `test ! -e docs/specs/ui-kit-v2/proposed/aside-sheet-actions -a -s docs/specs/ui-kit-v2/aside/sheet-actions/scenarios.md` → exit 0
       Check: `node tools/check-specs.mjs` → exit 0
    2. `aside/phone-sheet` и `toolbar-filters` поправлены по её решениям: главное действие больше не обещано в шапке
       Check: `grep -qE 'main action moves|left of the main action|the last one moves|on the right of the header, «Сбросить» in footer' docs/specs/ui-kit-v2/aside/phone-sheet/spec.md docs/specs/ui-kit-v2/aside/phone-sheet/scenarios.md docs/specs/ui-kit-v2/toolbar-filters/spec.md` → exit 1
    3. В плане эпика «Сбросить» значком и «Применить» в подвале отборов панели инструментов перенесены из пункта E в пункт D
       Check: `set -o pipefail; awk '/^- \*\*D \(RT-3749\)/{f=1} /^- \*\*E \(RT-3766\)/{f=0} f' docs/plans/sheet-actions-layout.md | grep -c 'инструментов'` → >= 1
    4. Пункт D плана эпика называет вход `sheetMoreTemplate`
       Check: `set -o pipefail; awk '/^- \*\*D \(RT-3749\)/{f=1} /^- \*\*E \(RT-3766\)/{f=0} f' docs/plans/sheet-actions-layout.md | grep -c 'sheetMoreTemplate'` → >= 1
    5. Пункт E остаётся и говорит только об отборах списка переписок; строка RT-3766 состава — тоже
       Check: `set -o pipefail; { awk '/^- \*\*E \(RT-3766\)/{f=1} /^- \*\*G /{f=0} f' docs/plans/sheet-actions-layout.md; grep -E '^\| 4 +\| RT-3766' docs/plans/sheet-actions-layout.md; } | grep -q 'инструментов'` → exit 1
       Check: `set -o pipefail; awk '/^- \*\*E \(RT-3766\)/{f=1} /^- \*\*G /{f=0} f' docs/plans/sheet-actions-layout.md | grep -c 'переписок'` → >= 1
    6. Описания папок асайда, подвала, шапки, кнопки и отборов; таблицы входов витрины сходятся с кодом; вход `sheetMoreTemplate` в описании асайда
       Check: `grep -c 'sheetMoreTemplate' projects/ui-kit-v2/src/lib/components/aside/Overview.mdx` → >= 1
       Check: `node tools/verify-ui-kit-v2-docs.cjs` → exit 0
    7. Порог веса кита переписан под новую раскладку
       Check: `grep -q '"total": 216871,' tools/kit-weight-threshold.json` → exit 1
       Check: `pnpm run check:kit-weight` → exit 0
- **Readiness sign:** тексты называют новую раскладку, черновика договорённости нет, вес кита сверен.
- **Verified by:** `node tools/check-specs.mjs; node tools/check-doc-paths.mjs` — exit 0.
