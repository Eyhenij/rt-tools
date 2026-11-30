# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этапы-кончились`
- **Stage:** 3 of 3 — все шаги отмечены движком
- **Done:** ограничитель в `time-limit.sh`, шесть случаев SC-AK-2032, спека и раскладка; живая проверка пройдена
- **Next step:** первый круг ревью, затем набор перед отправкой и PR в ветку эпика
- **PR:** not open yet

## Steps

The steps of the plan, all of them, with a mark each. Rewritten by every turn that moves the work.

- `[x]` done · `[>]` going on right now · `[ ]` not begun

Exactly one step carries `[>]`. The numbers and the names are copied from the plan and not
reworded: a check matches the two lists, and the turn exit guard counts what is not done yet.

- [x] 1.1 Файл `time-limit.sh` держит `rt_runs` и `rt_limited`, ветка perl снимает группу процессов
- [x] 1.2 Страж подключает `time-limit.sh` вместо своих функций
- [x] 1.3 Отметки набора ограничителя читают новую ветку perl
- [x] 2.1 Случаи SC-AK-2032: предел снимает вызов с потомком, код 124; TERM снимает группу; код вызова проходит
- [x] 2.2 Набор ограничителя зелёный с новыми случаями
- [x] 3.1 Сценарии: SC-AK-2021 и новый SC-AK-2032 описывают ветку perl со снятием группы
- [x] 3.2 Привязка спеки ведёт в `time-limit.sh`
- [x] 3.3 Разложенные копии совпадают с пакетом

## Decisions along the way

- **Прогон с прежней веткой perl красный не только в SC-AK-2032.** Отметки SC-AK-2021 теперь ищут
  `setpgrp`, поэтому с прежней веткой падают и три случая отметок. План ждал провалы только в
  SC-AK-2032. Итог прогона: 7 провалов, из них 4 в SC-AK-2032. Affected stage of the plan: 2.
- **Проверки шагов 1.3, 2.2 и 3.3 заменены до метки одобрения.** `plan-red` отказал: три проверки
  были зелёными до работы. Два неотправленных коммита плана сведены в один. Affected stage of the plan: 1, 2, 3.

<!-- «Цена» and «Отменено» are written before the set: `npm run task:archive` refuses without them. -->

## Sessions

### 2026-11-30

- Ревью PR #3689 тремя ролями; конфликт эпика с main снят слиянием и раскладкой, ветка эпика отправлена.
- Задача заведена на находки 3 и 4 ревью; черновик ограничителя проверен вне дерева: код 124 за 2 с, потомок не выжил; TERM, посланный perl, снимает группу, код 143.
- План прочитали product-strategist и goal-critic, трижды; по их замечаниям добавлены шаг отметок набора, проба шага 1.1 и прогон с прежней веткой.
- Живая проверка: набор ограничителя 30 ok, 0 провалов, три прогона подряд; набор стража 136 ok, 0 провалов. С прежней веткой perl через `HOOKS_OVERRIDE` — 23 ok, 7 провалов. Разложенный хук дерева под PATH без `timeout` и `gtimeout` отказал правке строки состояния за 2 с.
