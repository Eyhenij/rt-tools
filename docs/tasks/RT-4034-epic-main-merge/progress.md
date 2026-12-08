# Progress

## Where we stand

- **State:** `этап-идёт`
- **Stage:** 3 of 4 — знак клавиши
- **Done:** этап 1 — слияние `7ca438d77` с делением четырёх файлов; eslint чист, jest 146 наборов, 1183 теста зелёные. Этап 2 — 37 номеров эпика перенесены, `check-specs` exit 0, jest 21 набор, 402 теста зелёные
- **Next step:** вход `glyph` у `rt-kbd` и тест SC-UKV-2220
- **PR:** not open yet

## Steps

- [x] 1.1 Спека шторки выбора ищет кнопку сброса по `qa-dataid`, а не по классу
- [x] 1.2 Типы aside в файле модели
- [x] 1.3 Вложения ответа чата в своём классе
- [x] 1.4 Значки превью чата с ассистентом в модели
- [x] 1.5 Отметка строки мультивыбора в логике переключателей
- [x] 1.6 Коммит слияния ветки эпика
- [x] 2.1 37 номеров эпика перенесены на SC-UKV-2183…2219 в спеках и заголовках тестов
- [x] 3.1 `rt-kbd` получает вход `glyph`
- [x] 3.2 `icon` у `rt-kbd` помечен устаревшим
- [x] 3.3 Журнал кита называет `rt-kbd` в таблице «старый вход → новый»
- [x] 3.4 План эпика называет 40 старых входов для RT-3836
- [x] 4.1 Порог веса кита пересчитан
- [x] 4.2 Порог проверки Angular пересчитан

## Decisions along the way

- **Без вида:** «Одобряю план RT-4034». Деление файлов и вход `glyph` у `rt-kbd` вид кита не меняют.
- **Свои места `rt-kbd` в ките остаются на `icon`:** очередь ввода чата с ассистентом и матрица кнопок витрины. Под стратегией `font` `glyph="enter"` рисуется лигатурой, `icon="enter"` — рисунком кита; переход сменил бы вид у приложений на `font`. Вход снимает и места переводит RT-3836, как у остальных старых входов.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/olgakhutornaya/WebstormProjects/rt-tools
**Branch:** RT-4034-epic-main-merge

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 3 of 4 — знак клавиши
- **Next step:** вход `glyph` у `rt-kbd` и тест SC-UKV-2220
- **PR:** not open yet

The progress in full — `docs/tasks/RT-4034-epic-main-merge/progress.md`; the plan lies next to it.

### Uncommitted

```
none
```

### Commits over the main branch

```
4a4302e43 docs(rt:ui-kit-v2): номера сценариев эпика перенесены на SC-UKV-2183…2219 (RT-4034)
53001ff80 docs(rt:ui-kit-v2): этап слияния закрыт (RT-4034)
7ca438d77 chore(rt:ui-kit-v2): главная 5401e5af2 влита в эпик RT-2863 (RT-4034)
677fcd822 docs(rt:ui-kit-v2): ход слияния — этап идёт (RT-4034)
7ae2a29e7 docs(rt:ui-kit-v2): ход слияния отмечает текущий шаг (RT-4034)
6eacc17aa docs(rt:ui-kit-v2): ход слияния главной в эпик (RT-4034)
46daae6a0 docs(rt:ui-kit-v2): формы проверок шагов плана слияния (RT-4034)
b6445ccef docs(rt:ui-kit-v2): план слияния по замечаниям ролей — деление без основы, пороги, проверки шагов (RT-4034)
a21b0ff8e docs(rt:ui-kit-v2): источник причины — эпик RT-2863 (RT-4034)
39f5ab008 docs(rt:ui-kit-v2): причина в разборе слияния называет источник (RT-4034)
… and 74 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
