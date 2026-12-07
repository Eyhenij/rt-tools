# Plan

**Task:** RT-4017 · **Branch:** RT-4017-session-cost-meter
**Behaviour:** unchanged — эпик правит инструменты дерева, приложения `apps/**` и `libs/**` не
трогаются; слово владельца «Шаг 0. Измеритель в дереве».
**Cause:** деньги сессий агента не считаются в дереве: `session:time` не читает `usage` и модель
вызова, журналы субагентов и других копий, поэтому ни одна правка процесса не доказывает, что стало
дешевле — слово владельца «Сейчас считать умеет только мой скрипт в scratchpad. Без измерителя в
дереве ни один следующий шаг не доказать».

**Где план отходит от слов владельца — два места, одобрение плана принимает оба:**

1. Владелец: «Готово, когда отчёт за период с 10.11 даёт $4 093 ± 1% и ту же раскладку по шагам, что
   пересчёт». Итог: $4 093 — сумма на 17:56 07.12, день ещё шёл; план берёт закрытый период
   10.11–06.12 и $4 026 ± 1% — тем же способом черновик доходит до $4 093 ровно в 17:56 07.12.
   Шаги: чисел пересчёта по шагам в деньгах нет ни в дереве, ни в сообщении, поэтому шаг каждого
   ответа проверяется на журнале-образце, а на живых журналах части сверяются с итогом до $1.
2. Сообщения владельца по шагам: у владельца 3,7 на задачу на разборе и плане и 2,1 на чтении плана;
   измеритель даёт 1.8 и 2.0 на ветку полного хода (19 веток; сообщение владельца или его ответ в
   меню и на план, кроме меню, которое хук отказал раньше владельца), и ни один другой делитель к 3,7 и
   2,1 не подходит. Метода пересчёта владельца в дереве нет:
   отчёт печатает свои числа, а RT-4024 берёт их за «до».

Эпик RT-4016, первая задача, ветка от ветки эпика `RT-4016-session-cost`. Ожидаемые числа плана сняты
черновиком кода этого плана в scratchpad сессии 07.12 на настоящих журналах за 10.11–06.12: итог
$4 023.50 из 1 101 журнала 21 копии; запись в кэш 28%, чтение 53%, вывод 20%; главная сессия 67%,
роли ревью 21.2%; вне полного хода 57 веток задач и 60.7%; части складываются в итог до $0.03.
Сверка с пересчётом владельца: доли записи 28%, вывода 20%, главной сессии 67% и ролей ревью 21%
совпали с его числами, чтение кэша — 53% против его 52%; 57 веток вне хода против его 61. Цены —
справочник моделей Claude, кэш от 2026-11-03: Opus 5.5 — ввод $4, вывод $20, чтение кэша $0.20 за
миллион; запись в кэш — 1.25 ввода на 5 минут и 2 на час. Решения — в разборе, раздел «Решения».

## Points

- **A:** `pnpm run session:time` считает минуты по шагам задачи только по журналам своей копии;
  денег, сообщений владельца, журналов субагентов и других копий дерева он не читает.
- **This task reaches:** `pnpm run session:time -- --copies --cost` печатает деньги за период: итог по
  видам токенов; деньги каждого шага задачи с разбивкой на ввод, запись в кэш, чтение и вывод, с
  медианой на ветку и сообщениями владельца; долю главной сессии, ролей ревью, прочих субагентов и
  каждой роли; ветки задач вне полного хода с ценой каждой; с `--branches` — деньги и сообщения
  владельца на задачу. JSON отдаёт рядом с деньгами число вызовов и токены по видам.
- **Sign:** отчёт за 10.11–06.12 даёт $4 026 ± 1%, доли видов токенов 53/28/20 ± 1, долю ролей ревью
  21% ± 3, 55–65 веток вне полного хода с долей 60% ± 5, части складываются в итог до $1; видит
  владелец в выводе команды.
- **Milestone G of the epic:** каждая статья расходов от 10% денег разобрана и решена по данным, отчёт
  показывает итог эпика в деньгах и в сообщениях владельца.
