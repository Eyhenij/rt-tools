# Progress

## Where we stand

- **State:** `договорённость-записана`
- **Stage:** 1 of 2 — Прогон и хуки запускают меньше программ
- **Done:** RT-3944 влита, свежий main влит в ветку эпика локально, замеры сняты, разбор и план написаны
- **Next step:** план читают роли, затем красный запуск и окно владельцу
- **PR:** not open yet

## Steps

- [>] 1.1 Бинарник собирается один раз за прогон
- [ ] 1.2 Длинные наборы идут первыми, ответы проб переживают прогон
- [ ] 1.3 Вложенный набор не идёт второй раз
- [ ] 1.4 Общие файлы хуков не запускают лишних программ
- [ ] 2.1 Копии пакета равны источникам
- [ ] 2.2 Прогон измерен и укладывается в предел

## Decisions along the way

- Пока нет.

## Sessions

### 2026-12-10

- Слияние main в ветку эпика, замеры, разбор и план.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-3923-suites-within-step-limit

### Where we stand at the minute of the compaction

- **State:** `договорённость-записана`
- **Stage:** 1 of 2 — Прогон и хуки запускают меньше программ
- **Next step:** план читают роли, затем красный запуск и окно владельцу
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3923-suites-within-step-limit/progress.md`; the plan lies next to it.

### Uncommitted

```
none
```

### Commits over the main branch

```
21c5cd096 docs(rt:agent-kit): разбор и план прогона наборов в пределе шага (RT-3923)
bd89a501d Merge main into RT-3869-tree-profile: ветка эпика на свежей главной (RT-3869)
5fc1acee6 Merge pull request #4158 from Eyhenij/RT-3944-epic-merge-workcopy
3ed55652a docs(rt:agent-kit): запись архива слияния задачи по замороженной копии, папка задачи разобрана (RT-3944)
6107c509c docs(rt:agent-kit): второй круг ревью без правок записан (RT-3944)
04a5c6f9b docs(rt:agent-kit): запись архива с вышедшим сроком убрана (RT-3944)
a510e0db7 fix(rt:agent-kit): план чужой задачи слияние не пропускает после первого круга ревью (RT-3944)
bbae3074e docs(rt:agent-kit): живая проверка слияния задачи по замороженной копии записана (RT-3944)
270589968 docs(rt:agent-kit): ход работы назван по измеренному состоянию (RT-3944)
a485c766c feat(rt:agent-kit): слияние задачи в ветку эпика судится по замороженной копии плана (RT-3944)
… and 108 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
