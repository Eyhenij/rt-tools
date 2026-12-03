# Plan

**Task:** RT-3870 · **Branch:** RT-3870-task-folder-workcopy
**Draft:** `docs/specs/agent-kit/tree-profile/proposed/task-folder-workcopy/`
**Behaviour:** changes

## Points

- **A:** поле `flow.taskFolder: "workcopy"` читается профилем и ничего не меняет. Движок не видит
  задачу взятой без коммита папки, одобрение плана называет коммит плана, команда этапа отказывает без
  плана в HEAD, проверка хода работы требует закоммитить папку, отказы сдачи из таблицы решений велят
  запись архива и коммит, шаг связей перед отправкой и проверка черновика при PR читают план из
  истории, отметки набора считают грязью любую неотслеживаемую папку задачи, аудит очереди пишет
  строку на каждую задачу, а тексты пакета велят коммитить план и папку. Дерево такого вида красное
  на первой задаче.
- **This task reaches:** дерево с папкой задачи только в рабочей копии проходит работу от разбора до
  PR, не закоммитив ни одного файла папки, и ни один текст пакета не велит её коммитить. Дерево с
  папкой в истории работает как сейчас.
- **Sign:** `bash projects/agent-kit/tests/task-folder-workcopy.test.sh` проводит образец дерева вида
  `flow.taskFolder: "workcopy"`, `flow.branch: "type/key-number"`, `flow.epics: false`, с разложенной
  проверкой связей и второй папкой задачи на диске, от разбора до сдачи; в истории ветки нет ни одного
  пути под папкой задачи; 0 провалов. Каждый сценарий SC-AK-2075, SC-AK-2120…2145 назван тестом. Ни
  один прежний набор не меняет ожиданий. Видят исполнитель и конвейер.
- **Milestone G of the epic:** «пакет выпущен, потребитель удалил переопределения движка,
  `agent-kit sync --check` зелёный» из `docs/plans/tree-profile.md`. Эта задача снимает с потребителя
  переопределения папки задачи; сдачу на Azure DevOps снимает RT-3871. Что переопределения потребителя
  о папке исчерпываются этим соглашением, подтверждает его сессия в письме перед выпуском: это
  четвёртый вопрос к ней в плане эпика.
