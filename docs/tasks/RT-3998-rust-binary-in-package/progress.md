# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `разбор-кончился`
- **Stage:** 5 of 5 — это дерево и тексты
- **Done:** все пять этапов, два круга ревью, пересмотр плана одобрен владельцем; этапы 1–4: крейт отвечает `rt-kit 0.46.0`; `sync` кладёт бинарник и строку `.gitignore`;
  диспетчер отказывает без бинарника (`binary.test.sh` — 14 ok); наборы получают заглушку из
  `lib.sh`; пакет ставится начисто с платформенным пакетом; выпуск собирает четыре бинарника
  матрицей и публикует их раньше главного; подъём версии поднимает крейт. Роли приняли замену
  проверки 2.2 (три ok).
- **Next step:** набор перед отправкой, затем свёртка папки командой `task:archive` и PR в ветку эпика
- **PR:** not open yet

## Steps

- [x] 1.1 Rust поставлен на эту машину: `brew install rustup`, затем `rustup-init -y --no-modify-path` и версия из `rust-toolchain.toml` с целями `aarch64-apple-darwin` и `x86_64-apple-darwin`
- [x] 1.2 Крейт `projects/agent-kit/rust/` с `rust-toolchain.toml` в корне отвечает версией пакета
- [x] 1.3 `cargo test` крейта зелёный
- [x] 2.1 Цель nx `build-native` кладёт бинарник своей платформы в `dist/agent-kit/native/rt-kit`, `build:agent-kit` зовёт её после `nx build`
- [x] 2.2 `binary.ts` кладёт бинарник и строку `.gitignore`, `sync` зовёт его до записи хуков, `sync --check` называет недостающий бинарник
- [x] 3.1 `binary.sh` отказывает событию без бинарника, пропускает команду установки и выход из слияния, на чужой платформе называет четыре
- [x] 3.2 Обвязка наборов даёт фикстурам заглушку бинарника без `cargo`, и наборы диспетчера остаются зелёными
- [x] 4.1 `tools/agent-kit-platforms.mjs` собирает платформенный пакет и проверяет чистую установку здесь
- [x] 4.2 Выпуск собирает четыре бинарника, проверяет чистую установку на linux-x64 и публикует платформенные пакеты раньше главного
- [x] 4.3 Поднятие версии выпуска поднимает и версию крейта
- [x] 5.1 Это дерево называет свою команду установки и раскладывает бинарник
- [x] 5.2 README пакета и спецификация диспетчера говорят о бинарнике

## Decisions along the way

- **Имя `github.mjs` исправлено в плане эпика, а не в допусках проверки адресов** — голое имя называло
  семейство `*.github.mjs`; правка текста плана эпика (`3e02a58fe`) сняла отказ, и ветка эпика ушла на
  сервер. Affected stage of the plan: нет.
- **План переписан после первого круга ролей** — goal-critic, product-strategist и qa-engineer нашли
  пять блокеров: `cargo` в CI заявок и сборке, матрица выпуска под darwin, зелёная до работы проверка 3.2,
  общий счёт проверки 5.2. Сборка бинарника вынесена в цель `build-native`, фикстуры получают заглушку.
  Affected stage of the plan: 2, 3, 5.

- **`rustup-init` взят из самого `rustup`** — формула Homebrew `rustup` 1.29.3 больше не ставит
  `rustup-init`, а её `rustup` — обёртка-скрипт; настоящий бинарник
  `/opt/homebrew/Cellar/rustup/1.29.3/libexec/bin/rustup`, запущенный по ссылке с именем `rustup-init`,
  работает установщиком и кладёт Rust в `~/.cargo/bin`. Закреплена версия 1.100.1. Affected stage of
  the plan: нет.
