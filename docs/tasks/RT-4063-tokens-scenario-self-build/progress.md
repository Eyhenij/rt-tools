# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `задача-взята`
- **Stage:** 0 of 1 — план прочитан ролями, ждёт одобрения владельца
- **Done:** разбор и план; qa-engineer, product-strategist — `PLAN-REVIEW 66c37981… ok`, goal-critic — `PLAN-REVIEW 95901b63… ok`
- **Next step:** окно одобрения плана, затем этап 1
- **PR:** not open yet

## Steps

- `[x]` done · `[>]` going on right now · `[ ]` not begun

- [>] 1.1 Сценарий не читает `dist/`
- [ ] 1.2 Сценарий собирает `tokens.css` из `tokens.package.scss`, и каждый вызов разреза пишет во временную папку
- [ ] 1.3 Сценарий зелёный под `CI=1`
- [ ] 1.4 Описание сценария SC-UKV-1780 не требует собранных токенов

## Decisions along the way

- **Шесть проверок `tools/tests/check-kit-weight-live.test.sh` в CI не идут** — сценарий пропускается без собранного кита, а шаг «Kit weight» сверяет только вес с порогом, не поведение самой проверки (замер из другой папки, `--package`, отказ `--write --package`, выход 1 при пороге ниже замера, отказ без связывания, стиль компонента один раз). Замечание goal-critic; по его гипотезе так было и до эпика. Уходит отдельной задачей, в этой не правится. Affected stage of the plan: 1.
