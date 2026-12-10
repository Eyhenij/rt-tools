# План

**Task:** RT-3942 · **Branch:** RT-3942-workcopy-plan-window
**Spec:** `docs/specs/agent-kit/tree-profile/task-folder/spec.md`
**Причина:** одобрение плана читает текст плана из двух несведённых мест — истории ветки у main и замороженной копии у эпика, и ни одно не знает о другом — #3942

## Точки

- **A:** main влит в ветку эпика, но движок пакета не собирается: половина файлов ждёт папку задачи через новый
  источник, половина читает её из истории. Бинарник охраны о виде дерева не знает вовсе. Номера 56
  сценариев эпика заняты главной.
- **Эта задача доводит до:** пакет работает на свежем main, и в дереве, где папка задачи лежит только на
  диске, план проходит весь путь: роли читают, владелец одобряет окном, шаги меряются, охрана пускает
  правку. Дерево с папкой в истории работает как на main.
- **Признак:** `bash projects/agent-kit/tests/task-folder-workcopy.test.sh`,
  `bash projects/agent-kit/tests/task-folder-workcopy-hooks.test.sh` и
  `bash projects/agent-kit/tests/task-folder-workcopy-window.test.sh` кончаются «0 провалов»; видит исполнитель
  и набор перед отправкой.
- **Milestone G of the epic:** пакет выпущен, потребитель удалил переопределения движка.
- **Metric:** нет: сломано слиянием — движок пакета не собирается.

## Решение

| Часть | Что выбрано |
| --- | --- |
| Модули | `projects/agent-kit/assets/task-flow/source/plan-text.mjs:planTextAt` — даёт текст плана задачи: из истории или с диска по виду дерева; `projects/agent-kit/assets/task-flow/source/records.mjs:approvalFault` — говорит, держит ли отметка одобрения; `projects/agent-kit/assets/checks/flow-plan-of.mjs:planOfBranch` (вызовы не меняются) — даёт одобренный план шагам; `projects/agent-kit/assets/checks/plan-tree.mjs:planTree` — временная копия дерева для проверок плана, вынесена из `flow-plan.mjs`; `projects/agent-kit/rust/src/tree_profile.rs:TreeProfile` — вид дерева для бинарника: база, форма ветки, папка |
| Зависимости | проверки → источники движка, обратно нельзя; `plan-text` читает `frozen` и `marks`; `records` читает `plan-text` и `frozen`; окно, чтение ролью и сверка диффа о виде дерева не знают и зовут `planTextAt`. В Rust `approval`, `guard_run`, `guard_shell`, `action_of` читают `tree_profile`, он — никого |
| Зацепление | `projects/agent-kit/assets/checks/flow-guard-run.mjs` исходящие 1 → 2; `projects/agent-kit/assets/checks/flow-guard.mjs` исходящие 4 → 5; `projects/agent-kit/assets/checks/flow-guard-text.mjs` исходящие 1 → 1; `projects/agent-kit/assets/checks/flow-plan.mjs` исходящие 10 → 13; `projects/agent-kit/assets/checks/flow-plan-of.mjs` исходящие 0 → 0; `projects/agent-kit/assets/checks/flow-ready.mjs` исходящие 4 → 5; `projects/agent-kit/assets/checks/flow-step.mjs` исходящие 2 → 3; `projects/agent-kit/assets/checks/task-flow-script.mjs` исходящие 16 → 18; `projects/agent-kit/assets/checks/plan-commands.mjs` исходящие 6 → 7; `projects/agent-kit/assets/checks/plan-tree.mjs` исходящие 0 → 1; `projects/agent-kit/assets/task-flow/source/plan-text.mjs` исходящие 2 → 4; `projects/agent-kit/assets/task-flow/source/records.mjs` исходящие 3 → 4; `projects/agent-kit/assets/task-flow/measure/plan.mjs` исходящие 1 → 0; новых циклов нет |
| Паттерны | Strategy — `projects/agent-kit/assets/task-flow/source/plan-text.mjs:planTextAt`: вид дерева выбирает, откуда текст плана; брошено: условие вида дерева в каждой из семи проверок плана. Protected Variations — `projects/agent-kit/rust/src/tree_profile.rs:TreeProfile`: поля конфига читает одно место; брошено: разбор конфига в каждом файле бинарника |
| Термины | новых нет: папка в рабочей копии, замороженная копия и голова одобрения стоят в соглашении папки задачи |
| Данные | из `.claude/rt-kit.json` — поле `flow.taskFolder` со значением `workcopy`, `history` или без поля, поле `flow.branch`, поле `flow.base`; ветка `RT-7-probe` и `fix/AB-1`; план на диске правлен, папки нет на диске, отметки нет — отказ. Новые: SC-AK-2700…SC-AK-2705; `projects/agent-kit/tests/task-folder-workcopy-window.test.sh`, `projects/agent-kit/tests/task-folder-workcopy.test.sh`, `projects/agent-kit/tests/task-folder-workcopy-hooks.test.sh`, `projects/agent-kit/tests/tree-profile.test.sh` |
| Границы | одобрение на main — чтение ролями, точная форма окна, запись готовности — не меняется; дерево без блока `flow` работает как сейчас; прежние отметки одобрения держатся; архив не правится; ни одна проверка не сужается ради времени |
| Приоритет | надёжность выше скорости: неверно одобренный план дороже лишней секунды; вызов охраны остаётся в 0,05 с |
| Бюджет | `projects/agent-kit/assets/checks/flow-plan.mjs` до 498 строк; `projects/agent-kit/assets/checks/flow-step.mjs` до 498 строк; `projects/agent-kit/assets/checks/flow-guard.mjs` до 498 строк; `projects/agent-kit/assets/checks/plan-tree.mjs` до 90 строк; `projects/agent-kit/assets/task-flow/source/plan-text.mjs` плюс 50; `projects/agent-kit/rust/src/tree_profile.rs` до 110 строк; новых файлов кода: 3 — `plan-tree.mjs`, `tree_profile.rs`, `tree_profile_tests.rs`; новых зависимостей: 0 |

