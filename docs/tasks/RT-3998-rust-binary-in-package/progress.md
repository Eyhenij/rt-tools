# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этап-идёт`
- **Stage:** 3 of 5 — отказ диспетчера без бинарника
- **Done:** план одобрен 07.12 (отпечаток bdf15ef2634f); этап 1 — Rust 1.100.1, крейт отвечает
  `rt-kit 0.46.0`; этап 2 — цель `build-native` кладёт `dist/agent-kit/native/rt-kit`, `sync` кладёт
  бинарник и строку `.gitignore`, `sync --check` называет недостающий; `binary.spec.ts` — 7 passed
- **Next step:** шаг 3.1 — `assets/hooks/binary.sh`; роли читают заменённую проверку 2.2
- **PR:** not open yet

## Steps

- [x] 1.1 Rust поставлен на эту машину: `brew install rustup`, затем `rustup-init -y --no-modify-path` и версия из `rust-toolchain.toml` с целями `aarch64-apple-darwin` и `x86_64-apple-darwin`
- [x] 1.2 Крейт `projects/agent-kit/rust/` с `rust-toolchain.toml` в корне отвечает версией пакета
- [x] 1.3 `cargo test` крейта зелёный
- [x] 2.1 Цель nx `build-native` кладёт бинарник своей платформы в `dist/agent-kit/native/rt-kit`, `build:agent-kit` зовёт её после `nx build`
- [x] 2.2 `binary.ts` кладёт бинарник и строку `.gitignore`, `sync` зовёт его до записи хуков, `sync --check` называет недостающий бинарник
- [>] 3.1 `binary.sh` отказывает событию без бинарника, пропускает команду установки и выход из слияния, на чужой платформе называет четыре
- [ ] 3.2 Обвязка наборов даёт фикстурам заглушку бинарника без `cargo`, и наборы диспетчера остаются зелёными
- [ ] 4.1 `tools/agent-kit-platforms.mjs` собирает платформенный пакет и проверяет чистую установку здесь
- [ ] 4.2 Выпуск собирает четыре бинарника, проверяет чистую установку на linux-x64 и публикует платформенные пакеты раньше главного
- [ ] 4.3 Поднятие версии выпуска поднимает и версию крейта
- [ ] 5.1 Это дерево называет свою команду установки и раскладывает бинарник
- [ ] 5.2 README пакета и спецификация диспетчера говорят о бинарнике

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

## Sessions

### 2026-12-07

- План эпика одобрен, копия назначена на RT-3988, заведены карточки RT-3998 … RT-4012.
- Главная влита в ветку эпика (`ab3aa5bf0`), конфликт в назначениях копий разобран.
- План RT-3998 прочли три роли (второй круг — ok), владелец одобрил его, plan-red записал отметку.
