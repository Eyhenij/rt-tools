# Plan

**Task:** RT-3871 · **Branch:** RT-3871-azure-delivery
**Draft:** `docs/specs/agent-kit/proposed/azure-delivery/`
**Behaviour:** changes

Вторая часть соглашения — `docs/specs/agent-kit/proposed/azure-pr-call/`: разбор вызова PR.

## Points

- **A:** в дереве с `variants.host: "azure"` хуки сдачи не знают хостинга. Флаги PR они разбирают в
  форме `gh`, поэтому на `az` заголовок, тело, база, черновик и рецензент не проверяются. Слиянием
  считается любой `az repos pr update`. Инструмент MCP, которым агент открывает PR, не проверяется
  вовсе. Помощник очереди, движение карточки, заведение задачи и чтение запусков CI есть только под
  GitHub; `agent-kit sync` отказывает на 24 ресурсах без ручного `skip`. Чтение состояний типа падает
  на `az` 2.62.0.
- **This task reaches:** дерево Azure проходит работу от задачи до сданного PR без единого
  переопределения. Задача заводится на Azure Boards командой пакета, карточка движется командой
  пакета, PR открывается командой `az` или инструментом MCP и проверяется теми же условиями, что на
  GitHub, запуск CI головы читается, если он есть. Дерево GitHub работает как сейчас. На Azure
  молчат аудит очереди, строка запуска главной ветки при старте сессии, таблица статуса и итоги PR для
  метрик: их вид под Azure — отдельная задача по просьбе.
- **Переопределения потребителя и чем каждое заменено** (опись его сессии 03.12.2026):
  `flow.js` подключает источники `git`, `host` и меры ниже — заменяется описанием хода пакета, когда
  заменены они; `source/git.mjs` — база `develop-2` (RT-3861, `flow.base`) и папка вне истории
  (RT-3870, `flow.taskFolder`); `source/host.mjs` — чтения Azure через `az` (RT-3861) и набор закрытых
  состояний, где «Review approved» в категории Resolved идёт в колонку review и считается сданной
  работой (эта задача, SC-AK-2149, 2150); `measure/folder.mjs`, `measure/pr.mjs` — форма ветки
  (RT-3861), папка не в коммитах и разбор с диска (RT-3870), ветка на сервере (мера `pr.handed`
  пакета, без рецензента — эта задача); `measure/progress.mjs` — план и прогресс с диска (RT-3870). До
  выпуска опись и тексты сценариев SC-AK-2075, 2120…2145, 2148 уходят сессии потребителя, её ответ
  пишется в прогресс эпика, а непокрытое переопределение становится задачей эпика до выпуска. После
  выпуска она подтверждает: ноль файлов переопределений и зелёный `agent-kit sync --check`.
- **Sign:** `bash projects/agent-kit/tests/azure-delivery.test.sh sample` и `bash
  projects/agent-kit/tests/azure-pr-call.test.sh mcp` проводят образец дерева Azure (`develop`,
  `type/key-number`, без эпиков, подставной `az`) до сданного PR по пути `az` и по пути MCP; 0
  провалов. Каждый сценарий SC-AK-2149…2225 назван тестом. Прежние наборы не меняют ожиданий, снимок
  таблицы решений совпадает. Видят исполнитель и конвейер.
- **Milestone G of the epic:** «пакет выпущен, потребитель обновил его и удалил переопределения
  движка, `agent-kit sync --check` зелёный» из `docs/plans/tree-profile.md`. Эта задача — последняя
  перед выпуском: после неё у потребителя не остаётся переопределения, которое пакет не заменил.
