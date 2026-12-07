# Grill

**Описание фичи:** не нужно — починка проверки и номеров сценариев после слияния, правило уже записано в спеках `turn-guards/plan-read` и `turn-guards/plan-read/plan-drift`

## The owner request

> я влил твой пр, подтяни свежий мейн во все свои рабочие ветки

Ответ владельца в меню 06.12.2026 после PR #3996 (RT-3960). Рабочие ветки этой копии
(`.claude/worktrees/plan-approval`, строка `rt-plan-approval` в `.claude/rt-kit/assignments.md`):

- `RT-3991-plan-approval-from-main` — ветка эпика; `main` слит в неё локально (eb2936ab8), отправляется после
  слияния этой задачи.
- `RT-3960-window-last-full-path` — влита в ветку эпика PR #3996, больше не рабочая.
- `RT-3995`, `RT-3961`, `RT-3962` — веток ещё нет; берутся от ветки эпика, уже со свежим `main`.
- `RT-3942-workcopy-plan-window` — не своя: стоит в рабочей копии `.claude/worktrees/RT-3871` на базе
  `RT-3869-tree-profile`, там же своя сессия; эта копия её не трогает.

## What the tree already has

- Слияние `origin/main` (06f4af67e) в ветку эпика прошло без конфликтов, коммит eb2936ab8, не отправлен.
- Набор перед отправкой ветки эпика красный:
  - `check-specs`: SC-AK-2340…SC-AK-2345 заняты дважды — `docs/specs/agent-kit/turn-guards/plan-read/scenarios.md`
    (RT-3960) и `docs/specs/agent-kit/start-output/scenarios.md` (RT-3965 из `main`). Тесты сценариев RT-3960 —
    `projects/agent-kit/tests/plan-window-last.test.sh`.
  - `plan-drift-call --push`: «RT-3960: …guard/implementation.md, …guard/spec.md, cause-steps.test.sh,
    plan-handed.test.sh — вне плана задачи». `projects/agent-kit/assets/checks/plan-drift.mjs:186` читает план
    влитой задачи из коммита, который добавил plan.md (`${added}:${path}`); ход работы рядом берётся в последней
    версии. План RT-3960 правился после чтения ролями, четыре файла добавили правки.

## What the rules already say

- `git-workflow`: «A merge needing repairs goes into the epic branch alone, the repairs into the task branch from
  that tip.»
- `spec-driven`: «A scenario number is issued once and never reused»; «A scenario and its test title change
  together.»

**Cause:** две задачи взяли одни номера сценариев параллельно, а `plan-drift` при отправке эпика судит влитую
задачу по первому тексту её плана, а не по одобренному, — ветка эпика со свежим `main` не отправляется.

**Tasks of the grill:** 1

## Questions and answers

Вопросов нет: просьба владельца и правило `git-workflow` называют путь — починки в ветке задачи от слияния.

## Decisions

- **Сценарии RT-3960 получают новые номера, номера RT-3965 остаются.** RT-3965 влит в `main` раньше; номер
  выдаётся один раз, и переименовывается тот, что ещё не в `main`.
- **`plan-drift` берёт последнюю версию plan.md на стороне задачи** — так же, как он уже берёт ход работы.
  Одобренный план — последний текст, а не первый.
- **Слово владельца о вехе G и разбор правил по RT-3960 входят в план эпика этим же коммитом.** Слово
  06.12.2026: «Оставить на задачу». В ветку эпика своих правок не коммитят.

## What is left unclear

Ничего.
