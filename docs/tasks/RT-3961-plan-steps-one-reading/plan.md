# План

**Task:** RT-3961 · **Branch:** RT-3961-plan-steps-one-reading
**Draft:** `docs/specs/agent-kit/proposed/plan-steps-one-reading/`
**Behaviour:** changes
**Причина:** проверки этапа плана читают одно по-разному и не знают друг о друге: строку замены шага читают два выражения, отказ `plan-drift` печатает форму «Файл добавлен», которую его читатель не принимает, и велит окно, которое отбивает `plan-ask-guard`, а повтор той же остановки держит ход без конца — карточка #3961.

## Points

- **A:** строку «Проверка шага N.M заменена» читают `task-flow/source/plan-text.mjs:43` (нужна стрелка, только
  первая строка пункта) и `checks/plan-revised.mjs:14` (префикс, пункт целиком); `flow-step.mjs` и `freshOf`
  идут построчно; `plan-run` на плане ветки замен не видит. Возврат `plan.md` к тексту коммита плана судится
  как новый план, командой оболочки — отказан. Отказ `plan-drift` о файле вне плана печатает «Файл добавлен» без
  `- **…**` и велит окно, которое `plan-ask-guard` отбивает: отметка держит текст; `plan-drift-stop` не идёт через
  `rt_refusal_answer`, и повтор остановки держит ход без конца. Неотслеживаемый файл считается файлом ветки. Три
  тупика этапа плана RT-3959, окно плана эпика и окно после отдачи файла (RT-3954) набором не воспроизведены.
- **This task reaches:** строку замены читает одна функция целиком — в `step N.M`, перемере, `plan-run`, `freshOf`
  и проверке хода работы; возврат `plan.md` к тексту коммита плана проходит и инструментом правки, и командой
  оболочки; отказ `plan-drift` называет форму, которую его читатель принимает, а окно — только там, где отметка не
  держит, и тогда называет `plan-ask-guard` и его ход; повтор остановки отпускает ход и пишется в журнал,
  отправка остаётся отказанной; черновик на диске вне истории ветку не держит. Девять тупиков признака B1
  эпика воспроизведены набором и проходят.
- **Sign:** наборы пакета держат случаи SC-AK-2410…2421 — каждый тупик воспроизведён и проходит:
  `bash projects/agent-kit/tests/plan-drift.test.sh`, `bash projects/agent-kit/tests/task-flow-script-steps.test.sh`,
  `bash projects/agent-kit/tests/plan-proof.test.sh`, `bash projects/agent-kit/tests/flow-plan-forms.test.sh`,
  `bash projects/agent-kit/tests/flow-step-guard.test.sh` — «0 провалов». Видит исполнитель.
- **Milestone G of the epic:** двигает B1 эпика RT-4005: шаги плана читает одна функция, проверки не запирают
  друг друга; без повторов остановки серия отказов `plan-drift-stop` кончается на первом повторе.
