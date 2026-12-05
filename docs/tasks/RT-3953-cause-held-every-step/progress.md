# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `разбор-кончился`
- **Stage:** 3 of 3 — все шаги отмечены движком
- **Done:** план одобрен 05.12 (b0ea7e0611a3); этапы 1–3: движок, роли и закон об эпиках, сценарии и журнал
- **Живая проверка (05.12):** разбор и план RT-3936, RT-3937, RT-3938 получают отказ — строки причины нет, как
  названо во «Входе» плана; разбор и план RT-3953 и план эпика проходят. Наборы: cause-steps 12/12,
  plan-proof 86/86, plan-revised 21/21, owner-waits-replay 15/15, plan-drift 58/58, flow-decision 164/164,
  task-new-epic 45/45.
- **Next step:** первый круг ревью
- **PR:** ещё не открыт

## Steps

The steps of the plan, all of them, with a mark each. Rewritten by every turn that moves the work.

- `[x]` done · `[>]` going on right now · `[ ]` not begun

Exactly one step carries `[>]`. The numbers and the names are copied from the plan and not
reworded: a check matches the two lists, and the turn exit guard counts what is not done yet.

- [x] 1.1 Строка причины разбора просьбы
- [x] 1.2 Окно плана задачи судит причину плана и разбора
- [x] 1.3 Ответ роли о плане называет причину
- [x] 1.4 Ответ о сверке итога называет снятую причину
- [x] 1.5 Наборы с ответами ролей
- [x] 2.1 Роли сверяют работу с причиной
- [x] 2.2 Закон об эпиках
- [x] 2.3 Доводы закона о ходе работы возвращены
- [x] 2.4 План эпика несёт строку причины
- [x] 3.1 Сценарии подобласти строки причины
- [x] 3.2 Журнал пакета

## Decisions along the way

- **Файл добавлен:** `projects/agent-kit/assets/pitfalls/epic-flow.md` — холодная часть правила `epic-flow` называла прежний закон; статьи об эпике теперь в законе об эпиках (находка qa первого круга).
- **Файл добавлен:** `.claude/skills/epic-flow/pitfalls.md` — разложенная копия холодной части правила `epic-flow`.
- **Связи `projects/agent-kit/tests/cause-steps.test.sh`: исходящие 0 → 1, а не 0 → 3** — импорты модулей движка стоят строкой внутри `node -e` и в граф связей не попадают. Affected stage of the plan: 1.
- **Признак причины на отправке читает шапку плана без учёта регистра, как `causeOf`** — находка qa первого круга: копия выражения в `plan-drift.mjs` читала весь план с учётом регистра. Импорт `causeProblem` строка «Dependencies» не допускает, поэтому выражение выровнено по шапке. Affected stage of the plan: 1.

## Sessions

### 2026-12-05

- разбор и план записаны после слепого ревью PR #3952 и слова владельца «Вливай, остальное — новой задачей
  эпика»