## След задачи

| Что | Где |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/tree-profile/task-folder/spec.md`, `docs/specs/agent-kit/tree-profile/task-folder/scenarios.md`, `docs/specs/agent-kit/tree-profile/task-folder/implementation.md` |
| Specs, номера (правится) | `docs/specs/agent-kit/tree-profile/azure-delivery/spec.md`, `docs/specs/agent-kit/tree-profile/azure-delivery/scenarios.md`, `docs/specs/agent-kit/tree-profile/azure-delivery/implementation.md`, `docs/specs/agent-kit/tree-profile/azure-pr-call/spec.md`, `docs/specs/agent-kit/tree-profile/azure-pr-call/scenarios.md`, `docs/specs/agent-kit/tree-profile/azure-pr-call/implementation.md` |
| Движок, проверки (правится) | `projects/agent-kit/assets/checks/flow-guard-run.mjs`, `projects/agent-kit/assets/checks/flow-guard.mjs`, `projects/agent-kit/assets/checks/flow-guard-text.mjs`, `projects/agent-kit/assets/checks/flow-plan.mjs`, `projects/agent-kit/assets/checks/flow-plan-of.mjs`, `projects/agent-kit/assets/checks/flow-ready.mjs`, `projects/agent-kit/assets/checks/flow-step.mjs`, `projects/agent-kit/assets/checks/task-flow-script.mjs`, `projects/agent-kit/assets/checks/plan-commands.mjs`, `projects/agent-kit/assets/checks/plan-tree.mjs` |
| Движок, меры (правится) | `projects/agent-kit/assets/task-flow/measure/design.mjs`, `projects/agent-kit/assets/task-flow/measure/epic-of.mjs`, `projects/agent-kit/assets/task-flow/measure/footprint.mjs`, `projects/agent-kit/assets/task-flow/measure/plan.mjs`, `projects/agent-kit/assets/task-flow/measure/progress.mjs` |
| Движок, источники (правится) | `projects/agent-kit/assets/task-flow/source/plan-text.mjs`, `projects/agent-kit/assets/task-flow/source/records.mjs`, `projects/agent-kit/assets/task-flow/source/marks.mjs`, `projects/agent-kit/assets/task-flow/source/folder-history.mjs` |
| Бинарник (правится) | `projects/agent-kit/rust/src/tree_profile.rs`, `projects/agent-kit/rust/src/tree_profile_tests.rs`, `projects/agent-kit/rust/src/approval.rs`, `projects/agent-kit/rust/src/guard_run.rs`, `projects/agent-kit/rust/src/guard_shell.rs`, `projects/agent-kit/rust/src/action_of.rs`, `projects/agent-kit/rust/src/main.rs` |
| Наборы (правится) | `projects/agent-kit/tests/task-folder-workcopy.test.sh`, `projects/agent-kit/tests/task-folder-workcopy-hooks.test.sh`, `projects/agent-kit/tests/task-folder-workcopy-engine.mjs`, `projects/agent-kit/tests/task-folder-workcopy-window.test.sh`, `projects/agent-kit/tests/tree-profile.test.sh`, `projects/agent-kit/tests/approval-holds.test.sh`, `projects/agent-kit/tests/plan-proof.test.sh`, `projects/agent-kit/tests/azure-delivery.test.sh`, `projects/agent-kit/tests/azure-pr-call.test.sh` |
| Установленные копии (правится) | `tools/flow-plan-of.mjs`, `tools/flow-plan.mjs`, `tools/flow-step.mjs`, `tools/task-flow-script.mjs` и остальные копии тех же ресурсов, их пишет `pnpm run agent-kit:sync` |
| Laws | `docs/constitution/work-conduct.md`, `docs/constitution/verifiability.md` |
| Rules | `.claude/skills/task-flow-plan/`, `.claude/skills/agent-kit-source/` |

## Что считается готовым

- Движок пакета собирается на вершине ветки эпика с main.
- Папка в рабочей копии: план на диске читают роли, окно о нём встаёт только после чтения и красного
  запуска, ответ даёт отметку, правка плана на диске её снимает, шаги меряются по замороженной копии.
- Охрана-бинарник судит такое дерево так же, как движок на node, с веткой обоих видов.
- `node tools/check-specs.mjs` отвечает кодом 0: двойных номеров нет.
- Установленные копии пакета в этом дереве равны источникам, и движок дерева работает.
- Остальные наборы пакета зелёные — это показывает набор перед отправкой.

## Этапы

### 1. Движок пакета сведён

- **Шаги:**
    1. Две стороны движка собраны в одну
       Проверка: `node projects/agent-kit/assets/checks/task-flow-script.mjs states` → exit 0
    2. Дерево с папкой в истории работает как на main
       Проверка: `set -o pipefail; bash projects/agent-kit/tests/approval-holds.test.sh 2>&1 | tail -1` → /, 0 провалов$/
- **Признак готовности:** движок печатает состояния, отметка одобрения держит текст плана.

### 2. План в рабочей копии проходит путь одобрения

- **Шаги:**
    1. Отметка, шаги и разбор папки держатся на плане с диска
       Проверка: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/task-folder-workcopy.test.sh 2>&1 | tail -1` → /, 0 провалов$/
    2. Окно о плане на диске встаёт после чтения ролями и красного запуска
       Проверка: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/task-folder-workcopy-window.test.sh 2>&1 | tail -1` → /, 0 провалов$/
    3. Ветка вида `<type>/<KEY>-<n>` проходит сценарий целиком
       Проверка: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/tree-profile.test.sh 2>&1 | tail -1` → /, 0 провалов$/