- **Metric:** нет: пакет красный на дереве такого вида, это ремонт.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/task-flow/source/folder.mjs:open` — источник папки задачи, единственное место, где решается, читать папку из истории или с диска и замороженной копии; показывает `taken`, `anchor`, `plan`, `grill`, `progress`, `progresses`, `changedAfter`, `decisions`, `archived`, `handed`; `projects/agent-kit/assets/task-flow/source/folder-history.mjs:reads` — чтения папки в истории, ровно то, что меры делают сейчас; `projects/agent-kit/assets/task-flow/source/folder-workcopy.mjs:reads` — чтения папки с диска, замороженной копии и голова одобрения; `projects/agent-kit/assets/task-flow/source/frozen.mjs:freeze`, `fingerprints`, `differs`, `read`, `restore`, `putBack` — замороженная копия в `rt-kit/approval/<branch>/` и её отпечатки, единственный модуль, который её пишет и читает; `projects/agent-kit/assets/task-flow/source/git.mjs:putBack`, `cleanBroken` — в дереве вида `workcopy` кладут на прогон файлы замороженной копии под прежней записью живого прогона и снимают после обрыва только файлы с прежним отпечатком; `projects/agent-kit/assets/task-flow/source/marks.mjs:open` — отметка шага несёт свою проверку, отметка разобранной папки несёт время; `projects/agent-kit/assets/task-flow/source/records.mjs:approvalFault` — при папке в рабочей копии отметка держится по отпечаткам и голове-предку; `projects/agent-kit/assets/task-flow/source/coupling.mjs:baseOf` — от головы одобрения база сама голова, не её родитель; `projects/agent-kit/assets/task-flow/measure/task.mjs:taken`, `plan.mjs:approved`, `progress.mjs:mirrors`, `progress.mjs:done`, `footprint.mjs:touched`, `design.mjs:held`, `folder.mjs:archived`, `pr.mjs:handed`, `grill.mjs:written`, `agreement.mjs:named` — читают папку через источник `folder`; `projects/agent-kit/assets/task-flow/flow.js` — источник `folder` и действие состояния `разбор-кончился` в двух формах; `projects/agent-kit/assets/checks/flow-sync.mjs` — таблица состояний в правиле печатает действие в двух формах; `projects/agent-kit/assets/checks/task-flow-script.mjs` — команда `restore`: копия на диск и прогресс из шагов замороженного плана и зелёных отметок; `projects/agent-kit/assets/checks/flow-plan-of.mjs:planOfBranch`, `changedSincePlan` — одобренный план ветки из истории или из замороженной копии, вынесены из `flow-step.mjs`; `projects/agent-kit/assets/checks/flow-plan.mjs:runPlanRed` — читает план с диска, пишет замороженную копию и голову одобрения, проверки на голове одобрения, время ответа по последней записи файла плана; `projects/agent-kit/assets/checks/flow-step.mjs` — шаг отказан при расхождении с замороженной копией, отметка шага пишет проверку, `measureStep` и `preparedOn` на потерянной папке называют `restore` вместо отката коммита; `projects/agent-kit/assets/checks/flow-stage.mjs` — команда этапа не требует плана в HEAD; `projects/agent-kit/assets/checks/flow-verdict.mjs` и `projects/agent-kit/assets/hooks/git-guard-delivery-rerun.sh` — повтор шагов по проверкам отметок, ход восстановления называет `restore`; `projects/agent-kit/assets/checks/flow-guard.mjs` — отказ команде оболочки над каталогом отметок называет `restore`, текстовые помощники `textAfter`, `marksOutOfOrder`, `newlyDone`, `deferChanges`, `ownerRowChanges`, `changedKeys`, `editedPaths` уходят в `projects/agent-kit/assets/checks/flow-guard-text.mjs`; `projects/agent-kit/assets/checks/flow-guard-run.mjs` — план и одобрение для проверки из замороженной копии; `projects/agent-kit/assets/checks/flow-ready.mjs` — папка на диске и замороженная копия вместо истории; `projects/agent-kit/assets/checks/coupling-read.mjs:ownVersions` и `projects/agent-kit/assets/checks/check-coupling.mjs:growthLeft` — первый план из замороженной копии; `projects/agent-kit/assets/checks/flow-forecast.mjs:historyOf` — план из замороженной копии, время разбора папки из её отметки; `projects/agent-kit/assets/checks/decision-table.json` — факты `task_folder_on_disk` («папка на диске») и `task_folder_added` («коммит ветки добавил файл папки»), строки открытия PR получают их законное `no` со строками для семи видов открытия PR, выхода из черновика и слияния командой, новые действия области `delivery` для ходов «удалить папку с диска» и «снять коммит»; матрица 9 действий × 2 факта × 3–4 хода даёт около 50 строк по 25 строк JSON с пробой; `projects/agent-kit/assets/commands/next-session.md` и `projects/agent-kit/assets/commands/night.md` — проверка нечистой копии не считает папки задач; `projects/agent-kit/CONFIG.md` — описание поля `flow.taskFolder` говорит, что `workcopy` работает; `projects/agent-kit/assets/hooks/git-guard-delivery-folder.sh` — ставит эти факты, в дереве вида `workcopy` держит факт папки в ветке `no` и факт записи архива `yes`, строку черновика берёт из замороженной копии,  `projects/agent-kit/assets/hooks/git-guard-push-ready.sh` — ветка с коммитом, добавившим папку, отказана; `projects/agent-kit/assets/hooks/task-flow-guard.sh`, `facts-flow.sh` — не требуют коммита папки; `projects/agent-kit/assets/hooks/task-context-load.sh` — разобранная и потерянная папка различаются по выполненному прогрессу, потерянная называет `restore`; `projects/agent-kit/assets/hooks/metric-marks.sh` — в дереве вида `workcopy` признак копии без каталога папок задач, кроме отслеживаемого шаблона, в дереве с папкой в истории — как сейчас, `git-guard-push-marks.sh` зовёт его; `projects/agent-kit/assets/hooks/git-guard-discard.sh` — `git clean`, который достаёт до файла под каталогом задач, отказан своей строкой таблицы, ход — тот же вызов с `-e <каталог задач>`, без слов о коммите и `stash`; `projects/agent-kit/assets/checks/board-folders.mjs` — молчит о папке вне индекса и вне ветки |
| Dependencies | `folder.mjs` импортирует `./git.mjs`, `./folder-history.mjs`, `./folder-workcopy.mjs` и выбирает вариант по `git.profile().taskFolder`; `folder-workcopy.mjs` импортирует `./frozen.mjs` и `./marks.mjs`; `frozen.mjs` импортирует только `marksDir` из `./marks.mjs`; `git.mjs` находит `frozen.mjs` через `import()` по соседству, как находит профиль; меры получают `folder` из описания `flow.js` и новых модулей не импортируют; `flow-plan-of.mjs` импортирует `frozen.mjs` тем же поиском по двум путям, каким проверки находят `git.mjs`; `flow-step.mjs`, `flow-plan.mjs`, `flow-ready.mjs`, `flow-stage.mjs` импортируют `./flow-plan-of.mjs`; `flow-guard.mjs` импортирует `./flow-guard-text.mjs`; `coupling-read.mjs`, `flow-forecast.mjs`, `flow-verdict.mjs`, `flow-guard-run.mjs`, `task-flow-script.mjs` берут замороженную копию через `frozen.mjs`; хуки читают вид папки через `rt_flow_field taskFolder`; источники не импортируют меры и проверки |
| Coupling | `projects/agent-kit/assets/task-flow/source/folder.mjs` исходящие 3; `projects/agent-kit/assets/task-flow/source/folder-history.mjs` исходящие 0; `projects/agent-kit/assets/task-flow/source/folder-workcopy.mjs` исходящие 2; `projects/agent-kit/assets/task-flow/source/frozen.mjs` исходящие 1; `projects/agent-kit/assets/checks/flow-plan-of.mjs` исходящие 1; `projects/agent-kit/assets/checks/flow-guard-text.mjs` исходящие 0; `projects/agent-kit/assets/task-flow/source/git.mjs` исходящие 0 → 0, связь через `import()` счёт не видит; `projects/agent-kit/assets/task-flow/source/marks.mjs` исходящие 0 → 0; `projects/agent-kit/assets/task-flow/source/records.mjs` исходящие 2 → 2; `projects/agent-kit/assets/task-flow/source/coupling.mjs` исходящие 0 → 0; `projects/agent-kit/assets/task-flow/measure/task.mjs` исходящие 1 → 1; `projects/agent-kit/assets/task-flow/measure/plan.mjs` исходящие 1 → 1; `projects/agent-kit/assets/task-flow/measure/progress.mjs` исходящие 1 → 1; `projects/agent-kit/assets/task-flow/measure/footprint.mjs` исходящие 1 → 1; `projects/agent-kit/assets/task-flow/measure/design.mjs` исходящие 1 → 1; `projects/agent-kit/assets/task-flow/measure/folder.mjs` исходящие 1 → 1; `projects/agent-kit/assets/task-flow/measure/pr.mjs` исходящие 1 → 1; `projects/agent-kit/assets/task-flow/measure/grill.mjs` исходящие 1 → 1; `projects/agent-kit/assets/task-flow/measure/agreement.mjs` исходящие 1 → 1; `projects/agent-kit/assets/checks/flow-plan.mjs` исходящие 6 → 7; `projects/agent-kit/assets/checks/flow-step.mjs` исходящие 1 → 2; `projects/agent-kit/assets/checks/flow-stage.mjs` исходящие 2 → 3; `projects/agent-kit/assets/checks/flow-verdict.mjs` исходящие 2 → 3; `projects/agent-kit/assets/checks/flow-guard.mjs` исходящие 2 → 3; `projects/agent-kit/assets/checks/flow-guard-run.mjs` исходящие 2 → 3; `projects/agent-kit/assets/checks/flow-ready.mjs` исходящие 5 → 6; `projects/agent-kit/assets/checks/flow-sync.mjs` исходящие 3 → 3; `projects/agent-kit/assets/checks/task-flow-script.mjs` исходящие 13 → 14; `projects/agent-kit/assets/checks/coupling-read.mjs` исходящие 0 → 1; `projects/agent-kit/assets/checks/check-coupling.mjs` исходящие 6 → 6; `projects/agent-kit/assets/checks/flow-forecast.mjs` исходящие 4 → 5; `projects/agent-kit/assets/checks/board-folders.mjs` исходящие 2 → 2; циклов нет |
| Patterns | Strategy — `projects/agent-kit/assets/task-flow/source/folder.mjs:open`: чтения папки подменяются целиком по `flow.taskFolder`, отвергнуто: ветвление по виду папки в каждой из десяти мер; Information Expert — `projects/agent-kit/assets/task-flow/source/frozen.mjs:freeze`: копию и её отпечатки пишет и читает один модуль, отвергнуто: каждая проверка сама собирает путь `approval/<branch>/` и считает sha256; Information Expert — `projects/agent-kit/assets/checks/flow-plan-of.mjs:planOfBranch`: одобренный план ветки решается в одном месте для шага, этапа, одобрения и готовности, отвергнуто: оставить его в `flow-step.mjs` у предела длины; Protected Variations — `projects/agent-kit/assets/task-flow/source/folder-history.mjs:reads`: поведение дерева с папкой в истории стоит за тем же входом и не меняется, отвергнуто: править прежние ветви мер на месте |
| Terms | папка в истории, папка в рабочей копии, замороженная копия, голова одобрения, разобранная и потерянная папка — определены в `docs/specs/agent-kit/tree-profile/proposed/task-folder-workcopy/spec.md`; в словарь не идут, это слова одного соглашения |
| Input | из `.claude/rt-kit.json`: `flow.taskFolder` нет, `history`, `workcopy`; ветка `RT-7-slug` и `feat/KEY-1`. С диска: папка ветки есть, нет; папка отложенной задачи, черновик `_draft-*` и шаблон `_template` есть; замороженная копия есть, нет, расходится с отпечатками; отметка одобрения с головой-предком, с головой, которую убрал rebase, без копии; план, переписанный после ответа тем же текстом; запись оборванного прогона и файл, который человек положил в папку после обрыва. Из истории: ветка, коммит которой добавил файл папки и следующий его снял; голова одобрения, которая сама меняла код. Из кода: рост связей, названный планом, и не названный. Из команды: `restore`; копия из каталога отметок командой оболочки — отказ; `git clean` с `-x`, `-X`, `-xdf`, `-dxf`, `-fdX`, `-n -x`; `-fd` при игнорируемой папке — не отказ, при неигнорируемой — отказ; `-fd -e docs/tasks` — пропуск. SC-AK-2075, SC-AK-2120, SC-AK-2121, SC-AK-2122, SC-AK-2123, SC-AK-2124, SC-AK-2125, SC-AK-2126, SC-AK-2127, SC-AK-2128, SC-AK-2129, SC-AK-2130, SC-AK-2131, SC-AK-2132, SC-AK-2133, SC-AK-2134, SC-AK-2135, SC-AK-2136, SC-AK-2137, SC-AK-2138, SC-AK-2139, SC-AK-2140, SC-AK-2141, SC-AK-2142, SC-AK-2143, SC-AK-2144, SC-AK-2145, `projects/agent-kit/tests/task-folder-workcopy.test.sh`, `projects/agent-kit/tests/task-folder-workcopy-hooks.test.sh` |
| Bounds | дерево без поля или с `history` проходит прежние наборы движка, одобрения, шагов, связей, прогноза, таблицы решений, хуков и аудита без правки ожиданий; форма отметки одобрения дерева с папкой в истории не меняется, отметка шага только получает поле проверки; прежние строки таблицы решений не меняются, кроме строк открытия PR: они получают только законное `no` двух новых фактов в условии; пакет не пишет `.gitignore` и `info/exclude`; закон `work-conduct` не меняется; одобрение плана, роли до него и ключи на правку движка не меняются; новых зависимостей и сетевых адресов нет |
| Priority | надёжность над краткостью: дерево с папкой в истории не должно заметить правку, поэтому его чтения вынесены как есть, а не переписаны |
| Budget | `projects/agent-kit/assets/task-flow/source/folder.mjs` до 50 строк; `projects/agent-kit/assets/task-flow/source/folder-history.mjs` до 100 строк; `projects/agent-kit/assets/task-flow/source/folder-workcopy.mjs` до 150 строк; `projects/agent-kit/assets/task-flow/source/frozen.mjs` до 170 строк; `projects/agent-kit/assets/checks/flow-plan-of.mjs` до 80 строк; `projects/agent-kit/assets/checks/flow-guard-text.mjs` до 90 строк; `projects/agent-kit/assets/task-flow/source/git.mjs` плюс 25; `projects/agent-kit/assets/task-flow/source/marks.mjs` плюс 15; `projects/agent-kit/assets/task-flow/source/records.mjs` плюс 20; `projects/agent-kit/assets/task-flow/source/coupling.mjs` плюс 8; `projects/agent-kit/assets/task-flow/measure/task.mjs` до 25 строк; `projects/agent-kit/assets/task-flow/measure/plan.mjs` до 35 строк; `projects/agent-kit/assets/task-flow/measure/progress.mjs` до 55 строк; `projects/agent-kit/assets/task-flow/measure/footprint.mjs` до 30 строк; `projects/agent-kit/assets/task-flow/measure/folder.mjs` до 25 строк; `projects/agent-kit/assets/task-flow/measure/pr.mjs` до 22 строк; `projects/agent-kit/assets/task-flow/measure/grill.mjs` до 22 строк; `projects/agent-kit/assets/task-flow/measure/agreement.mjs` до 25 строк; `projects/agent-kit/assets/task-flow/measure/design.mjs` плюс 20; `projects/agent-kit/assets/task-flow/flow.js` плюс 6; `projects/agent-kit/assets/checks/flow-sync.mjs` плюс 12; `projects/agent-kit/assets/checks/task-flow-script.mjs` плюс 25; `projects/agent-kit/assets/checks/flow-plan.mjs` плюс 45; `projects/agent-kit/assets/checks/flow-step.mjs` до 490 строк; `projects/agent-kit/assets/checks/flow-stage.mjs` плюс 8; `projects/agent-kit/assets/checks/flow-verdict.mjs` плюс 20; `projects/agent-kit/assets/checks/flow-guard.mjs` до 440 строк; `projects/agent-kit/assets/checks/flow-guard-run.mjs` плюс 20; `projects/agent-kit/assets/checks/flow-ready.mjs` плюс 15; `projects/agent-kit/assets/checks/coupling-read.mjs` плюс 15; `projects/agent-kit/assets/checks/check-coupling.mjs` плюс 5; `projects/agent-kit/assets/checks/flow-forecast.mjs` плюс 20; `projects/agent-kit/assets/checks/board-folders.mjs` плюс 8; `projects/agent-kit/assets/checks/decision-table.json` плюс 1400; `projects/agent-kit/assets/hooks/task-flow-guard.sh` плюс 8; `projects/agent-kit/assets/hooks/facts-flow.sh` плюс 8; `projects/agent-kit/assets/hooks/task-context-load.sh` плюс 30; `projects/agent-kit/assets/hooks/git-guard-delivery-folder.sh` плюс 55; `projects/agent-kit/assets/hooks/git-guard-delivery-rerun.sh` плюс 20; `projects/agent-kit/assets/hooks/git-guard-push-ready.sh` плюс 25; `projects/agent-kit/assets/hooks/git-guard-push-marks.sh` до 500 строк; `projects/agent-kit/assets/hooks/git-guard-delivery.sh` до 500 строк; `projects/agent-kit/assets/hooks/metric-marks.sh` плюс 15; `projects/agent-kit/assets/hooks/git-guard-discard.sh` плюс 30; `projects/agent-kit/tests/task-folder-workcopy.test.sh` до 480 строк; `projects/agent-kit/tests/task-folder-workcopy-hooks.test.sh` до 480 строк; new code files: 8; new dependencies: 0 |

## Task footprint

| What              | Where                                                              |
| ----------------- | ------------------------------------------------------------------ |
| Specs (правится)  | `docs/specs/agent-kit/tree-profile/`                               |
| Specs             | `docs/specs/agent-kit/turn-guards/flow-script/`                    |
| Specs (правится)  | `docs/specs/agent-kit/decision-table/`                             |
| Laws              | `docs/constitution/work-conduct.md`                                |
| Laws              | `docs/constitution/delivery.md`                                    |
| Rules             | `.claude/skills/task-flow/`                                        |
| Code (правится)   | `projects/agent-kit/assets/task-flow/`                             |
| Code (правится)   | `projects/agent-kit/assets/checks/`                                |
| Code (правится)   | `projects/agent-kit/assets/hooks/`                                 |
| Code (правится)   | `projects/agent-kit/assets/defaults/`                              |
| Code (правится)   | `projects/agent-kit/assets/commands/`                              |
| Docs (правится)   | `projects/agent-kit/CONFIG.md`                                     |
| Code (правится)   | `projects/agent-kit/assets/docs/`                                  |
| Code (правится)   | `projects/agent-kit/assets/rules/`                                 |
| Code (правится)   | `projects/agent-kit/assets/patterns/`                              |
| Code (правится)   | `projects/agent-kit/assets/pitfalls/`                              |
| Code (правится)   | `projects/agent-kit/assets/samples/`                               |
| Code (правится)   | `projects/agent-kit/tests/`                                        |
| Code (правится)   | `.claude/hooks/`                                                   |
| Code (правится)   | `tools/`                                                           |
| Code (правится)   | `.claude/skills/`                                                  |

## What counts as done

- Дерево без поля `flow.taskFolder` или с `history` проходит прежние наборы движка, одобрения, шагов,
  связей, прогноза, таблицы решений, хуков и аудита, и ни один прежний набор не меняет ожиданий.
- Образец дерева вида `workcopy`, `type/key-number`, без эпиков, с разложенной проверкой связей и второй
  папкой задачи на диске проходит от разбора до сдачи, и `git log` ветки не называет ни одного пути под
  папкой задачи.
- Одобренный план узнаётся по отпечаткам; план, правленный на диске после одобрения, отказывает шаг до
  нового одобрения; rebase, убравший голову одобрения, снимает одобрение.
- Команда этапа, проверка связей перед отправкой, проверка черновика при PR и прогноз читают план из
  замороженной копии.
- Потерянная папка возвращается командой движка `restore`; копия командой оболочки отказана и называет
  `restore`. Оборванный повтор перед PR снимает только свои файлы.
- PR отказан, пока папка лежит на диске; ветка, коммит которой когда-либо добавил файл папки, отказана
  перед отправкой и при PR; ни один отказ не называет запись архива или коммит папки.
- Отметки набора и команда закрытия сессии не считают ни одну папку задачи, кроме отслеживаемого
  шаблона; описание поля `flow.taskFolder` в `CONFIG.md` говорит, что `workcopy` работает.
- Прежние строки таблицы решений отвечают на свои пробы, как до правки.
- `git clean -xdf` отказан, пока в папке задачи есть файлы.
- Аудит очереди не пишет строк о папке вне индекса и вне ветки.
- Ни один текст пакета, который говорит о коммите плана, соглашения или папки, не стоит без варианта
  для дерева вида `workcopy`; таблица состояний правила и карта хода печатают действие
  `разбор-кончился` в двух формах.
- Каждый из 27 сценариев соглашения назван тестом; соглашение влито в спеку профиля дерева, каталог
  `proposed/task-folder-workcopy/` снят.
- Разложенные копии этого дерева совпадают с пакетом.

## Stages

### 1. Источник папки и меры движка

- **Steps:**
    1. Источник папки с вариантами «в истории» и «в рабочей копии», меры читают папку через него
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && for n in 2120; do grep -qE "report .SC-AK-$n" task-folder-workcopy.test.sh || { echo "no $n"; exit 1; }; done; bash task-folder-workcopy.test.sh source | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
    2. Меры задачи, плана, прогресса, следа, решения, разбора папки и сдачи для папки в рабочей копии, ни одна мера не собирает путь папки сама
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/assets/task-flow/measure && ! grep -lE "taskFolder\(|docs/tasks" task.mjs plan.mjs progress.mjs footprint.mjs design.mjs folder.mjs pr.mjs grill.mjs agreement.mjs || exit 1; for n in 2121 2125 2126 2127; do grep -qE "report .SC-AK-$n" ../../../tests/task-folder-workcopy.test.sh || { echo "no $n"; exit 1; }; done; bash ../../../tests/task-folder-workcopy.test.sh engine | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
    3. Прежние наборы движка и описания хода зелёные
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && [ -f ../assets/task-flow/source/folder.mjs ] || { echo "no folder source"; exit 1; }; for s in task-flow-script task-flow-script-steps task-flow-script-archive task-flow-script-merge tree-profile flow-design; do [ -f $s.test.sh ] || { echo "no $s"; exit 1; }; bash $s.test.sh | tail -1 | grep -q ", 0 провалов$" || { echo $s; exit 1; }; done; echo green'` → /green$/
    4. Прежние наборы проверок движка и хода зелёные
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && [ -f ../assets/task-flow/source/folder-history.mjs ] || { echo "no history reads"; exit 1; }; for s in task-flow-script-forecast task-flow-script-recheck task-flow-script-node task-flow-script-session work-steps flow-language flow-language-sync flow-language-override dispatch conscience-guard monitor-stream-guard owner-stop-call-guard cargo-mark-guard; do [ -f $s.test.sh ] || { echo "no $s"; exit 1; }; bash $s.test.sh | tail -1 | grep -q ", 0 провалов$" || { echo $s; exit 1; }; done; echo green'` → /green$/
- **Readiness sign:** ни одна мера не читает историю папки сама; дерево с папкой в рабочей копии
  проходит меры без коммита папки; дерево с папкой в истории — как раньше.
