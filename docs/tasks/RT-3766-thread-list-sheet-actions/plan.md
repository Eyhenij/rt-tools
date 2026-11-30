# Plan

**Task:** RT-3766 · **Branch:** RT-3766-thread-list-sheet-actions
**Draft:** `docs/specs/ui-kit-v2/proposed/thread-list-sheet-actions/spec.md`
**Behaviour:** changes

After it is written this file is not edited. A stage revision goes to `progress.md` as a decision
along the way.

## Points

- **A:** на телефоне кнопка отборов списка переписок открывает шторку без кнопок: выбор состояния
  сразу перечитывает список, «Применить» и «Сбросить» нет, перед закрытием шторка ничего не
  спрашивает; в админке отказ чтения списка не показан, повтора нет.
- **This task reaches:** в шторке отборов касание только отмечает, «Применить» на всю ширину подвала
  пишет и закрывает, «Сбросить» — круглый значок шапки, снимает отметки без записи; закрытие с
  отметкой спрашивает; точка на кнопке горит по применённым отборам и выключается входом. В разделе
  чата админки состояние сужает список только по «Применить», точка горит по состоянию, отказ чтения
  показан с повтором. Шире 480 точек и с выключенной шторкой — как было.
- **Sign:** история шторки отборов списка переписок в витрине на ширине 375 совпадает по числам с
  кадром 8816:2823 (`node tools/kit-match.mjs numbers`), владелец одобрил витрину — строка «Витрина» в
  `approvals.md`; сквозной тест раздела чата на телефоне зелёный; снимки витрины шире 480 не
  изменились (`node tools/visual-gate.mjs ui-kit-v2 --affected` — exit 0).
- **Milestone G of the epic:** все правки эпика RT-3746 влиты в главную ветку и готовы к выпуску кита.
- **Metric:** нет: новая раскладка шторки отборов, не правка правила или проверки.

## Decision

| Part         | What is chosen |
| ------------ | -------------- |
| Modules      | `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list-filters-sheet.ts:RtThreadListFiltersSheet` — отметки шторки отборов: точка отсчёта значений полей, отметка, новая точка после сброса и после смены применённых снаружи, одна запись на «Применить»; `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts:RtThreadListComponent` — входы `filtersChanged` и `filtersIndicator`, выходы `filtersApply`, `filtersReset`, `filtersDiscard`, места шторки (подвал «Применить», значок сброса), вопрос по отметке, запись по правке в панели у кнопки; `libs/message-bus-admin/chat/feature/panel/src/lib/admin-chat-panel.component.ts:AdminChatPanelComponent` — состояние в полях отдельно от применённого, точка по состоянию, отказ чтения с повтором; `libs/message-bus-admin/chat/ui/src/lib/state-filter/admin-chat-state-filter.component.ts:AdminChatStateFilterComponent` — выбор пишет одним касанием в своей шторке |
| Dependencies | список импортирует отметки; отметки импортируют только помощники значений полей ядра кита; админка знает список только через публичный вход кита; отбор состояния не знает панели |
| Coupling     | `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list-filters-sheet.ts` исходящие 0 → 1; `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts` исходящие 13 → 14; `libs/message-bus-admin/chat/feature/panel/src/lib/admin-chat-panel.component.ts` исходящие 8 → 8; `libs/message-bus-admin/chat/ui/src/lib/state-filter/admin-chat-state-filter.component.ts` исходящие 3 → 3 |
| Patterns     | Information Expert — `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list-filters-sheet.ts:RtThreadListFiltersSheet`: отметку решает тот, кто держит точку отсчёта, и тест читает её без шторки; отброшено: поля и эффекты в компоненте списка — он вырос бы за 400 строк и смешал бы раскладку с отметками. Приём отборов страницы — `projects/ui-kit-v2/src/lib/components/page-header/bar/rt-page-bar.component.ts:RtPageBarComponent`: сверка `rtFieldValues`, вход `filtersChanged`, сброс как новая точка отсчёта — две шторки отборов кита ведут себя одинаково; отброшено: свой способ узнавать правку, а также перевод отборов страницы и асайда отборов на новый класс в этой задаче — он трогал бы влитые RT-3748 и RT-3749, поэтому новый класс не знает списка, а перевод — задача после эпика |
| Terms        | «отметка», «точка отсчёта», «применённые отборы», «индикатор» — по договорённости `thread-list-sheet-actions` |
| Input        | поля шторки: поле кита и поле браузера, правка и возврат к точке отсчёта, правка, которой в полях не видно (`filtersChanged`); «Применить» с отметкой и без, двойное нажатие; сброс при применённых и без них; закрытие крестиком, подложкой, смахиванием, Escape и по слову приложения; смена применённых снаружи при открытой шторке; Escape над шторкой выбора; панель шире 480, `sheet=false`, `RT_POPOVER_SHEET=false`, смена ширины при открытой шторке; два списка на странице; потребитель, пишущий сразу; отказ чтения в админке на телефоне и шире. Сценарии SC-UKV-2032…2059, `thread-list/rt-thread-list-filters-sheet.spec.ts`, `thread-list/rt-thread-list-sheet-actions.spec.ts`, `apps/message-bus-admin-e2e/src/chat-filters-sheet.narrow.spec.ts`, `apps/message-bus-admin-e2e/src/chat-section.spec.ts` |
| Bounds       | панель у кнопки шире 480 и с выключенной шторкой пишет правку сразу, как было; входы и выходы списка остаются, добавляются два входа и три выхода; отбор сайта остаётся в месте поиска; вопрос о несохранённом прежний; новых ключей словаря нет |
| Priority     | надёжность записи выше краткости: отметка решается сверкой значений, а не счётом событий, и «Применить» пишет один раз |
| Budget       | `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list-filters-sheet.ts` до 110; `rt-thread-list.component.ts` до 370; `rt-thread-list.component.html` плюс 30; `admin-chat-panel.component.ts` плюс 30; `admin-chat-panel.component.html` плюс 10; `admin-chat-state-filter.component.html` плюс 1; новых файлов кода: 1, новых зависимостей: 0 |

