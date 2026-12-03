# Grill

## The owner request

Имя дерева-потребителя в цитатах заменено пометкой: в файлах этого репозитория оно не пишется.

> Из особенностей [дерева-потребителя] там папка задачи не коммитится и не отправляется в ремоут, она
> лежит только локально.

> нужно поправить обвязку agent kit чтобы она учитывала особенности [дерева-потребителя] и работала
> из коробки в этом проекте без доработок и оверрайдов

Ответы владельца по эпику: «Всё полями rt-kit.json»; «Эпик из трёх задач»; «Нет, критики всегда».
Эта задача — вторая из трёх: поле `flow.taskFolder: "workcopy"` получает поведение.

## What the tree already has

- Поле `flow.taskFolder` читается `projects/agent-kit/assets/checks/flow-profile.mjs:taskFolderOf` и
  ничего не меняет: замеры движка берут папку как `docs/tasks/<branch>` в `task-flow/measure/text.mjs`.
- Девять замеров движка читают папку через историю: `task.mjs` (папка добавлена коммитом), `plan.mjs`
  (план по коммиту, который его добавил), `progress.mjs:mirrors`, `footprint.mjs`, `design.mjs`
  (`headOf`, `listOf`, `liftsOf`), `folder.mjs:archived` и `pr.mjs:handed` (коммит разбора).
  Диск читают `grill.mjs`, `agreement.mjs`, `progress.mjs:done`.
- Одобрение плана: отметка лежит в `<git-common-dir>/rt-kit/approval/<branch>.json`, уже вне истории,
  с полями `plan` (sha коммита плана) и `fingerprint` (sha256 текста). Сверяют по sha:
  `task-flow/source/records.mjs:approvalFault`, `checks/flow-guard-run.mjs`, `checks/flow-plan.mjs`
  (`runPlanRed`, `planTree`, время одобрения позже коммита плана), `checks/flow-step.mjs:planOfBranch`.
- Хуки: `task-flow-guard.sh` требует закоммитить папку (`folder_committed`); `facts-flow.sh`,
  `git-guard-delivery-folder.sh` (папка в ветке, запись архива), `task-context-load.sh` (удалённая
  папка без коммита читается как нарушение), `git-guard-delivery-rerun.sh` (папка из истории).
- Аудит очереди: `checks/board-folders.mjs` пишет «папка вне индекса — закоммить» на каждой задаче.
- Команда `npm run task:archive` (`tools/archive-record.mjs`, инструмент дерева) требует папку в HEAD
  и отказывает на неотслеживаемых файлах.
- `hooks/git-guard-discard.sh` не считает игнорируемые файлы: `git clean -fdx` сотрёт такую папку
  без отказа.
- Спека `docs/specs/agent-kit/tree-profile/` отдаёт сюда сценарий SC-AK-2075 и пункт «одобрение по
  отпечатку, тексты правил и закона».

## What the rules already say

- `rules/task-flow-plan.md`: «The task folder goes into the branch by a commit, not lives in one
  working tree»; «After the plan's commit the plan, the grill and a script stay».
- `rules/task-flow-handover.md`: папка разбирается последним коммитом перед PR; PR отказан, пока
  ветка несёт папку; ветка, убравшая папку, добавляет запись архива.
- `rules/turn-conduct.md`: прогресс коммитится, чтобы передача пережила переезд на другую машину.
- Закон `work-conduct` прямо коммит не требует: «The progress dies with the task folder», «The state
  of unfinished work is restored without the owner's involvement».

**Tasks of the grill:** 1

**Draft:** `docs/specs/agent-kit/tree-profile/proposed/task-folder-workcopy/`

## Questions and answers

**В дереве с папкой задачи только в рабочей копии — что делать с записью архива при закрытии?**
«Не писать»: папка удаляется с диска перед PR, итог живёт в теле PR и на карточке, из папки в историю
не попадает ничего.

**Как держать папку задачи вне git?**
«Дерево само»: пакет ничего не пишет ни в `.gitignore`, ни в `info/exclude`; дерево держит папку вне
git своими силами, как сейчас.

## Decisions

- **Одобренный план узнаётся по отпечатку текста, а не по коммиту** — коммита плана в таком дереве нет.
  Отметка одобрения уже лежит вне истории и уже несёт `fingerprint`; копия одобренного текста ложится
  рядом с ней. Rejected: коммит плана во временную ветку — это и есть «коммитится».
- **Разбор папки в таком дереве — её удаление с диска, а замер «папка разобрана» читает диск** — записи
  архива нет по слову владельца. Rejected: пустой коммит-метка — след в истории без содержания.
- **Пакет не трогает игнор-файлы дерева** — слово владельца. Отсюда цена: `git clean -fdx` сотрёт
  папку, если дерево её игнорирует; проверка `git-guard-discard.sh` такие файлы не считает.

## What is left unclear

- Передача между машинами: прогресс вне истории не переезжает с веткой. Это свойство выбранного
  дерева, а не вопрос к владельцу.