- **Metric:** нет: пакет красный на дереве Azure, это ремонт.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/task-flow/measure/pr-call.mjs:readPrCall` — разбирает вызов PR `gh`, `glab`, `az` и инструмента MCP в одну запись: клиент, действие, база, голова, заголовок, тело, черновик, рецензенты, карточки, номер PR, автозавершение, обход; показывает `readPrCall`, `prCallsOf`; `projects/agent-kit/assets/checks/pr-call.mjs:main` — вход для хуков: вызов из входа хука печатается одной строкой JSON; `projects/agent-kit/assets/hooks/pr-call.sh:rt_pr_call` — ставит переменные вызова из этого JSON для помощников хука сдачи; `projects/agent-kit/assets/hooks/git-guard-delivery-open.sh:rt_delivery_open` — ярус открытия PR, вынесенный из `git-guard-delivery.sh` у предела длины; `projects/agent-kit/assets/checks/board.azure.mjs:main` — помощник очереди Azure: `task`, `pr`, `merged`, `conflicts`, `move` в формах ответа GitHub; `projects/agent-kit/assets/checks/task-new.azure.mjs:main` — заведение карточки на Azure Boards и строка ветки; `projects/agent-kit/assets/task-flow/source/host-azure.mjs:reads` — `runs()` по `az pipelines runs list`, состояния типа с версией `6.0`, показывает `statesOf` и `azCall` для помощника; `projects/agent-kit/assets/task-flow/measure/ci.mjs:watches`, `wasRead`, `headsOf` — наблюдение, чтение и головы на `az` и MCP; `projects/agent-kit/assets/checks/flow-verdict.mjs:ciHoldReason` — ходы удержания CI называют `az` в дереве Azure; `projects/agent-kit/assets/checks/action-of.mjs:shellClasses` — классы `pr_create`, `pr_ready`, `pr_merge`, `set_reviewer`, `task_move` по записи `readPrCall`; `projects/agent-kit/assets/checks/flow-profile.mjs:profileOf` — `release` в типах веток, поля `key`, `states`, `pipeline`, `workItemType`, `area`, `iteration`, `assignee`; `projects/agent-kit/assets/task-flow/measure/pr.mjs:handed` — на Azure работа сдана без рецензента: активный PR не черновик и ветка на сервере; `projects/agent-kit/src/lib/config.ts:flowOf`, `flowFault` — те же поля, отказ `gitlab` и полей Azure на GitHub; `projects/agent-kit/src/lib/variants.ts:silentOn` и `projects/agent-kit/src/lib/catalog.ts:variantGaps` — пометка «молчит на этом хостинге» из `projects/agent-kit/assets/variants.json`; помощники `git-guard-delivery-merge.sh`, `-draft.sh`, `-conflict.sh`, `-folder.sh`, `-body.sh`, `-task.sh`, `-pipeline.sh`, `-identity.sh`, `-epic.sh`, `-merged.sh`, `git-guard-push-ready.sh`, `exam-guard.sh` — читают вызов через `rt_pr_call`; `projects/agent-kit/assets/hooks/hook-input.sh:rt_hook_cmd` — вызов инструмента MCP как текст вызова; строки `# rt-hook:` хуков `git-guard-delivery.sh`, `exam-guard.sh` и `git-guard-push-ready.sh` получают `mcp__.*__repo_pull_request_write`, а `git-guard-delivery-conflict.sh` и класс движения карточки — `mcp__.*__wit_work_item_write`: диспетчер `projects/agent-kit/assets/hooks/dispatch.sh` выбирает хук по этой строке, и без неё вызов MCP проходит мимо проверок сдачи; `projects/agent-kit/assets/defaults/project.sh` — заголовок, клиент хостинга, тело PR и итоги PR по хостингу; `projects/agent-kit/assets/defaults/merges.sh`, `projects/agent-kit/assets/hooks/push-sign.sh`, `projects/agent-kit/assets/hooks/task-context-load.sh` — молчат в дереве Azure; `projects/agent-kit/assets/checks/check-work-steps.mjs`, `projects/agent-kit/assets/checks/board-folders.mjs` — вложенная папка `<type>/<KEY>-<n>`; `projects/agent-kit/assets/checks/decision-table.json` — строки отказов Azure; тексты `patterns/git-workflow-pr.azure.md`, `rules/git-workflow-hosting.azure.md`, `rules/git-workflow-queue.azure.md`, новый `patterns/git-workflow-pr-body.azure.md` |
| Dependencies | `measure/pr-call.mjs` не импортирует ничего; `measure/ci.mjs` импортирует `./pr-call.mjs`; `checks/pr-call.mjs` и `checks/action-of.mjs` находят `measure/pr-call.mjs` поиском по двум путям, как `task-new-single.mjs` находит `measure/text.mjs`; `board.azure.mjs` и `task-new.azure.mjs` находят `source/host-azure.mjs` тем же поиском. Эти четыре связи динамические: статический импорт невозможен, потому что в пакете проверка лежит в `checks/`, а в дереве — в `tools/`, и путь до `task-flow/` у них разный. Счёт связей их не видит, поэтому они названы здесь и в строке связей, а набор `azure-pr-call.test.sh` группы `classes` проверяет, что `action-of.mjs` и `checks/pr-call.mjs` находят разбор в обеих раскладках; хуки зовут `checks/pr-call.mjs` через `rt_pr_call` и не разбирают флаги сами; `host-azure.mjs` не импортирует ничего; проверки не импортируют хуки; GitHub-помощник `board.github.mjs` не меняется |
| Coupling | `projects/agent-kit/assets/task-flow/measure/pr-call.mjs` исходящие 0; `projects/agent-kit/assets/checks/pr-call.mjs` исходящие 0, связь через `import()` счёт не видит; `projects/agent-kit/assets/checks/board.azure.mjs` исходящие 0; `projects/agent-kit/assets/checks/task-new.azure.mjs` исходящие 0; `projects/agent-kit/assets/task-flow/measure/ci.mjs` исходящие 2 → 3; `projects/agent-kit/assets/checks/action-of.mjs` исходящие 2 → 2; `projects/agent-kit/assets/task-flow/source/host-azure.mjs` исходящие 0 → 0; `projects/agent-kit/assets/checks/flow-profile.mjs` исходящие 0 → 0; `projects/agent-kit/assets/checks/flow-verdict.mjs` исходящие 3 → 3; `projects/agent-kit/assets/checks/board-folders.mjs` исходящие 2 → 2; `projects/agent-kit/src/lib/catalog.ts` исходящие 4 → 4; циклов нет; динамические связи, которых счёт не видит: `checks/pr-call.mjs` → `measure/pr-call.mjs`, `checks/action-of.mjs` → `measure/pr-call.mjs`, `checks/board.azure.mjs` → `source/host-azure.mjs`, `checks/task-new.azure.mjs` → `source/host-azure.mjs` |
| Patterns | Adapter — `projects/agent-kit/assets/task-flow/measure/pr-call.mjs:readPrCall`: четыре формы вызова PR сводятся в одну запись, флаги клиента не выходят за модуль, отвергнуто: дописать флаги `az` в регулярные выражения девяти помощников; Strategy — `projects/agent-kit/assets/checks/board.azure.mjs:main`: помощник очереди подменяется целиком вариантом раскладки по `variants.host`, отвергнуто: ветка по хостингу в каждом хуке; Pure Fabrication — `projects/agent-kit/assets/checks/pr-call.mjs:main`: вход для оболочки отдельно от разбора, разбор читает только строку, отвергнуто: второй разбор на `perl` в оболочке; Protected Variations — `projects/agent-kit/assets/hooks/pr-call.sh:rt_pr_call`: помощники хука читают переменные, а не флаги, поэтому новый клиент меняет один модуль, отвергнуто: оставить разбор флагов в помощниках |
| Terms | вызов PR, действие вызова, пометка «молчит на этом хостинге», слово движения карточки — определены в `docs/specs/agent-kit/proposed/azure-pr-call/spec.md` и `docs/specs/agent-kit/proposed/azure-delivery/spec.md`; в словарь не идут, это слова двух соглашений |
| Input | из команды: `gh pr create`, `gh pr merge`, `gh pr ready`, `gh pr edit --add-reviewer` с флагами `-B`, `-H`, `-t`, `-b`, `-F`, `-d`, `-r` и длинными формами; `glab mr create`, `glab mr merge`, `glab mr update`; `az repos pr create` и `az repos pr update` с `--target-branch`, `--source-branch`, `--title`, `--description`, `--draft`, `--reviewers`, `--work-items`, `--id`, `--status`, `--auto-complete`, `--bypass-policy`; `az repos pr reviewer add`, `az repos pr work-item add`; `az boards work-item create`, `az boards work-item update --state`; `az pipelines runs list`, `az pipelines runs show`; из входа хука: инструмент `mcp__<ключ>__repo_pull_request_write` с `action` `create`, `update`, `update_reviewers`, `vote` и аргументами `sourceRefName`, `targetRefName`, `title`, `description`, `workItems`, `isDraft`, `status`, `autoComplete`, `bypassPolicy`, `reviewerIds`, `pullRequestId`; инструмент `mcp__<ключ>__wit_work_item_write` с `action` `update` по полю `System.State`; отказаны: `--bypass-policy true`, `bypassPolicy: true`, пустые и нечисловые `workItems`, две карточки и чужой номер, `gh` и `glab` в дереве Azure, `--kind` вне типов веток. Из `az`: карточка есть, нет, без исполнителя, состояние без категории; PR активный, влитый, брошенный; запуски головы всех статусов; отказ клиента. Из `.claude/rt-kit.json`: `variants.host` `github`, `azure`, `gitlab`; поля `flow.key`, `flow.states`, `flow.pipeline`, `flow.workItemType`, `flow.area`, `flow.iteration`, `flow.assignee` верные, неверного типа и на дереве GitHub. SC-AK-2149 … SC-AK-2225, `projects/agent-kit/tests/azure-pr-call.test.sh`, `projects/agent-kit/tests/azure-delivery.test.sh` |
| Bounds | дерево GitHub проходит прежние наборы хуков сдачи, отправки, экзамена, повтора, движка и раскладки без правки ожиданий, снимок таблицы решений на коммите слияния main совпадает; `board.github.mjs` и формы его ответа не меняются; закон `delivery` и закон `work-conduct` не меняются; новых зависимостей npm нет; новых сетевых адресов нет, кроме вызовов `az` к организации из `origin` |
| Priority | надёжность над краткостью: дерево GitHub не должно заметить правку, поэтому разбор вызова сохраняет каждую нынешнюю форму `gh` и проверяется прежними наборами до перевода помощников на него |
| Budget | `projects/agent-kit/assets/task-flow/measure/pr-call.mjs` до 260 строк; `projects/agent-kit/assets/checks/pr-call.mjs` до 60 строк; `projects/agent-kit/assets/hooks/pr-call.sh` до 70 строк; `projects/agent-kit/assets/hooks/git-guard-delivery-open.sh` до 200 строк; `projects/agent-kit/assets/hooks/git-guard-delivery.sh` до 400 строк; `projects/agent-kit/assets/checks/board.azure.mjs` до 380 строк; `projects/agent-kit/assets/checks/task-new.azure.mjs` до 260 строк; `projects/agent-kit/assets/task-flow/source/host-azure.mjs` до 230 строк; `projects/agent-kit/assets/task-flow/measure/ci.mjs` плюс 40; `projects/agent-kit/assets/checks/flow-verdict.mjs` плюс 20; `projects/agent-kit/assets/checks/action-of.mjs` плюс 25; `projects/agent-kit/assets/checks/flow-profile.mjs` плюс 30; `projects/agent-kit/src/lib/config.ts` плюс 60; `projects/agent-kit/src/lib/variants.ts` плюс 25; `projects/agent-kit/src/lib/catalog.ts` плюс 10; `projects/agent-kit/assets/checks/check-work-steps.mjs` плюс 10; `projects/agent-kit/assets/checks/board-folders.mjs` плюс 10; `projects/agent-kit/assets/checks/decision-table.json` плюс 900; `projects/agent-kit/assets/hooks/git-guard-delivery-merge.sh` плюс 20; `projects/agent-kit/assets/hooks/git-guard-delivery-task.sh` плюс 40; `projects/agent-kit/assets/hooks/git-guard-push-ready.sh` плюс 15; `projects/agent-kit/assets/hooks/exam-guard.sh` плюс 15; `projects/agent-kit/assets/hooks/hook-input.sh` плюс 30; `projects/agent-kit/assets/defaults/project.sh` плюс 30; `projects/agent-kit/assets/task-flow/measure/pr.mjs` плюс 15; `projects/agent-kit/tests/azure-pr-call.test.sh` до 480 строк; `projects/agent-kit/tests/azure-delivery.test.sh` до 480 строк; new code files: 9; new dependencies: 0 |

