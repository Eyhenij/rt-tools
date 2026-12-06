# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этап-идёт`
- **Stage:** 1 of 2 — сборщик строки на задачу
- **Done:** разбор записан; план прочитан тремя ролями (четыре круга) и одобрен владельцем: «Одобряю план RT-3976»
- **Next step:** 1.1 — набор сценариев и сборщик `tools/changelog-release.mjs`
- **PR:** ещё не открыт

## Steps

The steps of the plan, all of them, with a mark each. Rewritten by every turn that moves the work.

- `[x]` done · `[>]` going on right now · `[ ]` not begun

Exactly one step carries `[>]`. The numbers and the names are copied from the plan and not
reworded: a check matches the two lists, and the turn exit guard counts what is not done yet.

- [x] 1.1 Сценарии сборщика зелёные
- [x] 1.2 Шесть скриптов журнала зовут сборщик
- [x] 1.3 Свёртка блока Unreleased снята
- [x] 1.4 Прежний сборщик снят из зависимостей
- [x] 1.5 Шесть workflow публикации дают сборщику токен хоста
- [x] 1.6 На истории 0.45.1…0.46.0 ровно девять ключей задач
- [x] 1.7 Задача с влитой главной получает строку, эпик — нет
- [x] 1.8 Заголовок раздела читают метрика и деление журнала
- [x] 1.9 Заголовок с хоста, а не тема слияния
- [x] 2.1 Справка поставки без блока Unreleased
- [x] 2.2 Спутники правил и сбор контекста не говорят о прежнем журнале
- [x] 2.3 Сценарии сборщика в спеке

## Decisions along the way

- Три сценария сборщика довели `docs/specs/agent-kit/checks/scenarios.md` до 530 строк при пределе 500, а
  проверка длины велит делить, а не вносить файл в список. Журнал выпуска уходит в свою подспеку
  `checks/release-journal/` вместе с прежним сценарием деления журнала SC-AK-680 — так же была заведена
  подспека `push-gate-hooks`, когда файл сценариев проверки отправки встал на пределе.
- **Проверка шага 2.3 заменена:** `grep -cE '^### SC-AK-(680|228[234]) ' docs/specs/agent-kit/checks/release-journal/scenarios.md` → = 4
- **Файл добавлен:** `docs/specs/agent-kit/checks/release-journal/spec.md` — правила журнала выпуска: строка на задачу, заголовок PR, что строки не даёт, ⚠, отказ хоста, вид заголовка, деление
- **Файл добавлен:** `docs/specs/agent-kit/checks/release-journal/scenarios.md` — SC-AK-680 перенесён из сценариев проверок, SC-AK-2282…SC-AK-2284
- **Файл добавлен:** `docs/specs/agent-kit/checks/release-journal/implementation.md` — привязка правил к `tools/changelog-release.mjs` и `tools/changelog-split.mjs`

## Sessions

### 2026-12-06

- RT-3972 влита владельцем (PR #3973). На вопрос о журнале владелец ответил: «почему под одно задачей куча
  строк изменений?», в окне — «Да, строка на задачу». Задача #3976 заведена вне эпика, строка назначения копии
  переписана его словами
- Чтение плана ролями: v1 и v2 — блокеры (знак поломки, эпик по форме слияния, коммиты подъёма версии, дефис в
  ключах); v3 — блокер qa: токен workflow по умолчанию не читает PR; v4 — права `pull-requests: read` в шести
  workflow, три роли ok. Окно владельца: «Одобряю план RT-3976»

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-3976-changelog-line-per-task

### Where we stand at the minute of the compaction

- **State:** `задача-взята`
- **Stage:** 0 of 2 — план записан, ждёт чтения ролями и окна владельца
- **Next step:** чтение плана ролями, окно одобрения
- **PR:** ещё не открыт

The progress in full — `docs/tasks/RT-3976-changelog-line-per-task/progress.md`; the plan lies next to it.

### Uncommitted

```
none
```

### Commits over the main branch

```
c0103cec4 docs: план RT-3976 — раздел выпуска собирается строкой на влитую задачу (RT-3976)
64842ec94 docs: разбор RT-3976 — журнал изменений пакета пишет строку на каждый коммит, а не на задачу (RT-3976)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
