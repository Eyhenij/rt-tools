# План

**Task:** RT-3964 · **Branch:** RT-3964-plan-claims-mechanics
**Draft:** `docs/specs/agent-kit/proposed/plan-claims-mechanics/`
**Behaviour:** changes

## Points

- **A:** на плане RT-3959 роли потратили три круга чтения из четырёх на находки, которые даёт одна
  команда. Строка Modules меняла функцию, а файлы, которые её зовут, в следе не стояли. План называл номер
  сценария, которого нет ни в одной спеке. Проверка шага `grep -c` по нескольким файлам печатала счёт на
  файл. Запуск проверок плана ролью шёл около 4 мин: хост увёл вызов в фон через 180 с, и запуск не
  засчитался. `plan-claims` ловит пять других заявлений, этих четырёх — нет; предел `plan-run` 540 с.
- **This task reaches:** план с любой из четырёх механических ошибок отказан при записи строкой
  `plan-claims: …`, до чтения ролями. `plan-run` кончается `timeout` раньше, чем хост уводит вызов роли в
  фон, а `plan-red` не даёт отметку плану, чей красный запуск дольше этого предела. Роли читают план уже без
  механики. Владелец увидит меньше кругов чтения и меньше окон после выпуска эпика, до выпуска — по набору.
- **Sign:** `bash projects/agent-kit/tests/plan-claims.test.sh` кончается строкой «0 провалов» и держит
  случаи SC-AK-2333…SC-AK-2337.
- **Milestone G of the epic:** за 7 дней после выпуска не больше одного окна одобрения на задачу и ни одной
  серии больше трёх отказов `plan-drift-stop` подряд (`docs/plans/plan-approval-once.md`, эпик RT-3958).
  Задача снимает круги ролей, каждый из которых даёт новый отпечаток плана; измерение — RT-3962.
- **Metric:** круги чтения плана ролями на задачу, снижение. Исходное значение: 4 круга на RT-3959, из них
  3 — механика. Измерение по записям сессий — команда в плане RT-3962.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/plan-claims.mjs:claimsFault` получает три новые строки таблицы `ROWS` и два новых порта входа: `callers(symbol)` — файлы кода дерева, которые называют символ, и `scenarios` — номера сценариев дерева по префиксу. Строка вызывающих: для каждого `path:symbol` строки Modules файл из `callers`, кроме самого `path`, наборов тестов и разложенных копий, не названный ни одним путём следа (путь или папка-предок), — ошибка; слова «calls unchanged» или «вызовы не меняются» после символа в той же строке снимают её. Строка номеров: номер `SC-<префикс>-<N>` текста плана, которого нет в `scenarios`, при N не больше наибольшего номера префикса — ошибка. Строка формы: проверка шага, где `grep` с `-c` читает больше одного файла или маску, — ошибка с ходом «`cat <файлы> \| grep -c`». `projects/agent-kit/assets/checks/plan-claims.mjs:claimsOf` читает оба порта на дереве `sha`: `git grep -lw` и `git grep -hoE` по `*.md`. `projects/agent-kit/assets/checks/plan-commands.mjs:runLimitMs` — новая функция: предел запуска из `planRunLimitSeconds` в `.claude/rt-kit/checks.json`, 170 с без настройки; `plan-run` передаёт его в `runPlanText`. `projects/agent-kit/assets/checks/plan-run.mjs:runPlanText` — предел по умолчанию 170 с вместо 540 с. `projects/agent-kit/assets/checks/flow-plan.mjs:runPlanRed` считает время красного запуска и при превышении `runLimitMs` пишет время и самый долгий шаг и не даёт отметку |
| Dependencies | `plan-claims.mjs` берёт только то, что берёт сейчас; `flow-plan.mjs` берёт `runLimitMs` из `plan-commands.mjs`, который уже импортирует; `plan-run.mjs` новых импортов не берёт; цикла нет |
| Coupling | `projects/agent-kit/assets/checks/plan-claims.mjs` outgoing 2 → 2; `projects/agent-kit/assets/checks/plan-commands.mjs` outgoing 4 → 4; `projects/agent-kit/assets/checks/plan-run.mjs` outgoing 2 → 2; `projects/agent-kit/assets/checks/flow-plan.mjs` outgoing 9 → 9; циклов нет |
| Patterns | Strategy — `projects/agent-kit/assets/checks/plan-claims.mjs:ROWS`; новое заявление — новая строка таблицы, ни одна старая строка не правится; dropped: отдельная команда на каждую находку — второй путь отказа при записи. Dependency Inversion — `projects/agent-kit/assets/checks/plan-claims.mjs:claimsFault`; вызывающие и номера приходят портами, решение судится без дерева |
| Terms | «предел запуска» (run limit) вводится в черновике `plan-claims-mechanics`; остальные слова — из `turn-guards/plan-read` |
| Input | Modules с символом и вызывающим вне следа, вызывающий в следе, вызывающий — набор тестов, «calls unchanged» после символа (SC-AK-2333); номер, которого нет, ниже наибольшего; номер, который есть; номер выше наибольшего (SC-AK-2334); `grep -c` по двум файлам, по маске, `cat … \| grep -c` (SC-AK-2335); `plan-run` с проверкой дольше предела (SC-AK-2336); `plan-red` с красным запуском дольше предела (SC-AK-2337). Отказ: каждая ошибочная форма. Набор `projects/agent-kit/tests/plan-claims.test.sh` |
| Bounds | форма вывода `plan-claims` и `PLAN-RUN-END <H> 1/1 [timeout]` не меняется; пять старых строк `ROWS` не правятся; предел шага `STEP_LIMIT_MS` не меняется; разложенные копии и наборы не считаются вызывающими; номера сценариев читаются только из заголовков `### SC-…` и строк таблиц `\| SC-…`; предел хоста не читается из настроек хоста |
| Priority | простота отказа важнее полноты: каждая строка — одна команда дерева, без разбора кода; ложный отказ снимается словами в строке Modules или правкой номера |
| Budget | `projects/agent-kit/assets/checks/plan-claims.mjs` up to 190 lines; `projects/agent-kit/assets/checks/plan-commands.mjs` up to 240 lines; `projects/agent-kit/assets/checks/plan-run.mjs` up to 120 lines; `projects/agent-kit/assets/checks/flow-plan.mjs` up to 485 lines; `projects/agent-kit/tests/plan-claims.test.sh` up to 380 lines; new code files: 0; new test files: 0; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/proposed/plan-claims-mechanics/` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-claims.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-commands.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-run.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/flow-plan.mjs` |
| Tests (правится) | `projects/agent-kit/tests/plan-claims.test.sh` |
| Laid copies (правится) | `tools/plan-claims.mjs`, `tools/plan-commands.mjs`, `tools/plan-run.mjs`, `tools/flow-plan.mjs` |

