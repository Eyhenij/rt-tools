# План

**Task:** RT-4096 · **Branch:** RT-4096-release-cargo-path
**Путь:** полный · файл выпуска пакета, одна строка шага сборки · API и вид не меняются
**Behaviour:** unchanged — правка шага сборки в файле выпуска, кода приложений нет: «доведи работу до прода»
**Причина:** шаг сборки бинарника знает, где стоит Rust, а инструмент ищет cargo только по пути установки rustup по умолчанию — #4096, запуск 48280316772, «no cargo at /Users/runner/.cargo/bin/cargo»

## Точки

- **A:** выпуск пакета правил 0.49.0 падает на сборке под darwin-arm64: инструмент не находит cargo, в npm лежит 0.48.0.
- **Эта задача доводит до:** выпуск собирает бинарник на четырёх платформах и публикует 0.49.0.
- **Признак:** `npm view @rt-tools/agent-kit version` → `0.49.0` после слияния PR и запуска выпуска.

## След задачи

| Что | Где |
| --- | --- |
| Файл выпуска (правится) | `.github/workflows/publish-agent-kit.yml` |
| Инструмент сборки | `tools/agent-kit-platforms.mjs` |

## Решение

Решения нет: задача передаёт инструменту два пути через переменные окружения в одной строке шага сборки; нового кода, файла или символа нет.

## Этапы

### 1. Cargo из rustup

- **Steps:**
    1. Шаг сборки передаёт инструменту cargo и rustc цепочки из `rustup which`
       Check: `grep -c 'CARGO="$(rustup which cargo)" RUSTC="$(rustup which rustc)" node tools/agent-kit-platforms.mjs --build' .github/workflows/publish-agent-kit.yml` → = 1
- **Readiness sign:** инструмент собирает бинарник с cargo, который назвал rustup, когда пути по умолчанию нет.
- **Verified by:** сбой образа `macos-15` воспроизводится на этой машине: домашняя папка подменена, `~/.cargo/bin/cargo` по ней не существует.
  Без переменной `env -u CARGO HOME=/nonexistent-home RUSTUP_HOME="$HOME/.rustup" CARGO_HOME="$HOME/.cargo" node tools/agent-kit-platforms.mjs --build --target aarch64-apple-darwin --out "${TMPDIR:-/tmp}/rt4096-a"` отвечает «no cargo at /nonexistent-home/.cargo/bin/cargo» и кодом 1. С переменными шага, то же плюс `CARGO="$(rustup which cargo)" RUSTC="$(rustup which rustc)"`, код 0, а `file` называет бинарник `Mach-O 64-bit executable arm64`.

Строка встаёт после `rustup show active-toolchain || rustup toolchain install` и `rustup target add`. К ней цепочка из `rust-toolchain.toml` уже стоит, и `rustup which` называет её файлы: и на образе, где rustup предустановлен, и там, где его ставит ветка `if` того же шага.

## После слияния

Выпуск нельзя проверить до слияния: у `publish-agent-kit.yml` нет режима без публикации, а запуск с ветки опубликовал бы её. Поэтому выпуск — проверка этой правки, и запускает его исполнитель сам, в том же ходе после кнопки владельца:

1. Запуск `publish-agent-kit.yml` на `main` с `version=minor` и `metric='запуски node, jq и sed на событиях дерева: вниз'`. Режим `republish` не нужен: метки `rt-agent-kit@0.49.0` нет, версия в `projects/agent-kit/package.json` — 0.48.0.
2. Ожидание запуска до конца внутри хода; обе сборки под macOS зелёные, в журнале нет `no cargo at`.
3. `npm view @rt-tools/agent-kit version` → `0.49.0`, `npm view @rt-tools/agent-kit-darwin-arm64 version` → `0.49.0`.
4. RT-3988, RT-4090 и RT-4096 переходят в столбец Deployed.

Если запуск упадёт после сборок бинарника, это новая причина. Её правит следующая задача того же порядка, до npm. Пакеты платформ публикуются раньше основного. Если основной пакет не ушёл, его допубликует запуск с `republish`.

## Чего эта работа не делает

- Не правит инструмент сборки, сборку под Linux и шаг публикации.
