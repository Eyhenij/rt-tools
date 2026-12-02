# Plan

**Task:** RT-3861 · **Branch:** RT-3861-tree-profile-fields
**Draft:** `docs/specs/agent-kit/proposed/tree-profile/`
**Behaviour:** changes

## Points

- **A:** движок шагов и хуки пакета знают один вид дерева: база `main`, GitHub, ветка
  `<KEY>-<n>-<slug>`, работа эпиками. Ветка `fix/KEY-7` не даёт номера задачи ни движку, ни одобрению
  плана; база `develop-2` не видна движку; без эпиков задача стоит на `эпик-заведён`.
- **This task reaches:** дерево называет базу, форму ветки, работу без эпиков и хост полями
  `.claude/rt-kit.json`. Движок, одобрение плана, хуки и проверки читают их сами.
- **Sign:** `bash projects/agent-kit/tests/tree-profile.test.sh` проводит движок по образцу дерева
  «база `develop`, ветка `fix/KEY-7`, без эпиков, Azure DevOps с подставным `az`» от `задача-взята`
  до конца сценария без переопределений. Видят исполнитель и конвейер.
- **Milestone G of the epic:** «пакет выпущен, потребитель удалил переопределения движка,
  `agent-kit sync --check` зелёный» из `docs/plans/tree-profile.md`. Эта задача снимает с потребителя
  переопределения базы, формы ветки, эпиков и хоста; папку в рабочей копии снимает RT-3870.