- **Verified by:** шаг 1.4 — последняя строка `green`.

### 2. Одобрение плана по отпечаткам

- **Steps:**
    1. plan-red пишет замороженную копию и голову одобрения, отметка держится по отпечаткам и голове-предку, время ответа по последней записи файла плана, ответ без вызова ролей не одобряет, прежние наборы одобрения зелёные
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && for n in 2122 2124 2139 2144; do grep -qE "report .SC-AK-$n" task-folder-workcopy.test.sh || { echo "no $n"; exit 1; }; done; { bash task-folder-workcopy.test.sh approval | tail -1 | grep -qE ": [1-9][0-9]* ok, 0 провалов$" || exit 1; } && for s in flow-approval flow-plan-forms flow-decision single-task owner-waits-replay hooks-silent-pass; do [ -f $s.test.sh ] || { echo "no $s"; exit 1; }; bash $s.test.sh | tail -1 | grep -q ", 0 провалов$" || { echo $s; exit 1; }; done; echo green'` → /green$/
- **Readiness sign:** одобрение дерева с папкой в рабочей копии не называет коммита плана.
- **Verified by:** шаг 2.1 — последняя строка `green`.

### 3. Шаг, этап, восстановление, повтор, связи и прогноз

- **Steps:**
    1. Одобренный план ветки вынесен в свой модуль, шаг отказан при расхождении с замороженной копией, отметка шага несёт свою проверку, команда этапа не требует плана в HEAD, файлы проверок в пределах бюджета
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit && [ $(wc -l < assets/checks/flow-step.mjs) -le 490 ] && [ $(wc -l < assets/checks/flow-guard.mjs) -le 440 ] || { echo long; exit 1; }; for n in 2122 2123 2142; do grep -qE "report .SC-AK-$n" tests/task-folder-workcopy.test.sh || { echo "no $n"; exit 1; }; done; { bash tests/task-folder-workcopy.test.sh steps | tail -1 | grep -qE ": [1-9][0-9]* ok, 0 провалов$" || exit 1; } && for s in flow-stage flow-step-guard flow-step-guard-limits work-steps-guard; do [ -f tests/$s.test.sh ] || { echo "no $s"; exit 1; }; bash tests/$s.test.sh | tail -1 | grep -q ", 0 провалов$" || { echo $s; exit 1; }; done; echo green'` → /green$/
    2. Команда `restore` возвращает потерянную папку и пишет прогресс по зелёным отметкам, копия оболочкой отказана с её именем, команда `step` на потерянной папке называет `restore`, вердикт, повтор перед PR и оборванный прогон по замороженной копии, прежние наборы зелёные
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && for n in 2131 2134 2135; do grep -qE "report .SC-AK-$n" task-folder-workcopy.test.sh || { echo "no $n"; exit 1; }; done; { bash task-folder-workcopy.test.sh rerun | tail -1 | grep -qE ": [1-9][0-9]* ok, 0 провалов$" || exit 1; } && for s in task-flow-script-recheck turn-exit-guard turn-exit-guard-stop epic-stop-guard task-key; do [ -f $s.test.sh ] || { echo "no $s"; exit 1; }; bash $s.test.sh | tail -1 | grep -q ", 0 провалов$" || { echo $s; exit 1; }; done; echo green'` → /green$/
    3. Проверка связей перед отправкой и прогноз читают план из замороженной копии, база связей — сама голова одобрения, прежние наборы связей и прогноза зелёные
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && for n in 2140 2143; do grep -qE "report .SC-AK-$n" task-folder-workcopy.test.sh || { echo "no $n"; exit 1; }; done; { bash task-folder-workcopy.test.sh coupling | tail -1 | grep -qE ": [1-9][0-9]* ok, 0 провалов$" || exit 1; } && for s in check-coupling task-flow-script-forecast roles-kind; do [ -f $s.test.sh ] || { echo "no $s"; exit 1; }; bash $s.test.sh | tail -1 | grep -q ", 0 провалов$" || { echo $s; exit 1; }; done; echo green'` → /green$/
- **Readiness sign:** шаги, этап, восстановление, повтор перед PR, связи и прогноз меряются без плана
  в истории.
