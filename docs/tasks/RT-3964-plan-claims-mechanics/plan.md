# План

**Task:** RT-3964 · **Branch:** RT-3964-plan-claims-mechanics
**Draft:** `docs/specs/agent-kit/proposed/plan-claims-mechanics/`
**Behaviour:** changes

## Points

- **A:** на плане RT-3959 роли потратили три круга чтения из четырёх на находки, которые даёт одна
  команда. Строка Modules меняла функцию, а файлы, которые её зовут, в следе не стояли. План называл номер
  сценария, которого нет ни в одной спеке. Проверка шага `grep -c` по нескольким файлам печатала счёт на
  файл. Запуск проверок плана ролью шёл около 4 мин и ушёл в фон: запуск не засчитался. `plan-claims`
  ловит пять других заявлений, этих — нет; предел `plan-run` 540 с, а вызов инструмента хоста без своего
  предела обрывается через 120 с.
- **This task reaches:** три механические ошибки — вызывающий вне следа, номер сценария, которого нет,
  `grep -c` по нескольким файлам — отказаны при записи плана строкой `plan-claims: …`, до чтения ролями.
  Четвёртая — долгий запуск — ловится до ролей тем, кто пишет план: `plan-run` кончается `timeout` на
  пределе 110 с, раньше обрыва вызова, а `plan-red` меряет то же, что `plan-run`, и не даёт отметку плану
  дольше предела. Роли читают план без трёх механических ошибок и получают ясный `timeout` вместо
  молчаливого фона. Владелец увидит меньше кругов чтения после выпуска эпика, до выпуска — по набору.
- **Sign:** `bash projects/agent-kit/tests/plan-claims.test.sh` кончается строкой «0 провалов» и держит
  случаи SC-AK-2333…SC-AK-2337.
- **Milestone G of the epic:** за 7 дней после выпуска не больше одного окна одобрения на задачу и ни одной
  серии больше трёх отказов `plan-drift-stop` подряд (`docs/plans/plan-approval-once.md`, эпик RT-3958).
  Строка вызывающих убирает правки файлов вне следа — причину отказов `plan-drift-stop`; остальные строки
  убирают круги ролей до окна. Измерение — RT-3962.