- **Metric:** нет: движок был красным на дереве другого вида, это ремонт.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/flow-profile.mjs:profileOf` — заполняет умолчания блока `flow` и хоста из разобранного конфига, без диска; `projects/agent-kit/assets/checks/flow-profile.mjs:readProfile` — читает `.claude/rt-kit.json` один раз; `projects/agent-kit/assets/checks/flow-profile.mjs:taskKeyOfBranch`, `taskOfBranch` и `taskFolderOf` — ключ, номер и папка задачи из имени ветки по форме профиля, единственное место таблицы форм; `projects/agent-kit/assets/task-flow/source/git.mjs:open` — база из профиля, отдаёт `profile()` и `taskOf(name)`; `projects/agent-kit/assets/checks/flow-guard.mjs:judgeCall` — папка задачи по форме профиля, вложенная папка собирается из шаблона; `projects/agent-kit/assets/hooks/task-flow-guard.sh` — названный ход сначала делает родительский каталог; `projects/agent-kit/assets/task-flow/source/host-azure.mjs:reads` — карточка, PR ветки, влитые и открытые PR через `az`, колонка карточки по категории её состояния, категории типа читаются один раз за запуск; `projects/agent-kit/assets/task-flow/source/host.mjs:open` — берёт чтения Azure DevOps при `host: azure`; `projects/agent-kit/assets/task-flow/measure/epic-text.mjs:taskOfBranch` — снят, меры берут `git.taskOf`; `projects/agent-kit/assets/task-flow/measure/epic-of.mjs:workTask` и `epicOfWork` — номер через `git.taskOf`, null при `epics: false`; `projects/agent-kit/assets/task-flow/measure/epic.mjs:declared` — выполнен при `epics: false`; `projects/agent-kit/assets/task-flow/measure/epic.mjs:declared`, `nextTaken` и `finished`, `projects/agent-kit/assets/task-flow/measure/epic-of.mjs:alive` — база из профиля вместо `'main'`; `projects/agent-kit/assets/task-flow/measure/task.mjs:taken`, `projects/agent-kit/assets/task-flow/measure/pr.mjs:handed`, `projects/agent-kit/assets/task-flow/measure/plan.mjs:approved` — номер и ключ через `git.taskOf`; `projects/agent-kit/assets/checks/flow-guard-run.mjs:approvalFault` и `reviewedMerge` — ключ и база из профиля; `projects/agent-kit/assets/checks/flow-plan.mjs:planRed` — ключ из профиля; `projects/agent-kit/assets/checks/task-flow-script.mjs:verdictOf` — ключ из профиля; `projects/agent-kit/assets/checks/record-count.mjs:taskOf` — ключ по обеим формам; `projects/agent-kit/assets/checks/flow-forecast.mjs:TASK_BRANCH` — обе формы; `projects/agent-kit/assets/checks/flow-ready.mjs:refusal` — база из профиля; `projects/agent-kit/assets/defaults/project.sh:rt_flow_field` — поле блока `flow` в оболочке; `projects/agent-kit/assets/defaults/project.sh:rt_task_branch_ok_default` и `rt_task_branch_number_default` — форма из профиля; `projects/agent-kit/assets/hooks/role-calls.sh:rt_verdict_task` — ключ по обеим формам; `projects/agent-kit/assets/hooks/handoff-write.sh` — база из `RT_MAIN_BRANCH`; `projects/agent-kit/assets/hooks/epic-over.sh`, `projects/agent-kit/assets/hooks/git-guard-delivery-epic.sh`, `projects/agent-kit/assets/hooks/tree-assignment-guard.sh` — молчат при `epics: false`; `projects/agent-kit/src/lib/config.ts:flowOf` — отказ раскладки на неизвестном значении |
| Dependencies | проверки импортируют `./flow-profile.mjs`; `git.mjs` и `host.mjs` находят его через `import()` тем же поиском по двум путям, каким `task-flow-script.mjs` находит `git.mjs`, и `host.mjs` берёт из профиля `host`; `host.mjs` импортирует `./host-azure.mjs`; меры получают профиль и номер через источник `git` и диск не читают; `flow-profile.mjs` не импортирует никого из движка и проверок; хуки читают поля через `rt_flow_field`, как уже читают `layout.checks` через `jq` |
| Coupling | `projects/agent-kit/assets/checks/flow-profile.mjs` исходящие 0; `projects/agent-kit/assets/task-flow/source/host-azure.mjs` исходящие 0; `projects/agent-kit/assets/task-flow/source/git.mjs` исходящие 0 → 0, связь через `import()` счёт не видит; `projects/agent-kit/assets/checks/flow-guard.mjs` исходящие 2 → 3; `projects/agent-kit/assets/task-flow/source/host.mjs` исходящие 1 → 2; `projects/agent-kit/assets/task-flow/measure/epic-text.mjs` исходящие 0 → 0; `projects/agent-kit/assets/task-flow/measure/epic.mjs` исходящие 3 → 3; `projects/agent-kit/assets/task-flow/measure/epic-of.mjs` исходящие 1 → 1; `projects/agent-kit/assets/task-flow/measure/task.mjs` исходящие 2 → 1; `projects/agent-kit/assets/task-flow/measure/pr.mjs` исходящие 2 → 1; `projects/agent-kit/assets/task-flow/measure/plan.mjs` исходящие 1 → 1; `projects/agent-kit/assets/checks/flow-guard-run.mjs` исходящие 1 → 2; `projects/agent-kit/assets/checks/flow-plan.mjs` исходящие 6 → 7; `projects/agent-kit/assets/checks/task-flow-script.mjs` исходящие 13 → 14; `projects/agent-kit/assets/checks/record-count.mjs` исходящие 0 → 1; `projects/agent-kit/assets/checks/flow-forecast.mjs` исходящие 3 → 4; `projects/agent-kit/assets/checks/flow-ready.mjs` исходящие 4 → 5; `projects/agent-kit/src/lib/config.ts` исходящие 0 → 0; циклов нет |
| Patterns | Information Expert — `projects/agent-kit/assets/checks/flow-profile.mjs:profileOf`: умолчания профиля и таблица форм ветки стоят в одном месте, отвергнуто: каждый модуль режет ветку своей регуляркой, как сейчас в десяти местах; Strategy — `projects/agent-kit/assets/task-flow/source/host.mjs:open`: чтения хостинга подменяются целиком по `variants.host`, отвергнуто: ветвление по хосту в каждом чтении; Adapter — `projects/agent-kit/assets/task-flow/source/host-azure.mjs:reads`: ответы `az` приводятся к форме PR и карточки движка в одном файле |
| Terms | профиль дерева, база, форма ветки, работа без эпиков — определены в `docs/specs/agent-kit/proposed/tree-profile/spec.md`; в словарь не идут, это поля конфига |
| Input | из `.claude/rt-kit.json`: блока нет; `base` строкой; `branch` `key-number-slug`, `type/key-number`, другое — отказ; `taskFolder` `history`, `workcopy`, другое — отказ; `epics` `true`, `false`, другое — отказ; `variants.host` `github`, `azure`; из среды `RT_MAIN_BRANCH`. Из имени ветки: `RT-7-x`, `fix/RT-7`, `feature/RT-7` (тип не из списка) — не задача, `RT-7` — не задача. Из `az`: карточка в каждой категории состояния, в том числе своё имя состояния процесса дерева (`Review approved` — категория `Resolved`), категория вне таблицы — отказ вслух, нет карточки, PR со статусами `active`, `completed`, `abandoned`; `origin` на `dev.azure.com`, на `visualstudio.com`, на GitHub — отказ вслух. SC-AK-2071, SC-AK-2072, SC-AK-2073, SC-AK-2074, SC-AK-2076, SC-AK-2077, SC-AK-2079, SC-AK-2080, `projects/agent-kit/tests/tree-profile.test.sh`, `projects/agent-kit/src/lib/config.spec.ts` |
| Bounds | дерево без блока `flow` работает как сейчас, и существующие наборы движка, умолчаний и хуков остаются зелёными без правки ожиданий; одобрение плана, роли и ключи на правку движка не меняются; форма описания `flow.js` не меняется; переопределения деревьев продолжают накладываться; папка задачи по-прежнему в истории (рабочая копия — RT-3870); новых зависимостей и сетевых адресов нет |
| Priority | надёжность над краткостью: дерево, которое пишет пакет, не должно заметить правку, поэтому умолчания проверяются прежними наборами |
| Budget | `projects/agent-kit/assets/checks/flow-profile.mjs` до 90 строк; `projects/agent-kit/assets/task-flow/source/host-azure.mjs` до 120 строк; `projects/agent-kit/assets/task-flow/source/git.mjs` плюс 20; `projects/agent-kit/assets/task-flow/source/host.mjs` плюс 15; `projects/agent-kit/assets/task-flow/measure/epic-text.mjs` плюс 2; `projects/agent-kit/assets/task-flow/measure/epic.mjs` плюс 8; `projects/agent-kit/assets/task-flow/measure/epic-of.mjs` плюс 6; `projects/agent-kit/assets/task-flow/measure/task.mjs` плюс 3; `projects/agent-kit/assets/task-flow/measure/pr.mjs` плюс 3; `projects/agent-kit/assets/task-flow/measure/plan.mjs` плюс 3; `projects/agent-kit/assets/checks/flow-guard-run.mjs` плюс 8; `projects/agent-kit/assets/checks/flow-guard.mjs` плюс 10; `projects/agent-kit/assets/hooks/task-flow-guard.sh` плюс 3; `projects/agent-kit/assets/checks/flow-plan.mjs` плюс 4; `projects/agent-kit/assets/checks/task-flow-script.mjs` плюс 4; `projects/agent-kit/assets/checks/record-count.mjs` плюс 4; `projects/agent-kit/assets/checks/flow-forecast.mjs` плюс 4; `projects/agent-kit/assets/checks/flow-ready.mjs` плюс 8; `projects/agent-kit/assets/defaults/project.sh` плюс 35; `projects/agent-kit/assets/hooks/role-calls.sh` плюс 3; `projects/agent-kit/assets/hooks/handoff-write.sh` плюс 3; `projects/agent-kit/assets/hooks/epic-over.sh` плюс 3; `projects/agent-kit/assets/hooks/git-guard-delivery-epic.sh` плюс 3; `projects/agent-kit/assets/hooks/tree-assignment-guard.sh` плюс 3; `projects/agent-kit/src/lib/config.ts` плюс 45; `projects/agent-kit/src/lib/config.spec.ts` плюс 60; `projects/agent-kit/tests/tree-profile.test.sh` до 450 строк; new code files: 3; new dependencies: 0 |

## Task footprint

| What              | Where                                              |
| ----------------- | -------------------------------------------------- |
| Specs (правится)  | `docs/specs/agent-kit/proposed/tree-profile/`      |
| Specs (правится)  | `docs/specs/agent-kit/turn-guards/flow-script/`    |
| Laws              | `docs/constitution/work-conduct.md`                |
| Rules             | `.claude/skills/task-flow/`                        |
| Code (правится)   | `projects/agent-kit/assets/task-flow/`             |
| Code (правится)   | `projects/agent-kit/assets/checks/`                |
| Code (правится)   | `projects/agent-kit/assets/defaults/`              |
| Code (правится)   | `projects/agent-kit/assets/hooks/`                 |
| Code (правится)   | `projects/agent-kit/src/lib/`                      |
| Code (правится)   | `projects/agent-kit/tests/`                        |
| Code (правится)   | `.claude/hooks/`                                   |
| Code (правится)   | `tools/`                                           |
| Docs (правится)   | `projects/agent-kit/README.md`                     |

## What counts as done

- Дерево без блока `flow` проходит прежние наборы движка, умолчаний и хуков без правки их ожиданий.
- На образце «база `develop`, ветка `fix/KEY-7`, без эпиков, Azure DevOps с подставным `az`» движок
  проходит от `задача-взята` до конца сценария. Ответ «Одобряю KEY-7» засчитан. Ни одного
  переопределения нет.
- `RT_MAIN_BRANCH` без `flow.base` по-прежнему `main`, с полем — его значение; переменная среды
  сильнее поля.
- Папка `docs/tasks/fix/KEY-7` собирается из шаблона ходом, который называет гард, а снять каталог
  `docs/tasks/fix` гард не даёт.
- Неизвестное значение `flow.branch`, `flow.taskFolder` или `flow.epics` отказывает раскладку с
  именем поля.
- Хуки эпика молчат при `epics: false`.
- Разложенные копии этого дерева совпадают с пакетом.

## Stages

### 1. Профиль дерева и конфиг

- **Steps:**
    1. Модуль профиля заполняет умолчания и режет ветку по форме, раскладка отказывает на неизвестном значении поля
       Check: `bash -c 'set -o pipefail; pnpm exec nx test @rt-tools/agent-kit --testFile=projects/agent-kit/src/lib/config.spec.ts >/dev/null 2>&1 && bash projects/agent-kit/tests/tree-profile.test.sh profile | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
    2. Умолчания хуков берут базу и форму ветки из профиля, папка задачи по форме ветки собирается из шаблона
       Check: `bash -c 'set -o pipefail; bash projects/agent-kit/tests/defaults.test.sh | tail -1 | grep -q ", 0 провалов$" && bash projects/agent-kit/tests/tree-profile.test.sh defaults | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
- **Readiness sign:** профиль читается одним модулем, а хуки получают из него базу и форму ветки.
- **Verified by:** шаг 1.2 — последняя строка с нулём провалов.

### 2. Движок и одобрение плана

- **Steps:**
    1. Источник истории и меры берут базу, номер задачи и отсутствие эпиков из профиля
       Check: `bash -c 'set -o pipefail; bash projects/agent-kit/tests/tree-profile.test.sh base | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
    2. Одобрение плана, plan-red, гард, счёт записей, прогноз и вызовы ролей читают ключ задачи по форме профиля
       Check: `bash -c 'set -o pipefail; bash projects/agent-kit/tests/tree-profile.test.sh approval | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
    3. Чтения Azure DevOps через подставной `az`
       Check: `bash -c 'set -o pipefail; bash projects/agent-kit/tests/tree-profile.test.sh azure | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
    4. Образец дерева другого вида проходит сценарий целиком, прежние наборы движка зелёные
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && { bash tree-profile.test.sh | tail -1 | grep -qE ": [1-9][0-9]* ok, 0 провалов$" || exit 1; } && for s in task-flow-script task-flow-script-steps task-flow-script-archive task-flow-script-merge task-flow-script-forecast task-flow-script-recheck work-steps metric-events flow-approval flow-plan-forms record-count; do [ -f $s.test.sh ] || { echo "no $s"; exit 1; }; bash $s.test.sh | tail -1 | grep -q ", 0 провалов$" || { echo $s; exit 1; }; done; echo green'` → /green$/
- **Readiness sign:** движок на образце дерева другого вида доходит до конца сценария без переопределений.
- **Verified by:** шаг 2.4 — последняя строка `green`.

