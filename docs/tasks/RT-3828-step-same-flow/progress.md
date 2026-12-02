# Progress

## Where we stand

- **State:** `этапы-кончились`
- **Stage:** 3 of 3 — Журнал, план эпика, раскладка
- **Done:** этапы 1–3: правила и сценарии, `flow-rerun.mjs` с `seen` и `saved`, тесты SC-AK-2080 и SC-AK-2081,
  журнал пакета, строка выпуска в плане эпика, раскладка
- **Next step:** живая проверка, затем первый круг ревью
- **PR:** не открыт

## Steps

- `[x]` done · `[>]` going on right now · `[ ]` not begun

- [x] 1.1 Записать сценарии замера по сохранённой записи хода
- [x] 1.2 Записать правило в описание и привязку
- [x] 2.1 Перенести команду шага и перемер в свой модуль
- [x] 2.2 Отметка хранит запись хода, все команды шага меряют на ней
- [x] 2.3 Запись хода стоящей папки возвращается после обрыва
- [x] 3.1 Заметка в журнале пакета
- [x] 3.2 Строка выпуска в плане эпика
- [x] 3.3 Разложить пакет и сверить копии, адреса и длину файлов

## Decisions along the way

- 02.12: роли прочли первый план и нашли три серьёзных пробела; владелец окном выбрал «Запоминать, что видел шаг
  (Recommended)», план переписан до одобрения.
- 02.12: второе чтение ролей: снимок записи хода в `prepareStep` для всех команд шага, текст `seen` в самой отметке,
  перемер не пишет `[x]`, возврат после обрыва без удаления стоящей папки, отказ `step N` при живом прогоне, строка
  выпуска в плане эпика; этап набора слит с этапом движка, этапов три.
- 02.12: третье чтение product-strategist: `saved` кладётся перед каждой подменой, когда его ещё нет, а не только
  перед первой за прогон; в SC-AK-2081 идут случаи «файл равен `saved` — запись снята», «файл правили во время
  прогона — копия в каталоге git и отказ» и «замер убит на второй группе разобранной папки».
- 02.12: последнее чтение ролей: сверка `seen` с историей снята, перемер берёт `seen` из отметки как есть. Случай
  «отметка, затем правка раздела Decisions самого `progress.md` и один коммит» идёт в SC-AK-2080.
- 02.12, этап 2: `step --done` идёт через перемер перед PR, и под несовпавшим шагом теперь стоят его прогоны и
  строки; ожидание SC-AK-1408 дополнено ими. Бюджет перемера держит и первый проход, поэтому случай SC-AK-1825
  «бюджет вышел» берёт бюджет в 3 секунды: первый проход идёт, второго нет.
- 02.12, этап 2: перед каждой подменой записи хода стоящей папки прошлая подмена возвращается: правка, сделанная
  пока группа держала файл, кладёт копию и остаётся, и прогон выходит с кодом 1.

## Sessions

### 02.12.2026

- Разбор: команда шага, перемер перед PR, набор перемера.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-3828-step-same-flow

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 2 of 3 — Движок и набор
- **Next step:** этап 2 — перенести `runStepCommand` и `runBeforePull` в `flow-rerun.mjs`, затем `seen` и `saved`
- **PR:** не открыт

The progress in full — `docs/tasks/RT-3828-step-same-flow/progress.md`; the plan lies next to it.

### Uncommitted

```
 M docs/tasks/RT-3828-step-same-flow/progress.md
 M projects/agent-kit/assets/checks/flow-stage.mjs
 M projects/agent-kit/assets/checks/flow-step.mjs
 M projects/agent-kit/assets/checks/task-flow-script.mjs
 M projects/agent-kit/assets/hooks/git-guard-delivery-rerun.sh
 M projects/agent-kit/assets/task-flow/source/git.mjs
?? projects/agent-kit/assets/checks/flow-rerun.mjs
```

### Commits over the main branch

```
4bcab22fa docs: описание отметки шага называет запись хода, которую видела проверка (RT-3828)
49c0e4a78 docs: план RT-3828 одобрен, решения чтения ролей в ходе работы (RT-3828)
f5c6f5078 docs: разбор и план задачи RT-3828 об одном перемере шагов (RT-3828)
5daedc69a [RT-3827] При слиянии проверенной базы файл движка, удалённый базой, снимается git rm (#3851)
ba49f7192 docs: папка задачи RT-3827 разобрана в запись архива (RT-3827)
766bfb69f fix(rt:agent-kit): git rm при слиянии не обходится сокращением, переменной и дефисом после второго круга ревью (RT-3827)
15377d57a chore: убраны записи архива старше недели (RT-3827)
7eeb317e1 fix(rt:agent-kit): git rm при слиянии снимает только файл, удалённый базой, после первого круга ревью (RT-3827)
c929b599b docs: образец слияния, журнал пакета, раскладка и план эпика после этапов (RT-3827)
5f4769381 test(rt:agent-kit): сценарий SC-AK-2079 в наборе проверки движка (RT-3827)
aa2b20c67 fix(rt:agent-kit): при слиянии проверенной базы git rm снимает файл движка, удалённый базой (RT-3827)
dbb59ff48 docs: описание называет удаление файла движка, удалённого базой (RT-3827)
72f11a01a docs: разбор и план задачи RT-3827 об удалении файла движка в слиянии (RT-3827)
b29ba8ac0 [RT-3826] На ветке эпика отказ называет задачу эпика и её ветку вместо папки задачи (#3847)
75083a322 docs: папка задачи RT-3826 разобрана в запись архива (RT-3826)
ef8c30218 docs: цена, отменённое и находки задачи RT-3826 (RT-3826)
1ce881e5c chore: убраны записи архива старше недели (RT-3826)
e8bdfd82e Merge remote-tracking branch 'origin/RT-3756-intake-merge-engine' into RT-3826-merge-guard-epic-branch
35c781db2 Merge remote-tracking branch 'origin/main' into RT-3756-intake-merge-engine
c903799cf fix(rt:agent-kit): ветка эпика узнаётся как у команды задачи после второго круга ревью (RT-3826)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