## Task footprint

| What             | Where                                                          |
| ---------------- | -------------------------------------------------------------- |
| Specs (правится) | `docs/specs/ui-kit-v2/proposed/thread-list-sheet-actions/`     |
| Specs (правится) | `docs/specs/ui-kit-v2/spec.md`                                 |
| Specs (правится) | `docs/specs/chat/operator-panel/spec.md`                       |
| Plans (правится) | `docs/plans/sheet-actions-layout.md`                           |
| Laws             | `docs/constitution/mockups.md`                                 |
| Rules            | `.claude/skills/kit-approval/`                                 |
| Code (правится)  | `projects/ui-kit-v2/src/lib/components/thread-list/`           |
| Code (правится)  | `libs/message-bus-admin/chat/feature/panel/`                   |
| Code (правится)  | `libs/message-bus-admin/chat/ui/`                              |
| Code (правится)  | `apps/message-bus-admin-e2e/src/`                              |
| Code (правится)  | `projects/ui-kit-v2/.storybook/__snapshots__/`                 |
| Code (правится)  | `tools/kit-weight-threshold.json`                              |

## What counts as done

- В шторке отборов списка переписок «Применить» стоит в подвале на всю ширину, «Сбросить» —
  круглым значком справа в шапке, «⋮» и справки нет.
- Касание только отмечает; «Применить» пишет один раз и закрывает, фокус возвращается к кнопке;
  сброс снимает отметки без записи и выключается, когда сбрасывать нечего.
- Закрытие с отметкой спрашивает; «Не применять», закрытие после сброса и закрытие по слову
  приложения сообщают об отказе от отметок; точка горит по применённым отборам, вход её выключает.
- У двух списков на странице свои отметки; место шторки берётся при открытии.
- Журнал выпуска кита называет смену поведения и перенос записи для потребителя.
- Шире 480 и с выключенной шторкой панель у кнопки пишет правку сразу, как было.
- В админке состояние сужает список только по «Применить», точка горит по состоянию, отказ чтения
  показан с повтором; история совпадает с кадром по числам, владелец одобрил витрину, договорённость
  влита в спеку.

## Stages

### 1. Отметки шторки отборов

