# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этап-идёт`
- **Stage:** 2 of 2 — правки правил и карты правил
- **Done:** разбор и план одобрены; этап 1 и шаги 2.1–2.6 сверены
- **Next step:** 2.7 — сценарии карты правил
- **PR:** not open yet

## Steps

The steps of the plan, all of them, with a mark each. Rewritten by every turn that moves the work.

- `[x]` done · `[>]` going on right now · `[ ]` not begun

Exactly one step carries `[>]`. The numbers and the names are copied from the plan and not
reworded: a check matches the two lists, and the turn exit guard counts what is not done yet.

- [x] 1.1 Ссылки планов на записи архива заменены словами
- [x] 1.2 Строка RT-4140 в плане трёх частей говорит «влита»
- [x] 2.1 Шаблон сдачи ставит проверку адресов после чистки архива
- [x] 2.2 Шаблон сдачи и шаг 9 цикла велят заменить ссылку словами в коммите чистки
- [x] 2.3 Навык записи архива ставит проверку адресов после чистки
- [x] 2.4 Правило витрины, привязка и холодная часть называют эталоны шага
- [x] 2.5 Правило витрины называет признак по `affected-stories` и сверку этапа
- [x] 2.6 План с историями загружает правило витрины
- [x] 2.7 Сценарии карты правил проверяют ветку историй по тексту правки, по плану на диске и отказ для хода работы

## Decisions along the way

- **Проверка пакета на ссылку в архив заведена задачей RT-4176** — правка пакета и его выпуск шире правки правил дерева. Affected stage of the plan: 2.
- **Планы называют запись архива по номеру задачи, без слов о её сроке** — так велит `archive-record`; после чистки запись остаётся в истории git под тем же номером. Находка стратега второго круга списана по этой причине. Affected stage of the plan: 1.

- **Цена:** два коммита плана и одна правка этапа; шаг 2.2 был красным (2 из 3) из-за фразы, разорванной переносом строки, и шаг 2.7 — из-за пути истории внутри `ui-kit-v2/src`, который тянул и `kit-approval`. Метрика — ни одного красного набора из-за снятой записи архива или эталона истории в следующей задаче ui-kit-v2; ближайшая чистка снимет шесть записей.
- **Отменено:** нет

## Sessions

### <date>

- <what was done, in numbers: files, commits, what is green>
- <what we stumbled on and what caught it>
