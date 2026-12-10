# Progress

## Where we stand

- **State:** `разбор-кончился`
- **Stage:** 1 of 1 — отказ несёт тексты главной и ожидание эпика
- **Done:** главная влита в эпик локально, b4217bcf2; шаги 1.1–1.5 закрыты
- **Next step:** первый круг ревью, затем набор перед отправкой
- **PR:** not open yet

## Steps

- [x] 1.1 `diffProofFault` называет пять случаев главной, сценарии причины зелёные
- [x] 1.2 Набор ожидания держит код 8 на четырёх незасчитанных чтениях
- [x] 1.3 Правило спеки и сценарий SC-AK-2566 говорят об ответе, который не засчитан
- [x] 1.4 Раскладка дерева совпадает с пакетом
- [x] 1.5 План эпика называет RT-4129 влитой, RT-4141 в работе и то, что рабочие ветки берут главную после неё

## Decisions along the way

- **Первый круг ревью.** Три роли, серьёзных находок нет, правок нет. Списано: тексты отказов держит `cause-steps`, пятый текст — прежний случай без ответа роли. Вне плана: оборванная роль читается как идущая, подсказка незасчитанного чтения не называет `drift` — обе пришли с текстами главной.
- **Цена:** две редакции плана до окна: первая не называла рабочие ветки.
- **Отменено:** нет

## Sessions

### 2026-12-10

- Живая проверка: до правки `cause-steps` 27 ok и 9 провалов, после — 36 ok; `plan-drift-pending` 8 ok, `plan-drift` 93 ok, `plan-proof-cd` 15 ok. Полный прогон наборов на слиянии до правки: красны только эти девять.
- Слияние главной 8386c85e (выпуск 0.50.0) в эпик: семь конфликтов содержания, шесть сведены обеими сторонами.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools-2
**Branch:** RT-4141-main-merge-drift

### Where we stand at the minute of the compaction

- **State:** `разбор-кончился`
- **Stage:** 1 of 1 — отказ несёт тексты главной и ожидание эпика
- **Next step:** первый круг ревью, затем набор перед отправкой
- **PR:** not open yet

The progress in full — `docs/tasks/RT-4141-main-merge-drift/progress.md`; the plan lies next to it.

### Uncommitted

```
 M docs/tasks/RT-4141-main-merge-drift/progress.md
```

### Commits over the main branch

```
7baf88631 fix(rt:agent-kit): сверка ветки с планом ждёт роль и называет, чего именно ждёт (RT-4141)
61ec86931 docs(rt:agent-kit): план ремонта называет рабочие ветки и четыре случая ожидания (RT-4141)
4ef99b071 docs(rt:agent-kit): разбор и план ремонта слияния главной в эпик (RT-4141)
b4217bcf2 Merge remote-tracking branch 'origin/main' into RT-4054-step-engine
61dad3f33 [RT-4129] Шаг со строкой из коммита своей отметки совпадает после разбора папки (#4137)
3d608f555 docs(rt:agent-kit): папка задачи разобрана в запись архива (RT-4129)
a2bf10463 docs(rt:agent-kit): запись второго круга ревью (RT-4129)
99018a42e docs(rt:agent-kit): ход работы RT-4129 перед вторым кругом ревью (RT-4129)
53bde01f3 fix(rt:agent-kit): наборы и спека держат новое правило перемера после первого круга ревью (RT-4129)
074753692 fix(rt:agent-kit): перемер шага видит строку, записанную вместе с отметкой (RT-4129)
… and 37 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
