# План

**Task:** RT-3961 · **Branch:** RT-3961-plan-steps-one-reading
**Draft:** `docs/specs/agent-kit/proposed/plan-steps-one-reading/`
**Behaviour:** changes
**Причина:** проверки этапа плана читают одно по-разному и не знают друг о друге: строку замены шага читают два выражения, отказ `plan-drift` печатает форму «Файл добавлен», которую его читатель не принимает, и велит окно, которое отбивает `plan-ask-guard`, — карточка #3961.

## Points

- **A:** строку «Проверка шага N.M заменена» читают `task-flow/source/plan-text.mjs:43` (нужна стрелка, только
  первая строка пункта) и `checks/plan-revised.mjs:14` (префикс, пункт целиком); `plan-run` на плане ветки замен
  не видит. Возврат `plan.md` к тексту коммита плана инструментом правки судится как новый план. Отказ
  `plan-drift` о файле вне плана печатает «Файл добавлен» без `- **…**` и велит окно, которое `plan-ask-guard`
  отбивает: отметка держит текст; остановка хода повторяется без конца. Неотслеживаемый файл считается файлом
  ветки.
- **This task reaches:** строку замены читает одно выражение целиком в `step N.M`, `plan-run`, проверке хода
  работы и проверке записи плана; возврат `plan.md` к тексту коммита плана проходит; отказ `plan-drift` называет
  форму, которую его читатель принимает, и не шлёт к окну, которое отбито; повтор той же остановки отпускает ход,
  отправка остаётся отказанной; черновик на диске вне истории ветку не держит.
- **Sign:** наборы пакета держат случаи SC-AK-2410…2416 — каждый тупик воспроизведён и проходит:
  `bash projects/agent-kit/tests/plan-drift.test.sh`, `bash projects/agent-kit/tests/task-flow-script-steps.test.sh`,
  `bash projects/agent-kit/tests/plan-proof.test.sh`, `bash projects/agent-kit/tests/flow-plan-forms.test.sh` —
  «0 провалов». Видит исполнитель.
- **Milestone G of the epic:** двигает B1 эпика RT-4005: шаги плана читает одна функция, проверки не запирают
  друг друга.
