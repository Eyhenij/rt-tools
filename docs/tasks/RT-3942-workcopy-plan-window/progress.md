# Progress

## Where we stand

- **State:** `этапы-кончились`
- **Stage:** 4 of 4 — все шаги сделаны
- **Done:** все девять шагов; наборы пакета зелёные, последний красный `decide-binary` исправлен
- **Next step:** первый круг ревью: qa-engineer, goal-critic, product-strategist
- **PR:** not open yet

## Steps

- [x] 1.1 Две стороны движка собраны в одну
- [x] 1.2 Дерево с папкой в истории работает как на main
- [x] 2.1 Отметка, шаги и разбор папки держатся на плане с диска
- [x] 2.2 Окно о плане на диске встаёт после чтения ролями и красного запуска
- [x] 2.3 Ветка вида `<type>/<KEY>-<n>` проходит сценарий целиком
- [x] 3.1 Бинарник читает базу, форму ветки и папку задачи из профиля
- [x] 3.2 Хуки пропускают и отказывают по папке в рабочей копии
- [x] 4.1 Установленные копии пакета равны источникам
- [x] 4.2 Номера сценариев эпика свободны от номеров главной

## Decisions along the way

- **Разбор в рабочей копии после одобрения растёт свободно, замораживаются план и файлы проверок** — так уже
  решено на main для папки в истории; прежний отказ шагу за правку разбора уходит (SC-AK-2123). Affected stage of
  the plan: 2.
- `projects/agent-kit/tests/task-folder-workcopy.test.sh` — отказ от номеров SC-AK-2700…2705: их несёт
  `task-folder-workcopy-window.test.sh`, этот набор идёт примером и держит свои прежние номера.
- `projects/agent-kit/tests/task-folder-workcopy-hooks.test.sh` — отказ от номеров SC-AK-2700…2705: их
  несёт набор окна, этот держит номера хуков.
- `projects/agent-kit/tests/tree-profile.test.sh` — отказ от номеров SC-AK-2700…2705: набор держит номера
  профиля дерева.
- Вне следа правлены `projects/agent-kit/rust/src/sha256.rs`, `guard_rules.rs` и тесты охраны: бинарнику нужен
  отпечаток текста с диска и знание папки этой ветки. `projects/agent-kit/assets/pitfalls/task-flow.2.md`
  укорочен: после слияния с main он перерос предел текста на 24 знака.
- Слияние через `az repos pr update` бинарник теперь относит к `pr_merge`: набор `decide-binary` после слияния
  main сверяет такой вызов. Остальные вызовы `az` в классах бинарника не делаются, как и стоит в плане.

## Sessions

### 2026-12-10

- Слияние main в ветку эпика, пробное сведение движка в отдельной копии: из 10 красных наборов четыре
  названы причинами этой задачи.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-3942-workcopy-plan-window

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 2 of 4 — План в рабочей копии проходит путь одобрения
- **Next step:** довести три набора этапа 2 до нуля провалов
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3942-workcopy-plan-window/progress.md`; the plan lies next to it.

### Uncommitted

```
 M projects/agent-kit/assets/pitfalls/task-flow.2.md
```

### Commits over the main branch

```
a939893a5 feat(rt:agent-kit): бинарник охраны знает вид дерева, номера сценариев эпика свободны (RT-3942)
3b66095f8 feat(rt:agent-kit): одобрение плана читает папку задачи с диска (RT-3942)
b1e0730a4 docs(rt:agent-kit): разбор и план окна плана в рабочей копии (RT-3942)
e9e42f324 docs(rt:agent-kit): разбор и план окна плана в рабочей копии (RT-3942)
0250a7e28 docs(rt:agent-kit): разбор и план окна плана в рабочей копии (RT-3942)
c776e4329 Merge main into RT-3869-tree-profile: ветка эпика на свежей главной (RT-3869)
09f54bc08 [RT-3871] Сдача на Azure DevOps: проверки PR, карточки Boards и запуски CI через az (#3940)
95ee6ecb5 docs(rt:agent-kit): расхождения с решением плана записаны (RT-3871)
638e21c3a docs(rt:agent-kit): запись архива сдачи на Azure, папка задачи разобрана (RT-3871)
781539fe1 fix(rt:agent-kit): блок git add снова называет дерево вида workcopy (RT-3871)
… and 87 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
