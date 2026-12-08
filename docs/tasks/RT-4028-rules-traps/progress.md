# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этапы-кончились`
- **Stage:** живая проверка пройдена, первый круг ревью
- **Done:** все 13 шагов совпали по `step`; живая проверка записана ниже
- **Next step:** первый круг ревью теми же ролями, затем набор перед отправкой
- **PR:** not open yet

## Steps

- `[x]` done · `[>]` going on right now · `[ ]` not begun

- [x] 1.1 Отказ записи архива называет все недостающие пункты одним разом
- [x] 2.1 Правило хостинга различает поля PR при открытии и после
- [x] 2.2 Правило плана называет pipefail в проверке шага
- [x] 2.3 Роль стратега знает, когда засчитано её чтение
- [x] 2.4 Холодная часть плана велит plan-check и plan-claims до ролей
- [x] 2.5 Холодная часть коммита называет папку от slug в копии другой ветки
- [x] 3.1 Правило цикла называет строку PLAN-DIFF у набора
- [x] 3.2 Правило цикла называет строку Cause removed у набора
- [x] 3.3 Компаньон цикла привязывает статью причины к проверке
- [x] 3.4 Образец цикла даёт goal-critic разбор
- [x] 3.5 Образец цикла гоняет наборы пакета в живой проверке
- [x] 3.6 Правка пакета называет движок копии старта сессии
- [x] 3.7 Путь команды счёта окон стоит в исключениях путей

## Decisions along the way

- **Решения разбора — в `grill.md`**: флаги PR остаются в команде открытия, `plan-check` и папка от `--slug` —
  правилом, не кодом. Причины записаны там же.

## Sessions

### 2026-12-08

- Ветка взята от `RT-4005-plan-approval-finish` (062897eed); карточка #4028 в работе.
- Живая проверка: тело PR без двух разделов и ход работы без «Цена» и «Отменено» — один отказ называет все
  4 пункта (было 4 отказа); набор записи архива 186 ok, 0 провалов; `check-doc-paths`, `check-specs`,
  `check-file-size` — код 0; `agent-kit:check` сходится с пакетом; набор слога пакета 31 ok.
  `task-delivery-loop-run/SKILL.md` — 329 строк из 330.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools/.claude/worktrees/plan-approval
**Branch:** RT-4028-rules-traps

### Where we stand at the minute of the compaction

- **State:** `договорённость-записана`
- **Stage:** план написан, ждёт чтения ролями, `plan-red` и окна; движок главной копии меряет ниже
- **Next step:** роли читают план, затем `plan-red`, затем окно одобрения
- **PR:** not open yet

The progress in full — `docs/tasks/RT-4028-rules-traps/progress.md`; the plan lies next to it.

### Uncommitted

```
none
```

### Commits over the main branch

```
ef07ad4d9 fix(rt:agent-kit): отказ записи архива называет все недостающие пункты разом (RT-4028)
7337c31b7 docs(rt:agent-kit): разбор и план задачи после первого чтения ролями (RT-4028)
b67b1409e docs(rt:agent-kit): ход работы задачи (RT-4028)
224ff153a docs(rt:agent-kit): план задачи — вызовы recordOf не меняются (RT-4028)
62079c698 docs(rt:agent-kit): план задачи — тексты правил о ловушках этапа плана и отправки (RT-4028)
f0065b36f docs(rt:agent-kit): разбор задачи — тексты правил о ловушках этапа плана и отправки (RT-4028)
062897eed docs(rt:agent-kit): план эпика — точка B6, единица счёта G, условие закрытия, признаки с командами
537c3aa0a [RT-4026] Ответ на окно плана эпика виден следующей сессии (#4031)
a31ef36d8 docs(rt:agent-kit): запись архива поиска ответа окна плана эпика, папка задачи разобрана (RT-4026)
fced676cf docs(rt:agent-kit): ход работы называет цену и отменённое (RT-4026)
69211431f docs(rt:agent-kit): ход работы называет второй круг ревью (RT-4026)
28fbce8c0 fix(rt:agent-kit): правки после второго круга ревью (RT-4026)
d314303da fix(rt:agent-kit): правки после первого круга ревью (RT-4026)
64d37312b docs(rt:agent-kit): подспек plan-read/answer, точка B5 и порядок в плане эпика, копии движка (RT-4026)
2018b6219 feat(rt:agent-kit): ответ окна плана эпика ищется во всех записях сессий дерева (RT-4026)
1e47654d4 docs(rt:agent-kit): план задачи после первого чтения ролями (RT-4026)
6db40522e docs(rt:agent-kit): ход работы задачи (RT-4026)
4354f4789 docs(rt:agent-kit): разбор и план — ответ окна плана эпика виден следующей сессии (RT-4026)
27ac3335e [RT-3995] Ответ на окно одобрения плана виден следующей сессии (#4027)
e639c09c6 docs(rt:agent-kit): запись архива поиска ответа окна, папка задачи разобрана (RT-3995)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