- **Metric:** тупиков этапа плана, которые воспроизводит набор и которые не проходят: 5 → 0.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/work-steps-lib.mjs:replacementOf` — новая функция, одна обязанность: пункт хода работы со склеенными строками продолжения → `{ number, command, expected }` или null; одно выражение замены вместо двух. `projects/agent-kit/assets/task-flow/source/steps.mjs:replacementOf` — порт отдаёт её движку. `projects/agent-kit/assets/task-flow/source/plan-text.mjs:replacements` и `:freshOf` читают замену через порт; `LIFT.replacement` уходит. `projects/agent-kit/assets/checks/plan-revised.mjs:ownerRevisions` вызовы не меняются — судит замену через `replacementOf`; `REPLACED` уходит. `projects/agent-kit/assets/checks/flow-step.mjs:replacedCheck` вызовы не меняются — и `:withReplacements` читают пункты через `replacementOf`; `REPLACEMENT` уходит. `projects/agent-kit/assets/checks/plan-commands.mjs:textOf` даёт `plan-run` план ветки с заменами хода работы: `runPlanText` уже читает их под «Revisions». `projects/agent-kit/assets/checks/flow-plan.mjs:writtenPlanProblem` — текст, равный `plan.md` последнего коммита плана, проходит первым. `projects/agent-kit/assets/checks/plan-drift.mjs:changesOf` не берёт неотслеживаемые файлы; `:taskFault` в отказе о файле вне плана печатает форму `- **Файл добавлен:** \`<путь>\` — <причина>`, в отказе лёгкого плана с полным диффом первым ходом называет правку `plan.md`. `projects/agent-kit/assets/checks/decision-table.json` (строка `plan_drift`) — та же форма «Файл добавлен» и окно только там, где отметка не держит. `projects/agent-kit/assets/hooks/plan-drift-stop.sh` — при `stop_hook_active` и том же отказе отпускает ход с одной строкой о нём; `plan-drift-call --push` по-прежнему отказывает |
| Dependencies | `flow-step.mjs` начинает импортировать `work-steps-lib.mjs` (деталь → решение); `plan-text.mjs` берёт `replacementOf` через порт `steps.mjs`, как уже берёт `stepsOfPlan`; `plan-revised.mjs` уже импортирует `work-steps-lib.mjs`. `work-steps-lib.mjs` никого не импортирует и не начинает |
| Coupling | `projects/agent-kit/assets/checks/flow-step.mjs` outgoing 1 → 2; `projects/agent-kit/assets/checks/work-steps-lib.mjs` outgoing 0 → 0, входящие 5 → 6; `projects/agent-kit/assets/task-flow/source/steps.mjs` outgoing 0 → 0; `projects/agent-kit/assets/task-flow/source/plan-text.mjs` outgoing 2 → 2; `projects/agent-kit/assets/checks/plan-revised.mjs` outgoing 1 → 1; `projects/agent-kit/assets/checks/plan-commands.mjs` outgoing 6 → 6; `projects/agent-kit/assets/checks/flow-plan.mjs` outgoing 10 → 10; `projects/agent-kit/assets/checks/plan-drift.mjs` outgoing 0 → 0; `projects/agent-kit/assets/hooks/plan-drift-stop.sh` outgoing 4 → 4; `projects/agent-kit/assets/checks/decision-table.json` — данные, связей нет; циклов нет |
| Patterns | паттерна нет: одно выражение в одной функции, которую зовут четыре читателя; отпуск повторной остановки — одна ветка хука по признаку хоста `stop_hook_active` |
| Terms | «строка замены» — пункт хода работы `- **Проверка шага N.M заменена:** \`команда\` → ожидание`, слово договорённости и `turn-guards/plan-read`; «отметка», «текст плана» — как в `turn-guards/plan-read`. Новых слов нет |
| Input | строка замены в одну и в две строки, с цитатой слова владельца и без, без стрелки — одинаково в `step`, `plan-run`, проверке хода работы (SC-AK-2410, `projects/agent-kit/tests/task-flow-script-steps.test.sh`); план ветки с заменой у `plan-run` (SC-AK-2411, `projects/agent-kit/tests/plan-proof.test.sh`); запись `plan.md`, равная тексту коммита плана, при правленом диске — проходит, иной текст — судится как прежде (SC-AK-2412, `projects/agent-kit/tests/flow-plan-forms.test.sh`); отказ о файле вне плана и строка в напечатанной форме (SC-AK-2413), повтор остановки при `stop_hook_active` (SC-AK-2414), неотслеживаемый файл вне плана — не назван, отслеживаемый — назван (SC-AK-2415), лёгкий план с полным диффом (SC-AK-2416) — `projects/agent-kit/tests/plan-drift.test.sh`. Номера: новые: SC-AK-2410…SC-AK-2416; свободны во всех ветках по `git grep` 07.12. SC-AK-2156 меняется: неотслеживаемый файл больше не назван |
| Bounds | что держит отметку, порядок «роли → `plan-red` → окно» и слова отказов окна не меняются; `plan-drift-call --push` отказывает, как прежде; возврат `plan.md` командой оболочки остаётся отказанным с ходом «инструментом правки»; план эпика не трогается |
| Priority | надёжность важнее краткости: проверка, которая отпускает ход, оставляет отказанной отправку; одна функция чтения важнее меньшего числа правок |
| Budget | `projects/agent-kit/assets/checks/work-steps-lib.mjs` до 225; `projects/agent-kit/assets/task-flow/source/plan-text.mjs` до 155; `projects/agent-kit/assets/task-flow/source/steps.mjs` плюс 2; `projects/agent-kit/assets/checks/plan-revised.mjs` до 80; `projects/agent-kit/assets/checks/flow-step.mjs` до 500; `projects/agent-kit/assets/checks/plan-commands.mjs` до 272; `projects/agent-kit/assets/checks/flow-plan.mjs` до 468; `projects/agent-kit/assets/checks/plan-drift.mjs` до 330; `projects/agent-kit/assets/hooks/plan-drift-stop.sh` до 70; новых файлов кода: 0; новых зависимостей: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/spec.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/scenarios.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/implementation.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/spec.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/implementation.md` |
| Specs (удаляется) | `docs/specs/agent-kit/proposed/plan-steps-one-reading/spec.md` |
| Code (правится) | `projects/agent-kit/assets/checks/work-steps-lib.mjs` |
| Code (правится) | `projects/agent-kit/assets/task-flow/source/steps.mjs` |
| Code (правится) | `projects/agent-kit/assets/task-flow/source/plan-text.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-revised.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/flow-step.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-commands.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/flow-plan.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-drift.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/decision-table.json` |
| Code (правится) | `projects/agent-kit/assets/hooks/plan-drift-stop.sh` |
| Tests (правится) | `projects/agent-kit/tests/plan-drift.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/task-flow-script-steps.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/plan-proof.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/flow-plan-forms.test.sh` |
| Laid copies (правится) | `tools/work-steps-lib.mjs` |
| Laid copies (правится) | `tools/task-flow/source/steps.mjs` |
| Laid copies (правится) | `tools/task-flow/source/plan-text.mjs` |
| Laid copies (правится) | `tools/plan-revised.mjs` |
| Laid copies (правится) | `tools/flow-step.mjs` |
| Laid copies (правится) | `tools/plan-commands.mjs` |
| Laid copies (правится) | `tools/flow-plan.mjs` |
| Laid copies (правится) | `tools/plan-drift.mjs` |
| Laid copies (правится) | `tools/decision-table.json` |
| Laid copies (правится) | `.claude/hooks/plan-drift-stop.sh` |

Копии в `tools/` и `.claude/hooks/` пишет `pnpm run agent-kit:sync`.

## What counts as done

- Случаи SC-AK-2410…2416 зелёные в четырёх наборах, остальные случаи этих наборов — тоже.
- `pnpm run agent-kit:check` проходит, `node tools/check-specs.mjs` — код 0.
- Договорённость влита в `turn-guards/plan-read` и `turn-guards/plan-read/plan-drift`, папка
  `docs/specs/agent-kit/proposed/plan-steps-one-reading/` снята.

## Stages

### 1. Одно чтение строки замены и возврат плана

- **Steps:**
    1. Строку замены читает одно выражение целиком во всех читателях
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/task-flow-script-steps.test.sh 2>&1 | grep -cE 'ok +SC-AK-2410 '` → >= 3
    2. plan-run на плане ветки исполняет замену шага
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-proof.test.sh 2>&1 | grep -cE 'ok +SC-AK-2411 '` → >= 1
    3. Возврат plan.md к тексту коммита плана проходит
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/flow-plan-forms.test.sh 2>&1 | grep -cE 'ok +SC-AK-2412 '` → >= 2
- **Readiness sign:** случаи SC-AK-2410…2412 зелёные.
- **Verified by:** `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/task-flow-script-steps.test.sh 2>&1 | grep -cE 'ok +SC-AK-2410 '` — число не меньше 3.

