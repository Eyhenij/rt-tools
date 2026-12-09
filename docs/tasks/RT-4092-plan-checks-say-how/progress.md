# Ход работы

## Где стоим

- **Состояние:** `этапы-кончились`
- **Этап:** 4 из 4 — Сценарии в спеках и раскладка
- **Сделано:** все четыре этапа, живая проверка «красное до» записана
- **Следующий шаг:** первый круг ревью — qa-engineer, goal-critic, product-strategist
- **PR:** не открыт

## Шаги

- [x] 1.1 Отказ строки причины называет место причины и источника
- [x] 1.2 Чтение плана и диффа после одного `cd` на абсолютный путь засчитано, другие формы `cd` отказаны с голой формой, подсказка велит вызов на часть
- [x] 1.3 Запись копии плана для владельца отказана с указанием открыть окно плана — в JS и в бинарнике
- [x] 1.4 Сценарии бинарника стража зелёные, прежний страж не сломан
- [x] 2.1 Чтение роли прячет те же служебные каталоги, которые вердикт не судит, а ветка стопки судится против родительской
- [x] 3.1 Проверка шага с рекурсивным поиском по корню или по `.claude` и с флагом, которого нет в коде дерева, — ошибка плана
- [x] 4.1 Восемь сценариев стоят в спеках
- [x] 4.2 Копии разложены и аудит раскладки зелёный

## Решения по ходу

- **`projects/agent-kit/assets/hooks/flow-step-guard.sh` превышение — быстрый путь хука пропускал команду shell без
  имени `plan.md` или `progress.md`, и запись `plan-<отпечаток>.md` не доходила до проверки.** Узор быстрого пути и
  список частей отказа получили имя копии плана; строк не прибавилось. Affected stage of the plan: 1.
- **Строка проверки копии плана стоит третьей в `shellGuards` и в `guards` бинарника** — вторую строку
  (записи сессии) читают по индексу `guards[1]`, а отказ берётся у первой названной строки: копия плана
  должна стоять раньше строки «progress и plan», иначе `git show …plan.md > …/plan-<отпечаток>.md` получил бы
  прежний отказ. Affected stage of the plan: 1.
- **`rg` в проверке шага отказан уже, чем `grep -r`: только с `-uu`, с `--hidden` вместе с `--no-ignore` по корню
  или с `--no-ignore` по `.claude`.** Без этих флагов `rg` не читает скрытые каталоги и пропущенные по
  `.gitignore`, и `.claude/worktrees` он не достигает. Affected stage of the plan: 3.
- **`projects/agent-kit/assets/checks/plan-proof.mjs` превышение — 196 → 206, на 10 строк при бюджете плюс 8:** экспорт `bareCall`
  и ветка отказа «the bare form is» в `planProofFault` легли двумя строками сверх счёта; прежнюю форму подсказки
  пришлось оставить первой ради SC-AK-2418. Affected stage of the plan: 1.
- **`projects/agent-kit/assets/checks/plan-drift.mjs` превышение — исходящие связи 0 → 1:** чтение диффа судит
  голую форму вызова той же функцией `bareCall`, что и чтение плана; вторая копия разбора `cd` разошлась бы с
  первой. Связь идёт к `plan-proof.mjs`, цикла нет. Affected stage of the plan: 1.
- **Файл добавлен:** `projects/agent-kit/assets/hooks/flow-step-guard.sh` — быстрый путь хука не пропускал запись копии плана к проверке; причина в первой строке решений выше.
- **Файл добавлен:** `.claude/hooks/flow-step-guard.sh` — разложенная копия того же хука после `agent-kit:sync`.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/plan-read/cause/scenarios.md` — сценарий SC-AK-2535 шага 4.1.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/plan-read/handed/scenarios.md` — сценарий SC-AK-2538 шага 4.1.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md` — сценарии SC-AK-2536, 2537, 2539 и 2540 шага 4.1.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/plan-read/plan-claims/scenarios.md` — сценарии SC-AK-2541 и 2542 шага 4.1.

## Сессии

### 2026-12-09

- Разбор: 17 находок сверены по `main` a3f4f3e29, все в силе, две частично.
- Наборы до правки: flow-decision 164, plan-proof 117, plan-handed 22, plan-drift 93, plan-claims 84 — все зелёные.
- Живая проверка: новые наборы над проверками ветки эпика (`git archive origin/RT-4091-review-findings-to-checks`) —
  plan-claims-steps 0 ok / 19 провалов, plan-drift-base 2 / 5, plan-proof-cd 3 / 11, flow-step-guard-handoff 8 / 6,
  flow-decision 164 / 1 (SC-AK-2535). Над веткой задачи — 19, 7, 14, 14 и 165 ok, 0 провалов.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-4092-plan-checks-say-how

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 1 из 4 — Отказы окна плана и записи его копии говорят, как пройти
- **Next step:** шаг 1.1 — текст отказа строки причины и сценарий SC-AK-2535
- **PR:** не открыт

The progress in full — `docs/tasks/RT-4092-plan-checks-say-how/progress.md`; the plan lies next to it.

### Uncommitted

```
 M projects/agent-kit/assets/checks/plan-claims.mjs
```

### Commits over the main branch

```
fb4dedae1 fix(rt:agent-kit): ветка стопки судится против родительской, роль не читает служебные каталоги (RT-4092)
204c5b128 fix(rt:agent-kit): запись копии плана рукой отказана с указанием открыть окно плана (RT-4092)
363454a01 fix(rt:agent-kit): чтение роли после cd на абсолютный путь засчитано, отказ называет голую форму (RT-4092)
c3ae84bf3 fix(rt:agent-kit): отказ строки причины называет место причины и источника (RT-4092)
a5efd151f docs(rt:message-bus): план RT-4092 — прежние наборы внутри проверок новых шагов
9a515c768 docs(rt:message-bus): план RT-4092 после второго чтения ролями
30bdd07a8 docs(rt:message-bus): план RT-4092 после чтения ролями
3c9522a51 docs(rt:message-bus): план задачи RT-4092
bfa620064 docs(rt:message-bus): папка задачи RT-4092 — разбор находок ревью правил
66a889c91 docs(rt:message-bus): план эпика RT-4091 — находки ревью правил закрывают проверки
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
