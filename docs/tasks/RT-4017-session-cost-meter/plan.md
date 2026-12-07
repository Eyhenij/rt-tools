# Plan

**Task:** RT-4017 · **Branch:** RT-4017-session-cost-meter
**Behaviour:** unchanged — эпик правит инструменты дерева, приложения `apps/**` и `libs/**` не
трогаются; слово владельца «Шаг 0. Измеритель в дереве».
**Cause:** деньги сессий агента не считаются в дереве: `session:time` не читает `usage` и модель
вызова, журналы субагентов и других копий, поэтому ни одна правка процесса не доказывает, что стало
дешевле — слово владельца «Сейчас считать умеет только мой скрипт в scratchpad. Без измерителя в
дереве ни один следующий шаг не доказать».

Эпик RT-4016, первая задача, ветка от ветки эпика `RT-4016-session-cost`. Ожидаемые числа плана сняты
черновым подсчётом в scratchpad сессии 07.12 тем же способом: 21 каталог журналов, вызовы без
повторов по `message.id`, цены справочника на 03.11. За 10.11–06.12 вышло $4 026; чтение кэша 53%,
запись 28%, вывод 20%; главная сессия 67%, роли ревью 21.2%. Почему не $4 093 — в разборе, раздел
«Решения».

## Points

- **A:** `pnpm run session:time` считает минуты по шагам задачи только по журналам своей копии;
  денег, журналов субагентов и других копий дерева он не читает.
- **This task reaches:** `pnpm run session:time -- --copies --cost` печатает деньги за период по
  видам токенов, по шагам задачи, по ролям и по веткам вне полного хода, с сообщениями владельца на
  шаг и медианой на ветку.
- **Sign:** отчёт за 10.11–06.12 даёт $4 026 ± 1%, доли видов токенов 53/28/20 и долю ролей ревью
  21% ± 3; видит владелец в выводе команды.
- **Milestone G of the epic:** каждая статья расходов от 10% денег разобрана и решена по данным, отчёт
  показывает итог эпика в деньгах и в сообщениях владельца.
- **Metric:** нет: в дереве нечем было считать деньги, задача ставит сам измеритель.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `tools/session-cost-prices.mjs:priceOf` — цена миллиона токенов каждого вида по модели из одной таблицы с датой проверки; показывает `priceOf` и `PRICES_CHECKED`. `tools/session-cost.mjs:costOf` — доллары одного вызова по его `usage`; `tools/session-cost.mjs:costReport` — сводит вызовы в итог, виды токенов, шаги, роли и ветки; диск не читает. `tools/session-time.mjs:copyJournals` — журналы всех копий дерева и их субагентов с ролью из `.meta.json`. `tools/session-time-steps.mjs:stepAt` — шаг, в который попадает момент по границам ветки |
| Dependencies | `session-time.mjs` импортирует `session-cost.mjs`; `session-cost.mjs` импортирует `session-cost-prices.mjs` и `session-time-steps.mjs`; таблица цен не импортирует никого; модель минут и шаги не импортируют `session-cost.mjs` |
| Coupling | `tools/session-time.mjs` исходящие 3 → 4; `tools/session-cost.mjs` исходящие 0 → 2; `tools/session-cost-prices.mjs` исходящие 0 → 0; `tools/session-time-steps.mjs` исходящие 1 → 1; циклов нет; импортов мимо входа нет |
| Patterns | Таблица строк — `tools/session-cost-prices.mjs:PRICES`, цена модели растёт веткой `if` на каждую новую модель; новая модель — новая строка; отброшено: цепочка `if` по имени модели. Инверсия зависимостей — `tools/session-cost.mjs:costReport`, решение получает вызовы и границы аргументом и проверяется без файла; отброшено: чтение журналов внутри отчёта |
| Terms | новых слов нет: «ветка полного хода», «с одним кругом» и «вне хода» уже печатает `--steps`, деньги и роли называются простыми словами |
| Input | журналы `~/.claude/projects/<копия>/*.jsonl` и `<сессия>/subagents/agent-*.jsonl` с `agent-*.meta.json`: ответ с `message.usage`, `message.model` и `message.id`; запись в кэш с разбивкой `cache_creation` по TTL 5 минут и 1 час и без неё; модель `<synthetic>` — ноль денег; модель без строки в таблице — названа в отчёте с числом вызовов, в сумму не входит; тот же `message.id` в двух строках или файлах — один вызов; субагент без `.meta.json` — роль «неизвестна»; каталоги проб `-private-…` не читаются. Номера нет: сценарии `tools/tests` не нумеруются, у `session-time` нет спеки. `tools/tests/session-time.test.sh` |
| Bounds | вывод `session:time` без `--cost` и `--copies` не меняется ни байтом; `--file` читает как прежде; текст сообщений и команд не печатается; журналы только читаются; сети нет, цены не скачиваются |
| Priority | надёжность суммы важнее скорости: вызов, посчитанный дважды, сдвигает каждое следующее решение эпика; весь период — меньше 30 секунд |
| Budget | `tools/session-cost.mjs` до 200 строк; `tools/session-cost-prices.mjs` до 50 строк; `tools/session-time.mjs` плюс 80; `tools/session-time-steps.mjs` плюс 15; new code files: 2; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Code (правится) | `tools/session-time.mjs`, `tools/session-time-steps.mjs`, `tools/session-cost.mjs`, `tools/session-cost-prices.mjs` |
| Tests (правится) | `tools/tests/session-time.test.sh` |
| Docs (правится) | `CLAUDE.md` |
| Epic plan | `docs/plans/session-cost.md` |