- **Проверка шага 2.2 запускает набор через jest, а не через nx** — nx 23.3.0 у агента сворачивает вывод
  задач в сводку (`isAiAgent` в `nx/dist/src/command-line/yargs-utils/shared-options.js:336`), а в
  статичном виде красит строку «Tests:» кодами цвета, и выражение `Tests: +[0-9]+ passed` не совпадает
  ни в одном виде. Тот же набор с той же настройкой `projects/agent-kit/jest.config.ts` через jest даёт
  строку без цвета: `7 passed`. Affected stage of the plan: 2.
- **Check of step 2.2 replaced:** `bash -c 'pnpm exec jest -c projects/agent-kit/jest.config.ts projects/agent-kit/src/lib/binary.spec.ts 2>&1 | grep -oE "Tests: +[0-9]+ passed" | grep -oE "[0-9]+"'` → >= 6
- **`projects/agent-kit/src/lib/sync.ts` 479 → 493 строк — превышение бюджета «плюс 10».** Поле
  `binary` результата с пояснением, функция `takesDispatcher` (бинарник кладётся и сверяется только у
  дерева, взявшего диспетчер), раскладка бинарника до хуков с отказом и сброс поля на раннем отказе.
  Ужать до десяти можно только снятием пояснений, а в этом файле поясняется каждое поле. Affected stage
  of the plan: 2.
- **Наборы, копирующие диспетчер, получили `binary.sh` в свой список файлов.** Семь наборов кладут в
  фикстуру поимённый список файлов рядом с диспетчером; без `binary.sh` диспетчер отказывал по
  пропавшему файлу. Affected stage of the plan: 3.
- **Отказ от номеров SC-AK-90004…SC-AK-90008: сценарии носят SC-AK-2410…SC-AK-2414.** Шаблон
  заголовка сценария (`tools/spec-common.mjs:SCENARIO_HEADING`) берёт номер до четырёх цифр, и
  пятизначные заголовки проверка спецификаций читает простым текстом. Пятизначный номер выдал
  `pnpm run spec:next-id SC-AK`: он считает занятыми и строки фикстур `SC-AK-90001…90003` в наборах
  `plan-revised.test.sh` и `flow-decision.test.sh`. Номера 2400…2409 заняты на ветке эпика RT-3991;
  2410…2414 не стоят ни на одной ветке. Связь: 90004 → 2410, 90005 → 2411, 90006 → 2412,
  90007 → 2413, 90008 → 2414. Наборы те же: `projects/agent-kit/tests/binary.test.sh`,
  `projects/agent-kit/src/lib/binary.spec.ts`. Сбой выдачи номеров — отдельная задача. Affected
  stage of the plan: 2, 3.
- **`tools/agent-kit-platforms.mjs` 190 строк — превышение бюджета «до 150».** По находке первого
  круга (goal-critic, product-strategist) копия дерева без `cargo` запиралась: отказ называл
  `pnpm run agent-kit:sync`, а эта команда сама требовала `cargo`. Функция `published` берёт бинарник
  той же версии из реестра, а без него отказ называет установку Rust. Разделить файл на два значит
  развести одну обязанность — сборку бинарника — по двум модулям. Affected stage of the plan: 4.
- **Первый круг ревью: три роли, блокеров нет.** Исправлено: копия без `cargo` берёт бинарник из
  реестра, а без него отказ называет Rust; `rustup` ставится на раннере, где его нет; строка о Rust в
  `CLAUDE.md`; `binaryInstall` называет и `sync --check`; проверка установки снимает `RT_KIT_BIN`;
  допубликация сверяет `rust-toolchain.toml` и `tools/agent-kit-platforms.mjs`; заглушка наборов
  пишется через перенос; экспорт `versionOf` снят; спецификация диспетчера точно говорит, что чужая
  версия проходит и её называет `sync --check`. Списано: две группы функций в
  `tools/agent-kit-platforms.mjs` — сверка выпуска читает ту же таблицу платформ, и вторая копия
  таблицы разошлась бы с первой; импорт `lib/binary.js` установленного пакета — проверка судит именно
  раскладку собранного пакета, и переименование валит шаг выпуска громко. Не проверено до выпуска:
  сборка musl на раннерах, права ключа npm на четыре имени, раскладка через pnpm у потребителя.
  Affected stage of the plan: нет.
