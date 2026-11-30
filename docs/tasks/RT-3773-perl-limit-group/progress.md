# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `задача-взята`
- **Stage:** 0 of 3 — план прочитан ролями дважды, ждёт одобрения владельца
- **Done:** задача RT-3773 заведена в эпике RT-3686, ветка взята от ветки эпика, разбор и план записаны
- **Next step:** одобрение плана владельцем, затем этап 1
- **PR:** not open yet

## Steps

The steps of the plan, all of them, with a mark each. Rewritten by every turn that moves the work.

- `[x]` done · `[>]` going on right now · `[ ]` not begun

Exactly one step carries `[>]`. The numbers and the names are copied from the plan and not
reworded: a check matches the two lists, and the turn exit guard counts what is not done yet.

- [>] 1.1 Файл `time-limit.sh` держит `rt_runs` и `rt_limited`, ветка perl снимает группу процессов
- [ ] 1.2 Страж подключает `time-limit.sh` вместо своих функций
- [ ] 1.3 Отметки набора ограничителя читают новую ветку perl
- [ ] 2.1 Случаи SC-AK-2032: предел снимает вызов с потомком, код 124; TERM снимает группу; код вызова проходит
- [ ] 2.2 Набор ограничителя зелёный с новыми случаями
- [ ] 3.1 Сценарии: SC-AK-2021 и новый SC-AK-2032 описывают ветку perl со снятием группы
- [ ] 3.2 Привязка спеки ведёт в `time-limit.sh`
- [ ] 3.3 Разложенные копии совпадают с пакетом

## Decisions along the way

<!-- «Цена» and «Отменено» are written before the set: `npm run task:archive` refuses without them. -->

## Sessions

### 2026-11-30

- Ревью PR #3689 тремя ролями; конфликт эпика с main снят слиянием и раскладкой, ветка эпика отправлена.
- Задача заведена на находки 3 и 4 ревью; черновик ограничителя проверен вне дерева: код 124 за 2 с, потомок не выжил; TERM, посланный perl, снимает группу, код 143.
- План прочитали product-strategist и goal-critic, дважды; по их замечаниям добавлены шаг отметок набора, проба шага 1.1 и прогон с прежней веткой.
