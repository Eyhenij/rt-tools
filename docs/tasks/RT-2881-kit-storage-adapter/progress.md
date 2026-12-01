# Progress

## Where we stand

- **State:** `этап-идёт`
- **Stage:** 2 of 2 — тексты и живая проверка
- **Done:** адаптер, рабочая область, меню, тесты, спеки
- **Next step:** живая проверка в витрине, круг ревью, набор перед отправкой; вход в `gh` нужен к PR
- **PR:** not open yet

## Steps

- [x] 1.1 Адаптер хранения с тестами
- [x] 1.2 Рабочая область хранит ширины через адаптер и читает старый ключ
- [x] 1.3 Настройки бокового меню хранятся через адаптер и читают записи первого кита
- [x] 2.1 Спеки, сценарии, CONTEXT.md, комментарии ключей и CHANGELOG называют ключи, перенос и сброс

## Decisions along the way

- **Ветка взята от main** — ветки эпика RT-2863 на сервере нет. Affected stage of the plan: 1.
- **`default` копируется в `main`, а сам остаётся** — меню с явным номером `default` иначе теряет настройки; SC-UKV-2054 и SC-UKV-2056 проверяют оба номера. Affected stage of the plan: 1.
- **`clear()` сам ставит отметки ключам меню и каждому найденному `rt-workspace:*`** — иначе сброс до первого открытия экрана вернул бы старое; случай входит в SC-UKV-2058. Affected stage of the plan: 1.
- **Открытая рабочая область подписана на сброс, как меню** — иначе следующая тяга записала бы прежние ширины; входит в SC-UKV-2058. Affected stage of the plan: 1.
- **Без отметки старое сливается и с пустой записью, после отметки — нет** — SC-UKV-2055 читается «после отметки»; отметка ставится при любой удачной записи меню. Affected stage of the plan: 1.
- **Под своим ключом меню общий `rtui-side-menu` не читается** — владелец спросил «как правильно?»; общая запись может принадлежать соседнему приложению адреса. План не меняется. Affected stage of the plan: 1.
- **`projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts` плюс 25 вместо плюс 20 — превышение** — подписка на сброс добавлена после чтения плана рецензентами. Affected stage of the plan: 1.
- **Превышение: новых файлов кода 6 вместо 2** — три из них наборы тестов: `projects/ui-kit-v2/src/lib/platform/rt-kit-storage.service.spec.ts`, `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-storage.spec.ts`, `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-storage.spec.ts`. Четвёртый, `projects/ui-kit-v2/src/lib/platform/rt-kit-storage-area.ts`, отделён после круга ревью: у каждого места внедрения хранилище своё. Affected stage of the plan: 1.
- `projects/ui-kit-v2/src/lib/platform/rt-kit-storage-area.ts` outgoing 0 → 1 — превышение: модуль отделён после круга ревью, берёт реестр ключей. Affected stage of the plan: 1.
- **Первый круг ревью, исправлено** — хранилище дочернего места не подменяет корневого; меню сливается по полям; старое дочитывается до отметки; на сервере хранилище не трогается; `clear()` отвечает об отказе; служебное помечено `@internal`. Affected stage of the plan: 1.
- **Второй круг ревью, исправлено** — сброс под своим ключом не трогает общую запись; при отказе отметки старое в этой сессии не возвращается; сломанное меню не теряет отдельную ширину; спек называет соседа и предел «до копирования». Affected stage of the plan: 1.
- **Второй круг ревью, списано** — старое, ставшее читаемым после старта, видно со следующей правки; области закрытых инжекторов остаются в памяти корня. Affected stage of the plan: 1.
- **Вид кита не меняется, запись об одобрении — слова об одобрении плана** — план называет все правленые файлы кита, кроме `projects/ui-kit-v2/src/lib/platform/rt-kit-storage-area.ts`: он отделён после первого круга и ничего не рисует. Affected stage of the plan: 1.
- **Порог веса кита поднят на 15 байт** — стартовый набор 204669 → 204684: новые ключи реестра. Affected stage of the plan: 1.
- **Набор перед отправкой, исправлено** — `RtKitStorage` объявлен через `@Service()`: этого просит `check:ngdoctor`. Affected stage of the plan: 1.
- **Под своим ключом меню не читаются и отдельные мода и ширина первого кита** — они лежали под общими ключами; старые записи целы. Владелец спросил «как правильно?», выбор сделал исполнитель. Affected stage of the plan: 1.
- **На втором ките один раз придут старые поля, которых человек там не трогал** — следует из «своё побеждает, недостающее берётся». Affected stage of the plan: 1.
- **Сброс до создания меню со своим ключом в ленивом маршруте убирает общую запись** — предел назван в спеке. Affected stage of the plan: 1.
- **Доставка** — владелец на вопрос об отправке ветки и черновике PR в main после зелёных проверок ответил «Да, отправляй». Affected stage of the plan: 2.
- **Цена:** три записи в хранилище вместо одной на время перехода (старая, новая, отметка), 15 байт в стартовом наборе, состояние меню и рабочей области ждёт удачной записи для отметки.
- **Отменено:** перенос с удалением старой записи из карточки — заменён копией; решение плана о сбросе `rt.side-menu` при своём ключе меню — сброс его не трогает.
- **Добавлен сценарий SC-UKV-2059 и тест сквозного набора** — панель чата админки стоит на рабочей области с ключом, сторож набора просит тест; в плане его не было. Affected stage of the plan: 1.
- **Первый круг ревью, списано** — сброс в другой вкладке рабочая область не слышит и не слышала правок вкладок раньше; сброс при полном хранилище, где убирать нечего, отвечает отказом; своё `storageKey` в ленивом маршруте сброс узнаёт после создания меню, назван в спеке; мода и ширина без номера меню ложатся в `main` — в первом ките номера у них не было. Affected stage of the plan: 1.
- **`projects/ui-kit-v2/CHANGELOG.md` правится, как стояло в плане** — прежний отказ был ошибкой исполнителя: раздел «Unreleased» ветки ведут руками. Affected stage of the plan: 2.
- **Хранилище и ключ меню, поставленные в дочернем инжекторе, проверяются тестом** — адаптер корневой и может их не видеть. Affected stage of the plan: 1.