- **Steps:**
    1. `RtThreadListFiltersSheet` держит точку отсчёта значений полей, отметку, новую точку после сброса и после смены применённых снаружи, одну запись на «Применить»
       Check: `grep -c 'export class RtThreadListFiltersSheet' projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list-filters-sheet.ts` → = 1
    2. Тесты класса без шторки: правка и возврат, правка из `filtersChanged`, сброс как новая точка, смена применённых, вторая запись не проходит; номеров сценариев у них нет — сценарии проверяются через настоящую шторку на этапе 2
       Check: `set -o pipefail; grep -cE "^\s+it\(" projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list-filters-sheet.spec.ts` → >= 5
    3. Тесты отметок проходят
       Check: `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --passWithNoTests=false --testFile=src/lib/components/thread-list/rt-thread-list-filters-sheet.spec.ts` → exit 0
- **Readiness sign:** отметка, сброс и запись решаются без шторки.
- **Verified by:** тест отметок — exit 0.

### 2. Список ставит шторку отборов по новой раскладке

- **Steps:**
    1. Кнопка отборов отдаёт шторке «Применить» в подвал и значок `ico-reset` «Сбросить» в шапку, отметку — во вход вопроса; входы `filtersChanged`, `filtersIndicator`, выходы `filtersApply`, `filtersReset`, `filtersDiscard`
       Check: `grep -c 'filtersDiscard' projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts` → >= 1
    2. Панель у кнопки шире 480 и с выключенной шторкой сообщает `filtersApply` на каждую правку, без «Применить» и сброса
       Check: `grep -c 'onPanelEdit' projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.html` → >= 1
    3. Тесты шторки списка через настоящую шторку: SC-UKV-2032…2042, 2044…2053, 2056…2058
       Check: `set -o pipefail; grep -oE 'SC-UKV-(2032|2033|2034|2035|2036|2037|2038|2039|2040|2041|2042|2044|2045|2046|2047|2048|2049|2050|2051|2052|2053|2056|2057|2058)' projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list-sheet-actions.spec.ts | sort -u | wc -l` → = 24
    4. Тесты папки списка проходят
       Check: `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --passWithNoTests=false --testFile=src/lib/components/thread-list/rt-thread-list-sheet-actions.spec.ts` → exit 0
       Check: `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --passWithNoTests=false --testFile=src/lib/components/thread-list` → exit 0
- **Readiness sign:** на телефоне шторка отборов ведёт себя по договорённости, шире — как была.
- **Verified by:** тесты папки `thread-list` — exit 0.

### 3. Раздел чата админки

- **Steps:**
    1. Панель чата держит состояние в полях отдельно от применённого: «Применить» пишет, сброс очищает поле, отказ от отметок возвращает применённое; точка — по применённому состоянию, не по отметке
       Check: `grep -cE '\(filtersApply\)|\(filtersReset\)|\(filtersDiscard\)' libs/message-bus-admin/chat/feature/panel/src/lib/admin-chat-panel.component.html` → = 3
    2. Отбор состояния пишет одним касанием в своей шторке
       Check: `grep -c 'sheetTapApplies' libs/message-bus-admin/chat/ui/src/lib/state-filter/admin-chat-state-filter.component.html` → = 1
    3. Отказ чтения списка показан с повтором, повтор читает с тем же отбором
       Check: `grep -cE '\[error\]|\(retry\)' libs/message-bus-admin/chat/feature/panel/src/lib/admin-chat-panel.component.html` → = 2
    4. Сквозной тест раздела на телефоне: SC-UKV-2043, 2054, 2055, и у живого потребителя «Не применять» и закрытие после сброса — SC-UKV-2038, 2040
       Check: `set -o pipefail; grep -oE 'SC-UKV-(2038|2040|2043|2054|2055)' apps/message-bus-admin-e2e/src/chat-filters-sheet.narrow.spec.ts | sort -u | wc -l` → = 5
    5. Отказ первого чтения шире 480 с повтором: SC-UKV-2059; выбор состояния у кнопки пишет сразу, как было
       Check: `grep -c 'SC-UKV-2059' apps/message-bus-admin-e2e/src/chat-section.spec.ts` → = 1
    6. Сквозные тесты раздела чата проходят
       Check: `test -s apps/message-bus-admin-e2e/src/chat-filters-sheet.narrow.spec.ts` → exit 0
       Check: `bash ~/WebstormProjects/.local-tools/serve-guard.sh hold message-bus-admin -- pnpm exec nx run message-bus-admin-e2e:e2e --grep "раздел чата|SC-UKV-20(38|40|43|54|55|59)"` → exit 0