## What counts as done

- `pnpm run session:time -- --copies --cost --since 2026-11-10 --until 2026-12-06` печатает итог
  $4 026 ± 1% и доли видов токенов 53/28/20.
- Деньги по шагам в сумме равны итогу по веткам с шагами; доля ролей ревью 21% ± 3.
- Ветки вне полного хода напечатаны с ценой каждой, их доля — 60% ± 5.
- Сценарии на журнале-образце зелёные: повтор не считается дважды, цена по модели, `<synthetic>`,
  неизвестная модель, роль субагента.

## Stages

### 1. Цена вызова

- **Steps:**
    1. Таблица цен моделей в одном файле
       Check: `node -e "import('./tools/session-cost-prices.mjs').then((m) => console.log(m.priceOf('claude-opus-5-5').output))"` → `20`
    2. Цена одного вызова по видам токенов
       Check: `node -e "import('./tools/session-cost.mjs').then((m) => console.log(m.costOf({ input_tokens: 1e6, output_tokens: 1e6, cache_read_input_tokens: 1e6, cache_creation: { ephemeral_5m_input_tokens: 1e6, ephemeral_1h_input_tokens: 1e6 } }, 'claude-opus-5-5').total.toFixed(2)))"` → `37.20`
- **Readiness sign:** вызов Opus 5.5 по миллиону токенов каждого вида стоит $37.20.
- **Verified by:** `node tools/task-flow-script.mjs step 1` — оба шага совпали.

### 2. Журналы всех копий

- **Steps:**
    1. Журналы всех копий дерева и их субагентов
       Check: `set -o pipefail; node tools/session-time.mjs --copies --cost --since 2026-11-10 --until 2026-12-06 --json | node -e "let s = ''; process.stdin.on('data', (d) => (s += d)).on('end', () => console.log(JSON.parse(s).cost.journals))"` → `>= 1100`
    2. Вызов считается один раз
       Check: `set -o pipefail; node tools/session-time.mjs --copies --cost --since 2026-11-10 --until 2026-12-06 --json | node -e "let s = ''; process.stdin.on('data', (d) => (s += d)).on('end', () => { const t = JSON.parse(s).cost.total; console.log(Math.abs(t - 4026) <= 40 ? 'сходится' : t); })"` → `сходится`
    3. Деньги по шагам задачи
       Check: `set -o pipefail; node tools/session-time.mjs --copies --cost --since 2026-11-10 --until 2026-12-06 --json | node -e "let s = ''; process.stdin.on('data', (d) => (s += d)).on('end', () => { const c = JSON.parse(s).cost; const steps = Object.values(c.steps).reduce((a, x) => a + x.total, 0); console.log(Math.abs(steps - c.stepped) <= 1 ? 'сходится' : steps + ' ' + c.stepped); })"` → `сходится`
- **Readiness sign:** итог за 10.11–06.12 $4 026 ± 1%, деньги шагов складываются в деньги веток с шагами.
- **Verified by:** `node tools/task-flow-script.mjs step 2` — три шага совпали.

### 3. Отчёт и сценарии

- **Steps:**
    1. Колонки отчёта по шагам и ролям
       Check: `set -o pipefail; node tools/session-time.mjs --copies --cost --since 2026-11-10 --until 2026-12-06 --json | node -e "let s = ''; process.stdin.on('data', (d) => (s += d)).on('end', () => { const r = JSON.parse(s).cost.roles.review.share * 100; console.log(Math.abs(r - 21) <= 3 ? 'сходится' : r); })"` → `сходится`
    2. Ветки вне полного хода с ценой каждой
       Check: `set -o pipefail; node tools/session-time.mjs --copies --cost --since 2026-11-10 --until 2026-12-06 --json | node -e "let s = ''; process.stdin.on('data', (d) => (s += d)).on('end', () => { const c = JSON.parse(s).cost; const off = c.offCourse.reduce((a, b) => a + b.total, 0) / c.total * 100; console.log(Math.abs(off - 60) <= 5 ? 'сходится' : off); })"` → `сходится`
    3. Сценарии денег на журнале-образце
       Check: `set -o pipefail; VERBOSE=1 bash tools/tests/session-time.test.sh | awk '/FAIL/ { f = 1 } /  ok   деньги/ { n++ } END { print f ? 0 : n + 0 }'` → `>= 8`
    4. Строка команды в памятке дерева
       Check: `grep -c -- '--copies --cost' CLAUDE.md` → `>= 1`
- **Readiness sign:** отчёт печатает долю ролей ревью и ветки вне полного хода, восемь сценариев денег зелёные.
- **Verified by:** `node tools/task-flow-script.mjs step 3` — четыре шага совпали.

## What this work does not do

- Разбор веток вне полного хода — RT-4018; польза ролей по находкам — RT-4020.
- Цены не скачиваются и не обновляются сами: таблица правится руками с новой датой проверки.
- Каталоги проб `-private-…` и журналы других деревьев не читаются.