- **Verified by:** шаг 3.3 — последняя строка `green`.

### 4. Хуки и таблица решений

- **Steps:**
    1. Проверка хода работы и факты не требуют коммита папки, начало сессии различает разобранную и потерянную папку и называет `restore`
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && for n in 2128 2130 2133 2134; do grep -qE "report .SC-AK-$n" task-folder-workcopy-hooks.test.sh || { echo "no $n"; exit 1; }; done; bash task-folder-workcopy-hooks.test.sh course | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
    2. Строки таблицы решений для папки на диске и коммита папки, проверки сдачи и отправки: PR отказан при папке на диске и при невлитом черновике из замороженной копии, ветка с добавленной папкой отказана, отметки набора не считают папки задач и правка прогресса их признак не меняет, команды закрытия сессии и ночи не останавливаются на папках, `git clean`, который достаёт до папки, отказан с ходом `-e`
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit && [ $(wc -l < assets/hooks/git-guard-delivery.sh) -le 500 ] && [ $(wc -l < assets/hooks/git-guard-push-marks.sh) -le 500 ] || { echo long; exit 1; }; for m in --validate --walk; do node assets/checks/decision-table.mjs $m >/dev/null || { echo "table $m"; exit 1; }; done; RT_DECISION_SCENARIOS=../../docs/specs/agent-kit/decision-table/scenarios.md node assets/checks/decision-table.mjs --chains | tail -1 | grep -q "uncovered 0$" || { echo chains; exit 1; }; for n in 2129 2136 2137 2138 2141; do grep -qE "report .SC-AK-$n" tests/task-folder-workcopy-hooks.test.sh || { echo "no $n"; exit 1; }; done; bash tests/task-folder-workcopy-hooks.test.sh delivery | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
    3. Прежние наборы хуков хода работы и решений зелёные
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && grep -q task_folder_on_disk ../assets/checks/decision-table.json || { echo "no new fact"; exit 1; }; bash decide.test.sh >/dev/null || { echo decide; exit 1; }; for s in task-flow-guard task-context-load git-guards-agreement guard-epic-base real-hooks defaults turn-replay hooks-kind record-count; do [ -f $s.test.sh ] || { echo "no $s"; exit 1; }; bash $s.test.sh | tail -1 | grep -q ", 0 провалов$" || { echo $s; exit 1; }; done; echo green'` → /green$/
    4. Прежние наборы хуков сдачи зелёные
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && grep -q task_folder_on_disk ../assets/checks/decision-table.json || { echo "no new fact"; exit 1; }; for s in git-guards git-guards-readiness; do [ -f $s.test.sh ] || { echo "no $s"; exit 1; }; bash $s.test.sh | tail -1 | grep -q ", 0 провалов$" || { echo $s; exit 1; }; done; echo green'` → /green$/
    5. Прежние наборы хуков отправки, отметок и очистки зелёные
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && { bash task-folder-workcopy-hooks.test.sh delivery | tail -1 | grep -qE ": [1-9][0-9]* ok, 0 провалов$" || { echo "no delivery"; exit 1; }; } && for s in git-guard-discard git-guard-push-marks-unread git-guard-push-tests git-guard-push-base-live push-ready push-inputs push-over-budget push-set-runs pre-push metric-events metric-outcomes; do [ -f $s.test.sh ] || { echo "no $s"; exit 1; }; bash $s.test.sh | tail -1 | grep -q ", 0 провалов$" || { echo $s; exit 1; }; done; echo green'` → /green$/
    6. Пробы каждой строки таблицы решений совпадают с ответом хуков
       Check: `bash -c 'set -o pipefail; grep -q task_folder_on_disk projects/agent-kit/assets/checks/decision-table.json || { echo "no new fact"; exit 1; }; node projects/agent-kit/assets/checks/decision-table.mjs --conform | tail -1'` → /, mismatch 0$/
