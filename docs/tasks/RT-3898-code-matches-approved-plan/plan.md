# Plan

**Task:** RT-3898 · **Branch:** RT-3898-code-matches-approved-plan
**Spec:** `docs/specs/agent-kit/turn-guards/plan-read/`
**Path:** полный

## Points

- **A:** после одобрения плана ветку ничто не держит у плана: агент правит файлы, которых план не называет, и
  отправляет их. Метку плана эпика не пишет никто, окно о плане на главной и на ветке эпика судит модель.
- **This task reaches:** конец хода и отправка любой ветки, кроме главной, отказаны, пока каждый её файл вне
  документов не назван одобренным планом и `qa-engineer` не прочёл дифф против плана. Ветка эпика принимает код
  только слиянием задачи, чей код назван её планом. Окно о плане эпика стоит после чтения ролями, `plan-red` пишет его метку.
- **Sign:** `bash projects/agent-kit/tests/plan-drift.test.sh` → `план и ветка: N ok, 0 провалов`, и
  `node tools/task-flow-script.mjs plan-drift-call --branch RT-3887-plan-roles-after-last-write` → отказ, где
  названы файлы ветки RT-3887 вне её следа.
- **Milestone G of the epic:** выпуск 0.45.0 с подключёнными проверками плана — строка 2 эпика. Признак этой
  задачи: `cd "$(mktemp -d)" && npm pack -s @rt-tools/agent-kit@0.45.0 && tar xzf rt-tools-agent-kit-0.45.0.tgz && cd package/assets && grep -q '^# rt-hook: Stop' hooks/plan-drift-stop.sh && test -f checks/plan-drift.mjs && test -f checks/plan-epic.mjs && grep -q plan-drift-call defaults/push.sh` → exit 0.