## Task footprint

| What              | Where                                         |
| ----------------- | --------------------------------------------- |
| Specs (правится)  | `docs/specs/agent-kit/tree-profile/`          |
| Specs (правится)  | `docs/specs/agent-kit/proposed/`              |
| Specs (правится)  | `docs/specs/agent-kit/decision-table/`        |
| Specs             | `docs/specs/agent-kit/delivery-gate/`         |
| Laws              | `docs/constitution/delivery.md`               |
| Laws              | `docs/constitution/work-conduct.md`           |
| Rules             | `.claude/skills/git-workflow/`                |
| Code (правится)   | `projects/agent-kit/assets/task-flow/`        |
| Code (правится)   | `projects/agent-kit/assets/checks/`           |
| Code (правится)   | `projects/agent-kit/assets/hooks/`            |
| Code (правится)   | `projects/agent-kit/assets/defaults/`         |
| Code (правится)   | `projects/agent-kit/assets/rules/`            |
| Code (правится)   | `projects/agent-kit/assets/patterns/`         |
| Code (правится)   | `projects/agent-kit/assets/pitfalls/`         |
| Code (правится)   | `projects/agent-kit/assets/variants.json`     |
| Code (правится)   | `projects/agent-kit/src/lib/`                 |
| Docs (правится)   | `projects/agent-kit/CONFIG.md`                |
| Code (правится)   | `projects/agent-kit/tests/`                   |
| Code (правится)   | `.claude/hooks/`                              |
| Code (правится)   | `tools/`                                      |
| Code (правится)   | `.claude/skills/`                             |

