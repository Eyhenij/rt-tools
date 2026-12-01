# План

**Task:** RT-3822 · **Branch:** RT-3822-flow-suite-live-run-timing
**Путь:** лёгкий · 10 строк · API и вид не меняются
**Behaviour:** unchanged — по слову владельца «сейчас заканчивай текущий эпик»: правится только набор проверок, поведение пакета не меняется

## Точки

- **A:** две проверки набора хода работы краснеют на загруженной машине, и ветка эпика не отправляется.
- **Эта задача доводит до:** обе проверки сходятся и тогда, когда движок запускается медленно.
- **Признак:** копия набора с задержкой 4 секунды перед третьим запуском движка кончается без провалов.
- **Веха G эпика:** пакет выпущен версией 0.43.0.
- **Metric:** нет: поломка — две проверки краснели от нагрузки машины.

## След задачи

| Что           | Где                                                          |
| ------------- | ------------------------------------------------------------ |
| Code (правится) | `projects/agent-kit/tests/task-flow-script-archive.test.sh` |
| Specs         | `docs/specs/agent-kit/turn-guards/flow-script/step-mark/`    |

## Решение

Решения нет: правка не добавляет модулей, наборов и символов, в одном наборе меняются три числа и комментарий.

## Этапы

### 1. Окно живого запуска

- **Steps:**
    1. Фоновый запуск набора живёт 30 секунд, и запись о возврате ждут 30 секунд
       Check: `grep -cE 'sleep 30; echo готово|seq 300\)' projects/agent-kit/tests/task-flow-script-archive.test.sh` → = 2
    2. Набор сходится с задержкой перед третьим запуском движка
       Check: `set -o pipefail; D="$(cd "$(mktemp -d)" && pwd -P)" && mkdir "$D/tests" && cp projects/agent-kit/tests/lib.sh "$D/tests/" && cp -R projects/agent-kit/assets "$D/assets" && awk '/^report "archive: SC-AK-1822 — step --done во время/ {print "sleep 4"} {print}' projects/agent-kit/tests/task-flow-script-archive.test.sh > "$D/tests/slow.test.sh" && grep -q '^sleep 4$' "$D/tests/slow.test.sh" && bash "$D/tests/slow.test.sh" 2>&1 | tail -1` → `/ 0 провалов$/`
- **Readiness sign:** обе проверки шагов совпали
- **Verified by:** `bash projects/agent-kit/tests/task-flow-script.test.sh` — в последней строке 0 провалов

## Чего эта работа не делает

- Другие ожидания набора по часам не меняются: красными они не были.