### 2. Проверки без тупиков

- **Steps:**
    1. Отказ plan-drift называет форму «Файл добавлен», которую читает
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-drift.test.sh 2>&1 | grep -cE 'ok +SC-AK-2413 '` → >= 2
    2. Повтор той же остановки отпускает ход, отправка отказана
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-drift.test.sh 2>&1 | grep -cE 'ok +SC-AK-2414 '` → >= 2
    3. Неотслеживаемый файл не файл ветки
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-drift.test.sh 2>&1 | grep -cE 'ok +SC-AK-2415 '` → >= 1
    4. Лёгкий план с полным диффом называет правку plan.md первым ходом
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-drift.test.sh 2>&1 | grep -cE 'ok +SC-AK-2416 '` → >= 1
- **Readiness sign:** случаи SC-AK-2413…2416 зелёные, набор `plan-drift` без провалов.
- **Verified by:** `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-drift.test.sh 2>&1 | grep -cE 'ok +SC-AK-241[3-6] '` — число не меньше 6.

### 3. Копии и спеки

- **Steps:**
    1. Копии совпадают с пакетом
       Check: `pnpm run agent-kit:check >/dev/null 2>&1 && echo synced` → `synced`
    2. Договорённость влита в спеки plan-read
       Check: `node tools/check-specs.mjs >/dev/null 2>&1 && test ! -d docs/specs/agent-kit/proposed/plan-steps-one-reading && echo merged` → `merged`
- **Readiness sign:** `agent-kit:check` проходит, `check-specs` — код 0, папки договорённости нет.
- **Verified by:** `node tools/check-specs.mjs >/dev/null 2>&1 && test ! -d docs/specs/agent-kit/proposed/plan-steps-one-reading && echo merged` — слово `merged`.

## What this work does not do

- План эпика: нужно ли ему окно и где его читать — своя задача.
- Открытые вопросы договорённости о записях ролей вне рабочей копии, `RT_FLOW_TRANSCRIPT` и фоновом прогоне
  `qa-engineer`: у них нет признака в плане эпика.
- Тексты правил о порядке «роли → `plan-red` → окно» и выпуск пакета — RT-3962.
- Ответ окна для следующей сессии — RT-3995.
