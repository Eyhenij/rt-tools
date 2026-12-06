# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `задача-взята`
- **Stage:** 0 of 2 — план записан, ждёт чтения ролями и окна владельца
- **Done:** разбор и план записаны; секрет `NPM_TOKEN` обновлён владельцем 2026-12-06T04:04:36Z
- **Next step:** чтение плана ролями, окно одобрения
- **PR:** ещё не открыт

## Steps

The steps of the plan, all of them, with a mark each. Rewritten by every turn that moves the work.

- `[x]` done · `[>]` going on right now · `[ ]` not begun

Exactly one step carries `[>]`. The numbers and the names are copied from the plan and not
reworded: a check matches the two lists, and the turn exit guard counts what is not done yet.

- [>] 1.1 Логический вход republish у workflow
- [ ] 1.2 Сверка содержимого пакета с меткой
- [ ] 1.3 Шаг проверки выставляет VERSION
- [ ] 1.4 Подъём версии, раскладка, сценарий, коммит версии и метка пропускаются при допубликации
- [ ] 2.1 0.46.0 в реестре

## Decisions along the way

- **Файл добавлен:** `projects/agent-kit/CHANGELOG.md` — моя локальная проверка `tools/release-metric.mjs` дописала строку «Метрика выпуска» под 0.45.1; до одобрения плана гард не даёт её убрать, после одобрения она убирается, и ветка этот файл не меняет

## Sessions

### 2026-12-06

- эпик RT-3913 влит владельцем в главную (PR #3971); выпуск 0.46.0 (прогон 47605898124) упал на публикации:
  npm ответил `E404`, в главной остались коммит версии `8746238a0` и метка `rt-agent-kit@0.46.0`, в реестре
  0.45.1. Владелец обновил секрет `NPM_TOKEN`; задача RT-3972 заведена вне эпика по его слову, строка
  назначения копии переписана его словами
