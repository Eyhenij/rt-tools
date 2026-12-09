# Grill

## The owner request

> заведи новый эпик с доработками и задачи в нём на борде

> Одобряю план RT-4105

## What the tree already has

- `projects/agent-kit/tests/lib.sh:34-35` берёт cargo из `$CARGO`, затем `~/.cargo/bin/cargo`, затем `command -v cargo`. rustup не спрашивает. Неудачная сборка лишь пишет в stderr «бинарник кита не собран», и наборы идут дальше на прежнем `target/debug/rt-kit-suites`.
- `tools/agent-kit-platforms.mjs:build` после RT-4096 берёт cargo у `rustup which cargo` в корне дерева и принимает ответ только при коде 0. rustc он берёт у `rustup which rustc`, только если cargo пришёл от rustup.
- На этой машине rustup стоит из Homebrew (`/opt/homebrew/bin/rustup`). `/opt/homebrew/bin` не держит ни cargo, ни rustc. `~/.cargo/bin/cargo` — ссылка, поставленная руками.
- Признак эпика для этой задачи сегодня даёт 1: под подменённой домашней папкой, без ссылки и без cargo в PATH набор пишет «бинарник кита не собран».

## What the rules already say

- `agent-kit-source`: правка источника пакета — сборка и раскладка, затем `agent-kit:check`.
- `code-design`: решение живёт в одном месте; два места с разной логикой поиска cargo — то, что эпик снимает.

**Cause:** обвязка наборов пакета ищет cargo в `$CARGO`, в `~/.cargo/bin` и в PATH и не спрашивает rustup, в отличие от инструмента выпуска — `docs/plans/post-049-fixes.md`, RT-4106

**Tasks of the grill:** 1

## Questions and answers

**Одобрен план эпика RT-4105 с этой задачей?**
Одобряю план RT-4105

## Decisions

- **`lib.sh` спрашивает `rustup which cargo` и `rustup which rustc` в корне дерева после `$CARGO` и до прежних путей; ответ берётся только при коде 0, rustc — только вместе с cargo от rustup** — тот же порядок, что у `tools/agent-kit-platforms.mjs`. Rejected: вызывать из оболочки сам инструмент сборки — он копирует бинарник в другую папку и собирает release, а наборам нужна отладочная сборка в `target/debug`.

## What is left unclear

- Ничего: остальное решается по коду.