## Sessions

### 2026-11-30

- Исходные тесты меню и рабочей области зелёные. Зависимости обновлены по lock-файлу.
- Тесты платформы, рабочей области и меню: 22 набора, 250 зелёных. Десять намеренных поломок кода, все пойманы.
- Живая проверка в витрине, история Playground рабочей области, окно 1400: запись `rt-workspace:inbox` 300 и 400 дала ширины 300px и 400px, под `rt.workspace.inbox` лежит копия, отметка стоит, старая запись цела. Ошибок в консоли нет. Полное хранилище при тяге с ключом и меню живьём не проверены: в витрине нет истории со слотами и ключом; это держат тесты SC-UKV-2052 и SC-UKV-2054…2057.
- Живая проверка повторена на `6aeb1be3a`, та же история, окно 1400: `rt-workspace:inbox` 300 и 400 дала 300px и 400px, копия и отметка стоят. `RtKitStorage.clear()` при открытой рабочей области ответил `true`, ширины стали 320px и 360px, старая запись цела; в прогоне с записью темы она после сброса цела, после перезагрузки старая запись не вернулась. Ошибок в консоли нет.
- Тесты на `6aeb1be3a`: 22 набора, 259 зелёных. Снимки витрины 636 зелёных, e2e админки и стенд авторизации зелёные.
- Плана эпика нет в дереве. `gh` на машине нет: состояние работы по задаче не измеряется.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/olgakhutornaya/WebstormProjects/rt-tools
**Branch:** RT-2881-kit-storage-adapter

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 2 of 2 — тексты и живая проверка
- **Next step:** живая проверка в витрине, круг ревью, набор перед отправкой; вход в `gh` нужен к PR
- **PR:** not open yet

The progress in full — `docs/tasks/RT-2881-kit-storage-adapter/progress.md`; the plan lies next to it.

### Uncommitted

```
 M docs/specs/ui-kit-v2/workspace-slots/spec.md
 M docs/tasks/RT-2881-kit-storage-adapter/progress.md
 M projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-old-settings.logic.ts
 M projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-settings.service.ts
 M projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-storage.spec.ts
 M projects/ui-kit-v2/src/lib/platform/rt-kit-storage-area.ts
 M projects/ui-kit-v2/src/lib/platform/rt-kit-storage.service.spec.ts
```

### Commits over the main branch

```
1569ac5ad fix(rt:ui-kit-v2): хранилище кита и перенос старых настроек после первого круга ревью (RT-2881)
75409342b docs(rt:ui-kit-v2): живая проверка и решения по бюджету задачи RT-2881 (RT-2881)
53a0cc0d8 feat(rt:ui-kit-v2): меню и рабочая область хранят состояние одним путём, прежние записи читаются (RT-2881)
c9129c8dd docs(rt:ui-kit-v2): решения по ходу задачи RT-2881 после чтения плана рецензентами (RT-2881)
6f1f79858 docs(rt:ui-kit-v2): разбор и план задачи RT-2881, назначение рабочей копии (RT-2881)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
