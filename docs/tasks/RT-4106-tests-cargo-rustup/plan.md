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
       Check: `set -o pipefail; d="$(mktemp -d)"; printf '#!/bin/sh\necho "stub rustc=[$RUSTC]"\n' > "$d/cargo"; chmod +x "$d/cargo"; rm -f projects/agent-kit/rust/target/debug/rt-kit; { env -u CARGO -u RUSTC HOME=/nonexistent-home RUSTUP_HOME="$HOME/.rustup" CARGO_HOME="$HOME/.cargo" PATH=/opt/homebrew/bin:/usr/bin:/bin bash -c '. projects/agent-kit/tests/lib.sh && test -x projects/agent-kit/rust/target/debug/rt-kit && echo built' 2>&1; env -u RUSTC CARGO="$d/cargo" bash -c '. projects/agent-kit/tests/lib.sh' 2>&1; } | awk '/бинарник кита не собран/{w++} /^built$/{b++} /^stub rustc=\[\]$/{s++} END{print (w==0 && b==1 && s==1) ? "ok" : "red w=" w+0 " b=" b+0 " s=" s+0}'` → `ok`

Проверка удаляет прежний отладочный бинарник и требует новый: сломанная обвязка не даст строки `built`. Вторая половина держит порядок: `$CARGO`, названный вызывающим, остаётся первым и не получает rustc от rustup. До правки она отвечает `red w=1 b=0 s=1`. rustup спрашивается из папки крейта `projects/agent-kit/rust`: ответ `rustup which` зависит от папки, а набор, запущенный снаружи дерева, иначе получил бы цепочку по умолчанию.
