# Progress

## Где мы

- **State:** `этапы-кончились`
- **Stage:** 5 of 5 — План эпика
- **Done:** все пять этапов: охрана правки под набором, порядок чтения и набора, отказ об идущем чтении, узкая карта охраны, план эпика
- **Next step:** первый круг ревью: `qa-engineer`, `goal-critic`, `product-strategist` тем же экземплярам
- **PR:** not open yet

## Steps

- [x] 1.1 Охрана пакета отказывает правку копии под живым набором, проверка живого набора одна на всех, сценарии держат это
- [x] 1.2 Таблица решений несёт охрану, её строку с пробой и строку спеки
- [x] 1.3 Счёт охран с правилом знает новую охрану
- [x] 1.4 Правило пакета о пуше во всех вариантах называет копию неизменной под набором, компаньон связывает статью с охраной
- [x] 1.5 Раскладка несёт охрану и статью, раскладка чистая
- [x] 2.1 Правило и паттерн цикла велят запускать набор на ответе роли и не трогать ход работы под ним
- [x] 3.1 Сверка итога отличает незаконченное чтение от пропущенного, сценарий держит это
- [x] 4.1 Карта охраны читает вызов открытия PR только там, где стоит команда
- [x] 5.1 План эпика отмечает RT-4113 влитой и даёт признак RT-4118

## Решения по ходу

- Ход строки охраны в таблице решений — `wait_run`: ни одна строка его не отказывает, и цепочек не прибавилось (`--chains` uncovered 0). Отказ называет оба разрешённых хода: дождаться уведомления набора или остановить его по номеру `kill -TERM`, черновик — в scratchpad. Это закрывает замечание `qa-engineer` третьего круга плана: охрана уходит от цепочек не одним именем действия.
- `git-guard-push-marks.sh` стоял на 498 строках из 500; помощник вошёл ценой сжатия пяти комментариев того же файла, итог 498 — бюджет «плюс 14» не тронут.

## Sessions

### 2026-12-09

- Задача взята пятой в эпике RT-4105; по слову владельца «В RT-4118 (Рекомендую)» в неё вошли три пробела разбора после RT-4113.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-4118-push-ahead-edit-guard

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 1 of 5 — Охрана правки копии под набором
- **Next step:** общий помощник живого набора, охрана и её набор
- **PR:** not open yet

The progress in full — `docs/tasks/RT-4118-push-ahead-edit-guard/progress.md`; the plan lies next to it.

### Uncommitted

```
 M docs/tasks/RT-4118-push-ahead-edit-guard/progress.md
 M projects/agent-kit/assets/hooks/git-guard-push-ahead.sh
 M projects/agent-kit/assets/hooks/git-guard-push-marks.sh
 M projects/agent-kit/assets/hooks/handoff-write.sh
```

### Commits over the main branch

```
224fc0446 docs(rt:agent-kit): проверки плана охраны держат цепочки таблицы решений и все инструменты правки (RT-4118)
07b39c246 docs(rt:agent-kit): план охраны правки называет общий помощник, четырёхзначные номера и все файлы новой охраны (RT-4118)
f4ded2923 docs(rt:agent-kit): план охраны правки копии под набором и порядка чтения роли (RT-4118)
994fdece6 Merge pull request #4119 from Eyhenij/RT-4113-flow-plan-write-gaps
e8c3beaf4 docs(rt:agent-kit): папка задачи разобрана в запись архива (RT-4113)
f3eb1f72c docs(rt:agent-kit): компаньон называет охрану подлежащим после второго круга ревью (RT-4113)
12b263c16 docs(rt:agent-kit): форма открытия PR в карте охраны одна на оба блока после первого круга ревью (RT-4113)
de9499f36 docs(rt:agent-kit): три статьи правила хода работы и паттерн цикла на открытие PR (RT-4113)
cb608b4f4 docs(rt:agent-kit): проверки плана кормят карту полным вызовом открытия PR и держат признак RT-4118 (RT-4113)
d1c36df2a docs(rt:agent-kit): план правила хода работы о записи, файле плана и проверке текста (RT-4113)
… and 32 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
