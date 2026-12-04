# Grill

## The owner request

Имя дерева-потребителя в цитатах заменено пометкой: в файлах этого репозитория оно не пишется.

> нужно поправить обвязку agent kit чтобы она учитывала особенности [дерева-потребителя] и работала
> из коробки в этом проекте без доработок и оверрайдов

Ответы владельца по эпику: «Всё полями rt-kit.json»; «Эпик из трёх задач»; «Нет, критики всегда».
Слово владельца 03.12.2026 в этой сессии: «работай по эпику дальше». Эта задача — третья из трёх:
сдача на Azure DevOps.

Карточка RT-3871: при `variants.host: "azure"` проверки сдачи разбирают `az repos pr create` и
`az repos pr update --status completed`; правило хостинга Azure называет команду движения карточки;
запуски CI читаются через `az pipelines runs list`; каждая проверка на `gh` получает вариант на `az`
или запись «молчит на этом хостинге». Признак: набор пакета на образце дерева Azure с подставным `az`
проходит сдачу — PR открыт, карточка сдвинута, запуск CI прочитан.

## What the tree already has

Поиск по `projects/agent-kit/assets` 03.12.2026.

- Хостинг читают три места: `checks/flow-profile.mjs` (поле `host`), `task-flow/source/host.mjs:open`
  (чтения `host-azure.mjs`) и раскладка вариантов `.github.`/`.azure.` (`src/lib/variants.ts`). Хуки
  сдачи хостинг не читают.
- `hooks/git-guard-delivery.sh` узнаёт `az repos pr create` и `az repos pr update`, но слиянием
  считает любой `update`, и снятие черновика тоже. Флаги вызова все помощники разбирают в форме `gh`:
  `--base`, `--body`/`--body-file`, `--reviewer`, `--draft`/`-d`. У `az` это `--target-branch`,
  `--description`, `--reviewers`, а `-d` — описание. На `az` заголовок, тело, база, черновик и
  рецензент не проверяются. `hooks/git-guard-delivery-merge.sh` знает только `gh pr merge <n>`.
  `hooks/git-guard-delivery-conflict.sh:100` не видит `az repos pr create`. `hooks/exam-guard.sh` и
  `git-guard-delivery-draft.sh` не видят `az repos pr update --draft false`.
- Состояние задачи, PR, влитые PR, конфликтующие PR и движение карточки идут через `tools/board.mjs`,
  а он есть только как `checks/board.github.mjs`. Его же зовут `rt_task_state`, `rt_pull_state`,
  `rt_conflicting_pulls` в `defaults/project.sh`. `rt_report_body`, `rt_pull_outcomes` и
  `defaults/merges.sh` зовут `gh` сами.
- `task-flow/source/host-azure.mjs` читает карточки и PR через `az`, а `runs()` отдаёт пустой список:
  CI на Azure не читается. Чтение состояний типа идёт с `--api-version 6.0-preview.1`.
- `checks/action-of.mjs` знает классы `pr_create`, `pr_ready`, `pr_merge`, `set_reviewer` только на
  `gh`. Создание ветки `<type>/<KEY>-<n>` он уже узнаёт (RT-3861); проверка конфликта тоже.
- Только под GitHub разложены 18 проверок (`board*`, `check-board`, `epic-table`, `main-run`,
  `task-new*`), образцы `queue-audit-read`, `status-report-table`, `git-workflow-pr-body`, правило
  `queue-audit` и их подводные камни. В дереве Azure каждая — пробел раскладки, `agent-kit sync`
  отказывает без ручного `skip`.
- `patterns/git-workflow-pr.azure.md` велит заголовок `[<номер>] <текст>`, а `RT_TASK_TITLE_RE` по
  умолчанию требует номер в заголовке на любом хостинге.
- Подставной `az` в наборе уже есть: `tests/tree-profile.test.sh`, группы `azure` и `scenario`.

## What the rules already say

- Закон сдачи: задача, ветка и PR несут один номер; связь PR с задачей проверяется до открытия.
- `rules/git-workflow-queue.azure.md`: состояние карточки движется тем же движением, что и работа;
  набор состояний берётся из процесса проекта.
- Спека `docs/specs/agent-kit/tree-profile/`: столбец карточки Azure берётся по категории состояния;
  сдача на Azure — соглашение этой задачи. План эпика добавляет к ней: раскладку без `skip`, заведение
  карточки командой пакета, `--work-items` у PR, отказы RT-3870 на `az repos pr create`, отказ
  `variants.host: gitlab` в `flowFault`, вложенную папку в `check-work-steps.mjs` и `board-folders.mjs`.

**Tasks of the grill:** 1

## Questions and answers

Ответы сессии дерева-потребителя 03.12.2026 на вопросы плана эпика.

**Число в имени ветки `<type>/<KEY>-<n>` — ID карточки Azure Boards?**
Да: `n` — это `System.Id` карточки, ключ — префикс без своей нумерации. Пять последних PR связаны с
карточкой того же номера.

