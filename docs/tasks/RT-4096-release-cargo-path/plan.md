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
- **Readiness sign:** инструмент собирает бинарник с cargo, который назвал rustup, а не с путём по умолчанию.
- **Verified by:** `CARGO="$(rustup which cargo)" RUSTC="$(rustup which rustc)" node tools/agent-kit-platforms.mjs --build --target aarch64-apple-darwin --out "${TMPDIR:-/tmp}/rt4096-native"` — код 0, бинарник в папке.

## Чего эта работа не делает

- Не правит инструмент сборки, сборку под Linux и шаг публикации.