- **Metric:** нет: в дереве нечем было считать деньги, задача ставит сам измеритель.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `tools/session-cost-prices.mjs:priceOf` — цена миллиона токенов каждого вида по модели из одной таблицы с датой проверки; показывает `priceOf` и `PRICES_CHECKED`. `tools/session-cost.mjs:costOf` — доллары одного ответа модели по его `usage`; `tools/session-cost.mjs:callOfRecord` — ответ модели из записи журнала; `tools/session-cost.mjs:costReport` — раскладывает ответы без остатка: шаги веток полного хода, ветки задач вне хода, ветки задач без журнала времени, ветки без ключа задачи; диск не читает. `tools/session-time.mjs:copyJournals` — каталоги всех копий дерева; `tools/session-time.mjs:journalsIn` — журналы сессий в каталогах и журналы их субагентов с ролью из `.meta.json`; `tools/session-time.mjs:costOfPeriod` — получает аргументами шаги, ответы и записи периода, собирает сообщения владельца и срез по задачам `--branches`; шаги для денег берутся по всем веткам и с `--branches`. `tools/session-time-steps.mjs:stepAt` — шаг, в который попадает момент по границам ветки; там же `REVIEW_ROLES` — роли ревью, одни для кругов и для доли денег |
| Dependencies | `session-time.mjs` импортирует `session-cost.mjs`; `session-cost.mjs` импортирует `session-cost-prices.mjs` и `session-time-steps.mjs`; таблица цен не импортирует никого; модель минут и шаги не импортируют `session-cost.mjs` |
| Coupling | `tools/session-time.mjs` исходящие 3 → 4; `tools/session-cost.mjs` исходящие 0 → 2; `tools/session-cost-prices.mjs` исходящие 0 → 0; `tools/session-time-steps.mjs` исходящие 1 → 1; циклов нет; импортов мимо входа нет |
| Patterns | Таблица строк — `tools/session-cost-prices.mjs:PRICES`, цена каждой модели своя, и модели прибавляются с каждым выпуском; новая модель — новая строка; отброшено: цепочка `if` по имени модели. Инверсия зависимостей — `tools/session-cost.mjs:costReport`, решение получает ответы, границы и сообщения аргументом и проверяется без файла; отброшено: чтение журналов внутри отчёта |
| Terms | новых слов нет: «ветка полного хода», «с одним кругом» и «вне хода» уже печатает `--steps`; деньги, роли и сообщения владельца называются простыми словами |
| Input | журналы `~/.claude/projects/<копия>/*.jsonl` и `<сессия>/subagents/agent-*.jsonl` с `agent-*.meta.json`. Копии — каталоги, чьё имя — путь этой копии без хвоста `-N` и без `--claude-worktrees-…`, плюс `-N` и рабочие деревья; другое дерево с похожим именем (`<имя>-chat`) и пробы `-private-…` не копии. Ответ модели: запись `assistant` с `message.usage`, `message.model`, `message.id`; запись в кэш с разбивкой `cache_creation` по 5 минутам и часу и без неё — тогда по цене 5 минут; модель `<synthetic>` — ноль денег; модель без строки в таблице — названа с числом ответов, в сумму не входит; тот же `message.id` в двух строках или двух журналах — один ответ. Субагент без `.meta.json` — роль «неизвестна». Сообщение владельца — каждая его запись `user` с `origin.kind` `human` и каждый результат `AskUserQuestion` и `ExitPlanMode`, по своей записи: сообщение, которым открывается журнал, тоже считается; меню, которое хук отказал раньше владельца (`is_error` с `hook error`), не считается, а отказ самого владельца считается. Ответ вне `--since`/`--until` не входит. `--cost` без `--copies` читает свою копию и её субагентов, с `--file` — только названные журналы. Ветка задачи — имя с ключом `RT-N`. `--copies` вместе с `--file` отказан. Номера нет: сценарии `tools/tests` не нумеруются, у `session-time` нет спеки. `tools/tests/session-time.test.sh` |
| Bounds | вывод `session:time` без `--cost` и `--copies` не меняется ни байтом; `--file` читает как прежде; текст сообщений и команд не печатается; журналы только читаются; сети нет, цены не скачиваются |
| Priority | надёжность суммы важнее скорости: ответ, посчитанный дважды или потерянный между частями, сдвигает каждое следующее решение эпика; весь период — меньше 30 секунд, черновик — 15 |
| Budget | `tools/session-cost.mjs` до 200 строк; `tools/session-cost-prices.mjs` до 50 строк; `tools/session-time.mjs` плюс 140; `tools/session-time-steps.mjs` плюс 10; new code files: 2; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Code (правится) | `tools/session-time.mjs`, `tools/session-time-steps.mjs`, `tools/session-cost.mjs`, `tools/session-cost-prices.mjs` |
| Tests (правится) | `tools/tests/session-time.test.sh` |
| Docs (правится) | `CLAUDE.md` |
| Epic plan (правится) | `docs/plans/session-cost.md` — пункт B задачи по решению о периоде и раздел с текстом плана владельца |
| Plan checks | `docs/tasks/RT-4017-session-cost-meter/plan.md` — проверки шагов зовут `priceOf`, `costOf` и отчёт команды |

