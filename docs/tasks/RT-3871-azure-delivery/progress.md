# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этап-идёт`
- **Stage:** 2 of 6 — хуки сдачи на одном разборе
- **Done:** этап 1: main 32b11fce5 влит (e67dda086); разбор вызова `measure/pr-call.mjs`, вход
  `checks/pr-call.mjs`, помощник `hooks/pr-call.sh`; классы действия в `action-of.mjs` по записи
  разбора; `azure-pr-call.test.sh` — 48 ok, 0 провалов
- **Next step:** шаг 2.1 — ярус открытия из `git-guard-delivery.sh` (498 строк) в
  `git-guard-delivery-open.sh`, помощники читают вызов через `rt_pr_call`, группа `github`
- **PR:** not open yet

## Steps

- [x] 1.1 Свежий main влит в ветку, четыре файла движка сведены, раскладка пересобрана, все наборы пакета зелёные
- [x] 1.2 Модуль разбора вызова PR для `gh`, `glab`, `az` и инструмента MCP, вход для хуков и помощник оболочки
- [x] 1.3 Классы действия по записи разбора: открытие, снятие черновика, слияние, рецензент, движение карточки
- [>] 2.1 Ярус открытия PR вынесен в свой файл, помощники хука сдачи читают вызов через `rt_pr_call`, прежние наборы хуков сдачи зелёные
- [ ] 2.2 Инструмент MCP проверяется как вызов `az`, слияние, черновик, обход и автозавершение на Azure
- [ ] 2.3 Заголовок без номера, одна карточка с номером ветки, связь после открытия, `gh` в дереве Azure, проверка перед отправкой, экзамен
- [ ] 2.4 Отказы папки задачи на `az` и MCP: открытие, снятие черновика, слияние, коммит с файлом папки
- [ ] 2.5 Пробы таблицы решений совпадают с ответом хуков и со снимком до правки
- [ ] 3.1 Профиль дерева: `release`, поля Azure блока `flow`, отказ `gitlab` и полей Azure на GitHub, состояния типа с версией `6.0`
- [ ] 3.2 Помощник очереди Azure: задача, PR, влитые, конфликтующие, движение карточки по слову движения
- [ ] 3.3 Заведение задачи на Azure Boards командой пакета
- [ ] 4.1 Запуски головы через `az pipelines runs list`, удержание хода и его ходы на `az`
- [ ] 4.2 Ни хук, ни проверка, ни умолчание не зовут `gh` в дереве Azure, повтор запуска узнаёт `az`
- [ ] 4.3 Прежние наборы движка, удержания CI и повтора зелёные
- [ ] 5.1 Пометка «молчит на этом хостинге», раскладка в дереве Azure без `skip`, вложенная папка задачи
- [ ] 5.2 Тексты Azure: заголовок и тело PR, база PR, очередь без эпиков
- [ ] 5.3 Прежние наборы раскладки пакета зелёные
- [ ] 6.1 Образец дерева Azure проходит сдачу по пути `az` и по пути MCP
- [ ] 6.2 Соглашение влито в спеку профиля дерева, каждый сценарий назван тестом, `CONFIG.md` называет поля Azure
- [ ] 6.3 Разложенные копии дерева совпадают с пакетом

## Decisions along the way

## Sessions

### 03.12.2026

- Разведка по 40 файлам пакета: хуки сдачи не читают хостинг, флаги PR разбираются в форме `gh`,
  помощник очереди и запуски CI есть только под GitHub.
- Сессия дерева-потребителя ответила на четыре из пяти вопросов плана эпика и на вопросы о PR, CI и
  движении карточки; ответы в разборе. Пятый — покрытие её переопределений сценариями RT-3870 —
  сверяется после выпуска: опись её шести файлов и чем каждый заменён записана в план.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools/.claude/worktrees/RT-3871
**Branch:** RT-3871-azure-delivery

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 1 of 6 — свежий main и разбор вызова PR
- **Next step:** шаг 1.1 — влить `origin/main`, свести `flow.js`, `flow.md`, `measure/design.mjs`,
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3871-azure-delivery/progress.md`; the plan lies next to it.

### Uncommitted

```
M  .claude/agents/business-analyst.md
M  .claude/agents/cargo-writer.md
M  .claude/agents/conscience.md
M  .claude/agents/goal-critic.md
M  .claude/agents/product-strategist.md
M  .claude/agents/project-manager.md
M  .claude/agents/prose-editor.md
M  .claude/agents/qa-engineer.md
M  .claude/agents/rules-reviewer.md
M  .claude/agents/shame.md
M  .claude/agents/skill-curator.md
M  .claude/agents/spec-critic.md
M  .claude/agents/spec-writer.md
M  .claude/agents/strict-teacher.md
M  .claude/commands/feedback.md
UU .claude/commands/next-session.md
UU .claude/commands/night.md
M  .claude/commands/skill-curator.md
M  .claude/hooks/answers.sh
M  .claude/hooks/ask-judge.md
```

### Commits over the main branch

```
edbd2e032 docs(rt:agent-kit): прогресс RT-3871 повторяет шаги одобренного плана (RT-3871)
f58aee9f0 docs(rt:agent-kit): план RT-3871 — сдача на Azure DevOps (RT-3871)
307c8a0bf docs(rt:agent-kit): соглашение о сдаче на Azure DevOps (RT-3871)
d2a9c051a docs(rt:agent-kit): разбор RT-3871 — сдача на Azure DevOps (RT-3871)
04e84b060 [RT-3870] Пакет правил: папка задачи живёт только в рабочей копии по полю flow.taskFolder (#3895)
8b471ee93 test(rt:agent-kit): наборы папки в рабочей копии читают вывод без цвета (RT-3870)
88850fa4d fix(rt:agent-kit): тексты и хук отметок в пределах длины после ревью (RT-3870)
6abadb833 docs(rt:agent-kit): папка задачи RT-3870 разобрана в архив (RT-3870)
61c25e736 fix(rt:agent-kit): папка в рабочей копии после второго круга ревью (RT-3870)
f99461906 fix(rt:agent-kit): папка в рабочей копии после первого круга ревью (RT-3870)
363e4ecb2 docs(rt:agent-kit): спека таблицы решений называет факты папки в рабочей копии (RT-3870)
4e3fe67be docs(rt:agent-kit): решения по ходу о бюджете и связях RT-3870 (RT-3870)
098bb37b5 feat(rt:agent-kit): образец дерева с папкой в рабочей копии и соглашение в спеке (RT-3870)
bcbef0439 docs(rt:agent-kit): тексты пакета называют дерево с папкой в рабочей копии (RT-3870)
2d9eed9da feat(rt:agent-kit): аудит очереди молчит о папке в рабочей копии (RT-3870)
9d6cde441 feat(rt:agent-kit): сдача, отправка и очистка без коммита папки (RT-3870)
d1b7cd27e feat(rt:agent-kit): ход работы и начало сессии без коммита папки (RT-3870)
c85e4c6a5 feat(rt:agent-kit): связи и прогноз по замороженной копии плана (RT-3870)
af1f3aa34 feat(rt:agent-kit): restore и повтор перед PR по замороженной копии (RT-3870)
2b09a75ce feat(rt:agent-kit): шаг и этап по замороженной копии плана (RT-3870)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