- **Readiness sign:** ни один хук и ни одна строка таблицы не просят закоммитить папку или записать
  архив у дерева с папкой в рабочей копии.
- **Verified by:** шаг 4.6 — последняя строка `mismatch 0`.

### 5. Аудит, тексты и образец целиком

- **Steps:**
    1. Аудит очереди не пишет строк о папке вне индекса и вне ветки
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && grep -qE "report .SC-AK-2132" task-folder-workcopy-hooks.test.sh || { echo "no 2132"; exit 1; }; { bash task-folder-workcopy-hooks.test.sh audit | tail -1 | grep -qE ": [1-9][0-9]* ok, 0 провалов$" || exit 1; } && for s in checks-board-folders checks-board-long-work checks-board-cargo; do bash $s.test.sh | tail -1 | grep -q ", 0 провалов$" || { echo $s; exit 1; }; done; echo green'` → /green$/
    2. Тексты пакета, которые говорят о коммите плана, прогресса, передачи, соглашения или папки, называют вариант дерева вида `workcopy` в том же абзаце; таблица состояний и карта хода печатают действие `разбор-кончился` в двух формах
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && { bash task-folder-workcopy.test.sh action | tail -1 | grep -qE ": [1-9][0-9]* ok, 0 провалов$" || { echo action; exit 1; }; } && bash task-folder-workcopy.test.sh texts | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
    3. Прежние наборы, двойники и строки таблицы решений без новых ожиданий
       Check: `bash -c 'set -o pipefail; [ -f projects/agent-kit/tests/task-folder-workcopy-hooks.test.sh ] || { echo "no new suite"; exit 1; }; git diff --quiet c46fdf17a -- projects/agent-kit/tests "projects/agent-kit/src/lib/*.spec.ts" ":!projects/agent-kit/tests/task-folder-workcopy*" ":!projects/agent-kit/tests/flow-doubles.mjs" || { echo "old suites changed"; exit 1; }; [ -z "$(git diff c46fdf17a -- projects/agent-kit/tests/flow-doubles.mjs | grep -E "^-[^-]")" ] || { echo "old doubles changed"; exit 1; }; t=$(mktemp); jq "(.rows, .states) |= map(.when |= del(.task_folder_on_disk, .task_folder_added))" projects/agent-kit/assets/checks/decision-table.json > $t || exit 1; RT_DECISION_TABLE=$t node projects/agent-kit/assets/checks/decision-table.mjs --snapshot-compare "$HOME/.cache/rt-3870-decisions.snap" | tail -1 | grep -qE ", changed 0$" || { echo "old rows changed"; exit 1; }; echo kept'` → /kept$/
    4. Образец дерева проходит от разбора до сдачи без коммита папки и без записи в файлы исключений, каждый сценарий назван тестом, соглашение влито в спеку профиля, разложенные копии совпадают с пакетом
       Check: `bash -c 'set -o pipefail; [ ! -d docs/specs/agent-kit/tree-profile/proposed/task-folder-workcopy ] || exit 1; for n in 2075 $(seq 2120 2145); do grep -qhE "report .SC-AK-$n" projects/agent-kit/tests/task-folder-workcopy*.test.sh || { echo "no test $n"; exit 1; }; done; pnpm run -s agent-kit:check >/dev/null || { echo "layout"; exit 1; }; bash projects/agent-kit/tests/task-folder-workcopy.test.sh | tail -1 | grep -qE ": [1-9][0-9]* ok, 0 провалов$" || exit 1; bash projects/agent-kit/tests/task-folder-workcopy-hooks.test.sh | tail -1 | grep -qE ": [1-9][0-9]* ok, 0 провалов$" || exit 1; node tools/check-specs.mjs >/dev/null && echo same'` → /same$/