## What counts as done

- `pnpm run session:time -- --copies --cost --since 2026-11-10 --until 2026-12-06` печатает итог
  $4 026 ± 1%, доли видов токенов 53/28/20 ± 1 и строку вне полного хода.
- Деньги шагов, ветки вне хода, ветки без журнала времени и ветки без ключа задачи складываются в итог
  до $1; у каждого шага четыре вида токенов, медиана на ветку и сообщения владельца.
- Доля ролей ревью 21% ± 3; вне полного хода 55–65 веток задач с долей 60% ± 5.
- Сценарии `cost` на журнале-образце зелёные: шаг по моменту, повтор в строке и в журнале, цена по
  модели, запись без разбивки, `<synthetic>`, неизвестная модель, ответ вне периода, сообщения
  владельца с открывающим журнал, ответы в меню и на план, меню, отказанное хуком, копии с рабочим
  деревом клона, своя копия без `--copies`, роли субагентов, срез по задаче, прежний вывод без `--cost`.

## Stages

### 1. Цена ответа

- **Steps:**
    1. Таблица цен моделей в одном файле
       Check: `node -e "import('./tools/session-cost-prices.mjs').then((m) => console.log(m.priceOf('claude-opus-5-5').output))"` → `20`
    2. Цена одного ответа по видам токенов
       Check: `node -e "import('./tools/session-cost.mjs').then((m) => console.log(m.costOf({ input_tokens: 1e6, output_tokens: 1e6, cache_read_input_tokens: 1e6, cache_creation: { ephemeral_5m_input_tokens: 1e6, ephemeral_1h_input_tokens: 1e6 } }, 'claude-opus-5-5').total.toFixed(2)))"` → `37.20`
- **Readiness sign:** ответ Opus 5.5 по миллиону токенов каждого вида стоит $37.20: 4 + 20 + 0.20 + 5 + 8.
- **Verified by:** `node tools/task-flow-script.mjs step 1` — оба шага совпали.

### 2. Журналы всех копий

- **Steps:**
    1. Журналы всех копий дерева и их субагентов
       Check: `set -o pipefail; node tools/session-time.mjs --copies --cost --since 2026-11-10 --until 2026-12-06 --json | node -e "let s = ''; process.stdin.on('data', (d) => (s += d)).on('end', () => { const c = JSON.parse(s).cost; const unknown = c.roles.byRole['неизвестна']?.share ?? 0; console.log(c.copies >= 21 && c.journals >= 1000 && unknown < 0.01 ? 'сходится' : c.copies + ' ' + c.journals + ' ' + unknown); })"` → `сходится`
    2. Ответ считается один раз
       Check: `set -o pipefail; node tools/session-time.mjs --copies --cost --since 2026-11-10 --until 2026-12-06 --json | node -e "let s = ''; process.stdin.on('data', (d) => (s += d)).on('end', () => { const c = JSON.parse(s).cost; const ok = Math.abs(c.total - 4026) <= 40 && Math.abs(c.read / c.total * 100 - 53) <= 1 && Math.abs(c.write / c.total * 100 - 28) <= 1 && Math.abs(c.output / c.total * 100 - 20) <= 1; console.log(ok ? 'сходится' : c.total); })"` → `сходится`
    3. Части складываются в итог
       Check: `set -o pipefail; node tools/session-time.mjs --copies --cost --since 2026-11-10 --until 2026-12-06 --json | node -e "let s = ''; process.stdin.on('data', (d) => (s += d)).on('end', () => { const c = JSON.parse(s).cost; const off = c.offCourse.reduce((a, b) => a + b.total, 0); const steps = Object.values(c.steps).reduce((a, x) => a + x.total, 0); const left = steps + off + c.withoutTime.total + c.outsideTasks - c.total; console.log(Math.abs(left) <= 1 ? 'сходится' : left); })"` → `сходится`
