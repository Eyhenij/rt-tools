# План

**Task:** RT-3923 · **Branch:** RT-3923-suites-within-step-limit
**Spec:** `docs/specs/agent-kit/decision-table/spec.md`
**Причина:** хук запускает внешнюю программу на каждую мелочь, а набор — сборку бинарника на каждое подключение, хотя обещана одна за прогон — #3923

## Точки

- **A:** полный прогон проверок пакета правил идёт 698 с на спокойной машине, а предел одной проверки — 540 с.
  Каждый вызов инструмента в сессии ждёт, пока охрана запустит от 65 до 293 программ.
- **Эта задача доводит до:** полный прогон укладывается в 540 с, и живая охрана отвечает быстрее; ни одна
  проверка не убрана.
- **Признак:** `bash projects/agent-kit/tests/run.sh` при нагрузке ниже 15 идёт меньше 540 с; видит исполнитель
  и любая сессия, что ждёт проверок.
- **Milestone G of the epic:** пакет выпущен, потребитель удалил переопределения движка.
- **Metric:** нет: сломано — прогон дольше предела проверки шага.

## Решение

| Часть | Что выбрано |
| --- | --- |
| Модули | `projects/agent-kit/assets/defaults/project.sh:rt_config_names` — есть ли ключ в настройке дерева, без запуска программы; `projects/agent-kit/assets/hooks/observe.sh:rt_observe_clean` — чистит значение средствами bash; `projects/agent-kit/assets/checks/decision-probes.mjs:pool` — сколько проб разом и где лежат ответы |
| Зависимости | `run.sh` подключает `lib.sh` ради бинарника; `decision-table` читает `decision-probes`; обратно нельзя |
| Зацепление | `projects/agent-kit/assets/checks/decision-probes.mjs` исходящие 0 → 0; новых циклов нет |
| Паттерны | Паттерна нет: замена запуска программы встроенным приёмом bash и порядок списка |
| Термины | новых нет |
| Данные | из `.claude/rt-kit.json` — файла нет, ключа нет, ключ есть; из вызова хука — значение наблюдения с косой чертой, кириллицей и длиннее 48 знаков; из окружения прогона — путь собранного бинарника, которого нет на диске. Новые: SC-AK-2713…SC-AK-2716; `projects/agent-kit/tests/suites-run-time.test.sh` |
| Границы | ответы хуков и формат наблюдений те же; набор и проба остаются все; набор без `run.sh` собирает бинарник сам; bash 3.2 |
| Приоритет | надёжность выше скорости: где встроенный приём меняет ответ, остаётся программа |
| Бюджет | `projects/agent-kit/assets/defaults/project.sh` плюс 20, `projects/agent-kit/assets/hooks/observe.sh` плюс 5, `projects/agent-kit/assets/checks/decision-probes.mjs` до 105 строк, `projects/agent-kit/assets/checks/decision-table.mjs` до 498 строк; новых файлов кода: 0; новых зависимостей: 0 |

## След задачи

| Что | Где |
| --- | --- |
| Профиль и наблюдения (правится) | `projects/agent-kit/assets/defaults/project.sh`, `projects/agent-kit/assets/hooks/observe.sh` |
| Общие файлы хуков (правится) | `projects/agent-kit/assets/hooks/facts.sh`, `projects/agent-kit/assets/hooks/facts-flow.sh`, `projects/agent-kit/assets/hooks/task-flow-context.sh`, `projects/agent-kit/assets/hooks/decide.sh`, `projects/agent-kit/assets/hooks/roles.sh`, `projects/agent-kit/assets/hooks/guard-note.sh`, `projects/agent-kit/assets/hooks/metric-marks.sh` |
| Пробы (правится) | `projects/agent-kit/assets/checks/decision-probes.mjs`, `projects/agent-kit/assets/checks/decision-table.mjs` |
| Прогон (правится) | `projects/agent-kit/tests/lib.sh`, `projects/agent-kit/tests/run.sh`, `projects/agent-kit/tests/decision-table.test.sh`, `projects/agent-kit/tests/suites-run-time.test.sh` |
| Specs (правится) | `docs/specs/agent-kit/decision-table/spec.md`, `docs/specs/agent-kit/decision-table/scenarios.md`, `docs/specs/agent-kit/decision-table/implementation.md` |
| Laws | `docs/constitution/verifiability.md`, `docs/constitution/delivery.md` |
| Rules | `.claude/skills/agent-kit-source/`, `.claude/skills/testing/` |

## Что считается готовым

- Полный прогон при нагрузке ниже 15 идёт меньше 540 с, `decision-table.test.sh` один — меньше 300 с, повторный
  прогон без правки быстрее первого. Числа — в ходе работы.
- Все наборы пакета зелёные — это показывает набор перед отправкой.

## Этапы

### 1. Прогон и хуки запускают меньше программ

- **Шаги:**
    1. Бинарник собирается один раз за прогон
       Проверка: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/suites-run-time.test.sh 2>&1 | grep -cE '^ +ok +SC-AK-2713'` → >= 2
    2. Длинные наборы идут первыми, ответы проб переживают прогон
       Проверка: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/suites-run-time.test.sh 2>&1 | grep -cE '^ +ok +SC-AK-271(4|5)'` → >= 4
    3. Общие файлы хуков не запускают лишних программ
       Проверка: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/suites-run-time.test.sh 2>&1 | grep -cE '^ +ok +SC-AK-2716'` → >= 4
- **Признак готовности:** набор кончается «0 провалов».

### 2. Раскладка

- **Шаги:**
    1. Копии пакета равны источникам
       Проверка: `grep -q 'rt_config_names' .claude/rt-kit/defaults/project.sh && pnpm run agent-kit:check` → exit 0
- **Признак готовности:** проверка раскладки без расхождений.

## Чего эта работа не делает

- Время прогона при нагрузке выше 15: машину делят другие сессии.
- Остальные хуки, что запускают `dirname`: они подключаются реже, и замены в них — своя задача.
