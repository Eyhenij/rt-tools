# План

**Задача:** RT-3947 · **Ветка:** RT-3947-plan-run-finished-limit
**Behaviour:** unchanged — движок хода задачи и спека пакета; приложения не трогаются (карточка #3947)
**Причина:** запуск плана гоняет наборы строки «Вход» один за другим в одном пределе 150 с, и на готовой работе их время складывается в сумму; строка «Файл добавлен» склеивается по одной строке файла, и продолжение причины пересмотра теряется — карточка #3947

## Точки

- **A:** наборы строки «Вход» плана RT-3934 подряд идут 153 с при пределе запуска 150 с: пересмотр после
  работы не получил доказательства qa, и строку «Файл добавлен» пришлось заменить откатом спеки (карточка
  #3947). «Файл добавлен» на двух строках виден в `plan-read` одной первой строкой (разбор RT-3914).
- **Эта задача доводит до:** запуск плана на готовой работе кончается без `timeout`, потому что наборы идут
  разом; пересмотр «Файл добавлен» с переносом строки роли читают целиком.
- **Признак:** движок этой ветки, запущенный из корня временного клона на голове `966f80367^`, даёт по плану
  RT-3934 строку `PLAN-RUN-END <H> 1/1` без `timeout` — доказано наборами разом; сценарии SC-AK-2280 и
  SC-AK-2281 зелёные. Голова клона отцеплена: ветку закрытой задачи гард не создаёт, поэтому план читается без
  строк пересмотра хода работы RT-3934 — для замера предела это всё равно.
- **Веха G эпика:** выпуск пакета с законом и механизмами эпика RT-3913; эта задача — строка 6b плана эпика.
- **Мера:** мера B1–B2 эпика — окна одобрения плана на задачу, цель 1, вниз; база RT-3934: пересмотр после
  работы ушёл откатом спеки, потому что запуск плана кончился по пределу.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/plan-run.mjs:runPlanText` — запуск плана: шаги подряд, затем наборы строки «Вход» разом, каждый в остатке предела; возвращает обещание строк; `projects/agent-kit/assets/checks/flow-step.mjs:runCheckAsync` — берёт папку запуска; `projects/agent-kit/assets/checks/plan-commands.mjs:runPlanCommand` — отдаёт обещание запуска; `projects/agent-kit/assets/checks/task-flow-script.mjs` — ждёт команду плана; `projects/agent-kit/assets/task-flow/source/plan-text.mjs:replacements` — строку «Файл добавлен» режет по пункту списка, как `overrunItems`, строку замены оставляет одной строкой файла |
| Dependencies | `plan-run.mjs` берёт `runCheckAsync` из уже импортированного `flow-step.mjs`; новых импортов нет; `plan-text.mjs` не импортирует ничего нового |
| Coupling | `projects/agent-kit/assets/checks/plan-run.mjs` исходящие 2 → 2; `projects/agent-kit/assets/checks/flow-step.mjs` исходящие 1 → 1; `projects/agent-kit/assets/checks/plan-commands.mjs` исходящие 6 → 6; `projects/agent-kit/assets/checks/task-flow-script.mjs` исходящие 15 → 15; `projects/agent-kit/assets/task-flow/source/plan-text.mjs` исходящие 1 → 1; `projects/agent-kit/tests/plan-proof.test.sh` исходящие 1 → 1; `projects/agent-kit/tests/plan-revised.test.sh` исходящие 1 → 1 |
| Patterns | no pattern: наборы разом — `Promise.all` над готовым `runCheckAsync`, склейка — разрез текста, который уже есть в `overrunItems`; решения о структуре нет |
| Terms | новых слов нет: «пересмотр», «строка «Файл добавлен»», «набор строки «Вход»» уже стоят в спеке `plan-read` |
| Input | наборы строки «Вход»: все разом, каждый в остатке предела, в корне дерева; набор за пределом — своя строка `SUITE <путь> timeout` и конец с `timeout`, при двух таких — две строки; строка «Файл добавлен» на двух строках — склеена целиком, следующий пункт, пустая строка и заголовок её кончают; строка замены шага на двух строках — не строка пересмотра, как и прежде. new: SC-AK-2280…SC-AK-2281; SC-AK-2184 и SC-AK-2190 как ссылки; `projects/agent-kit/tests/plan-proof.test.sh`, `projects/agent-kit/tests/plan-revised.test.sh` |
| Bounds | предел 150 с не поднимается; строки запуска и конец `PLAN-RUN-END <H> 1/1` прежние; отпечаток плана без переноса строк не меняется; набор, который делит ресурс с другим или трогает живую копию, — ошибка набора, а не запуска |
| Priority | простота над полнотой: предел держат наборы разом, без нового механизма меток |
| Budget | `projects/agent-kit/assets/checks/plan-run.mjs` плюс 15; `projects/agent-kit/assets/checks/flow-step.mjs` плюс 2; `projects/agent-kit/assets/checks/plan-commands.mjs` плюс 2; `projects/agent-kit/assets/checks/task-flow-script.mjs` плюс 1; `projects/agent-kit/assets/task-flow/source/plan-text.mjs` плюс 4; `projects/agent-kit/tests/plan-proof.test.sh` плюс 25; `projects/agent-kit/tests/plan-revised.test.sh` плюс 10; new code files: 0; new dependencies: 0 |

## Task footprint

| What              | Where |
| ----------------- | ----- |
| Code (правится)   | `projects/agent-kit/assets/checks/plan-run.mjs`, `projects/agent-kit/assets/checks/flow-step.mjs`, `projects/agent-kit/assets/checks/plan-commands.mjs`, `projects/agent-kit/assets/checks/task-flow-script.mjs`, `projects/agent-kit/assets/task-flow/source/plan-text.mjs`, `projects/agent-kit/tests/plan-proof.test.sh`, `projects/agent-kit/tests/plan-revised.test.sh`, `projects/agent-kit/CHANGELOG.md` |
| Specs (правится)  | `docs/specs/agent-kit/turn-guards/plan-read/spec.md`, `docs/specs/agent-kit/turn-guards/plan-read/scenarios.md`, `docs/specs/agent-kit/turn-guards/plan-read/implementation.md` |
| Rules (правится)  | `tools/plan-run.mjs`, `tools/flow-step.mjs`, `tools/plan-commands.mjs`, `tools/task-flow-script.mjs`, `tools/task-flow/source/plan-text.mjs` |
| Plans (правится)  | `docs/plans/cause-not-symptom.md` |

## What counts as done

- Наборы строки «Вход» идут разом, каждый в остатке предела 150 с, в корне дерева; набор за пределом даёт
  свою строку, конец — с `timeout`.
- Строка «Файл добавлен» склеивается до пустой строки или следующего пункта списка; строка замены — нет.
- Спека `plan-read` несёт статьи с привязками для SC-AK-2187, SC-AK-2189, SC-AK-2192 и новых SC-AK-2280,
  SC-AK-2281, а статья о строке замены говорит то же, что SC-AK-2190.
- Запуск плана RT-3934 из истории кончается без `timeout`; план эпика отмечает RT-3938 влитой — так
  состояние «влито» отмечает задачу веткой следующей.

## Stages

### 1. Склейка «Файл добавлен»

- **Steps:**
    1. «Файл добавлен» на двух строках склеен в действующем плане
       Check: `set -o pipefail; node --input-type=module -e "const {effectivePlan}=await import('./projects/agent-kit/assets/task-flow/source/plan-text.mjs'); console.log(effectivePlan('# P\n','## Decisions along the way\n\n- **Файл добавлен:** \`a.mjs\` — первая\n  вторая\n- **Цена:** нет\n').includes('первая вторая'))" | grep -cx true` → = 1
    2. Сценарий склейки
       Check: `grep -c 'SC-AK-2281' projects/agent-kit/tests/plan-revised.test.sh` → >= 1
- **Readiness sign:** «Файл добавлен» на двух строках виден в действующем плане целиком, строка замены — одной строкой.
- **Verified by:** `bash projects/agent-kit/tests/plan-revised.test.sh` — 0 провалов.

### 2. Наборы разом

- **Steps:**
    1. Проверка без блокировки берёт папку запуска
       Check: `grep -c 'export function runCheckAsync(command, limitMs = STEP_LIMIT_MS, cwd' projects/agent-kit/assets/checks/flow-step.mjs` → = 1
    2. Наборы идут разом
       Check: `grep -c 'Promise.all' projects/agent-kit/assets/checks/plan-run.mjs` → >= 1
    3. Скрипт ждёт команду плана
       Check: `grep -c 'await runPlanCommand' projects/agent-kit/assets/checks/task-flow-script.mjs` → = 1
    4. Сценарий наборов разом
       Check: `grep -c 'SC-AK-2280' projects/agent-kit/tests/plan-proof.test.sh` → >= 1
- **Readiness sign:** два набора по 3 с идут меньше 6 с; запуск плана RT-3934 из истории кончается без `timeout`.
- **Verified by:** `bash projects/agent-kit/tests/plan-proof.test.sh` — 0 провалов; из корня временного клона на `966f80367^` — `node /Users/eyhenij/WebstormProjects/rt-tools/tools/task-flow-script.mjs plan-run docs/tasks/RT-3934-close-engine-defects/plan.md`: последняя строка `PLAN-RUN-END <H> 1/1` без `timeout`; общее время и время самого долгого набора — в ходе работы.

### 3. Спека, раскладка и план эпика

- **Steps:**
    1. Статья о строке замены говорит то, что держит SC-AK-2190
       Check: `grep -c 'the roles read it, the mark keeps holding' docs/specs/agent-kit/turn-guards/plan-read/spec.md` → = 1
    2. Привязки пяти сценариев
       Check: `set -o pipefail; grep -oE 'SC-AK-(2187|2189|2192|2280|2281)' docs/specs/agent-kit/turn-guards/plan-read/implementation.md | sort -u | wc -l` → = 5
    3. Два новых сценария
       Check: `grep -cE '^### SC-AK-228[01] ' docs/specs/agent-kit/turn-guards/plan-read/scenarios.md` → = 2
    4. Журнал пакета
       Check: `set -o pipefail; sed -n '/## \[Unreleased\]/,/^## \[/p' projects/agent-kit/CHANGELOG.md | grep -c 'разом'` → >= 1
    5. RT-3938 влита в плане эпика
       Check: `grep -cE '^\| 6 .*\| влито' docs/plans/cause-not-symptom.md` → = 1
- **Readiness sign:** спека называет каждое поведение задачи, статья о строке замены говорит «the roles read it, the mark keeps holding» вместо «the mark stops holding until roles and a window», разложенные копии сходятся с пакетом.
- **Verified by:** `pnpm run agent-kit:check` — «сходится»; `node tools/check-specs.mjs` — без отказов; `node tools/check-file-size.mjs` — «longer than the limit 0».

## What this work does not do

- Пропуск шага по метке движка: метка пишется на голове замера, а коммиты хода и пересмотра голову двигают;
  предел держат наборы разом (разбор, «Decisions»).
- Строка замены шага на двух строках не склеивается: движок шагов читает её одной строкой.
- Разные имена строки входа в модулях («Вход», «Данные», «Input») — отдельная карточка по слову владельца.
- Предел запуска 150 с не поднимается: хост уводит вызов длиннее 180 с в фон.
- Предложения разбора правил RT-3938 и набор записи архива, отцепляющий HEAD живой копии, ждут слова владельца.