- **Readiness sign:** пакет, его тексты и разложенные копии говорят одно, образец дерева проходит
  сценарий целиком, каждый сценарий соглашения стоит в тесте.
- **Verified by:** шаг 5.4 — последняя строка `same`.

## Scenarios by step

| Группа набора | Шаг | Сценарии |
| --- | --- | --- |
| `source` | 1.1 | SC-AK-2120; прежние наборы — 1.3, 1.4 |
| `engine` | 1.2 | SC-AK-2121, SC-AK-2125, SC-AK-2126, SC-AK-2127 |
| `approval` | 2.1 | SC-AK-2122 (отметка и копия), SC-AK-2124, SC-AK-2139, SC-AK-2144 |
| `steps` | 3.1 | SC-AK-2122 (команда `step` читает копию), SC-AK-2123, SC-AK-2142 |
| `rerun` | 3.2 | SC-AK-2131, SC-AK-2134 (`restore`, отказ копии оболочкой, `step` на потерянной папке), SC-AK-2135 |
| `coupling` | 3.3 | SC-AK-2140, SC-AK-2143 |
| `course` | 4.1 | SC-AK-2128, SC-AK-2130, SC-AK-2133, SC-AK-2134 (начало сессии) |
| `delivery` | 4.2 | SC-AK-2129, SC-AK-2136, SC-AK-2137, SC-AK-2138, SC-AK-2141 |
| `audit` | 5.1 | SC-AK-2132 |
| `texts`, `action` | 5.2 | правило о текстах, без номера |
| снимок таблицы, `git diff` от `c46fdf17a` | 5.3 | SC-AK-2120 (прежние ожидания) |
| весь набор | 5.4 | SC-AK-2075, SC-AK-2145 (прогон образца) |

