# Plan

**Task:** RT-3998 · **Branch:** RT-3998-rust-binary-in-package
**Draft:** `docs/specs/agent-kit/proposed/rust-binary/spec.md`
**Behaviour:** changes
**Причина:** проверки кита исполняются скриптами оболочки и node, а быстрого исполнителя, на который их можно перенести, в пакете нет: Rust не стоит ни в сборке, ни в выпуске, ни на машине — источник: `docs/plans/fast-kit-engine.md`, точка B1, по слову владельца в RT-3988 «переписывать движок кита на что-то более быстрое, типа раста»

## Points

- **A:** в пакете `@rt-tools/agent-kit` нет ни одного бинарника; Rust не стоит ни в сборке, ни в
  выпуске, ни на этой машине (`rustc` не найден).
- **This task reaches:** у каждого, кто ставит пакет на darwin-arm64, darwin-x64, linux-x64 или
  linux-arm64, `agent-kit sync` кладёт в дерево бинарник `rt-kit`; без него хуки отказывают событию и
  называют команду, которая его ставит.
- **Sign:** в выпуске чистая установка собранного пакета на linux-x64 даёт `rt-kit --version` с версией
  пакета; здесь `.claude/rt-kit/bin/rt-kit --version` отвечает `rt-kit 0.46.0`; набор
  `projects/agent-kit/tests/binary.test.sh` зелёный.
- **Milestone G of the epic:** любое событие проверяется не дольше 0,05 с без node, `jq` и `sed`
  (`docs/plans/fast-kit-engine.md`, точка G).