### 3. Хуки и проверки

- **Steps:**
    1. Хуки эпика молчат без эпиков, запись передачи и проверка готовности берут базу профиля
       Check: `bash -c 'set -o pipefail; bash projects/agent-kit/tests/tree-profile.test.sh hooks | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
    2. Наборы затронутых хуков зелёные
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && { bash tree-profile.test.sh hooks | tail -1 | grep -qE ": [1-9][0-9]* ok, 0 провалов$" || exit 1; } && for s in handoff-write epic-stop-guard guard-epic-base delivery-epic-classes guard-tree-assignment epic-table git-guards real-hooks push-ready task-flow-guard flow-step-guard; do [ -f $s.test.sh ] || { echo "no $s"; exit 1; }; bash $s.test.sh | tail -1 | grep -q ", 0 провалов$" || { echo $s; exit 1; }; done; echo green'` → /green$/
- **Readiness sign:** ни один хук не требует эпика или `main` у дерева, которое назвало другое.
- **Verified by:** шаг 3.2 — последняя строка `green`.

### 4. Тексты и раскладка

- **Steps:**
    1. README пакета описывает блок `flow` и каждое его поле
       Check: `bash -c 'for f in base branch taskFolder epics; do grep -q "flow\.$f" projects/agent-kit/README.md || { echo "no $f"; exit 1; }; done; echo named'` → /named$/
    2. Разложенные копии этого дерева совпадают с пакетом, описания поведения проходят проверку
       Check: `bash -c 'set -o pipefail; [ -f tools/flow-profile.mjs ] || exit 1; pnpm run -s agent-kit:check >/dev/null && node tools/check-specs.mjs >/dev/null && echo same'` → /same$/
- **Readiness sign:** пакет, его README и разложенные копии говорят одно.
- **Verified by:** шаг 4.2 — последняя строка `same`.

## What this work does not do

- Папка задачи в рабочей копии — RT-3870. Сдача на Azure DevOps: проверки на `az repos pr`, движение
  карточки, CI — RT-3871.
- Одобрение плана, роли до него и ключи на правку движка не меняются: так решил владелец.
- Лёгкий путь без критиков не добавляется: так решил владелец.
- Ожидаемое строки проверки в обратных кавычках не меняется: это форма `line`, жалоба отчёта ложная.
- Хосты, кроме GitHub и Azure DevOps.
- `projects/agent-kit/assets/checks/action-of.mjs` и `projects/agent-kit/assets/hooks/git-guard-delivery-conflict.sh`
  не узнают ветку `fix/KEY-7` при её создании. Решение гардов от этого не меняется: первый пишет класс
  только для наблюдений, второй молчит. Это уходит отдельной строкой в RT-3871, где правятся гарды
  сдачи.
