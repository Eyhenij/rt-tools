# План

**Task:** RT-4155 · **Branch:** RT-4155-entry-threshold
**Путь:** полный · около 90 строк · шаг набора перед отправкой
**Spec:** `docs/specs/agent-kit/context-cost/spec.md`
**Behaviour:** changes
**Причина:** вход в сессию урезан с 56,7 до 7,4 тыс. знаков, и ничто не останавливает его рост — `docs/plans/series-report.md`

## Точки

- **A:** одна длинная строка в `CLAUDE.md` вернёт вход прежнего веса, и заметят это через недели.
  Отправку он не останавливает.
- **Эта задача доводит до:** вход больше 8 000 знаков останавливает отправку и называет часть,
  которая выросла. Не посчитанный вход тоже останавливает. Порог лежит в файле, и поднять его файлом
  выше 8 000 нельзя.
- **Признак:** `bash tools/tests/check-entry.test.sh` → `0 failures`, сегодня набора нет.
  `node tools/check-entry.mjs` на этом дереве отвечает кодом 0 и печатает вход рядом с порогом.
- **Веха G эпика:** число входа в отчёте серии не растёт незаметно: дни серии сравнимы по нему.

## След задачи

| Что | Где |
| --- | --- |
| Проверка и порог (правится) | `tools/check-entry.mjs`, `tools/entry-threshold.json` |
| Наборы (правится) | `tools/tests/check-entry.test.sh`, `projects/agent-kit/src/lib/metric-lines.spec.ts` |
| Набор перед отправкой (правится) | `.claude/rt-kit/project.sh` |
| Описание команд и привязка (правится) | `docs/COMMANDS.md`, `docs/specs/agent-kit/context-cost/implementation.md` |
| План эпика и находки ревью (правится) | `docs/plans/series-report.md`, `docs/plans/series-report-findings.md` |
| Описание правил, внесено коммитом плана | `docs/specs/agent-kit/context-cost/spec.md`, `docs/specs/agent-kit/context-cost/scenarios.md` |

## Решение

| Часть | Что выбрано |
| --- | --- |
| Модули | `tools/check-entry.mjs:judge` — сравнивает вход с порогом и называет выросшие части; `tools/check-entry.mjs:main` — читает файл порога и ответ команды, печатает и даёт код; `tools/entry-threshold.json` — порог и числа частей |
| Зависимости | проверка зовёт собранный `agent-kit cost --json` и ничего не импортирует из дерева; её саму зовёт набор из `.claude/rt-kit/project.sh`. Пакет о проверке не знает |
| Зацепление | `tools/check-entry.mjs` исходящих 0 → 0; циклов нет; импортов мимо входа нет |
| Паттерны | паттерна нет: одно сравнение четырёх чисел с файлом |
| Термины | новых нет: «вход» и его части стоят в описании `context-cost` |
| Данные | ответ `agent-kit cost --json`, например `{"entry":{"chars":7426,"parts":{"claudeMd":1027,"rules":2253,"agents":2216,"start":1930}}}`; файл порога `{"limit":8000,"parts":{…}}`. Отказ с кодом 1: пакет не собран, команда отказала, ответ без числа, файла порога нет, он не JSON, в нём нет частей или порог не целое от 1 до 8 000. Сценарии описания: SC-AK-2735…SC-AK-2740; `tools/tests/check-entry.test.sh`, `projects/agent-kit/src/lib/metric-lines.spec.ts` |
| Границы | не меняются: счёт входа в пакете, строка дня, остальные шаги набора; новых сетевых адресов нет |
| Приоритет | надёжность выше скорости: сомнение в числе — отказ; шаг идёт секунды |
| Бюджет | `tools/check-entry.mjs` до 90 строк; `tools/entry-threshold.json` до 12 строк; `.claude/rt-kit/project.sh` плюс 2; `projects/agent-kit/src/lib/metric-lines.spec.ts` плюс 8; новых файлов кода: 2; новых зависимостей: 0 |

## Этапы

### 1. Вход больше порога останавливает отправку

- **Steps:**
    1. Проверка сверяет вход с порогом из файла и называет выросшую часть; сценарии SC-AK-2735…SC-AK-2739 сходятся
       Check: `set -o pipefail; VERBOSE=1 bash tools/tests/check-entry.test.sh 2>/dev/null | grep -oE 'SC-AK-273[5-9]| 0 failures$' | sort -u | wc -l | tr -d ' '` → = 6
    2. Набор перед отправкой зовёт проверку после сборки пакета
       Check: `awk '/^pnpm run agent-kit:check$/ { built = 1 } built && /^node tools\/check-entry\.mjs$/ { found = 1 } END { exit !found }' .claude/rt-kit/project.sh` → exit 0
    3. Проверка на этом дереве зелёная
       Check: `node tools/check-entry.mjs` → exit 0
    4. Тест держит строку дня, в которой вход не посчитан
       Check: `set -o pipefail; pnpm exec jest -c projects/agent-kit/jest.config.ts metric-lines --verbose 2>&1 | grep -c 'SC-AK-2740'` → = 1
- **Readiness sign:** лишняя строка во входе делает набор красным.
- **Verified by:** `bash tools/tests/check-entry.test.sh` — в последней строке `0 failures`

### 2. Тексты

- **Steps:**
    1. Описание команд называет проверку входа
       Check: `grep -q 'node tools/check-entry.mjs' docs/COMMANDS.md` → exit 0
    2. Описание правил привязано к коду
       Check: `set -o pipefail; node tools/check-specs.mjs >/dev/null && grep -c 'tools/check-entry.mjs:' docs/specs/agent-kit/context-cost/implementation.md` → = 3
    3. План эпика называет RT-4154 влитой, а RT-4155 в работе
       Check: `grep -cE 'RT-4154 — .*влито|RT-4155 — .*в работе' docs/plans/series-report.md` → = 2
    4. Находки ревью правил RT-4154 записаны рядом с планом эпика
       Check: `grep -c '^## RT-4154' docs/plans/series-report-findings.md` → = 1
- **Readiness sign:** тексты называют шаг и порог.
- **Verified by:** `node tools/check-specs.mjs` — расхождений нет

## Чего эта работа не делает

- Не урезает вход дальше: он уже ниже порога.
- Не ставит шаг в конвейер: вход меряется с хуками старта рабочей машины.
