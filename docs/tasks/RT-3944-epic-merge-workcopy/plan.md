# План

**Task:** RT-3944 · **Branch:** RT-3944-epic-merge-workcopy
**Spec:** `docs/specs/agent-kit/tree-profile/task-folder/spec.md`
**Причина:** проверка файлов ветки знает один вид дерева — план влитой задачи ищет только в истории, базу ветки только в main, а в другом виде дерева план лежит замороженной копией рядом с отметкой — #3944

## Точки

- **A:** в дереве с папкой задачи на диске ветку эпика нельзя отправить: каждому слиянию задачи проверка
  отвечает «не называет задачу с планом». В дереве с базой `develop` файлы базы считаются файлами задачи.
- **Эта задача доводит до:** слияние задачи с одобренным планом проходит, слияние без плана или с правленой
  копией плана отказано; файлы ветки считаются от базы, которую называет профиль; дерево с папкой в истории
  судится как прежде.
- **Признак:** `bash projects/agent-kit/tests/plan-drift-workcopy.test.sh` кончается «0 провалов»; видит
  исполнитель и набор перед отправкой.
- **Milestone G of the epic:** пакет выпущен, потребитель удалил переопределения движка.
- **Metric:** нет: сломано — ветка эпика в таком дереве не отправляется.

## Решение

| Часть | Что выбрано |
| --- | --- |
| Модули | `projects/agent-kit/assets/checks/plan-drift.mjs:mergedPlan` — находит план влитой задачи: в истории её стороны или в замороженной копии по виду дерева; вынесена из `epicFault`, который дальше судит файлы по тексту плана; `projects/agent-kit/assets/checks/plan-drift.mjs:mainRef` — база дерева на сервере по профилю |
| Зависимости | `plan-drift` читает источники движка `frozen`, `marks`, `git`; обратно нельзя; вид дерева берёт из `git.mjs`, который читает профиль |
| Зацепление | `projects/agent-kit/assets/checks/plan-drift.mjs` исходящие 2 → 2; новых циклов нет |
| Паттерны | Strategy — `projects/agent-kit/assets/checks/plan-drift.mjs:mergedPlan`: вид дерева выбирает, где лежит план; брошено: условие вида дерева внутри цикла по слияниям |
| Термины | новых нет: замороженная копия и голова одобрения стоят в соглашении папки задачи |
| Данные | из общего каталога git — отметка и копия плана ветки: держится; правлена, отметки нет, голова одобрения не на стороне задачи, подходят две отметки — отказ; из текста слияния — имя ветки `RT-7-probe` или `fix/AB-1`, либо один ключ в заголовке; из коммитов стороны задачи — строка «Файл добавлен»; из профиля — база `develop`. Новые: SC-AK-2708…SC-AK-2712; `projects/agent-kit/tests/plan-drift-workcopy.test.sh` |
| Границы | дерево с папкой в истории и дерево без блока `flow` судятся как прежде; отказ остаётся отказом на машине без копии; PR эпика в таком дереве эта задача не трогает |
| Приоритет | надёжность выше удобства: пропущенное слияние без плана дороже лишнего отказа |
| Бюджет | `projects/agent-kit/assets/checks/plan-drift.mjs` до 450 строк; новых файлов кода: 0; новых зависимостей: 0 |

## След задачи

| Что | Где |
| --- | --- |
| Движок (правится) | `projects/agent-kit/assets/checks/plan-drift.mjs`, `tools/plan-drift.mjs` |
| Наборы (правится) | `projects/agent-kit/tests/plan-drift-workcopy.test.sh` |
| Specs (правится) | `docs/specs/agent-kit/tree-profile/task-folder/spec.md`, `docs/specs/agent-kit/tree-profile/task-folder/scenarios.md`, `docs/specs/agent-kit/tree-profile/task-folder/implementation.md` |
| Ряд номеров (правится) | `docs/specs/agent-kit/tree-profile/azure-pr-call/spec.md`, `docs/specs/agent-kit/tree-profile/azure-pr-call/implementation.md` |
| Предел текста (правится) | `projects/agent-kit/assets/pitfalls/task-flow.2.md`, `.claude/skills/task-flow/pitfalls-2.md` |
| Копии пакета после слияния main (правится) | `.claude/hooks/git-guard-delivery-open.sh`, `.claude/hooks/pr-call.sh`, `.claude/rt-kit/defaults/branch.sh`, `tools/decision-probes.mjs`, `tools/flow-guard-text.mjs`, `tools/flow-plan-of.mjs`, `tools/flow-profile.mjs`, `tools/plan-tree.mjs`, `tools/pr-call.mjs`, `tools/task-flow/measure/pr-call.mjs`, `tools/task-flow/measure/shell-line.mjs`, `tools/task-flow/source/folder-history.mjs`, `tools/task-flow/source/folder-workcopy.mjs`, `tools/task-flow/source/folder.mjs`, `tools/task-flow/source/frozen.mjs`, `tools/task-flow/source/host-azure.mjs` |
| Laws | `docs/constitution/work-conduct.md`, `docs/constitution/epics.md` |
| Rules | `.claude/skills/agent-kit-source/`, `.claude/skills/git-workflow/` |

## Что считается готовым

- Слияние задачи с одобренным планом в ветку эпика проходит в дереве с папкой на диске, с веткой обоих видов.
- Слияние без отметки, с правленой копией и с файлом вне плана отказано; файл, названный строкой «Файл
  добавлен» в коммите задачи, проходит.
- В дереве с базой `develop` файлы базы не считаются файлами задачи.
- Копии пакета в этом дереве равны источникам, тексты в пределе.
- Остальные наборы пакета зелёные — это показывает набор перед отправкой.

## Этапы

### 1. Слияние задачи судится по замороженной копии

- **Шаги:**
    1. План влитой задачи берётся из замороженной копии
       Проверка: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-drift-workcopy.test.sh 2>&1 | grep -cE '^ +ok +SC-AK-27(08|09|10|11)'` → >= 8
    2. База ветки берётся из профиля дерева
       Проверка: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-drift-workcopy.test.sh 2>&1 | grep -cE '^ +ok +SC-AK-2712'` → >= 2
    3. Дерево с папкой в истории судится как прежде
       Проверка: `set -o pipefail; grep -q 'function mergedPlan' projects/agent-kit/assets/checks/plan-drift.mjs && bash projects/agent-kit/tests/plan-drift.test.sh 2>&1 | tail -1` → /, 0 провалов$/
- **Признак готовности:** оба набора кончаются «0 провалов».

### 2. Ремонт после слияния main

- **Шаги:**
    1. Копии пакета равны источникам, тексты в пределе
       Проверка: `grep -q 'function mergedPlan' tools/plan-drift.mjs && node tools/check-file-size.mjs && pnpm run agent-kit:check` → exit 0
    2. Ряд номеров в спеке разбора вызова PR записан верно
       Проверка: `grep -q 'SC-AK-2687 … SC-AK-2689, SC-AK-2190' docs/specs/agent-kit/tree-profile/azure-pr-call/spec.md` → exit 0
- **Признак готовности:** проверка размера и раскладки без расхождений.

## Чего эта работа не делает

- Открытие PR эпика в дереве с папкой на диске: охрана сдачи эпика читает папки задач из истории, соглашение
  называет это известным пределом.
- Время полного запуска наборов — RT-3923.
- Починку `pnpm run spec:next-id`: её чинит отдельная задача по разбору правил.