- **`projects/agent-kit/src/lib/commands.ts` 1569 → 1586 строк — превышение бюджета «плюс 14».** Три
  строки сверх: `sync --check` называет команду установки из `binaryInstall` (находка первого круга), и
  отказ раскладки без бинарника печатает причину отдельной строкой. Affected stage of the plan: 2.
- **Второй круг ревью: три роли, одна находка на всех.** Копия без `cargo` могла взять из реестра
  бинарник, собранный не из кода ветки. Исправлено в `tools/agent-kit-platforms.mjs`: бинарник реестра
  берётся, только если крейт и `rust-toolchain.toml` совпадают с тегом версии; ответ реестра «нет
  такого пакета» отличается от «реестр не ответил»; подмена печатается строкой; временная папка
  удаляется в `finally`. При чтении пересмотренного плана qa-engineer нашёл ещё два места: сверка шла
  с коммитом, а не с рабочим деревом, и неудачная распаковка падала трассой — сверка теперь с рабочим
  деревом, распаковка без бинарника даёт отказ с установкой Rust. Списано: установщик `rustup` на раннере без закреплённой версии — версию Rust
  всё равно задаёт `rust-toolchain.toml`. Affected stage of the plan: 4.
- **Цена:** сверх плана — два круга ревью тремя ролями, два пересмотра плана с повторным окном одобрения, 21 файл вне следа плана, три превышения бюджета строк; набор перед отправкой перезапущен четыре раза: сверка итога с планом, два промаха `binary.sh`, влитие ушедшей вперёд главной ветки.
- **Отменено:** номера сценариев SC-AK-90004…SC-AK-90008 плана — сценарии носят SC-AK-2410…SC-AK-2414.
- **Файл добавлен:** `projects/agent-kit/assets/checks/decision-table.json` — отметка помощника для `binary.sh`: покрытие таблицы решений хуков (SC-AK-1569) требует строку или отметку у каждого файла папки хуков; найдено набором перед отправкой.
- **Файл добавлен:** `projects/agent-kit/tests/plan-claims.test.sh` — SC-AK-2333 считал строки трассы `git command: git grep`, а git Apple, первый в PATH набора перед отправкой, пишет полный путь бинарника; сценарий был красным и на базе, и набор не пропускал ни одну ветку эпика. Счёт берёт обе формы.
- **Файл добавлен:** `tools/decision-table.json` — разложенная копия той же таблицы.
- **Набор перед отправкой нашёл у `binary.sh` в пакете права без бита исполнения** — набор разбора ресурсов требует исполняемый файл; бит поставлен. Красный SC-AK-2333 в наборе заявлений плана стоит и на базе `RT-3988-fast-kit-engine` до этой ветки и к ней не относится. Affected stage of the plan: 3.
- **Файл добавлен:** `CLAUDE.md` — строка о Rust над `pnpm run agent-kit:sync` (находка первого круга).
- **Файл добавлен:** `docs/specs/agent-kit/dispatch/implementation.md` — привязка нового правила к `binary.sh`.
- **Файл добавлен:** `docs/specs/agent-kit/rust-binary/spec.md` — договорённость влита поддоменом.
- **Файл добавлен:** `docs/specs/agent-kit/rust-binary/scenarios.md` — сценарии SC-AK-2410…2414.
- **Файл добавлен:** `docs/specs/agent-kit/rust-binary/implementation.md` — привязки поддомена к коду.
- **Файл добавлен:** `docs/specs/agent-kit/spec.md` — строка поддомена в таблице домена.
- **Файл добавлен:** `projects/agent-kit/rust/Cargo.toml` — манифест крейта, шаг 1.2.
- **Файл добавлен:** `projects/agent-kit/rust/Cargo.lock` — замок крейта, его версию поднимает выпуск.
- **Файл добавлен:** `projects/agent-kit/src/lib/binary.spec.ts` — набор шага 2.2.
- **Файл добавлен:** `projects/agent-kit/src/lib/commands.spec.ts` — проверка раскладки и `sync --check`, заглушка бинарника.
- **Файл добавлен:** `projects/agent-kit/src/lib/sync.spec.ts` — заглушка бинарника `RT_KIT_BIN`.
- **Файл добавлен:** `projects/agent-kit/src/lib/hooks-map-timeout.spec.ts` — заглушка бинарника `RT_KIT_BIN`.
- **Файл добавлен:** `projects/agent-kit/tests/dispatch.test.sh` — `binary.sh` в списке файлов фикстуры.
- **Файл добавлен:** `projects/agent-kit/tests/browser-guard-drivers.test.sh` — `binary.sh` в списке файлов фикстуры.
- **Файл добавлен:** `projects/agent-kit/tests/hooks-branch-limit.test.sh` — `binary.sh` в списке файлов фикстуры.
- **Файл добавлен:** `projects/agent-kit/tests/hooks-broken-command.test.sh` — `binary.sh` в списке файлов фикстуры.
- **Файл добавлен:** `projects/agent-kit/tests/hooks-silent-pass.test.sh` — `binary.sh` в списке файлов фикстуры.
- **Файл добавлен:** `projects/agent-kit/tests/hooks-time-limit.test.sh` — `binary.sh` в списке файлов фикстуры.
- **Файл добавлен:** `projects/agent-kit/tests/turn-exit-guard.test.sh` — `binary.sh` в списке файлов фикстуры.

