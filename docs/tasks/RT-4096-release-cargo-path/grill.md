# Grill

## The owner request

> Ебаное чмо, сука, блядь, доведи работу до прода, мразь тупая.

> Влил #4095

## What the tree already has

- RT-4090 влита в главную ветку 09.12 (`8249b14ef`, PR #4095): обе сборки под macOS идут на образе `macos-15`. В npm лежит 0.48.0.
- Выпуск 0.49.0 (запуск 48280316772) упал в задании `binaries (darwin-arm64, aarch64-apple-darwin, macos-15)`: `agent-kit-platforms: no cargo at /Users/runner/.cargo/bin/cargo, and a target build takes cargo`. Перед этим rustup поставил цепочку `1.100.1-aarch64-apple-darwin` по `rust-toolchain.toml` и цель. Остальные сборки отменены, публикация пропущена.
- `tools/agent-kit-platforms.mjs:build` берёт cargo из `$CARGO` или из `~/.cargo/bin/cargo`. На образе `macos-15` rustup стоит в PATH, но не в `~/.cargo`, поэтому шаг workflow пропускает установку rustup, а инструмент не находит cargo.
- `rustup which cargo` и `rustup which rustc` называют исполняемые файлы цепочки, которую выбрал `rust-toolchain.toml`, где бы rustup ни стоял. На этой машине это `~/.rustup/toolchains/1.100.1-aarch64-apple-darwin/bin/cargo`.

## What the rules already say

- `package-release`: выпуск — ручной запуск файла публикации пакета; пакет правил не судится проверкой загрузки.
- `deploy-flow`: правка сборки проверяется с нуля, её PR ждёт своего прогона.

**Cause:** шаг сборки бинарника знает, где стоит Rust, а инструмент ищет cargo только по пути установки rustup по умолчанию — #4096, запуск 48280316772, «no cargo at /Users/runner/.cargo/bin/cargo»

**Tasks of the grill:** 1

## Questions and answers

**Влили PR #4095?**
Влил #4095

## Decisions

- **Шаг сборки передаёт инструменту `CARGO` и `RUSTC` из `rustup which`** — rustup уже стоит на всех четырёх образах или ставится этим шагом; он и называет cargo и rustc цепочки из `rust-toolchain.toml`. Rejected: искать cargo в PATH внутри инструмента — в PATH образа может стоять cargo не той версии, а выбор цепочки — дело rustup.
- **Работа кончается в npm, а не в PR** — слова владельца «доведи работу до прода». После слияния PR исполнитель сам запускает выпуск `publish-agent-kit.yml` с версией `minor`, ждёт публикации и проверяет `npm view @rt-tools/agent-kit version` → `0.49.0`. Затем RT-3988, RT-4090 и RT-4096 переходят в столбец Deployed.

## What is left unclear

- Ничего: остальное решается по коду.