## What counts as done

- Дерево GitHub проходит прежние наборы хуков сдачи, отправки, экзамена, повтора, движка и раскладки
  без правки ожиданий; снимок таблицы решений совпадает.
- Вызов PR любого из четырёх клиентов разбирается одним модулем, и ни один помощник хука сдачи не
  разбирает флаги сам.
- Образец дерева Azure с подставным `az` проходит сдачу по пути `az` и по пути MCP: задача заведена,
  карточка сдвинута, PR открыт с одной карточкой и сдан без рецензента, запуск головы прочитан, если
  он есть.
- `agent-kit sync` в дереве Azure с пустым `skip` раскладывает без отказа; `gitlab` отказан.
- Каждый из 77 сценариев соглашения назван тестом; соглашение влито в спеку профиля дерева, каталоги
  `proposed/azure-delivery/` и `proposed/azure-pr-call/` сняты.
- Разложенные копии этого дерева совпадают с пакетом.

## Stages

### 1. Свежий main и разбор вызова PR

- **Steps:**
    1. Свежий main влит в ветку, четыре файла движка сведены, раскладка пересобрана, все наборы пакета зелёные
       Check: `bash -c 'git merge-base --is-ancestor 32b11fce5 HEAD || { echo behind; exit 1; }; pnpm run -s agent-kit:check >/dev/null 2>&1 || { echo layout; exit 1; }; cd projects/agent-kit/tests && for s in tree-profile task-folder-workcopy task-folder-workcopy-hooks task-flow-script flow-design; do bash $s.test.sh >/dev/null 2>&1 || { echo $s; exit 1; }; done; echo green'` → `green`
    2. Модуль разбора вызова PR для `gh`, `glab`, `az` и инструмента MCP, вход для хуков и помощник оболочки
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && for n in 2151 2152 2177 2178 2179 2180 2181 2182 2183 2187 2190 2214 2217; do grep -qE "report .SC-AK-$n" azure-pr-call.test.sh || { echo "no $n"; exit 1; }; done; bash azure-pr-call.test.sh reader | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
    3. Классы действия по записи разбора: открытие, снятие черновика, слияние, рецензент, движение карточки
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && for n in 2176 2188 2220; do grep -qE "report .SC-AK-$n" azure-pr-call.test.sh || { echo "no $n"; exit 1; }; done; bash azure-pr-call.test.sh classes | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
- **Readiness sign:** любой вызов PR четырёх клиентов разбирается в одну запись, классы действия
  берутся из неё.
