# Progress

## Where we stand

- **State:** `этап-идёт`
- **Stage:** 2 of 2 — команда ночи, тексты и разложенные копии
- **Done:** этап 1: измеритель ночи, отпуск по строке конца и ветки записи 24.11; наборы ночи, выхода и
  остановки зелёные
- **Next step:** 2.1 — команда ночи убирает прежнюю строку конца
- **PR:** not open yet

## Steps

- [x] 1.1 Измеритель читает ночь по строке «Автономно до:» и по строке «Граница:» с приказом
- [x] 1.2 Строка «Работа ночи кончилась» отпускает ход ночью
- [x] 1.3 Ночь из записи 24.11 и три ветки той же записи стоят в наборе дня
- [>] 2.1 Команда ночи убирает прежнюю строку конца работы
- [ ] 2.2 Правила, спеки и план эпика говорят о ночи по словам и о конце работы
- [ ] 2.3 Разложенные копии сходятся с пакетом

## Decisions along the way

- **Папка задачи собрана заново.** Образец, скопированный командой, нёс шапку пакета, и его файлы заперли две
  проверки; владелец удалил папку своей командой 30.11. Affected stage of the plan: нет.
- **Роли читали план трижды.** Два чтения нашли блокирующее: проверки шагов, которые не позеленели бы, и
  признак без сверки приказа. Третье чтение обеих ролей блокирующего не нашло. Affected stage of the plan: оба.
- **Правилу `turn-conduct` почти нет места.** Предел прозы 24000 знаков, в пакетном файле 23792, в копии
  23888: прибавка шага 2.2 укладывается в 112 знаков. Affected stage of the plan: 2.
- **Два текста в очереди называются буквально:** `<ci-monitor-event>` и `<cross-session-message`. Случаи шага
  1.1 берут эти начала. Affected stage of the plan: 1.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-3721-night-by-words

### Where we stand at the minute of the compaction

- **State:** `задача-взята`
- **Stage:** 1 of 2 — измеритель ночи и отпуск хода
- **Next step:** разбор и план, роли, одобрение владельца
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3721-night-by-words/progress.md`; the plan lies next to it.

### Uncommitted

```
 M docs/tasks/RT-3721-night-by-words/progress.md
?? docs/tasks/RT-3721-night-by-words/plan.md
```

### Commits over the main branch

```
3ad33e00f docs: разбор и ход задачи о ночи по словам владельца (RT-3721)
891497533 docs(rt:agent-kit): задачи старого эпика ночи перенесены в план эпика RT-3755 (RT-3721)
001ee6e4c docs: план эпика жалоб приёмника 3/9 и назначение копии (RT-3755)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