**Отвечает ли чтение состояний типа и какие у них категории?**
С `--api-version 6.0-preview.1` клиент `az` 2.62.0 падает: «could not convert string to float:
'6.0.1'». С `--api-version 6.0` отвечает. Категории: New — Proposed, Active — InProgress; Resolved,
For review и Review approved — Resolved; Closed — Completed. После слияния карточка переходит в
«Review approved», в Closed её переводит только владелец.

**Какие типы веток?**
feat, fix, refactor, chore, release, test, docs, hotfix. В списке пакета нет `release`.

**Как открывается и закрывается PR?**
Агент открывает его инструментом MCP `mcp__azure-devops__repo_pull_request_write` с `action: create`, а
не командой `az`. Эквивалент — `az repos pr create … --work-items <id> --title … --description …
[--draft]`. Заголовок `[<Категория>] <текст>` без номера, в описании строка `Closes AB#<id>`. Сливает
владелец, агент PR не завершает.

**Какой CI проверяет PR?**
Пайплайн `Frontend-CI` (id 2), классический, без файла в репозитории. Триггер только на длинных
ветках `develop`, `main`, `develop-2`, `main-2`; на ветках задач и на PR он не запускается, политики
проверки сборки на PR нет.

**Какие аргументы у инструмента MCP для PR?** (схема 04.12.2026)
`action`: `create`, `update`, `update_reviewers`, `vote`. Для `create`: `repositoryId`, `project`,
`sourceRefName`, `targetRefName`, `title`, `description` (до 4000 знаков), `workItems` (строка, номера
через пробел), `isDraft`, `labels`; рецензента при создании не поставить. Для `update`: `pullRequestId`,
`title`, `description`, `targetRefName`, `isDraft`, `status` (`Active` или `Abandoned`, без
`Completed`), `autoComplete`, `mergeStrategy`, `deleteSourceBranch`, `transitionWorkItems`,
`bypassPolicy` с `bypassReason`. Для `update_reviewers`: `reviewerAction` `add` или `remove`,
`reviewerIds` (массив).

**Чем агент двигает карточку?**
Инструментом MCP `mcp__azure-devops__wit_work_item_write`, `action: update`, замена поля
`/fields/System.State`. Создание — New, в работе — Active, после слияния — Review approved; Closed
ставит только владелец. С PR карточку связывают `workItems` при создании PR и строка `Closes AB#<id>`
в описании.

**Зачем переопределение считает «Review approved» закрытым?**
Поломки не записано: это последнее состояние, которое ставит агент. Вариант «Review approved — колонка
review и сданная работа» дерево устраивает.

**Совпадают ли `pwd` и `pwd -P`?** Да.

## Decisions

- **Помощник очереди для Azure — свой вариант `checks/board.azure.mjs` с теми же подкомандами и
  формой ответа: `task`, `pr`, `merged`, `conflicts`, `move`.** Все проверки, что зовут
  `tools/board.mjs`, начинают работать на Azure без правки. Rejected: ветка по хостингу в каждом хуке —
  восемь копий одного решения.
- **Флаги вызова PR читает один модуль для `gh`, `glab`, `az` и инструмента MCP.** База, заголовок,
  тело, черновик, рецензенты, номер PR и действие (открыть, снять черновик, слить) берутся из него.
  Rejected: дописать флаги `az` в регулярные выражения каждого помощника — те же восемь копий.
- **Вызов инструмента MCP `mcp__azure-devops__repo_pull_request_write` читается как тот же вызов
  `az repos pr`**, и хуки сдачи ставятся и на него. Так агент открывает PR в дереве потребителя.
  Rejected: проверять только `az` — проверка молчала бы на настоящем пути.
- **Слияние на Azure — только `az repos pr update --status completed`; `--draft false` снимает
  черновик.** Другие правки PR — не слияние.
- **На Azure номер задачи в заголовке PR не требуется:** заголовок `[<Категория>] <текст>`, номер
  берётся из `--work-items` и сверяется с номером ветки. Строка `Closes AB#<номер>` — образец тела.
- **Запуски CI на Azure читаются через `az pipelines runs list` по коммиту головы.**
- **Чтение состояний типа — с `--api-version 6.0`**: `6.0-preview.1` падает на `az` 2.62.0.
- **`release` входит в типы веток пакета.**
- **Ресурс только под GitHub получает вариант под Azure или пометку «молчит на этом хостинге», и
  раскладка в дереве Azure не отказывает без `skip`.**

Цена: модуль чтения вызова PR трогает девять помощников хука сдачи, а их наборы на `gh` должны
остаться зелёными без правки.

## What is left unclear

- Покрытие переопределений потребителя сценариями RT-3870: установленная у него версия пакета 0.42.2
  этих сценариев не несёт. Сверка — после выпуска эпика, по тексту сценариев.
