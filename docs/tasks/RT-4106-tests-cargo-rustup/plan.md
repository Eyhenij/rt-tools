# План

**Task:** RT-4106 · **Branch:** RT-4106-tests-cargo-rustup
**Путь:** полный · обвязка наборов пакета правил, поиск cargo и rustc · API и вид не меняются
**Behaviour:** unchanged — обвязка наборов пакета, кода приложений нет: «заведи новый эпик с доработками»
**Причина:** обвязка наборов пакета ищет cargo в `$CARGO`, в `~/.cargo/bin` и в PATH и не спрашивает rustup, в отличие от инструмента выпуска — `docs/plans/post-049-fixes.md`, RT-4106

## Точки

- **A:** под домашней папкой без `~/.cargo/bin/cargo` и без cargo в PATH набор пишет «бинарник кита не собран» и идёт на прежнем бинарнике.
- **Эта задача доводит до:** набор собирает бинарник там, где rustup стоит вне `~/.cargo`.
- **Признак:** команда шага 1.1 → 0.

## След задачи

| Что | Где |
| --- | --- |
| Обвязка наборов (правится) | `projects/agent-kit/tests/lib.sh` |

## Решение

Решения нет: в обвязке наборов поиск cargo получает шаг `rustup which` между `$CARGO` и прежними путями, а сборка — rustc от rustup, в том же порядке, что у `tools/agent-kit-platforms.mjs`; новой функции и файла нет.

## Этапы

### 1. Cargo и rustc от rustup в обвязке наборов

- **Steps:**
    1. Обвязка наборов берёт cargo и rustc у `rustup which`, как инструмент выпуска
       Check: `set -o pipefail; env -u CARGO -u RUSTC HOME=/nonexistent-home RUSTUP_HOME="$HOME/.rustup" CARGO_HOME="$HOME/.cargo" PATH=/opt/homebrew/bin:/usr/bin:/bin bash -c '. projects/agent-kit/tests/lib.sh' 2>&1 | { grep -c 'бинарник кита не собран' || true; }` → = 0