- **Metric:** нет: задача ставит путь бинарника, время событий она ещё не меняет — его меряет задача 2.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/rust/src/main.rs:main` — отвечает `rt-kit <версия>` на `--version`; `projects/agent-kit/src/lib/binary.ts:layBinary` — кладёт бинарник своей платформы в дерево и строку в `.gitignore`; `projects/agent-kit/src/lib/binary.ts:binaryFault` — называет бинарник, которого нет или чья версия не та; `projects/agent-kit/assets/hooks/binary.sh:rt_binary_unmet` — отказ события без бинарника; `tools/agent-kit-platforms.mjs:assemble` — собирает платформенные пакеты и проверяет чистую установку |
| Dependencies | `sync.ts` и `commands.ts` импортируют `binary.ts`; `binary.ts` берёт только встроенные модули node; `dispatch.sh` подключает `binary.sh`; набор `binary.test.sh` подключает `lib.sh`; ни бинарник, ни `binary.sh` не зовут node. Сборка бинарника — своя цель nx `build-native` (`cargo` из `${CARGO:-$HOME/.cargo/bin/cargo}`); цель `build` остаётся `tsc` без `cargo`, поэтому CI заявок на раннере `Yauhenis-MacBook-Pro` и `check:all` идут без Rust, а фикстуры наборов получают из `lib.sh` заглушку `rt-kit`, отвечающую версией пакета. Выпуск собирает матрицей: `macos-14` — darwin-arm64 и darwin-x64 (цель `x86_64-apple-darwin`), `ubuntu-latest` — linux-x64, `ubuntu-24.04-arm` — linux-arm64 |
| Coupling | `projects/agent-kit/src/lib/sync.ts` исходящие 16 → 17; `projects/agent-kit/src/lib/commands.ts` исходящие 23 → 24; `projects/agent-kit/src/lib/binary.ts` исходящие 0 → 0; `projects/agent-kit/src/lib/config.ts` исходящие 0 → 0; `projects/agent-kit/assets/hooks/dispatch.sh` исходящие 5 → 6; `projects/agent-kit/assets/hooks/binary.sh` исходящие 0 → 0; `projects/agent-kit/tests/lib.sh` исходящие 1 → 1; `projects/agent-kit/tests/binary.test.sh` исходящие 0 → 1; `tools/agent-kit-platforms.mjs` исходящие 0 → 0 |
| Patterns | паттерна нет: две простые функции — найти файл и скопировать его, плюс одна функция отказа в оболочке рядом с отказом без node |
| Terms | бинарник, платформа, платформенный пакет, команда установки — определены в `docs/specs/agent-kit/proposed/rust-binary/spec.md` |
| Input | из ОС машины: платформа одна из четырёх — бинарник кладётся; другая — отказ называет четыре; из события: команда установки одна в вызове проходит, выход из слияния проходит, любая другая команда отказана; из `.claude/rt-kit.json`: `binaryInstall` есть — берётся он, нет — `npx agent-kit sync`. new: SC-AK-90004…SC-AK-90008; `projects/agent-kit/tests/binary.test.sh` |
| Bounds | ни одна проверка не меняет ответа; главный пакет на npm не теряет ни одного файла; отказ без node, `jq` и perl остаётся прежним; бинарник не попадает в историю |
| Priority | надёжность над скоростью: проверка бинарника на событие — один запуск `rt-kit --version`, тысячные доли секунды, зато отказ честно называет, чего нет |
| Budget | `projects/agent-kit/src/lib/binary.ts` до 120 строк; `projects/agent-kit/src/lib/sync.ts` плюс 10; `projects/agent-kit/src/lib/commands.ts` плюс 14; `projects/agent-kit/src/lib/config.ts` плюс 8; `projects/agent-kit/assets/hooks/dispatch.sh` до 500 строк; `projects/agent-kit/assets/hooks/binary.sh` до 90 строк; `projects/agent-kit/tests/lib.sh` плюс 14; `projects/agent-kit/rust/src/main.rs` до 40 строк; `tools/agent-kit-platforms.mjs` до 150 строк; new code files: 4; new dependencies: 0 |

## Task footprint

| What              | Where                         |
| ----------------- | ----------------------------- |
| Specs (правится)  | `docs/specs/agent-kit/proposed/rust-binary/spec.md`, `docs/specs/agent-kit/dispatch/spec.md` |
| Laws              | `docs/constitution/verifiability.md`, `docs/constitution/delivery.md` |
| Rules             | `.claude/skills/package-release/` |
| Code (правится)   | `projects/agent-kit/rust/`, `projects/agent-kit/src/lib/binary.ts`, `projects/agent-kit/src/lib/sync.ts`, `projects/agent-kit/src/lib/commands.ts`, `projects/agent-kit/src/lib/config.ts`, `projects/agent-kit/assets/hooks/dispatch.sh`, `projects/agent-kit/assets/hooks/binary.sh`, `projects/agent-kit/tests/lib.sh`, `projects/agent-kit/tests/binary.test.sh`, `projects/agent-kit/project.json`, `projects/agent-kit/README.md`, `tools/agent-kit-platforms.mjs`, `package.json`, `.github/workflows/publish-agent-kit.yml`, `update-version-agent-kit.cjs`, `rust-toolchain.toml`, `.gitignore`, `.claude/rt-kit.json` |

## What counts as done

- `.claude/rt-kit/bin/rt-kit --version` в этом дереве отвечает `rt-kit 0.46.0`.
- `bash projects/agent-kit/tests/binary.test.sh` зелёный: SC-AK-90004…SC-AK-90008.
- Наборы хуков пакета, которые зовут диспетчер, зелёные.
- `node tools/agent-kit-platforms.mjs --host --verify` ставит собранный пакет начисто во временный
  каталог и печатает `rt-kit 0.46.0`.
- Выпуск собирает четыре бинарника, проверяет чистую установку на linux-x64 и публикует четыре
  платформенных пакета раньше главного.

## Stages

### 1. Rust на машине и бинарник с версией

- **Steps:**
    1. Rust поставлен на эту машину: `brew install rustup`, затем `rustup-init -y --no-modify-path` и версия из `rust-toolchain.toml` с целями `aarch64-apple-darwin` и `x86_64-apple-darwin`
       Check: `bash -c 'PATH="$HOME/.cargo/bin:$PATH" rustc --version'` → /^rustc 1\.\d+/
    2. Крейт `projects/agent-kit/rust/` с `rust-toolchain.toml` в корне отвечает версией пакета
       Check: `bash -c 'PATH="$HOME/.cargo/bin:$PATH" cargo run -q --manifest-path projects/agent-kit/rust/Cargo.toml -- --version'` → `rt-kit 0.46.0`
    3. `cargo test` крейта зелёный
       Check: `bash -c 'PATH="$HOME/.cargo/bin:$PATH" cargo test -q --manifest-path projects/agent-kit/rust/Cargo.toml 2>&1 | grep -oE "[0-9]+ passed" | grep -oE "[0-9]+" | tail -1'` → >= 1
- **Readiness sign:** бинарник собирается здесь и отвечает версией пакета.
- **Verified by:** `cargo run … -- --version` — строка `rt-kit 0.46.0`.

### 2. Сборка и раскладка бинарника

- **Steps:**
    1. Цель nx `build-native` кладёт бинарник своей платформы в `dist/agent-kit/native/rt-kit`, `build:agent-kit` зовёт её после `nx build`
       Check: `bash -c 'pnpm run -s build:agent-kit >/dev/null 2>&1 && dist/agent-kit/native/rt-kit --version'` → `rt-kit 0.46.0`
    2. `binary.ts` кладёт бинарник и строку `.gitignore`, `sync` зовёт его до записи хуков, `sync --check` называет недостающий бинарник
       Check: `bash -c 'pnpm exec nx test @rt-tools/agent-kit --testFile=projects/agent-kit/src/lib/binary.spec.ts 2>&1 | grep -oE "Tests: +[0-9]+ passed" | grep -oE "[0-9]+"'` → >= 6
- **Readiness sign:** раскладка кладёт бинарник; проверка раскладки видит, когда его нет.
- **Verified by:** `pnpm exec nx test @rt-tools/agent-kit --testFile=projects/agent-kit/src/lib/binary.spec.ts` — зелёный.

### 3. Отказ диспетчера без бинарника

- **Steps:**
    1. `binary.sh` отказывает событию без бинарника, пропускает команду установки и выход из слияния, на чужой платформе называет четыре
       Check: `bash -c 'bash projects/agent-kit/tests/binary.test.sh | tail -1'` → /: ([5-9]|[1-9]\d+) ok, 0 провалов$/
    2. Обвязка наборов даёт фикстурам заглушку бинарника без `cargo`, и наборы диспетчера остаются зелёными
       Check: `bash -c '. projects/agent-kit/tests/lib.sh >/dev/null 2>&1; "$RT_KIT_BIN" --version && cd projects/agent-kit/tests && bash dispatch.test.sh >/dev/null && bash hooks-silent-pass.test.sh >/dev/null && bash turn-exit-guard.test.sh >/dev/null && echo suites-green'` → `suites-green`
- **Readiness sign:** без бинарника событие отказано с названной командой установки; с ним наборы прежние.
- **Verified by:** `bash projects/agent-kit/tests/binary.test.sh` — последняя строка без провалов.

### 4. Платформенные пакеты и выпуск

- **Steps:**
    1. `tools/agent-kit-platforms.mjs` собирает платформенный пакет и проверяет чистую установку здесь
       Check: `node tools/agent-kit-platforms.mjs --host --verify` → `rt-kit 0.46.0`
    2. Выпуск собирает четыре бинарника, проверяет чистую установку на linux-x64 и публикует платформенные пакеты раньше главного
       Check: `node tools/agent-kit-platforms.mjs --check-workflow .github/workflows/publish-agent-kit.yml` → `publish: 4 platforms before the main package`
    3. Поднятие версии выпуска поднимает и версию крейта
       Check: `node tools/agent-kit-platforms.mjs --check-versions` → `versions: package 0.46.0, crate 0.46.0`
- **Readiness sign:** выпуск знает о четырёх платформах; локально пакет ставится начисто с бинарником.
- **Verified by:** `node tools/agent-kit-platforms.mjs --host --verify` — строка `rt-kit 0.46.0`.

### 5. Это дерево и тексты

- **Steps:**
    1. Это дерево называет свою команду установки и раскладывает бинарник
       Check: `bash -c 'pnpm run -s agent-kit:sync >/dev/null 2>&1; .claude/rt-kit/bin/rt-kit --version'` → `rt-kit 0.46.0`
    2. README пакета и спецификация диспетчера говорят о бинарнике
       Check: `bash -c 'grep -l "rt-kit --version" projects/agent-kit/README.md docs/specs/agent-kit/dispatch/spec.md | wc -l | tr -d " "'` → `2`
- **Readiness sign:** в этом дереве бинарник лежит, хуки работают, тексты описывают новое.
- **Verified by:** `.claude/rt-kit/bin/rt-kit --version` — `rt-kit 0.46.0`.

## What this work does not do

- Не переносит в бинарник ни одной проверки: это задачи RT-3999 … RT-4012 эпика.
- Не ставит Rust в CI заявок (`ci.yml`): там идут `nx build` без `cargo` и наборы на заглушке бинарника;
  настоящий бинарник раннеру нужен с задачи 2, когда диспетчер переходит в него.
- Не поддерживает Windows и платформы, кроме четырёх.