- **Признак готовности:** три набора без провалов.

### 3. Охрана-бинарник знает вид дерева

- **Шаги:**
    1. Бинарник читает базу, форму ветки и папку задачи из профиля
       Проверка: `set -o pipefail; cargo test --manifest-path projects/agent-kit/rust/Cargo.toml tree_profile 2>&1 | grep -cE '^test .*tree_profile.* ok$'` → >= 4
    2. Хуки пропускают и отказывают по папке в рабочей копии
       Проверка: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/task-folder-workcopy-hooks.test.sh 2>&1 | tail -1` → /, 0 провалов$/
- **Признак готовности:** бинарник и движок на node дают один ответ.

### 4. Номера сценариев и установленные копии

- **Шаги:**
    1. Установленные копии пакета равны источникам
       Проверка: `test -s tools/plan-tree.mjs && cmp -s <(grep -v 'rt-kit v' tools/plan-tree.mjs) <(grep -v 'rt-kit v' projects/agent-kit/assets/checks/plan-tree.mjs) && cmp -s <(grep -v 'rt-kit v' tools/task-flow/source/plan-text.mjs) <(grep -v 'rt-kit v' projects/agent-kit/assets/task-flow/source/plan-text.mjs)` → exit 0
    2. Номера сценариев эпика свободны от номеров главной
       Проверка: `node tools/check-specs.mjs` → exit 0
- **Признак готовности:** проверка спек без расхождений, движок дерева меряет эту ветку.

## Чего эта работа не делает

- Слияние задачи в ветку эпика в дереве с папкой на диске — RT-3944.
- Время полного запуска наборов — RT-3923; сегодня он занял меньше 10 минут.
- Вызовы `az` в классах бинарника для записи наблюдений сверх того, что проверяет набор `decide-binary`.
- Новых полей профиля не вводит.