- **Verified by:** шаг 1.3 — последняя строка `0 провалов`.

### 2. Хуки сдачи на одном разборе

- **Steps:**
    1. Ярус открытия PR вынесен в свой файл, помощники хука сдачи читают вызов через `rt_pr_call`, прежние наборы хуков сдачи зелёные
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit && [ $(wc -l < assets/hooks/git-guard-delivery.sh) -le 400 ] || { echo long; exit 1; }; cd tests && grep -qE "report .SC-AK-2153" azure-pr-call.test.sh || { echo "no 2153"; exit 1; }; bash azure-pr-call.test.sh github | tail -1 | grep -qE ": [1-9][0-9]* ok, 0 провалов$" || { echo github; exit 1; }; for s in git-guards git-guards-readiness git-guards-draft-base git-guards-identity git-guards-merged git-guards-signature git-guards-agreement git-guard-conflict push-ready exam-guard; do bash $s.test.sh >/dev/null 2>&1 || { echo $s; exit 1; }; done; echo green'` → `green`
    2. Инструмент MCP проверяется как вызов `az`, слияние, черновик, обход и автозавершение на Azure
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && for n in 2154 2155 2156 2174 2175 2189 2195 2196 2197 2198 2199 2209; do grep -qE "report .SC-AK-$n" azure-pr-call.test.sh || { echo "no $n"; exit 1; }; done; bash azure-pr-call.test.sh guards | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
    3. Заголовок без номера, одна карточка с номером ветки, связь после открытия, `gh` в дереве Azure, проверка перед отправкой, экзамен
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && for n in 2157 2158 2159 2191 2200 2201 2210 2211 2215 2216 2221 2225; do grep -qE "report .SC-AK-$n" azure-pr-call.test.sh || { echo "no $n"; exit 1; }; done; bash azure-pr-call.test.sh open | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
    4. Отказы папки задачи на `az` и MCP: открытие, снятие черновика, слияние, коммит с файлом папки
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && for n in 2168 2202; do grep -qE "report .SC-AK-$n" azure-pr-call.test.sh || { echo "no $n"; exit 1; }; done; bash azure-pr-call.test.sh folder | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
    5. Пробы таблицы решений совпадают с ответом хуков и со снимком до правки
       Check: `bash -c 'set -o pipefail; B=""; for c in $(git rev-list --merges --reverse HEAD); do git merge-base --is-ancestor 32b11fce5 "$c^2" 2>/dev/null && { B=$c; break; }; done; [ -n "$B" ] || { echo "no main merge"; exit 1; }; S="${TMPDIR:-/tmp}/rt-3871-decisions-$B.snap"; if [ ! -s "$S" ]; then W=$(mktemp -d) && git worktree add -q --detach "$W/b" "$B" && (cd "$W/b/projects/agent-kit" && node assets/checks/decision-table.mjs --snapshot-save "$S" >/dev/null); r=$?; git worktree remove --force "$W/b"; [ $r -eq 0 ] || { echo save; exit 1; }; fi; cd projects/agent-kit && node assets/checks/decision-table.mjs --snapshot-compare "$S" >/dev/null || { echo snapshot; exit 1; }; node assets/checks/decision-table.mjs --conform | tail -1'` → /, mismatch 0$/