- **Metric:** файлы ветки задачи вне одобренного плана, дошедшие до отправки: вниз. База — 22 из 56 файлов
  запроса RT-3887 вне её следа и Modules по точному пути, без сопоставления копий из пакета; шаг 4.1 даёт
  число с копиями.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/plan-drift.mjs:driftFault` — по файлам ветки, тексту плана коммита плана, метке и Budget решает, какие файлы вне плана; диска не читает. `projects/agent-kit/assets/checks/plan-drift.mjs:diffProofFault` — ищет в записях `qa-engineer` строку `PLAN-DIFF <D> <H> match`. `projects/agent-kit/assets/checks/plan-drift.mjs:runDriftCommand` — команды `plan-drift-call` и `plan-diff-read`: читает git и записи, зовёт решения. `projects/agent-kit/assets/checks/plan-epic.mjs:epicPlanOf` — план эпика ветки, его коммит и отпечаток без столбца «Состояние». `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk` — окна о плане на главной и на ветке эпика. `projects/agent-kit/assets/checks/plan-commands.mjs:textOf` — `plan-read` плана эпика берёт отпечаток через `epicPlanOf`, как окно. `projects/agent-kit/assets/checks/flow-plan.mjs:runPlanRed` — метка плана эпика. `projects/agent-kit/assets/task-flow/source/plan-text.mjs:effectivePlan` — строка «Файл добавлен». `projects/agent-kit/assets/hooks/plan-drift-stop.sh` — конец хода; отказ идёт через `rt_decide`; своего предела времени не объявляет, поэтому сумма пределов в настройке хоста не меняется. `projects/agent-kit/assets/checks/decision-table.json` — запись хука и его строки отказа, как у `plan-ask-guard.sh`. `projects/agent-kit/assets/defaults/push.sh:rt_push_checks_default` — строка набора перед отправкой |
| Dependencies | `plan-drift.mjs` берёт `plan-proof.mjs`, `plan-epic.mjs` и `task-flow/source/plan-text.mjs`; `plan-epic.mjs` берёт `plan-text.mjs`; `plan-commands.mjs`, `flow-plan.mjs` и `task-flow-script.mjs` зовут их. Решения не импортируют git и диск: данные приходят аргументом |
| Coupling | `projects/agent-kit/assets/checks/plan-drift.mjs` outgoing 0 → 3; `projects/agent-kit/assets/checks/plan-epic.mjs` outgoing 0 → 1; `projects/agent-kit/assets/checks/plan-commands.mjs` outgoing 2 → 3; `projects/agent-kit/assets/checks/flow-plan.mjs` outgoing 7 → 8; `projects/agent-kit/assets/checks/task-flow-script.mjs` outgoing 14 → 15; cycles none; imports past the entry none |
| Patterns | Strategy — `projects/agent-kit/assets/checks/plan-drift.mjs:driftFault`, ветка задачи, ветка без ключа и ветка эпика решаются одной функцией по набору планов; dropped: три копии проверки. Facade — `projects/agent-kit/assets/checks/plan-drift.mjs:runDriftCommand`, хук и строка набора зовут одну команду; dropped: свой разбор git в каждом |
| Terms | дифф ветки — файлы от общего предка с базой плюс рабочая копия; отпечаток диффа `D` — SHA-256 его текста; строка «Файл добавлен» — пересмотр следа. Все три определены в описании `plan-read` |
| Input | Из git на ветке с планом: файл назван следом или Modules — проход; вне плана, удалённый, неотслеживаемый, новое имя переименования — отказ с именем. Копия из пакета при названном ресурсе — проход; служебные каталоги — проход. Рост файла сверх Budget — отказ; метка не держится — отказ; лёгкий план с диффом полного пути — отказ. Строка «Файл добавлен» — след шире, `H` новый, роли и окно. Слияние: влитая база не входит, правка внутри слияния — только в файле обеих сторон. Без плана на любой ветке, кроме главной, файл вне документов — отказ. Ветка эпика: файл задачи, влитой после первого коммита ветки с `plan-drift-stop.sh`, вне её плана — отказ с ключом. Задача, влитая раньше, — история, проход. Собственный коммит ветки эпика с кодом после того же коммита — отказ. Ключ `--branch <ветка>` судит названную ветку без её выписки. Ветка на сервере впереди проверки — отказ. Записи `qa-engineer`: `match` — проход; `drift`, нет строки, старый `D` — отказ. Окно: на главной о плане — отказ с выходом на ветку эпика; на ветке эпика без чтения ролями или не в точной форме — отказ. Поломка движка — отказ. SC-AK-2154…SC-AK-2173, `projects/agent-kit/tests/plan-drift.test.sh`, `projects/agent-kit/tests/plan-proof.test.sh` |
| Bounds | Окно одобрения плана задачи, отпечаток `H` и метка RT-3887 не меняются; правка файла не запирается. Метка лежит вне истории, поэтому влитую задачу ветка эпика держит её планом, а метку — ветка задачи до слияния. Без файла набора `pre-push` пропускает отправку — это граница RT-3887, её не меняем |
| Priority | надёжность над скоростью: поломка проверки отказывает конец хода и отправку; одна проверка до 5 с на ветке в 60 файлов |
| Budget | `projects/agent-kit/assets/checks/plan-drift.mjs` up to 300 lines; `projects/agent-kit/assets/checks/plan-epic.mjs` up to 90; `projects/agent-kit/assets/checks/plan-commands.mjs` up to 230; `projects/agent-kit/assets/checks/flow-plan.mjs` up to 460. Остальное: `projects/agent-kit/assets/task-flow/source/plan-text.mjs` up to 100; `projects/agent-kit/assets/checks/task-flow-script.mjs` up to 440; `projects/agent-kit/assets/hooks/plan-drift-stop.sh` up to 80; `projects/agent-kit/assets/defaults/push.sh` plus 4; new code files: 4; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/spec.md`, `docs/specs/agent-kit/turn-guards/plan-read/scenarios.md`, `docs/specs/agent-kit/turn-guards/plan-read/implementation.md`, `docs/specs/agent-kit/decision-table/spec.md` |
| Laws | `docs/constitution/work-conduct.md` |
| Rules | `.claude/skills/task-delivery-loop/` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-drift.mjs`, `projects/agent-kit/assets/checks/plan-epic.mjs`, `projects/agent-kit/assets/checks/plan-commands.mjs`, `projects/agent-kit/assets/checks/flow-plan.mjs`, `projects/agent-kit/assets/checks/task-flow-script.mjs`, `projects/agent-kit/assets/task-flow/source/plan-text.mjs`, `projects/agent-kit/assets/hooks/plan-drift-stop.sh`, `projects/agent-kit/assets/defaults/push.sh`, `projects/agent-kit/assets/agents/qa-engineer.md`, `projects/agent-kit/assets/checks/decision-table.json` |
| Tests (правится) | `projects/agent-kit/tests/plan-drift.test.sh`, `projects/agent-kit/tests/plan-proof.test.sh`, `projects/agent-kit/tests/metric-events.test.sh` |
| Texts (правится) | `projects/agent-kit/CHANGELOG.md` |

Копии, установленные из пакета в `tools/`, `.claude/hooks/`, `.claude/agents/` и `.claude/rt-kit/defaults/` названы своими
ресурсами пакета выше.

## What counts as done

- Ветка с файлом вне плана не заканчивает ход и не отправляется; отказ называет файл.
- Ветка без плана с кодом не заканчивает ход и не отправляется.
- Ветка задачи без строки `PLAN-DIFF <D> <H> match` от `qa-engineer` не отправляется.
- Ветка эпика с влитой задачей вне её плана или с собственным коммитом кода не отправляется.
- Окно о плане на главной отказано; на ветке эпика проходит после чтения ролями в точной форме, и `plan-red`
  пишет метку плана эпика.
- Все наборы пакета зелёные, установленные из пакета файлы сходятся с ним.

## Stages

### 1. Решение о файлах вне плана

- **Steps:**
    1. Сценарии SC-AK-2154…SC-AK-2167 в описании `plan-read`
       Check: `grep -c '^### SC-AK-21[56]' docs/specs/agent-kit/turn-guards/plan-read/scenarios.md` → >= 14
    2. Набор `plan-drift.test.sh` с этими случаями, красный на пустом решении
       Check: `bash projects/agent-kit/tests/plan-drift.test.sh` → exit 1
    3. `plan-drift.mjs:driftFault`, строка «Файл добавлен» в `plan-text.mjs` и команда `plan-drift-call`
       Check: `bash projects/agent-kit/tests/plan-drift.test.sh` → exit 0
- **Readiness sign:** набор называет каждую форму Input о файлах и проходит.
- **Verified by:** `bash projects/agent-kit/tests/plan-drift.test.sh` — 0 провалов.

### 2. Итог против плана

- **Steps:**
    1. Команда `plan-diff-read` и решение `diffProofFault`, случаи SC-AK-2168 и SC-AK-2169
       Check: `grep -c 'SC-AK-2169' projects/agent-kit/tests/plan-drift.test.sh` → >= 1
    2. Тело `qa-engineer` называет `plan-diff-read` и строку `PLAN-DIFF`
       Check: `grep -c 'plan-diff-read' projects/agent-kit/assets/agents/qa-engineer.md` → >= 1
- **Readiness sign:** отправка без строки роли отказана, со строкой `match` проходит.
- **Verified by:** `bash projects/agent-kit/tests/plan-drift.test.sh` — 0 провалов.

### 3. План эпика и где держится

- **Steps:**
    1. `plan-epic.mjs:epicPlanOf`, окна о плане в `planAsk` и метка в `runPlanRed`, случаи SC-AK-2170…SC-AK-2172
       Check: `grep -c 'SC-AK-2172' projects/agent-kit/tests/plan-proof.test.sh` → >= 1
    2. Хук `plan-drift-stop.sh`, его строки в таблице решений, мера событий на 32 и строка `plan-drift-call --push` набора, случай SC-AK-2173
       Check: `grep -c 'plan-drift-call' projects/agent-kit/assets/defaults/push.sh` → >= 1
    3. Установка файлов из пакета и журнал пакета
       Check: `grep -c '^# rt-hook: Stop' .claude/hooks/plan-drift-stop.sh` → >= 1
- **Readiness sign:** хук и строка набора разложены, окна о плане судит движок.
- **Verified by:** `pnpm run -s agent-kit:check` — разложенное сходится с пакетом.

### 4. Живая проверка

- **Steps:**
    1. Ветка RT-3887 по её плану даёт отказ с именами файлов вне следа; число — в ход работы как база меры
       Check: `node tools/task-flow-script.mjs plan-drift-call --branch RT-3887-plan-roles-after-last-write` → /"refuse":true/
    2. Эта ветка по своему плану проходит
       Check: `node tools/task-flow-script.mjs plan-drift-call` → /"refuse":false/
- **Readiness sign:** числа живого запуска записаны в ходе работы.
- **Verified by:** `bash projects/agent-kit/tests/plan-drift.test.sh` — 0 провалов.

## What this work does not do

- Не судит умышленный обход: `HUSKY=0`, поддельные записи ролей. Последнее слово — кнопка слияния владельца.
- Не меняет окно одобрения плана задачи, отпечаток и метку RT-3887.
- Не держит ветку на сервере: запуска CI на PR задачи в ветку эпика дерево не ведёт.
- Не ставит отдельный хук перед `git push` и `gh pr create`: отправку держит строка набора, которую зовут и
  хук отправки сессии, и `pre-push`; PR открывается только с отправленной ветки.