- **Readiness sign:** итог за 10.11–06.12 $4 026 ± 1% с долями 53/28/20, ни один ответ не потерян между частями.
- **Verified by:** `node tools/task-flow-script.mjs step 2` — три шага совпали.

### 3. Отчёт и сценарии

- **Steps:**
    1. Колонки шагов и доли ролей
       Check: `set -o pipefail; node tools/session-time.mjs --copies --cost --since 2026-11-10 --until 2026-12-06 --json | node -e "let s = ''; process.stdin.on('data', (d) => (s += d)).on('end', () => { const c = JSON.parse(s).cost; const steps = Object.values(c.steps).every((x) => Math.abs(x.input + x.write + x.read + x.output - x.total) <= 0.05 && Number.isInteger(x.owner) && typeof x.median === 'number'); const owner = Object.values(c.steps).reduce((a, x) => a + x.owner, 0); const r = c.roles.review.share * 100; console.log(steps && owner >= 150 && Math.abs(r - 21) <= 3 ? 'сходится' : r + ' ' + owner); })"` → `сходится`
    2. Ветки вне полного хода с ценой каждой
       Check: `set -o pipefail; node tools/session-time.mjs --copies --cost --since 2026-11-10 --until 2026-12-06 --json | node -e "let s = ''; process.stdin.on('data', (d) => (s += d)).on('end', () => { const c = JSON.parse(s).cost; const off = c.offCourse.reduce((a, b) => a + b.total, 0) / c.total * 100; const n = c.offCourse.length; console.log(Math.abs(off - 60) <= 5 && n >= 55 && n <= 65 ? 'сходится' : n + ' ' + off); })"` → `сходится`
    3. Текст отчёта для владельца
       Check: `set -o pipefail; node tools/session-time.mjs --copies --cost --since 2026-11-10 --until 2026-12-06 | grep -cE '^(Деньги \$[34][0-9]{3}\.|Деньги по шагам|Вне полного хода: веток задач)'` → `3`
    4. Сценарии денег на журнале-образце
       Check: `set -o pipefail; VERBOSE=1 bash tools/tests/session-time.test.sh | awk '/FAIL/ { f = 1 } /  ok   cost: / { n++ } END { print f ? 0 : n + 0 }'` → `>= 20`
    5. Строка команды в памятке дерева
       Check: `grep -c -- '--copies --cost' CLAUDE.md` → `>= 1`
- **Readiness sign:** отчёт печатает деньги, шаги и ветки вне хода, двадцать сценариев `cost` зелёные.
- **Verified by:** `node tools/task-flow-script.mjs step 3` — пять шагов совпали.

## What this work does not do

- Разбор веток вне полного хода по причинам — RT-4018; польза ролей по находкам и роль × путь × круг —
  RT-4020.
- Цены не скачиваются и не обновляются сами: таблица правится руками с новой датой проверки. Цена Haiku
  5.5 для запроса длиннее 100 тысяч токенов ($0.50 / $2.50) и быстрый режим (вдвое дороже) не
  считаются: за период это $0.17 Haiku и ни одного быстрого ответа.
- Каталоги проб `-private-…` и журналы других деревьев не читаются.
