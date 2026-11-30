# Plan

**Task:** RT-2881 · **Branch:** RT-2881-kit-storage-adapter
**Spec:** `docs/specs/ui-kit-v2/workspace-slots/spec.md`
**Behaviour:** changes

## Points

- **A:** ключ рабочей области лежит мимо реестра; настройки первого кита второй кит не читает; при полном хранилище панель рабочей области продолжает тянуться за указателем; сбросить сохранённое одним вызовом нельзя
- **This task reaches:** меню и рабочая область хранят состояние одним путём, старые записи читаются один раз, отказ хранилища ничего не ломает, приложение сбрасывает состояние обоих одним вызовом
- **Sign:** тесты SC-UKV-2050…2058 зелёные и живая проверка в витрине; видит исполнитель и приложение-потребитель
- **Milestone G of the epic:** плана эпика RT-2863 в дереве нет; в карточке — «состоянию компонентов одно хранилище». Тема и таблицы остаются эпику
- **Metric:** нет: правило, хук, проверка и роль не меняются

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/platform/rt-kit-storage.service.ts:RtKitStorage` — единственный путь меню и рабочей области к localStorage; `projects/ui-kit-v2/src/lib/platform/storage-keys.enum.ts:ERtStorageKeys` — называет ключи, старые тоже; `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts:RtWorkspaceComponent` — хранит ширины; `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-settings.service.ts:RtSideMenuSettingsService` — хранит настройки меню; `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-old-settings.logic.ts:mergeOldSideMenuSettings` — сливает записи первого кита в нынешнюю |
| Dependencies | меню и рабочая область берут адаптер из `@rt-tools/ui-kit-v2/core`; адаптер импортирует `@rt-tools/core` и реестр ключей и не знает о компонентах |
| Coupling | `projects/ui-kit-v2/src/lib/platform/rt-kit-storage.service.ts` outgoing 0 → 2; `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts` outgoing 7 → 7; `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-settings.service.ts` outgoing 6 → 7; `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-old-settings.logic.ts` outgoing 0 → 2 |
| Patterns | Adapter — `projects/ui-kit-v2/src/lib/platform/rt-kit-storage.service.ts:RtKitStorage`, отказ `Storage` ловится в каждом потребителе отдельно; dropped: свой try/catch в рабочей области |
| Terms | новых слов нет: «ключ хранилища» и «реестр ключей» уже есть в коде |
| Input | из localStorage: новая запись, только старая, обе, новая сломана, пустой объект, бросающая фабрика, полное хранилище, нет браузера; из приложения: сброс и свой ключ меню. SC-UKV-2050, SC-UKV-2051, SC-UKV-2052, SC-UKV-2053, SC-UKV-2054, SC-UKV-2055, SC-UKV-2056, SC-UKV-2057, SC-UKV-2058, `projects/ui-kit-v2/src/lib/platform/rt-kit-storage.service.spec.ts` |
| Bounds | ключ `rt.side-menu`, форматы записей, входы компонентов и свой `storageKey` меню не меняются; тема, таблицы и `@rt-tools/core` не трогаются; старые записи не удаляются никогда |
| Priority | сохранность настроек человека важнее чистоты ключей |
| Budget | `projects/ui-kit-v2/src/lib/platform/rt-kit-storage.service.ts` up to 150 lines; `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-old-settings.logic.ts` up to 80 lines; `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts` plus 20; new code files: 2; new dependencies: 0 |

Как ведёт себя хранение:

- Адаптер ставится `providedIn: 'root'`, `LOCAL_STORAGE` берёт необязательно и внутри try: фабрика бросает при закрытом хранилище. Вне браузера и без хранилища чтение даёт отказ, запись — отказ, состояние живёт в памяти компонента.
- Перенос разовый: отметка `rt.migrated.<ключ>` ставится после удачной записи. Пока отметки нет, старое читается; после неё никогда, и удалённое или сброшенное не возвращается. Если запись не удалась, старое читается в память и попытка повторится при следующем запуске.
- Рабочая область: годна запись-объект. Нет годной новой — берётся `rt-workspace:<ключ>`.
- Меню: любой объект JSON годен, пустой тоже. Перенос сливает меню, которых нет в новой записи: из `rtui-side-menu` по номеру, `default` как `main` (если `main` есть в самой старой записи, побеждает `main`). Поля моды и ширины из `rtui-side-menu-sub-menu-mode` и `rtui-side-menu-sub-menu-width` дочитываются в `main`, где поля нет.
- Свой `storageKey` меню: записи первого кита под общими ключами не читаются, но номер `default` в записи под тем же ключом становится `main`, если `main` нет.
- `clear()` убирает `rt.side-menu`, все `rt.workspace.*` и свои ключи меню. Их называет мульти-токен, который ставит `provideRtSideMenuSettings`, поэтому сервис меню создавать не нужно. Отметки остаются, старые записи тоже: ими может пользоваться соседнее приложение адреса. Подписка на сброс очищает и память меню. Ключи `rt.*` общие на адрес: сброс одного приложения касается соседнего на втором ките.

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/workspace-slots/` |
| Specs (правится) | `docs/specs/ui-kit-v2/side-menu/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/platform/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/workspace/` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/side-menu/` |
| Texts (правится) | `projects/ui-kit-v2/CHANGELOG.md` |

## What counts as done

- SC-UKV-2050 ширины, сохранённые под `rt-workspace:`, стоят после обновления и лежат под `rt.workspace.`, старая запись цела
- SC-UKV-2051 новая годная запись побеждает старую, сломанная новая уступает старой
- SC-UKV-2052 при бросающей фабрике и полном хранилище рабочая область работает, тяга панели заканчивается
- SC-UKV-2053 вне браузера ничего не читается и не бросает
- SC-UKV-2054 меню из `rtui-side-menu` и ключи моды и ширины слиты в `rt.side-menu`, `default` стал `main`
- SC-UKV-2055 настройки, удалённые после переноса, и пустая запись старое не возвращают
- SC-UKV-2056 под своим `storageKey` номер `default` становится `main`
- SC-UKV-2057 при отказе записи перенос повторяется при следующем запуске
- SC-UKV-2058 `clear()` убирает новые записи и свой ключ без создания меню, отметки и старые записи остаются

## Stages

### 1. Адаптер и потребители

- **Steps:**
    1. Адаптер хранения с тестами
       Check: `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --passWithNoTests=false --testFile=rt-kit-storage` → exit 0
    2. Рабочая область хранит ширины через адаптер и читает старый ключ
       Check: `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --passWithNoTests=false --testFile=rt-workspace-storage` → exit 0
    3. Настройки бокового меню хранятся через адаптер и читают записи первого кита
       Check: `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --passWithNoTests=false --testFile=rt-side-menu-storage` → exit 0
- **Readiness sign:** новые тесты и все прежние тесты платформы, рабочей области и меню зелёные
- **Verified by:** `pnpm exec nx test @rt-tools/ui-kit-v2 --maxWorkers=2 --passWithNoTests=false --testPathPattern="platform|workspace|side-menu"` — код выхода 0

### 2. Тексты и живая проверка

- **Steps:**
    1. Спеки, сценарии, CONTEXT.md, комментарии ключей и CHANGELOG называют ключи, перенос и сброс
       Check: `grep -q SC-UKV-2050 docs/specs/ui-kit-v2/workspace-slots/scenarios.md` → exit 0
- **Readiness sign:** сценарии названы в спеках, строка «вне объёма» о ключе ширин снята, живая проверка с числами в ходе работы
- **Verified by:** `grep -q SC-UKV-2050 docs/specs/ui-kit-v2/workspace-slots/scenarios.md` — код выхода 0

## What this work does not do

- тема и таблицы на адаптер не переходят и сбросом не затронуты — так стояло в варианте, который выбрал владелец
- выпуск пакета в npm — ручной шаг после слияния
- задачи RT-2880, RT-2882 и RT-2883 эпика не берутся
