# План

**Task:** RT-4096 · **Branch:** RT-4096-release-cargo-path
**Путь:** полный · инструмент сборки бинарника, поиск cargo и rustc · API и вид не меняются
**Behaviour:** unchanged — правка инструмента сборки выпуска, кода приложений нет: «доведи работу до прода»
**Причина:** инструмент сборки ищет cargo только в `$CARGO` и по пути установки rustup по умолчанию, а rustup, поставленный в другое место, туда ничего не кладёт — #4096, запуск 48280316772, «no cargo at /Users/runner/.cargo/bin/cargo»

## Точки

- **A:** выпуск пакета правил 0.49.0 падает на сборке под darwin-arm64: инструмент не находит cargo, в npm лежит 0.48.0.
- **Эта задача доводит до:** выпуск собирает бинарник на четырёх платформах и публикует 0.49.0.
- **Признак:** `npm view @rt-tools/agent-kit version` → `0.49.0` после слияния PR и запуска выпуска.

## След задачи

| Что | Где |
| --- | --- |
| Инструмент сборки (правится) | `tools/agent-kit-platforms.mjs` |
| Файл выпуска | `.github/workflows/publish-agent-kit.yml` |

## Решение

Решения нет: в `tools/agent-kit-platforms.mjs:build` cargo берётся у `rustup which cargo`, когда `CARGO` не задан, а `process.env.RUSTC` — у `rustup which rustc`, когда он не задан и rustup ответил. rustup вызывается через `spawnSync` в корне дерева, и его отсутствие или отказ считается «ответа нет»: дальше путь по умолчанию и прежний отказ или бинарник из реестра. Шапка инструмента называет новый порядок. Новой функции, файла или экспорта нет.

## Этапы

### 1. Cargo и rustc от rustup

- **Steps:**
    1. Без `CARGO` инструмент берёт cargo и rustc у `rustup which`, путь по умолчанию остаётся последним, а машина без rustup получает прежний отказ, а не падение вызова
       Check: `set -o pipefail; { env -u CARGO -u RUSTC HOME=/nonexistent-home RUSTUP_HOME="$HOME/.rustup" CARGO_HOME="$HOME/.cargo" node tools/agent-kit-platforms.mjs --build --target aarch64-apple-darwin --out "${TMPDIR:-/tmp}/rt4096-arm64" >/dev/null 2>&1; echo "built=$?"; env -u CARGO -u RUSTC PATH=/usr/bin:/bin HOME=/nonexistent-home "$(command -v node)" tools/agent-kit-platforms.mjs --build --target aarch64-apple-darwin --out "${TMPDIR:-/tmp}/rt4096-none" 2>&1; echo "refused=$?"; } | grep -c -e '^built=0$' -e '^agent-kit-platforms: no cargo at /nonexistent-home' -e '^refused=1$'` → = 3
    2. Кросс-сборка второй цели macOS идёт тем же путём
       Check: `env -u CARGO -u RUSTC HOME=/nonexistent-home RUSTUP_HOME="$HOME/.rustup" CARGO_HOME="$HOME/.cargo" node tools/agent-kit-platforms.mjs --build --target x86_64-apple-darwin --out "${TMPDIR:-/tmp}/rt4096-x64"` → exit 0
- **Readiness sign:** под домашней папкой без `~/.cargo/bin/cargo` и без `CARGO` инструмент собирает бинарник обеих целей macOS. До правки та же команда отвечает «no cargo at /nonexistent-home/.cargo/bin/cargo» и кодом 1.
- **Verified by:** `file "${TMPDIR:-/tmp}/rt4096-arm64/rt-kit" "${TMPDIR:-/tmp}/rt4096-x64/rt-kit"` — `Mach-O 64-bit executable arm64` и `Mach-O 64-bit executable x86_64`.

Подменённая домашняя папка повторяет образ `macos-15`: rustup стоит в PATH (`/opt/homebrew/bin/rustup` здесь), а в `~/.cargo/bin` нет ничего. `rustup which` выполняется в корне дерева, поэтому называет файлы цепочки из `rust-toolchain.toml`. Шаг выпуска ставит её и цель раньше вызова инструмента, и файл выпуска не правится.

## После слияния

Выпуск нельзя проверить до слияния: у `publish-agent-kit.yml` нет режима без публикации, а запуск с ветки опубликовал бы её. Поэтому выпуск — проверка этой правки. Запускает его исполнитель сам, в том же ходе после кнопки владельца:

1. Запуск `publish-agent-kit.yml` на `main` с `version=minor` и `metric='запуски node, jq и sed на событиях дерева: вниз'`. Режим `republish` не нужен: метки `rt-agent-kit@0.49.0` нет, версия в `projects/agent-kit/package.json` — 0.48.0.
2. Ожидание запуска до конца внутри хода; четыре сборки бинарника зелёные, в журнале нет `no cargo at`.
3. `npm view @rt-tools/agent-kit version` → `0.49.0`, `npm view @rt-tools/agent-kit-darwin-arm64 version` → `0.49.0`.
4. RT-3988, RT-4090 и RT-4096 переходят в столбец Deployed.

Если запуск упадёт после сборок бинарника, это новая причина, и её правит следующая задача того же порядка, до npm. Пакеты платформ публикуются раньше основного; если основной не ушёл, его допубликует запуск с `republish`.

## Чего эта работа не делает

- Не правит файл выпуска, сборку под Linux и шаг публикации.
- Не правит `projects/agent-kit/tests/lib.sh`: он ищет cargo в `$CARGO`, по пути по умолчанию и затем в PATH. Это сборка наборов пакета, а не выпуска. Тот же поиск у rustup для него заводится отдельной задачей после выпуска.