Снимок ответов таблицы решений снят 03.12.2026 до первой правки кода, на коде базы ветки: 1025 проб,
`$HOME/.cache/rt-3870-decisions.snap`. Шаг 5.3 сравнивает с ним. Снимок лежит только на этой машине:
на другой машине его снимают заново командой `--snapshot-save` в отдельной копии на коммите
`c46fdf17a`, базе ветки, с которой шаг 5.3 сравнивает наборы. Если до этапа 5 в ветку придёт главная
с правкой прежних наборов, база сравнения и снимок берутся заново на новом слиянии, и это решение по
ходу в прогрессе.

Номер сценария стоит в имени случая `report`, а не в комментарии: проверки шагов ищут его там.

## What this work does not do

- Сдача на Azure DevOps: проверки на `az repos pr`, движение карточки, CI — RT-3871.
- Перенос незаконченной работы на другую машину: прогресс вне истории не переезжает с веткой, это
  свойство выбранного вида дерева.
- Вторая рабочая копия на той же ветке видит отметку и замороженную копию, но не папку.
- `.gitignore` и `info/exclude` дерева: пакет их не пишет, так решил владелец; шаг 5.4 сверяет их
  отпечатки до и после прогона образца.
- Удаление замороженной копии: она живёт столько же, сколько отметка одобрения, а отметки сегодня
  никто не удаляет.
- Связь PR с карточкой и те же отказы на `az repos pr create`: строки RT-3871 в плане эпика.
- Тело PR: пакет не требует в нём ничего нового — PR делается по задаче и изменениям, так сказал
  владелец.
- Запись архива: дерево с папкой в рабочей копии её не пишет, так решил владелец; команда архива этого
  дерева не меняется.
- Закон `work-conduct` коммита папки не требует и не меняется.
- Дерево вида `workcopy` с эпиками: проверка сдачи эпика читает папки задач в HEAD и там их не найдёт.
  Дереву, которому служит соглашение, эпики не нужны; это записанный предел.
- Решения по ходу и заменённые проверки неотмеченных шагов потерянной папкой не восстанавливаются:
  `restore` пишет прогресс по замороженному плану и зелёным отметкам.
- Отказ при коммите файла папки не добавляется: ветку с таким коммитом отказывают перед первой
  отправкой, и коммит снимается до того, как ветку кто-то взял за основу; тексты пакета больше не велят
  такой коммит.
