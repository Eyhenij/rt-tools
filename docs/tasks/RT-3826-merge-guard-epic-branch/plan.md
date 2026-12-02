# Plan

**Task:** RT-3826 · **Branch:** RT-3826-merge-guard-epic-branch
**Spec:** `docs/specs/agent-kit/work-guard/spec.md`
**Behaviour:** changes

## Points

- **A:** на ветке эпика проверка плана при правке кода отказывает так же, как на ветке задачи без папки, и велит
  собрать папку задачи. Правило запрещает папку на ветке эпика: там лежат план эпика и слияния задач. Исполнитель
  стоит между двумя запретами и приносит владельцу меню без решения.
- **This task reaches:** отказ на ветке эпика называет законный ход — ветку задачи от вершины ветки эпика. Запрет
  правки кода на ветке эпика остаётся.
- **Sign:** `bash projects/agent-kit/tests/task-flow-guard.test.sh` даёт ноль провалов и в нём два сценария
  SC-AK-2077 и SC-AK-2078: правка кода на ветке, названной планом эпика, отказана словами о ветке задачи от вершины
  эпика и без слов «cp -r» и «папка задачи»; та же правка на ветке задачи отказана прежним отказом.
  `bash projects/agent-kit/tests/decide.test.sh` и `pnpm run -s agent-kit:check` без провалов.
- **Milestone G of the epic:** задачи эпика RT-3756 выпущены новой версией пакета. Эта задача даёт точку B для
  RT-3826; выпуск идёт после RT-3827 и RT-3828 и входит в эпик, а не в эту задачу.
- **Metric:** нет: чинится слово отказа, число таких меню по записям считает следующий разбор.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/hooks/facts-flow.sh:rt_flow_epic_branch` — отвечает, называет ли план из каталога планов текущую ветку веткой эпика; `rt_fact_flow` возвращает для неё факт `branch` со значением `epic` раньше, чем судит папку и план. `projects/agent-kit/assets/hooks/task-flow-guard.sh` — называет ход отказа на ветке эпика: ветка задачи от вершины ветки эпика. `projects/agent-kit/assets/checks/decision-table.json` — десять строк `branch: epic` (по две на каждое из пяти действий проверки) со словами о ветке задачи. `projects/agent-kit/assets/defaults/project.sh` — каталог планов `RT_PLANS_DIR`. |
| Dependencies | `rt_flow_epic_branch` читает план через `git grep` по вершине ветки и только строку `**Ветка эпика:**`, как это делает движок проверки файлов движка. Нового импорта нет. Нет каталога планов или нет git: ответ «не эпик», отказ прежний. |
| Coupling | кода нет: оболочка, связей по импортам не считают; кода на node эта задача не правит. |
| Patterns | паттерна нет: одна функция оболочки и строки таблицы по образцу строк `branch: other`. |
| Terms | Новых слов нет: «ветка эпика», «ветка задачи» и «вершина» уже в описаниях пакета. |
| Input | Правка кода на ветке эпика, названной планом: правило загружено и не загружено; то же для пяти действий проверки; правка на ветке задачи без папки; ветка эпика без плана в каталоге планов; нет каталога планов; слияние в ходу с файлом в конфликте (проходит как прежде). SC-AK-2077, SC-AK-2078, `projects/agent-kit/tests/task-flow-guard.test.sh`. |
| Bounds | Запрет правки кода на ветке эпика остаётся. Отказ на ветке задачи не меняется ни словом. Слияние с файлом в конфликте проходит как прежде. Правка ненужного файла слияния не разрешается: предложение пропускать все файлы слияния отклонено в плане эпика. |
| Priority | Надёжность отказа важнее краткости: ход назван верно для каждого из пяти действий. |
| Budget | `projects/agent-kit/assets/hooks/facts-flow.sh` плюс 22 строки; `projects/agent-kit/assets/hooks/task-flow-guard.sh` плюс 2; `projects/agent-kit/assets/defaults/project.sh` плюс 1; новых файлов кода: 0; новых файлов проверок: 0; новых зависимостей: 0. |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/work-guard/` |
| Code (правится) | `projects/agent-kit/assets/hooks/facts-flow.sh`, `projects/agent-kit/assets/hooks/task-flow-guard.sh`, `projects/agent-kit/assets/checks/decision-table.json`, `projects/agent-kit/assets/defaults/project.sh` |
| Tests (правится) | `projects/agent-kit/tests/task-flow-guard.test.sh` |
| Release note (правится) | `projects/agent-kit/CHANGELOG.md` |
| Laid-out copies (правится) | `.claude/hooks/`, `tools/decision-table.json`, `.claude/rt-kit/defaults/project.sh` |
| Epic plan (правится) | `docs/plans/intake-merge-engine.md` |