- **Metric:** тупиков признака B1, которые воспроизводит набор и которые проходят: 0 из 9 → 9 из 9. Девять:
  (1) строка замены, прочитанная двумя выражениями; (2) возврат `plan.md` к тексту коммита; (3) окно, которое
  велит `plan-drift` и отбивает `plan-ask-guard`; (4) форма «Файл добавлен» из текста отказа; (5) неотслеживаемый
  файл; (6) окно после отдачи файла плана, RT-3954, у плана задачи и у плана эпика; (7) `goal-critic` и отпечаток
  разбора; (8) прогон `qa-engineer` дольше предела или ушедший в фон; (9) `plan-red` без `RT_FLOW_TRANSCRIPT`.
  Тупик, который на нынешнем коде уже проходит, считается по случаю набора, который его воспроизводит; правка
  кода — только там, где случай красный.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/work-steps-lib.mjs:replacementsOf` — новая функция, одна обязанность: текст хода работы → пункты замены в их порядке, каждый со своими строками и `{ number, command, expected }`; одно выражение, стрелка обязательна. `projects/agent-kit/assets/task-flow/source/steps.mjs:replacementsOf` — порт отдаёт её движку. `projects/agent-kit/assets/task-flow/source/plan-text.mjs:replacements` и `:freshOf` берут пункты через порт; `LIFT.replacement` уходит. `projects/agent-kit/assets/checks/plan-revised.mjs:ownerRevisions` вызовы не меняются — судит замену через `replacementsOf`; `REPLACED` уходит; строка без стрелки — не замена, судится как обычная строка. `projects/agent-kit/assets/checks/flow-step.mjs:replacedCheck` вызовы не меняются — и `:withReplacements` берут пункты целиком через `replacementsOf`; `REPLACEMENT` уходит. `projects/agent-kit/assets/checks/plan-commands.mjs:textOf` даёт `plan-run` план ветки с заменами под «Revisions», а отпечаток оставляет отпечатком текста плана; `plan-read`, окно и `plan-claims` читают текст плана без хода работы, как велит спека чтения плана: одобрение держит только `plan.md`. `projects/agent-kit/assets/checks/plan-proof.mjs:planProofFault` — прогон `qa-engineer`, ушедший в фон без строки `PLAN-RUN-END`, получает отказ с ходом «прогон в переднем плане с явным пределом или короче проверки»; чтение и отпечатки не меняются. `projects/agent-kit/assets/checks/flow-plan.mjs:writtenPlanProblem` — текст, равный `plan.md` последнего коммита плана, проходит первым; `:runPlanRed` без записи сессии называет ход, которым её дают. `projects/agent-kit/assets/checks/flow-guard.mjs:shellGuards` пропускает только `git checkout HEAD -- <папка своей ветки>/plan.md` и `git restore --source=HEAD --staged --worktree <папка своей ветки>/plan.md`: текст берётся из коммита, не из индекса. `projects/agent-kit/assets/checks/plan-drift.mjs:changesOf` не берёт неотслеживаемые файлы; `:taskFault` печатает форму `- **Файл добавлен:** \`<путь>\` — <причина>`, а в отказе лёгкого плана с полным диффом первым ходом называет правку `plan.md`. `projects/agent-kit/assets/checks/decision-table.json` (строка `plan_drift`) — форма «Файл добавлен» в `{why}`, окно и `plan-ask-guard` с его ходом — только в отказах, где отметка не держит. `projects/agent-kit/assets/hooks/plan-drift-stop.sh` при `stop_hook_active` до `rt_decide` отпускает ход и пишет отказ в журнал `rt_refusal_journal`, как это делает `rt_refusal_answer`; первая остановка отказана через `rt_decide`, как прежде; `plan-drift-call --push` отказывает, как прежде |