## What counts as done

- План, чья строка Modules меняет символ, а вызывающий файл не в следе, отказан при записи; слова «вызовы не
  меняются» снимают отказ.
- План с номером сценария, которого нет, ниже наибольшего номера префикса, отказан.
- Проверка шага `grep -c` по нескольким файлам или маске отказана с ходом `cat … | grep -c`.
- `plan-run` кончается `timeout` на пределе запуска; `plan-red` не даёт отметку красному запуску дольше
  предела и называет время и самый долгий шаг.

## Stages

### 1. Три новые строки `plan-claims`

- **Steps:**
    1. Строка вызывающих символа Modules вне следа и порт `callers`
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-claims.test.sh 2>&1 | grep -cE 'ok +SC-AK-2333'` → >= 4
    2. Строка номеров сценариев, которых нет, и порт `scenarios`
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-claims.test.sh 2>&1 | grep -cE 'ok +SC-AK-2334'` → >= 3
    3. Строка формы `grep -c` по нескольким файлам
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-claims.test.sh 2>&1 | grep -cE 'ok +SC-AK-2335'` → >= 3
- **Readiness sign:** в наборе `plan-claims` зелены не меньше 10 случаев SC-AK-2333…2335.
- **Verified by:** `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-claims.test.sh 2>&1 | grep -cE 'ok +SC-AK-233[345]'` — число не меньше 10.

### 2. Предел запуска

- **Steps:**
    1. `runLimitMs`, `plan-run` кончается `timeout` на пределе
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-claims.test.sh 2>&1 | grep -cE 'ok +SC-AK-2336'` → >= 1
    2. `plan-red` не даёт отметку красному запуску дольше предела
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-claims.test.sh 2>&1 | grep -cE 'ok +SC-AK-2337'` → >= 2
    3. Разложенные копии совпадают с пакетом, наборы плана зелёные
       Check: `set -o pipefail; pnpm run agent-kit:check >/dev/null 2>&1 && for s in plan-claims plan-proof flow-plan-forms task-flow-script-steps approval-holds; do bash projects/agent-kit/tests/$s.test.sh 2>&1 | tail -1; done | grep -cE ' 0 провалов$'` → = 5
- **Readiness sign:** пять наборов кончаются строкой «0 провалов», `agent-kit:check` проходит.
- **Verified by:** `set -o pipefail; for s in plan-claims plan-proof flow-plan-forms task-flow-script-steps approval-holds; do bash projects/agent-kit/tests/$s.test.sh 2>&1 | tail -1; done | grep -cE ' 0 провалов$'` — число 5.

## What this work does not do

- Правильность находок ролей по смыслу.
- Порядок окна (RT-3960) и одно чтение шагов (RT-3961).
- Чтение предела хоста из его настроек.
