# Progress

## Where we stand

- **State:** `этап-идёт`
- **Stage:** 1 of 3 — Пять хуков зовут `rt_limited`
- **Done:** план одобрен владельцем 30.11 («Одобряю план RT-3779»), plan-red записал отметку, все
  шаги красные до работы.
- **Next step:** шаг 1.1.
- **PR:** not open yet

## Steps

- [x] 1.1 Пять хуков подключают `time-limit.sh` и зовут `rt_limited` вместо голого `alarm`
- [x] 1.2 Наборы пяти хуков зелёные
- [>] 2.1 Набор `hooks-time-limit.test.sh` со случаями SC-AK-2033 для четырёх хуков, ветки диспетчера,
- [ ] 2.2 Набор зелёный
- [ ] 2.3 Набор краснеет на хуках главной ветки с голым `alarm`
- [ ] 3.1 Сценарий SC-AK-2033 в спеке
- [ ] 3.2 Разложенные копии совпадают с пакетом

## Decisions along the way

- **Проверка шага 1.1 заменена:** `bash -c 'set -o pipefail; cd projects/agent-kit/assets/hooks && cat turn-exit-guard.sh conscience-guard.sh dispatch.sh monitor-stream-guard.sh owner-stop-call-guard.sh | grep -cF "rt_limited \""'` → >= 5
  Причина: в плане `\"\$"` внутри `bash -c` даёт шаблон `rt_limited "$`, где `$` — конец строки, и
  проверка не находит ни одного вызова; `grep -F` ищет текст `rt_limited "` буквально. Затронут этап 1.
- **Набор `projects/agent-kit/tests/dispatch.test.sh` кладёт `time-limit.sh` в копию диспетчера** —
  набор копирует диспетчер в свою папку без соседей; без ограничителя ветка с пределом 1 с шла без
  предела, и SC-AK-1438 и SC-AK-1464 краснели. Файла нет в следе плана. Затронут этап 1.
- **Цена:** —
- **Отменено:** нет

## Sessions

### 2026-11-30

- План эпика и задачи прошли три круга ролей product-strategist и goal-critic, владелец одобрил.