| Dependencies | `flow-step.mjs` начинает импортировать `work-steps-lib.mjs` (деталь → решение); `plan-text.mjs` берёт `replacementsOf` через порт `steps.mjs`, как уже берёт `stepsOfPlan`; `plan-revised.mjs` уже импортирует `work-steps-lib.mjs`; `plan-drift-stop.sh` уже грузит `time-limit.sh`. `work-steps-lib.mjs` никого не импортирует и не начинает |
| Coupling | `projects/agent-kit/assets/checks/flow-step.mjs` outgoing 1 → 2; `projects/agent-kit/assets/checks/work-steps-lib.mjs` outgoing 0 → 0, входящие 5 → 6; `projects/agent-kit/assets/task-flow/source/steps.mjs` outgoing 0 → 0; `projects/agent-kit/assets/task-flow/source/plan-text.mjs` outgoing 2 → 2; `projects/agent-kit/assets/checks/plan-revised.mjs` outgoing 1 → 1; `projects/agent-kit/assets/checks/plan-commands.mjs` outgoing 6 → 6; `projects/agent-kit/assets/checks/flow-plan.mjs` outgoing 10 → 10; `projects/agent-kit/assets/checks/flow-guard.mjs` outgoing 4 → 4; `projects/agent-kit/assets/checks/plan-proof.mjs` outgoing 0 → 0; `projects/agent-kit/assets/checks/plan-drift.mjs` outgoing 0 → 0; `projects/agent-kit/assets/hooks/plan-drift-stop.sh` outgoing 4 → 4; `projects/agent-kit/assets/checks/decision-table.json` — данные, связей нет; циклов нет |
| Patterns | паттерна нет: одно выражение в одной функции, которую зовут пять читателей; отпуск повторной остановки — ветка по `stop_hook_active` с готовым `rt_refusal_journal`, тот же приём, что в `rt_refusal_answer` (`hooks/time-limit.sh`) |
| Terms | «строка замены» — пункт хода работы `- **Проверка шага N.M заменена:** \`команда\` → ожидание`, слово договорённости и спеки чтения плана; «отметка», «текст плана», «запись готовности» — как в `docs/specs/agent-kit/turn-guards/plan-read/spec.md`. Новых слов нет |
| Input | замена в одну и в две строки, с цитатой слова владельца, без стрелки — одинаково в `step`, перемере (`pr:`), `freshOf` после правки плана и проверке хода работы (SC-AK-2410, `projects/agent-kit/tests/task-flow-script-steps.test.sh`); план ветки с заменой у `plan-run`: замена исполнена, `PLAN-RUN-END`, `plan-read` и отметка дают один отпечаток, `plan-read` без «Revisions» (SC-AK-2411, `projects/agent-kit/tests/plan-proof.test.sh`); запись `plan.md`, равная тексту коммита плана, при правленом диске — проходит, иной текст — судится как прежде (SC-AK-2412, `projects/agent-kit/tests/flow-plan-forms.test.sh`); `git checkout HEAD -- …/plan.md` и `git restore --source=HEAD --staged --worktree …/plan.md` своей ветки проходят; `git restore …/plan.md` без `--source`, `git checkout <иной коммит> -- …/plan.md`, возврат `plan.md` папки другой ветки и запись в `plan.md` оболочкой отказаны (SC-AK-2417, `projects/agent-kit/tests/flow-step-guard.test.sh`); отказ о файле вне плана и строка в напечатанной форме снимает его; при держащей отметке отказ не шлёт к окну, при недержащей называет окно и `plan-ask-guard` с его ходом (SC-AK-2413); повтор остановки при `stop_hook_active` отпущен и записан в журнал, первая остановка отказана, `--push` отказывает (SC-AK-2414); неотслеживаемый файл вне плана — не назван, добавленный в индекс без коммита и отслеживаемый — названы (SC-AK-2415); лёгкий план с полным диффом (SC-AK-2416) — `projects/agent-kit/tests/plan-drift.test.sh`; `goal-critic` с отпечатком плана вместо разбора — отказ называет чтение разбора, чтение разбора проходит (SC-AK-2418); прогон `qa-engineer` дольше предела — отказ называет сокращение проверки, прогон, ушедший в фон без `PLAN-RUN-END`, — отказ называет ход, прогон в пределе засчитан (SC-AK-2419); `plan-red` без `RT_FLOW_TRANSCRIPT` — отказ называет ход, с записью — проходит (SC-AK-2420); окно плана эпика после чтения ролями и отдачи файла и окно плана задачи после отдачи файла (RT-3954) проходят (SC-AK-2421) — `projects/agent-kit/tests/plan-proof.test.sh`. Номера: новые: SC-AK-2410…SC-AK-2421; свободны во всех ветках по `git grep` 07.12. SC-AK-2156 меняется: неотслеживаемый файл больше не назван |
| Bounds | что держит отметку, порядок «роли → `plan-red` → окно» и слова отказов окна не меняются; `plan-drift-call --push` отказывает, как прежде; запись в `plan.md` оболочкой, кроме возврата к коммиту, отказана; план эпика и его окно не меняются — случай SC-AK-2421 закрепляет, что они проходят |
| Priority | надёжность важнее краткости: проверка, которая отпускает ход, оставляет отказанной отправку; одна функция чтения важнее меньшего числа правок |
| Budget | `projects/agent-kit/assets/checks/work-steps-lib.mjs` до 230; `projects/agent-kit/assets/task-flow/source/plan-text.mjs` до 155; `projects/agent-kit/assets/task-flow/source/steps.mjs` плюс 2; `projects/agent-kit/assets/checks/plan-revised.mjs` до 80; `projects/agent-kit/assets/checks/flow-step.mjs` до 500; `projects/agent-kit/assets/checks/plan-commands.mjs` до 272; `projects/agent-kit/assets/checks/flow-plan.mjs` до 470; `projects/agent-kit/assets/checks/flow-guard.mjs` до 500; `projects/agent-kit/assets/checks/plan-proof.mjs` до 176; `projects/agent-kit/assets/checks/plan-drift.mjs` до 330; `projects/agent-kit/assets/hooks/plan-drift-stop.sh` до 70; новых файлов кода: 0; новых зависимостей: 0 |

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
| Code (правится) | `projects/agent-kit/assets/checks/flow-guard.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-drift.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-proof.mjs` |
| Code (правится) | `projects/agent-kit/assets/checks/decision-table.json` |
| Code (правится) | `projects/agent-kit/assets/hooks/plan-drift-stop.sh` |
| Tests (правится) | `projects/agent-kit/tests/plan-drift.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/task-flow-script-steps.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/plan-proof.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/flow-plan-forms.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/flow-step-guard.test.sh` |
| Laid copies (правится) | `tools/work-steps-lib.mjs` |
| Laid copies (правится) | `tools/task-flow/source/steps.mjs` |
| Laid copies (правится) | `tools/task-flow/source/plan-text.mjs` |
| Laid copies (правится) | `tools/plan-revised.mjs` |
| Laid copies (правится) | `tools/flow-step.mjs` |
| Laid copies (правится) | `tools/plan-commands.mjs` |
| Laid copies (правится) | `tools/flow-plan.mjs` |
| Laid copies (правится) | `tools/flow-guard.mjs` |
| Laid copies (правится) | `tools/plan-drift.mjs` |
| Laid copies (правится) | `tools/plan-proof.mjs` |
| Laid copies (правится) | `tools/decision-table.json` |
| Laid copies (правится) | `.claude/hooks/plan-drift-stop.sh` |