- **Readiness sign:** хуки сдачи не разбирают флаги сами; на `az` и MCP действуют те же условия, что
  на `gh`; дерево GitHub отвечает как до правки.
- **Verified by:** шаг 2.5 — последняя строка `mismatch 0`.

### 3. Очередь работ на Azure Boards

- **Steps:**
    1. Профиль дерева: `release`, поля Azure блока `flow`, отказ `gitlab` и полей Azure на GitHub, состояния типа с версией `6.0`
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && for n in 2163 2164 2169 2185 2206 2222; do grep -qE "report .SC-AK-$n" azure-delivery.test.sh || { echo "no $n"; exit 1; }; done; bash azure-delivery.test.sh profile | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
    2. Помощник очереди Azure: задача, PR, влитые, конфликтующие, движение карточки по слову движения
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && for n in 2149 2150 2173 2186 2203 2207 2208 2223; do grep -qE "report .SC-AK-$n" azure-delivery.test.sh || { echo "no $n"; exit 1; }; done; bash azure-delivery.test.sh helper | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
    3. Заведение задачи на Azure Boards командой пакета
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && for n in 2167 2204 2205; do grep -qE "report .SC-AK-$n" azure-delivery.test.sh || { echo "no $n"; exit 1; }; done; bash azure-delivery.test.sh create | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
- **Readiness sign:** задача заводится, читается и движется на Azure Boards командами пакета.
- **Verified by:** шаг 3.3 — последняя строка `0 провалов`.

