# Plan

**Task:** RT-3915 · **Branch:** RT-3915-plan-checked-before-window
**Spec:** `docs/specs/agent-kit/turn-guards/plan-read/`
**Path:** полный

## Points

- **A:** запись плана и окно одобрения проверяют форму плана и чтение ролями. Верны ли заявления плана о
  дереве, не проверяет никто. План RT-3898 владелец видел четыре раза: ошибки в проверке шага, зацеплении и
  бюджете нашлись после одобрения, а каждую из них находила одна команда. Ветка эпика после слияния кнопкой
  отказывает конец хода.
- **This task reaches:** план с неверным заявлением не записывается, и окно одобрения его не пропускает. Движок
  сверяет план с деревом и отказывает, если:
  - проверка шага запускает набор тестов и ждёт код выхода, а не число пройденных случаев;
  - бюджет «up to N» ниже числа строк файла;
  - число зацепления «было» расходится с командой;
  - файл кода из следа не назван в зацеплении;
  - Modules называет больше новых путей, чем обещано.

  Отказ при записи приходит до чтения ролями. Окно — вторая линия. Те же ошибки показывает команда
  `plan-claims`. Ветка эпика находит задачу слияния по ключу.
- **Sign:** `node tools/task-flow-script.mjs plan-claims` на плане RT-3898 его коммита называет шаг 1.2 и
  неназванное зацепление. На плане этой ветки команда проходит. `plan-drift-call --branch
  RT-3886-plan-approval-after-review` → `"refuse":false`.
- **Milestone G of the epic:** выпуск 0.45.0 с подключёнными проверками плана — строка 2 эпика. Признак этой
  задачи: `cd "$(mktemp -d)" && npm pack -s @rt-tools/agent-kit@0.45.0 && tar xzf rt-tools-agent-kit-0.45.0.tgz && cd package/assets/checks && test -f plan-claims.mjs && grep -q plan-claims plan-commands.mjs && grep -q plan-claims flow-plan.mjs` → exit 0.