Копии в `tools/` и `.claude/hooks/` пишет `pnpm run agent-kit:sync`.

## What counts as done

- Случаи SC-AK-2410…2421 зелёные в пяти наборах, остальные случаи этих наборов — тоже.
- `pnpm run agent-kit:check` проходит, `node tools/check-specs.mjs` — код 0.
- Договорённость влита в `turn-guards/plan-read` и `turn-guards/plan-read/plan-drift`, её открытые вопросы
  без хозяина перенесены в «Open questions» `turn-guards/plan-read/spec.md`, папка
  `docs/specs/agent-kit/proposed/plan-steps-one-reading/` снята.

## Stages

### 1. Одно чтение строки замены и возврат плана

- **Steps:**
    1. Строку замены читает одна функция целиком во всех читателях
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/task-flow-script-steps.test.sh 2>&1 | grep -cE 'ok +([a-z-]+: )?SC-AK-2410 '` → >= 4
    2. plan-run на плане ветки исполняет замену, отпечаток один
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-proof.test.sh 2>&1 | grep -cE 'ok +SC-AK-2411 '` → >= 2
    3. Возврат plan.md к тексту коммита плана проходит инструментом правки
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/flow-plan-forms.test.sh 2>&1 | grep -cE 'ok +SC-AK-2412 '` → >= 2
    4. Возврат plan.md к коммиту проходит командой оболочки
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/flow-step-guard.test.sh 2>&1 | grep -cE 'ok +([a-z-]+: )?SC-AK-2417 '` → >= 6
- **Readiness sign:** случаи SC-AK-2410, 2411, 2412, 2417 зелёные.
- **Verified by:** `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/task-flow-script-steps.test.sh 2>&1 | grep -cE 'ok +([a-z-]+: )?SC-AK-2410 '` — число не меньше 4.