### 4. Запуски CI и клиент хостинга

- **Steps:**
    1. Запуски головы через `az pipelines runs list`, удержание хода и его ходы на `az`
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && for n in 2161 2162 2184 2218 2219 2224; do grep -qE "report .SC-AK-$n" azure-delivery.test.sh || { echo "no $n"; exit 1; }; done; bash azure-delivery.test.sh ci | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
    2. Ни хук, ни проверка, ни умолчание не зовут `gh` в дереве Azure, повтор запуска узнаёт `az`
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && for n in 2166 2172 2213; do grep -qE "report .SC-AK-$n" azure-delivery.test.sh || { echo "no $n"; exit 1; }; done; bash azure-delivery.test.sh nogh | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
    3. Прежние наборы движка, удержания CI и повтора зелёные
       Check: `bash -c 'set -o pipefail; grep -q "pipelines" projects/agent-kit/assets/task-flow/source/host-azure.mjs || { echo "no runs read"; exit 1; }; cd projects/agent-kit/tests && for s in rerun-guard tree-profile task-flow-script; do bash $s.test.sh >/dev/null 2>&1 || { echo $s; exit 1; }; done; echo green'` → `green`
- **Readiness sign:** удержание хода по CI работает на Azure, и в дереве Azure никто не зовёт `gh`.
- **Verified by:** шаг 4.3 — последняя строка `green`.

### 5. Раскладка и тексты Azure

- **Steps:**
    1. Пометка «молчит на этом хостинге», раскладка в дереве Azure без `skip`, вложенная папка задачи
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && for n in 2165 2170; do grep -qE "report .SC-AK-$n" azure-delivery.test.sh || { echo "no $n"; exit 1; }; done; bash azure-delivery.test.sh layout | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
    2. Тексты Azure: заголовок и тело PR, база PR, очередь без эпиков
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && for n in 2160 2192 2193 2194; do grep -qE "report .SC-AK-$n" azure-delivery.test.sh || { echo "no $n"; exit 1; }; done; bash azure-delivery.test.sh texts | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
    3. Прежние наборы раскладки пакета зелёные
       Check: `bash -c 'grep -q "silentOn" projects/agent-kit/src/lib/variants.ts || { echo "no silent mark"; exit 1; }; pnpm exec nx test @rt-tools/agent-kit --skip-nx-cache >/dev/null 2>&1 && echo green'` → `green`
- **Readiness sign:** `agent-kit sync` в дереве Azure проходит без `skip`, и разложенные тексты
  говорят то, что делают проверки.
- **Verified by:** шаг 5.3 — последняя строка `green`.

### 6. Образец целиком и соглашение в спеке

