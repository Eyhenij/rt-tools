# План

**Task:** RT-4153 · **Branch:** RT-4153-refusals-counted
**Путь:** полный · около 210 строк · счётчик отказов в пакете правил
**Spec:** `docs/specs/agent-kit/refusal-line/spec.md`
**Behaviour:** changes
**Причина:** отказ считают по-разному: отчёт метрик не видит ролей и отклонённых шагов, а общего формата строки отказа нет — `docs/plans/step-engine.md`

## Точки

- **A:** команды, которая называет отказы ветки, нет. Счётчик пакета видит три источника и только
  главную сессию.
- **Эта задача доводит до:** одна команда по журналам печатает для каждой ветки число отказов и из
  каких источников они пришли. Отказы ролей в этом числе есть, повторённая запись считается раз.
- **Признак:** `bash projects/agent-kit/tests/refusal-line.test.sh` → `0 провалов`, сегодня набора
  нет. На журналах этой копии ветка `RT-4116-step-rules-injected` даёт 21 запрет хука, 10 отказов
  конца хода и 4 отказа шага и набора, как ручной счёт.
- **Веха G эпика:** отчёт называет число дня до и после; эта задача даёт ему число отказов.

## След задачи

| Что | Где |
| --- | --- |
| Определение и схема строки (правится) | `projects/agent-kit/assets/checks/refusal-line.mjs`, `projects/agent-kit/assets/checks/refusal-line.json`, `tools/refusal-line.mjs`, `tools/refusal-line.json` |
| Команда (правится) | `projects/agent-kit/assets/checks/refusal-read.mjs`, `tools/refusal-read.mjs` |
| Счётчик трёх классов (правится) | `projects/agent-kit/assets/checks/record-count.mjs`, `tools/record-count.mjs` |
| Набор (правится) | `projects/agent-kit/tests/refusal-line.test.sh` |
| Спека (правится) | `docs/specs/agent-kit/refusal-line/spec.md`, `docs/specs/agent-kit/refusal-line/scenarios.md`, `docs/specs/agent-kit/refusal-line/implementation.md`, `docs/specs/agent-kit/scenarios.md`, `docs/specs/agent-kit/spec.md` |
| План эпика и план серии (правится) | `docs/plans/series-report.md`, `docs/plans/step-engine.md` |
| Метрики дня, которые не меняются | `docs/specs/agent-kit/work-result/spec.md` |

## Решение

| Часть | Что выбрано |
| --- | --- |
| Модули | `projects/agent-kit/assets/checks/refusal-line.mjs:refusalCounter` — собирает строки отказов из записей журнала; `projects/agent-kit/assets/checks/refusal-line.mjs:problemsOf` — чем строка не подходит схеме; `projects/agent-kit/assets/checks/refusal-read.mjs:tableOf` — печатает отказы по веткам; `projects/agent-kit/assets/checks/record-count.mjs:refusals` (вызовы не меняются) — параметр `roles` впускает записи ролей |
| Зависимости | команда импортирует определение, определение — счётчик трёх классов; счётчик о них не знает; диск читает только команда. Версию строки счётчик получает из схемы аргументом, и каждую его строку команда пропускает через `problemsOf` |
| Зацепление | `projects/agent-kit/assets/checks/refusal-line.mjs` исходящих 0 → 1; `projects/agent-kit/assets/checks/refusal-read.mjs` исходящих 0 → 1; `projects/agent-kit/assets/checks/record-count.mjs` исходящих 0 → 0; циклов нет; импортов мимо входа нет |
| Паттерны | Dependency Inversion — `projects/agent-kit/assets/checks/refusal-line.mjs:problemsOf`: схема приходит аргументом, решение проверяется без файла; отброшено: чтение схемы внутри определения |
| Термины | строка отказа и источник отказа; оба стоят в разделе терминов новой спеки |
| Данные | записи журнала сессии и роли: запрет хука, запрет режима, отказ конца хода, промах шага, красный набор, повторённая запись, сломанная строка. Строка из файла, который с дня 10 пишет оркестратор, приходит ключом `--written`: по схеме — прибавлена; без поля, с чужим источником, с другой версией — команда кончается кодом 1 и называет строку. Поля строки: версия, время, сессия, ветка, источник, проверка, все обязательны. Сценарии спеки: SC-AK-2720…SC-AK-2727; `projects/agent-kit/tests/refusal-line.test.sh` |
| Границы | не меняются: метрики дня и их ключи, вызов `refusals` без параметра, тексты и условия хуков; новых сетевых адресов нет; текста сообщений команда не печатает |
| Приоритет | точность выше скорости: журнал читается построчно целиком, до 180 МБ |
| Бюджет | `projects/agent-kit/assets/checks/refusal-line.mjs` до 120 строк; `projects/agent-kit/assets/checks/refusal-read.mjs` до 100 строк; `projects/agent-kit/assets/checks/record-count.mjs` плюс 4; новых файлов кода: 2; новых зависимостей: 0 |

## Этапы

### 1. Отказ считается одним определением

- **Steps:**
    1. Счётчик собирает строки четырёх источников, с ролями и без повторов; каждая строка, своя и из файла, сверена со схемой
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/refusal-line.test.sh 2>/dev/null | grep -oE 'SC-AK-272[0-7]| 0 провалов$' | sort -u | wc -l | tr -d ' '` → = 9
    2. Метрики дня отвечают теми же числами, что до правки
       Check: `set -o pipefail; grep -q 'SC-AK-2726' projects/agent-kit/tests/refusal-line.test.sh && for s in record-count real-record record-hook; do bash projects/agent-kit/tests/$s.test.sh 2>/dev/null | tail -1; done | grep -c ' 0 провалов'` → = 3
    3. Команда на журналах этой копии называет отказы ветки RT-4116 теми же числами, что ручной счёт
       Check: `set -o pipefail; node tools/refusal-read.mjs "$HOME/.claude/projects/$(pwd | tr -c 'a-zA-Z0-9\n' '-')" | grep '^RT-4116-step-rules-injected'` → `/hook 21, permission 0, stop 10, result 4, orchestrator 0$/`
- **Readiness sign:** одна команда печатает число отказов каждой ветки по источникам.
- **Verified by:** `bash projects/agent-kit/tests/refusal-line.test.sh` — в последней строке `0 провалов`

### 2. Тексты и установка

- **Steps:**
    1. Новая спека держит определение, схему и сценарии SC-AK-2720…SC-AK-2727
       Check: `set -o pipefail; node tools/check-specs.mjs >/dev/null && grep -cE '^### SC-AK-272[0-7] ' docs/specs/agent-kit/refusal-line/scenarios.md` → = 8
    2. Дерево держит те же файлы, что пакет
       Check: `pnpm -s run agent-kit:check >/dev/null 2>&1 && test -f tools/refusal-line.json` → exit 0
    3. План эпика называет RT-4153 в работе
       Check: `grep -cE 'RT-4153 — .*в работе' docs/plans/series-report.md` → = 1
- **Readiness sign:** тексты говорят то же, что код.
- **Verified by:** `node tools/check-specs.mjs` — расхождений нет

## Чего эта работа не делает

- Не печатает деньги, сессии, сообщения владельца и строки переделки: RT-4154.
- Не меняет, за что хуки отказывают, и метрики дня.