- **Metric:** круги чтения плана ролями на задачу, снижение. Исходное значение: 4 круга на RT-3959, из них
  3 — механика. Измерение по записям сессий — команда в плане RT-3962.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/plan-claims.mjs:claimsFault` получает три новые строки таблицы `ROWS` и два новых порта входа. Порт `callers(path, symbol)` — файлы кода дерева, которые называют символ и импортируют модуль `path` по имени его файла. Порт `scenarios(prefix)` — номера префикса, которые называет любой текст `*.md` дерева, кроме самого плана, и наибольший из них. Строка вызывающих: для каждого `path:symbol` строки Modules файл из `callers`, кроме наборов тестов и разложенных копий, не названный ни одним путём следа (путь или папка-предок), — ошибка; слова «calls unchanged» или «вызовы не меняются» снимают её только для символа, за которым стоят до следующего пути в обратных кавычках. Строка номеров: номер `SC-<префикс>-<N>` текста плана вне обратных кавычек, за которым не идёт цифра, `[` или `(`, которого `scenarios` не называет, при N меньше наибольшего — ошибка. Строка формы: в проверке шага вызов `grep` или `git grep` с `-c`, который читает больше одного файла, маску или `-r`, и чей вывод не идёт дальше по трубе, — ошибка с ходом «`cat <файлы> \| grep -c`»; операнды `-e` и `-f` и вызов внутри `bash -c '…'` читаются тоже. `projects/agent-kit/assets/checks/plan-claims.mjs:claimsOf` читает оба порта на дереве `sha`: `git grep -lw`, `git grep -hoE`. `projects/agent-kit/assets/checks/plan-commands.mjs:runLimitMs` — новая функция: предел запуска из `planRunLimitSeconds` в `.claude/rt-kit/checks.json` главной ветки, как `planRolesCommand`; 110 с без настройки, при нуле, отрицательном или нечисловом значении; `plan-run` передаёт его в `runPlanText`. `projects/agent-kit/assets/checks/plan-run.mjs:runPlanText` — предел по умолчанию 110 с вместо 540 с. `projects/agent-kit/assets/checks/flow-plan.mjs:runPlanRed` (вызовы не меняются) запускает наборы строки Input после проверок шагов, как `plan-run`, считает время всего запуска и при превышении `runLimitMs` пишет время и самый долгий шаг или набор и не даёт отметку |
| Dependencies | `plan-claims.mjs` берёт только то, что берёт сейчас; `flow-plan.mjs` берёт `runLimitMs` из `plan-commands.mjs`, который уже импортирует; `plan-run.mjs` новых импортов не берёт; цикла нет |
| Coupling | `projects/agent-kit/assets/checks/plan-claims.mjs` outgoing 2 → 2; `projects/agent-kit/assets/checks/plan-commands.mjs` outgoing 4 → 4; `projects/agent-kit/assets/checks/plan-run.mjs` outgoing 2 → 2; `projects/agent-kit/assets/checks/flow-plan.mjs` outgoing 9 → 9; циклов нет |
| Patterns | Strategy — `projects/agent-kit/assets/checks/plan-claims.mjs:ROWS`; новое заявление — новая строка таблицы, ни одна старая строка не правится; dropped: отдельная команда на каждую находку — второй путь отказа при записи. Dependency Inversion — `projects/agent-kit/assets/checks/plan-claims.mjs:claimsFault`; вызывающие и номера приходят портами, решение судится без дерева |
| Terms | «предел запуска» (run limit) вводится в черновике `plan-claims-mechanics`; остальные слова — из `turn-guards/plan-read` |
| Input | вызывающий вне следа; вызывающий в следе; вызывающий — набор тестов; одноимённая функция в файле, который модуль не импортирует; «вызовы не меняются» после первого из двух символов — второй всё равно назван (SC-AK-2333). Номер, которого нет, ниже наибольшего; номер, который есть; номер выше наибольшего; номер, названный только прозой спеки; номер внутри проверки в обратных кавычках и внутри регулярного выражения (SC-AK-2334). `grep -c` по двум файлам, по маске, с `-r`, внутри `bash -c '…'`, `git grep -c`; `cat … \| grep -c`; `grep -c -e x a.md`; `grep -c x a b \| awk` (SC-AK-2335). `plan-run` с проверкой дольше предела; предел из настройки главной ветки; нечисловой предел (SC-AK-2336). `plan-red` с красным запуском дольше предела, с набором Input, который перешагивает предел (SC-AK-2337). Отказ: каждая ошибочная форма. Набор `projects/agent-kit/tests/plan-claims.test.sh` |
| Bounds | форма вывода `plan-claims` и `PLAN-RUN-END <H> 1/1 [timeout]` не меняется; пять старых строк `ROWS` не правятся; предел шага `STEP_LIMIT_MS` не меняется; разложенные копии и наборы не считаются вызывающими; вызывающим считается только файл, который импортирует модуль символа; предел читается только с главной ветки; предел хоста не читается из настроек хоста — 110 с взяты под обрыв вызова инструмента через 120 с |
| Priority | простота отказа важнее полноты: каждая строка — одна команда дерева, без разбора кода; ложный отказ снимается словами в строке Modules или правкой номера |
| Budget | `projects/agent-kit/assets/checks/plan-claims.mjs` up to 220 lines; `projects/agent-kit/assets/checks/plan-commands.mjs` up to 245 lines; `projects/agent-kit/assets/checks/plan-run.mjs` up to 120 lines; `projects/agent-kit/assets/checks/flow-plan.mjs` up to 495 lines; `projects/agent-kit/tests/plan-claims.test.sh` up to 420 lines; new code files: 0; new test files: 0; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/proposed/plan-claims-mechanics/` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/` |
| Plans (правится) | `docs/plans/plan-approval-once.md` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-claims.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-commands.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-run.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/flow-plan.mjs` |
| Tests (правится) | `projects/agent-kit/tests/plan-claims.test.sh` |
| Tests | `projects/agent-kit/tests/plan-proof.test.sh`, `projects/agent-kit/tests/task-flow-script.test.sh`, `projects/agent-kit/tests/flow-decision.test.sh`, `projects/agent-kit/tests/flow-approval.test.sh`, `projects/agent-kit/tests/flow-plan-forms.test.sh`, `projects/agent-kit/tests/approval-holds.test.sh` |
| Laid copies (правится) | `tools/plan-claims.mjs`, `tools/plan-commands.mjs`, `tools/plan-run.mjs`, `tools/flow-plan.mjs` |

## What counts as done

- План, чья строка Modules называет символ, а файл, который импортирует его модуль и зовёт символ, не в
  следе, отказан при записи; слова «вызовы не меняются» после символа снимают отказ для него одного.
- План с номером сценария, которого не называет ни один текст дерева, ниже наибольшего номера префикса,
  отказан; номер в проверке шага и в регулярном выражении не судится.
- Проверка шага `grep -c` по нескольким файлам, маске или с `-r`, чей вывод не идёт дальше по трубе,
  отказана с ходом `cat … | grep -c`.
- `plan-run` кончается `timeout` на пределе запуска; `plan-red` меряет шаги и наборы Input, не даёт отметку
  запуску дольше предела и называет время и самый долгий шаг или набор.
- План эпика называет RT-3964 владельцем тупика «запуск роли ушёл в фон».

## Stages

### 1. Три новые строки `plan-claims`

- **Steps:**
    1. Строка вызывающих символа Modules вне следа и порт `callers`
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-claims.test.sh 2>&1 | grep -cE 'ok +SC-AK-2333 '` → >= 5
    2. Строка номеров сценариев, которых нет, и порт `scenarios`
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-claims.test.sh 2>&1 | grep -cE 'ok +SC-AK-2334 '` → >= 5
    3. Строка формы `grep -c` по нескольким файлам
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-claims.test.sh 2>&1 | grep -cE 'ok +SC-AK-2335 '` → >= 8
- **Readiness sign:** в наборе `plan-claims` зелены не меньше 18 случаев SC-AK-2333…2335.
- **Verified by:** `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-claims.test.sh 2>&1 | grep -cE 'ok +SC-AK-233[345] '` — число не меньше 18.

### 2. Предел запуска

- **Steps:**
    1. `runLimitMs` с главной ветки, `plan-run` кончается `timeout` на пределе
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-claims.test.sh 2>&1 | grep -cE 'ok +SC-AK-2336 '` → >= 3
    2. `plan-red` меряет шаги и наборы Input и не даёт отметку запуску дольше предела
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-claims.test.sh 2>&1 | grep -cE 'ok +SC-AK-2337 '` → >= 2
    3. План эпика называет RT-3964 владельцем тупика фонового запуска, копии совпадают с пакетом, наборы записи плана зелёные
       Check: `set -o pipefail; grep -q 'RT-3964.*фон' docs/plans/plan-approval-once.md && pnpm run agent-kit:check >/dev/null 2>&1 && for s in plan-claims flow-decision flow-approval flow-plan-forms approval-holds; do bash projects/agent-kit/tests/$s.test.sh 2>&1 | tail -1; done | grep -cE ' 0 провалов$'` → = 5
- **Readiness sign:** план эпика называет владельца тупика, пять наборов кончаются строкой «0 провалов»,
  `agent-kit:check` проходит.
- **Verified by:** `set -o pipefail; for s in plan-claims flow-decision flow-approval flow-plan-forms approval-holds; do bash projects/agent-kit/tests/$s.test.sh 2>&1 | tail -1; done | grep -cE ' 0 провалов$'` — число 5.

## What this work does not do

- Правильность находок ролей по смыслу.
- Порядок окна (RT-3960) и одно чтение шагов (RT-3961); тупик «запуск роли ушёл в фон» закрывает эта
  задача, RT-3961 держит только его случай.
- Чтение предела хоста из его настроек.
- Наборы `task-flow-script` (97 с) и `plan-proof` (39 с) идут в наборе перед отправкой, не в проверках
  шагов: план укладывается в свой предел 110 с.