## Sessions

### 2026-12-07

- План эпика одобрен, копия назначена на RT-3988, заведены карточки RT-3998 … RT-4012.
- Главная влита в ветку эпика (`ab3aa5bf0`), конфликт в назначениях копий разобран.
- План RT-3998 прочли три роли (второй круг — ok), владелец одобрил его, plan-red записал отметку.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-3998-rust-binary-in-package

### Where we stand at the minute of the compaction

- **State:** `разбор-кончился`
- **Stage:** 5 of 5 — это дерево и тексты
- **Next step:** набор перед отправкой, затем свёртка папки командой `task:archive` и PR в ветку эпика
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3998-rust-binary-in-package/progress.md`; the plan lies next to it.

### Uncommitted

```
none
```

### Commits over the main branch

```
eddb32f27 fix(rt:agent-kit): сценарий SC-AK-2333 считает вызовы git grep при любом git в PATH (RT-3998)
c60b169ac docs(rt:agent-kit): ход работы RT-3998 называет цену и отменённое, состояние по замеру (RT-3998)
8c17f8747 chore(rt:agent-kit): истёкшие записи архива сняты (RT-3998)
48731921d Merge remote-tracking branch 'origin/RT-3988-fast-kit-engine' into RT-3998-rust-binary-in-package
b7fbc9663 Merge remote-tracking branch 'origin/main' into RT-3988-fast-kit-engine
28e616100 fix(rt:agent-kit): binary.sh исполняемый и отмечен помощником в таблице решений хуков (RT-3998)
effa29db1 fix(rt:agent-kit): сверка бинарника реестра с рабочим деревом и отказ при пустом пакете после второго круга ревью (RT-3998)
8785d5400 fix(rt:agent-kit): копия без Rust берёт из реестра только бинарник своего крейта после второго круга ревью (RT-3998)
e77694d89 fix(rt:agent-kit): копия без Rust не запирается, выпуск и наборы надёжнее после первого круга ревью (RT-3998)
37dd02dc9 docs(rt:agent-kit): договорённость о бинарнике кита влита поддоменом rust-binary (RT-3998)
… and 14 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
