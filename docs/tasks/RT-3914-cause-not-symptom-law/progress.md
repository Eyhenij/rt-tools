# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этап-идёт`
- **Stage:** 1 of 3 — Закон и тексты
- **Done:** разбор и план после первого чтения ролями (ps 2, gc 2, qa 4 замечания — все приняты);
  `plan-run` — 12 шагов красные, наборы зелёные, 83 с; второе чтение — ps, gc, qa ok; план одобрен владельцем 05.12, `plan-red` записал метку cd9f2a7e1dff
- **Next step:** статья закона первой в «Articles», затем частные места
- **PR:** ещё не открыт

## Steps

The steps of the plan, all of them, with a mark each. Rewritten by every turn that moves the work.

- `[x]` done · `[>]` going on right now · `[ ]` not begun

Exactly one step carries `[>]`. The numbers and the names are copied from the plan and not
reworded: a check matches the two lists, and the turn exit guard counts what is not done yet.

- [x] 1.1 Статья закона о ходе работы
- [x] 1.2 Частные места ссылаются на закон
- [x] 1.3 Тексты хода задачи называют причину и её источник
- [x] 1.4 Роли сверяют работу с причиной и миссией
- [x] 1.5 Шаблон плана несёт строку причины
- [x] 2.1 Отказ плану без строки причины
- [x] 2.2 Запись плана судит строку причины
- [x] 2.3 Чтение разбора ролями эпика
- [x] 2.4 Окно о плане эпика ждёт строки причины и чтения разбора
- [x] 3.1 Сценарии спеки чтения плана
- [x] 3.2 Закон разложен в дерево
- [x] 3.3 Журнал пакета

## Decisions along the way

- **План эпика RT-3913 строки причины не несёт** — он одобрен до этой задачи; при его следующей правке
  окно потребует строку. Affected stage of the plan: нет.
- **Превышение:** `docs/specs/agent-kit/turn-guards/plan-read/spec.md` — две статьи раздела плана эпика и строка
  истории: проверка спек требует статью для каждой привязки новых `causeProblem`, `causeSources`,
  `analysisFault` в компаньоне спеки. Affected stage of the plan: 3.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/plan-read/spec.md` — две статьи раздела плана эпика и
  строка истории, без них проверка спек отказывает привязкам новых функций.
- **Файл добавлен:** `.claude/skills/task-flow/implementation.md` — компаньон дерева называет новую статью
  правила `task-flow`; без него раскладка пишет долг статьи без адреса.
- **Файл добавлен:** `.claude/skills/task-flow-plan/implementation.md` — компаньон дерева называет новую статью
  о строке причины в шапке плана.
- **Файл добавлен:** `.claude/skills/epic-flow/implementation.md` — компаньон дерева называет новую статью об
  эпике из инцидента.
- **Файл добавлен:** `.claude/skills/task-delivery-loop/implementation.md` — компаньон правки правила цикла
  задачи; страж коммита не пускает правку статьи без компаньона.

## Sessions

### 2026-12-05

- разбор и план записаны, первое чтение ролями: 8 замечаний, все исправлены в разборе и плане