- **Steps:**
    1. Образец дерева Azure проходит сдачу по пути `az` и по пути MCP
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && for n in 2171 2212; do grep -qhE "report .SC-AK-$n" azure-delivery.test.sh azure-pr-call.test.sh || { echo "no $n"; exit 1; }; done; bash azure-delivery.test.sh sample | tail -1 | grep -qE ": [1-9][0-9]* ok, 0 провалов$" || exit 1; bash azure-pr-call.test.sh mcp | tail -1'` → /: [1-9][0-9]* ok, 0 провалов$/
    2. Соглашение влито в спеку профиля дерева, каждый сценарий назван тестом, `CONFIG.md` называет поля Azure
       Check: `bash -c 'set -o pipefail; [ ! -d docs/specs/agent-kit/proposed/azure-delivery ] && [ ! -d docs/specs/agent-kit/proposed/azure-pr-call ] || exit 1; for n in $(seq 2149 2225); do grep -qhE "report .SC-AK-$n" projects/agent-kit/tests/azure-*.test.sh || { echo "no test $n"; exit 1; }; done; for f in key states pipeline workItemType area iteration assignee; do grep -q "flow.$f" projects/agent-kit/CONFIG.md || { echo "no $f"; exit 1; }; done; node tools/check-specs.mjs >/dev/null && echo specs'` → `specs`
    3. Разложенные копии дерева совпадают с пакетом
       Check: `bash -c '[ -f projects/agent-kit/tests/azure-delivery.test.sh ] || { echo "no suite"; exit 1; }; pnpm run -s agent-kit:check >/dev/null 2>&1 || { echo layout; exit 1; }; cd projects/agent-kit/tests && RT_SUITES_BASE=origin/RT-3869-tree-profile bash run.sh >/dev/null 2>&1 && echo same'` → `same`
- **Readiness sign:** образец дерева Azure проходит работу целиком, каждый сценарий стоит в тесте,
  пакет и разложенные копии говорят одно.
- **Verified by:** шаг 6.3 — последняя строка `same`.

## Scenarios by step

| Группа набора | Шаг | Сценарии |
| --- | --- | --- |
| наборы движка и папки задачи | 1.1 | прежние сценарии после слияния main |
| `reader` | 1.2 | SC-AK-2151, 2152, 2177…2183, 2187, 2190, 2214, 2217 |
| `classes` | 1.3 | SC-AK-2176, 2188, 2220 |
| `github` и прежние наборы | 2.1 | SC-AK-2153 |
| `guards` | 2.2 | SC-AK-2154, 2155, 2156, 2174, 2175, 2189, 2195…2199, 2209 |
| `open` | 2.3 | SC-AK-2157, 2158, 2159, 2191, 2200, 2201, 2210, 2211, 2215, 2216, 2221, 2225 |
| `folder` | 2.4 | SC-AK-2168, 2202 |
| `profile` | 3.1 | SC-AK-2163, 2164, 2169, 2185, 2206, 2222 |
| `helper` | 3.2 | SC-AK-2149, 2150, 2173, 2186, 2203, 2207, 2208, 2223 |
| `create` | 3.3 | SC-AK-2167, 2204, 2205 |
| `ci` | 4.1 | SC-AK-2161, 2162, 2184, 2218, 2219, 2224 |
| `nogh` | 4.2 | SC-AK-2166, 2172, 2213 |
| `layout` | 5.1 | SC-AK-2165, 2170 |
| `texts` | 5.2 | SC-AK-2160, 2192, 2193, 2194 |
| `sample`, `mcp` | 6.1 | SC-AK-2171, 2212 |

Снимок ответов таблицы решений шаг 2.5 снимает сам: на первом коммите слияния, второй родитель
которого содержит `32b11fce5`, во временной отдельной копии, во временный каталог, если его там ещё
нет. Коммит находится по родителям, а не по тексту сообщения, поэтому снимок одинаков в любой копии.

Ревью идёт двумя частями: круг ролей по ветке после этапа 2 читает разбор вызова и хуки сдачи, круг
после этапа 6 — очередь, CI, раскладку и тексты с правками первого. Каждая часть читается по своему
отрезку истории, а не одним диффом.

Номер сценария стоит в имени случая `report`, а не в комментарии: проверки шагов ищут его там.

## What this work does not do

- Аудит очереди, строка запуска главной ветки при старте сессии, таблица статуса и таблица эпика на
  Azure: молчат; вид под Azure — отдельная задача по просьбе.
- Эпики на Azure: дерево Azure работает без эпиков, это записанное правило профиля дерева.
- Другие и старые инструменты MCP для PR и связи карточек, снятие рецензента: вне соглашения.
- Выпуск пакета: шаг эпика после влития этой задачи. Перед ним сессии потребителя уходит опись её
  переопределений с текстами сценариев SC-AK-2075, 2120…2145, 2148; её ответ пишется в прогресс эпика
  до выпуска.
- GitLab: движок его не читает, раскладка отказывает; варианты текстов GitLab не меняются.