## What counts as done

- Правка кода на ветке, которую план эпика называет веткой эпика, отказана словами: правка кода идёт в ветку
  задачи, взятую от вершины ветки эпика; папка задачи заводится там. Слов «cp -r» и «собрать папку» в этом отказе нет.
- Отказ на ветке задачи без папки прежний слово в слово.
- Описание называет правило и два сценария; привязка стоит; раскладка сходится.

## Stages

### 1. Описание

- **Steps:**
    1. Записать сценарии ветки эпика в описание
       Check: `grep -cE '^### SC-AK-207[78] ' docs/specs/agent-kit/work-guard/scenarios.md` → = 2
    2. Записать правило ветки эпика в описание и привязку
       Check: `grep -c 'branch of the epic' docs/specs/agent-kit/work-guard/spec.md` → >= 1
- **Readiness sign:** описание называет ветку эпика, ход отказа и два сценария.
- **Verified by:** `grep -cE '^### SC-AK-207[78] ' docs/specs/agent-kit/work-guard/scenarios.md` — два сценария.

### 2. Факт и слова отказа

- **Steps:**
    1. Каталог планов в настройке по умолчанию и функция ветки эпика в фактах хода работы
       Check: `set -o pipefail; grep -q 'RT_PLANS_DIR' projects/agent-kit/assets/defaults/project.sh && grep -c 'rt_flow_epic_branch' projects/agent-kit/assets/hooks/facts-flow.sh` → >= 2
    2. Десять строк таблицы решений для ветки эпика со словами о ветке задачи
       Check: `jq '[.rows[] | select(.hook=="task-flow-guard.sh" and .when.branch=="epic")] | length' projects/agent-kit/assets/checks/decision-table.json` → = 10
    3. Проверка плана называет ход на ветке эпика
       Check: `grep -c 'epic ' projects/agent-kit/assets/hooks/task-flow-guard.sh` → >= 1
- **Readiness sign:** отказ на ветке эпика называет ветку задачи от вершины эпика в каждом из пяти действий.
- **Verified by:** `bash projects/agent-kit/tests/decide.test.sh | tail -1` — провалов нет.

### 3. Набор

- **Steps:**
    1. Сценарии SC-AK-2077 и SC-AK-2078 в наборе проверки плана
       Check: `set -o pipefail; grep -q 'SC-AK-2077' projects/agent-kit/tests/task-flow-guard.test.sh && grep -q 'SC-AK-2078' projects/agent-kit/tests/task-flow-guard.test.sh && bash projects/agent-kit/tests/task-flow-guard.test.sh | tail -1` → /, 0 провалов$/
- **Readiness sign:** набор гоняет ветку эпика, ветку задачи, ветку эпика без плана и слияние с конфликтом.
- **Verified by:** `bash projects/agent-kit/tests/task-flow-guard.test.sh` — провалов нет.

### 4. Раскладка и журнал

- **Steps:**
    1. Заметка в журнале пакета о ходе отказа на ветке эпика
       Check: `set -o pipefail; awk '/^## \[Unreleased\]/{f=1;next} /^## \[/{f=0} f' projects/agent-kit/CHANGELOG.md | grep -c 'ветк.* эпика'` → >= 1
    2. Разложить пакет и сверить копии, адреса и длину файлов
       Check: `grep -q 'rt_flow_epic_branch' .claude/hooks/facts-flow.sh && pnpm run -s agent-kit:check >/dev/null && node tools/check-doc-paths.mjs >/dev/null && node tools/check-specs.mjs >/dev/null && node tools/check-file-size.mjs >/dev/null` → exit 0
- **Readiness sign:** описание, привязки, раскладка и адреса сходятся.
- **Verified by:** `pnpm run -s agent-kit:check` — код 0.

## What this work does not do

- Не пропускает правку файла слияния вне конфликта и не снимает отказ словом владельца.
- Не меняет отказ на ветке задачи и не трогает проверки движка шагов.
- Не заводит каталог планов в проектах, где его нет: там отказ прежний.