- **Readiness sign:** в админке на телефоне состояние сужает список только по «Применить».
- **Verified by:** сквозные тесты раздела чата — exit 0.

### 4. Витрина и одобрение

- **Steps:**
    1. История шторки отборов: настоящий выбор состояния с касанием, которое пишет, применённые отборы в хозяине; отметка, сброс, «Применить», вопрос и точка видны вживую
       Check: `grep -c 'sheetTapApplies' projects/ui-kit-v2/src/lib/components/thread-list/stories/component/test-thread-list-sheet.component.html` → >= 1
    2. Пересняты снимки историй шторки ширины 375, у истории чата с отборами тоже; снимки шире не меняются
       Check: `git diff --quiet origin/RT-3746-sheet-actions-layout -- 'projects/ui-kit-v2/.storybook/__snapshots__/organisms-chat-threadlistsheet--*'` → exit 1
       Check: `node tools/visual-gate.mjs ui-kit-v2 --affected origin/RT-3746-sheet-actions-layout` → exit 0
    3. Файлы замера записаны ключами `<узел>.<элемент>.<свойство>`: узел кадра 8816:2823 и стили тех же элементов в истории на ширине 375
       Check: `node -e "const f=require('/private/tmp/claude-501/rt-3766-match/figma.json'),s=require('/private/tmp/claude-501/rt-3766-match/showcase.json');process.exit(Object.keys(f).some(k=>k.startsWith('8816:2823'))&&Object.keys(f).every(k=>k in s)?0:1)"` → exit 0
    4. Замер истории против кадра
       Check: `node tools/kit-match.mjs numbers /private/tmp/claude-501/rt-3766-match/figma.json /private/tmp/claude-501/rt-3766-match/showcase.json` → exit 0
    5. Число совпадения записано
       Check: `grep -c '^- \*\*Совпадение:\*\*' docs/tasks/RT-3766-thread-list-sheet-actions/approvals.md` → = 1
    6. Владелец одобрил витрину
       Check: `grep -c '^- \*\*Витрина:\*\*' docs/tasks/RT-3766-thread-list-sheet-actions/approvals.md` → = 1
- **Readiness sign:** витрина совпадает с кадром по числам и одобрена владельцем.
- **Verified by:** строка «Витрина» в `approvals.md`.

### 5. Тексты и вес кита

- **Steps:**
    1. Договорённость влита в поддомен `docs/specs/ui-kit-v2/thread-list/sheet-actions/`; оглавление спеки кита
       Check: `test ! -e docs/specs/ui-kit-v2/proposed/thread-list-sheet-actions -a -s docs/specs/ui-kit-v2/thread-list/sheet-actions/scenarios.md` → exit 0
       Check: `node tools/check-specs.mjs` → exit 0
    2. Спека панели оператора называет запись состояния по «Применить» на телефоне и отказ чтения с повтором
       Check: `grep -c 'Применить' docs/specs/chat/operator-panel/spec.md` → >= 1
    3. Описание папки списка и таблица входов витрины сходятся с кодом: входы `filtersChanged`, `filtersIndicator`, выходы отборов
       Check: `grep -c 'filtersIndicator' projects/ui-kit-v2/src/lib/components/thread-list/Overview.mdx` → >= 1
       Check: `node tools/verify-ui-kit-v2-docs.cjs` → exit 0
    4. Порог веса кита переписан
       Check: `git diff --quiet origin/RT-3746-sheet-actions-layout -- tools/kit-weight-threshold.json` → exit 1
       Check: `pnpm run check:kit-weight` → exit 0
    5. Коммит кода списка несёт подвал `BREAKING CHANGE:`: шторка отборов у всех по умолчанию, запись переносится на `filtersApply`, возврат полей — на `filtersDiscard`
       Check: `set -o pipefail; git log origin/RT-3746-sheet-actions-layout..HEAD --format=%B | grep -c '^BREAKING CHANGE:'` → >= 1
- **Readiness sign:** тексты называют новую раскладку, журнал выпуска назовёт смену поведения, черновика договорённости нет, вес кита сверен.
- **Verified by:** `node tools/check-specs.mjs; node tools/check-doc-paths.mjs` — exit 0.