### 2. Отказы plan-drift без тупиков

- **Steps:**
    1. Отказ plan-drift называет форму «Файл добавлен», которую читает
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-drift.test.sh 2>&1 | grep -cE 'ok +SC-AK-2413 '` → >= 4
    2. Повтор остановки отпущен и записан, отправка отказана
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-drift.test.sh 2>&1 | grep -cE 'ok +SC-AK-2414 '` → >= 3
    3. Неотслеживаемый файл не файл ветки
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-drift.test.sh 2>&1 | grep -cE 'ok +SC-AK-2415 '` → >= 2
    4. Лёгкий план с полным диффом называет правку plan.md первым ходом
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-drift.test.sh 2>&1 | grep -cE 'ok +SC-AK-2416 '` → >= 1
- **Readiness sign:** случаи SC-AK-2413…2416 зелёные, набор `plan-drift` без провалов.
- **Verified by:** `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-drift.test.sh 2>&1 | grep -cE 'ok +SC-AK-241[3-6] '` — число не меньше 10.

### 3. Тупики этапа плана воспроизведены набором

- **Steps:**
    1. goal-critic с отпечатком плана получает ход к чтению разбора
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-proof.test.sh 2>&1 | grep -cE 'ok +SC-AK-2418 '` → >= 2
    2. Прогон qa-engineer дольше предела получает ход к сокращению
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-proof.test.sh 2>&1 | grep -cE 'ok +SC-AK-2419 '` → >= 3
    3. plan-red без записи сессии называет ход
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-proof.test.sh 2>&1 | grep -cE 'ok +SC-AK-2420 '` → >= 2
    4. Окно плана эпика и окно после отдачи файла проходят
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-proof.test.sh 2>&1 | grep -cE 'ok +SC-AK-2421 '` → >= 2
- **Readiness sign:** случаи SC-AK-2418…2421 зелёные, набор `plan-proof` без провалов.
- **Verified by:** `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-proof.test.sh 2>&1 | grep -cE 'ok +SC-AK-24(1[89]|2[01]) '` — число не меньше 9.

### 4. Копии и спеки

- **Steps:**
    1. Копии совпадают с пакетом и несут одну функцию замены
       Check: `pnpm run agent-kit:check >/dev/null 2>&1 && grep -c 'export function replacementsOf' tools/work-steps-lib.mjs` → = 1
    2. Договорённость влита в спеки plan-read
       Check: `node tools/check-specs.mjs >/dev/null 2>&1 && test ! -d docs/specs/agent-kit/proposed/plan-steps-one-reading && echo merged` → `merged`
- **Readiness sign:** `agent-kit:check` проходит, `check-specs` — код 0, папки договорённости нет.
- **Verified by:** `node tools/check-specs.mjs >/dev/null 2>&1 && test ! -d docs/specs/agent-kit/proposed/plan-steps-one-reading && echo merged` — слово `merged`.

## What this work does not do

- Окно плана эпика и место его чтения не меняются: случай SC-AK-2421 только закрепляет, что оно проходит.
- Тексты правил о порядке «роли → `plan-red` → окно» и выпуск пакета — RT-3962.
- Ответ окна для следующей сессии — RT-3995.
- Открытые вопросы договорённости, у которых нет признака в B1, — причина `flow-ready.mjs` «put each back», ход
  `plan-drift` на незакоммиченную правку `plan.md`, записи ролей сессии вне рабочей копии — переносятся в «Open
  questions» `turn-guards/plan-read/spec.md`.