- **Metric:** ошибки, которые `plan-claims` называет на коммите одобренного плана задачи: вниз, до 0. Мерится
  командой `node tools/task-flow-script.mjs plan-claims <plan.md> --at <commit of the plan>` по планам задач после
  0.45.0. База — план RT-3898 на коммите `46253985c`: четыре показа; число ошибок шаг 3.2 записывает в ход работы.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/plan-claims.mjs:claimsFault` — по тексту плана, проверкам шагов, формам `expect`, числам строк и зацепления на дереве решает, какие заявления не держатся; диска и git не читает. `projects/agent-kit/assets/checks/plan-claims.mjs:claimsOf` — читает дерево коммита через git и `check-coupling.mjs`, зовёт решение. `projects/agent-kit/assets/checks/flow-plan.mjs:writtenPlanProblem` — при записи плана отдаёт первую ошибку заявлений по `HEAD`; текст начинается с «the decision of the plan» или «the check of step», и хук ведёт к готовому ходу правки текста. `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk` — отказывает окно с ошибками заявлений по коммиту плана до доказательств ролей, пока метка не держится. `projects/agent-kit/assets/checks/plan-commands.mjs:runPlanCommand` — команда `plan-claims <file> [--at <sha>]`. `projects/agent-kit/assets/checks/task-flow-script.mjs` — имя команды в списке и разборе. `projects/agent-kit/assets/checks/plan-drift.mjs:epicFault` — задача слияния по ключу, когда текст слияния не несёт имени ветки. `projects/agent-kit/assets/hooks/plan-ask-guard.sh` — строка `Requires` называет `plan-claims.mjs` |
| Dependencies | `plan-claims.mjs` берёт `plan-drift.mjs` (след и бюджет) и `coupling-plan.mjs` (числа зацепления); `flow-plan.mjs` и `plan-commands.mjs` зовут `plan-claims.mjs`. Решение не импортирует git и диск: числа приходят аргументом. `plan-drift.mjs` не импортирует `plan-claims.mjs` |
| Coupling | `projects/agent-kit/assets/checks/plan-claims.mjs` outgoing 0 → 2; `projects/agent-kit/assets/checks/flow-plan.mjs` outgoing 8 → 9; `projects/agent-kit/assets/checks/plan-commands.mjs` outgoing 3 → 4; `projects/agent-kit/assets/checks/task-flow-script.mjs` outgoing 15 → 15; `projects/agent-kit/assets/checks/plan-drift.mjs` outgoing 0 → 0; `projects/agent-kit/assets/hooks/plan-ask-guard.sh` outgoing 4 → 4; cycles none; imports past the entry none |
| Patterns | Adapter — `projects/agent-kit/assets/checks/plan-claims.mjs:claimsOf`, git и вывод `check-coupling.mjs` кончаются в одном месте, решение получает числа; dropped: запуск команд внутри решения. Table of rows — `projects/agent-kit/assets/checks/plan-claims.mjs:claimsFault`, каждое заявление — строка со своей проверкой; dropped: цепь условий в `planAsk` и `writtenPlanProblem` |
| Terms | заявление плана — число или проверка плана, которую можно сверить командой на дереве; определено в описании `plan-read` |
| Input | Текст плана и дерево: при записи — `HEAD`, у окна — коммит плана; команда `plan-claims` без `--at` судит план ветки по его коммиту плана, другой файл — по `HEAD`, с `--at <sha>` — по названному коммиту. Проверка шага, которая запускает набор тестов (путь набора, `pnpm test`, `nx test`, `jest`, `vitest`) и ждёт `exit N`, — отказ с номером шага; `grep -q … → exit 1` и проверка набора по числу пройденных случаев — проход. Бюджет «up to N» файла, который есть на дереве с большим числом строк, — отказ; «plus N», новый файл и файл, о котором строка бюджета говорит «сокращается» («shrinks»), — проход. Число «было» зацепления, отличное от `check-coupling.mjs` на дереве, — отказ; новый файл — «было» 0. Файл кода строки следа «Code (правится)» без числа зацепления — отказ; файл, которого команда не читает, — проход. Путей Modules, которых нет на дереве, больше «new code files: N» — отказ. Шаблон, который заполняется правками, и одобренный план — не судятся при записи; метка держится — окно не судит. Команда зацепления не ответила — отказ. Ветка эпика: слияние без имени ветки — ключ `[A-Z]+-\d+` берётся из текста слияния, папка задачи — `docs/tasks/<ключ>-*/plan.md`, добавленный в истории второго родителя после общего предка с главной; ключа в тексте нет или папки нет — отказ, как раньше. SC-AK-2174…SC-AK-2181, `projects/agent-kit/tests/plan-claims.test.sh`, `projects/agent-kit/tests/plan-proof.test.sh`, `projects/agent-kit/tests/plan-drift.test.sh` |
| Bounds | Отпечаток `H`, метка одобрения, точная форма окна и доказательства ролей не меняются. Таблица решений и хуки шага не меняются: отказ записи идёт под действиями `write_plan_check` и `write_plan_decision`. Смысл плана судят роли |
| Priority | надёжность над скоростью: сломанная проверка отказывает окно и запись; одна проверка до 15 с при пределе хука записи 60 с и окна 75 с |
| Budget | `projects/agent-kit/assets/checks/plan-claims.mjs` up to 130 lines; `projects/agent-kit/assets/checks/flow-plan.mjs` up to 470; `projects/agent-kit/assets/checks/plan-commands.mjs` up to 225; `projects/agent-kit/assets/checks/task-flow-script.mjs` up to 440; `projects/agent-kit/assets/checks/plan-drift.mjs` up to 310; `projects/agent-kit/assets/hooks/plan-ask-guard.sh` plus 1; new code files: 1; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/spec.md`, `docs/specs/agent-kit/turn-guards/plan-read/scenarios.md`, `docs/specs/agent-kit/turn-guards/plan-read/implementation.md` |
| Laws | `docs/constitution/work-conduct.md` |
| Rules | `.claude/skills/task-delivery-loop/`, `.claude/skills/task-flow/` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-claims.mjs`, `projects/agent-kit/assets/checks/flow-plan.mjs`, `projects/agent-kit/assets/checks/plan-commands.mjs`, `projects/agent-kit/assets/checks/task-flow-script.mjs`, `projects/agent-kit/assets/checks/plan-drift.mjs`, `projects/agent-kit/assets/hooks/plan-ask-guard.sh` |
| Tests (правится) | `projects/agent-kit/tests/plan-claims.test.sh`, `projects/agent-kit/tests/plan-proof.test.sh`, `projects/agent-kit/tests/plan-drift.test.sh` |
| Texts (правится) | `projects/agent-kit/CHANGELOG.md` |

Копии, установленные из пакета в `tools/` и `.claude/hooks/`, названы своими ресурсами пакета выше.

## What counts as done

- План с неверным заявлением не записывается; отказ называет заявление до чтения ролями.
- Окно одобрения такого плана отказано; отказ называет заявление.
- Команда `plan-claims` называет те же ошибки.
- Конец хода на ветке эпика проходит после слияния задачи кнопкой.
- Все наборы пакета зелёные, установленные из пакета файлы сходятся с ним.

## Stages

### 1. Решение о заявлениях плана

- **Steps:**
    1. Сценарии SC-AK-2174…SC-AK-2181 в описании `plan-read`
       Check: `grep -cE '^### SC-AK-21(7[4-9]|8[01]) ' docs/specs/agent-kit/turn-guards/plan-read/scenarios.md` → = 8
    2. `plan-claims.mjs:claimsFault` и `claimsOf`, набор `plan-claims.test.sh` со случаями SC-AK-2174…SC-AK-2178
       Check: `bash projects/agent-kit/tests/plan-claims.test.sh` → /^заявления плана: \d+ ok, 0 провалов$/
- **Readiness sign:** набор называет каждую форму Input о заявлениях и проходит.
- **Verified by:** `bash projects/agent-kit/tests/plan-claims.test.sh` — 0 провалов.

### 2. Запись, окно, команда и ветка эпика

- **Steps:**
    1. Отказ записи в `writtenPlanProblem`, отказ окна в `planAsk` и команда `plan-claims`, случай SC-AK-2179
       Check: `grep -c 'SC-AK-2179' projects/agent-kit/tests/plan-claims.test.sh` → >= 2
    2. `plan-drift.mjs:epicFault` находит задачу слияния по ключу, случай SC-AK-2180
       Check: `grep -c 'SC-AK-2180' projects/agent-kit/tests/plan-drift.test.sh` → >= 1
    3. Случаи перемера получают свой номер SC-AK-2181 вместо SC-AK-2162
       Check: `grep -c '^report "SC-AK-2181 ' projects/agent-kit/tests/plan-drift.test.sh` → = 2
- **Readiness sign:** план с неверным заявлением отказан при записи и у окна, ветка эпика со слиянием кнопкой проходит.
- **Verified by:** `bash projects/agent-kit/tests/plan-proof.test.sh` и `bash projects/agent-kit/tests/plan-drift.test.sh` — 0 провалов.

### 3. Установка и живая проверка

- **Steps:**
    1. Установка файлов из пакета и журнал пакета
       Check: `grep -c 'plan-claims' tools/task-flow-script.mjs` → >= 1
    2. План этой ветки проходит `plan-claims`; число ошибок на плане RT-3898 его коммита — в ход работы как база меры
       Check: `node tools/task-flow-script.mjs plan-claims docs/tasks/RT-3915-plan-checked-before-window/plan.md` → exit 0
    3. Ветка эпика проходит конец хода: судится локальная вершина `da90812db` — сервер `f4b08fdb6` и невыгруженное слияние главной
       Check: `node tools/task-flow-script.mjs plan-drift-call --branch RT-3886-plan-approval-after-review` → /"refuse":false/
- **Readiness sign:** числа живого запуска записаны в ходе работы.
- **Verified by:** `pnpm run -s agent-kit:check` — разложенное сходится с пакетом.

## What this work does not do

- Не проверяет смысл плана: пропущенную форму ввода, неверный выбор модуля, обещание, которое код не даст. Их
  читают роли, `qa-engineer` — запуском `plan-run`.
- Не проверяет входящие связи и номера сценариев по веткам.
