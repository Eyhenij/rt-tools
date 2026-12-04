# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этап-идёт`
- **Stage:** 2 of 5 — отпечаток, гейт и команды
- **Done:** этап 1: план одобрен, метка записана; план виден целиком, роли в режиме плана запускают
  команды; спека `plan-read` с SC-AK-2124…2143; ветка эпика с главной отправлена и влита в ветку задачи
- **Next step:** 2.1 — `plan-text.mjs:effectivePlan`
- **PR:** not open yet

## Steps

The steps of the plan, all of them, with a mark each. Rewritten by every turn that moves the work.

- `[x]` done · `[>]` going on right now · `[ ]` not begun

- [x] 1.1 Ответ владельца о показе плана и измерение команд роли в режиме плана записаны
- [x] 1.2 Инварианты в подпапке спеки
- [x] 1.3 Привязки, правка спеки `flow-script` и строка хука
- [x] 1.4 Ветка эпика с коммитом плана эпика отправлена из этой рабочей копии, а ветка задачи несёт его текст
- [x] 2.1 Отпечаток действующего плана
- [x] 2.2 Гейт
- [x] 2.3 Каноническое чтение
- [x] 2.4 Канонический запуск без записей
- [x] 2.5 Роли пути
- [x] 2.6 Команда для хука окна
- [x] 2.7 Метка с отпечатком у плана RT-3887: `plan-red` исходника отказал первому одобрению за отсутствие вызовов ролей, роли запустили `plan-read`/`plan-run` исходника пакета, окно точной формы, `plan-red` исходника
- [x] 3.1 Хук окна и выхода
- [x] 3.2 Строка таблицы решений
- [x] 3.3 Набор гейта
- [x] 3.4 Мера событий знает хук
- [x] 3.5 Повтор дня с записями ролей
- [x] 3.6 Новые пути защищены
- [x] 3.7 Судья окна: точная форма и три роли
- [x] 4.1 `qa-engineer` запускает `plan-run`
- [x] 4.2 `goal-critic` читает разбор каноническим чтением
- [x] 4.3 `product-strategist` читает план каноническим чтением
- [x] 4.4 Образец петли: окно и три роли
- [x] 5.1 Хук разложен
- [x] 5.2 Журнал изменений
- [x] 5.3 Живая пара (локальная): перед шагом роли пути запускают `plan-read` и `plan-run` на плане задачи
- [x] 5.4 База меры (локальная)

## Decisions along the way

- **Измерение до кода:** preview — «Вижу план целиком» (ответ владельца в окне одобрения 03.12.2026; план
  был показан целиком в превью прошлых окон и в чате). Affected stage of the plan: 1.
- **Измерение до кода:** режим плана — роли, запущенные в режиме плана этой сессии (строки 1007–1009 записи
  `5dbaa221…`: `qa-engineer`, `product-strategist`, `goal-critic`), выполнили 4 вызова Bash, отказов 0: роли
  в режиме плана команды запускают, выход из режима плана держится доказательствами ролей, а не указателем.
  Affected stage of the plan: 1.
- **Роли ревью этой задачи — три экземпляра, запущенные один раз** (`product-strategist`, `qa-engineer`,
  `goal-critic`); дальше ревью идёт им через продолжение разговора — запрет владельца 03.12.2026 на свежие
  роли. Affected stage of the plan: все.
- **Сверка кода с одобренным планом вынесена в RT-3898** того же выпуска по ревью 03.12.2026. Affected stage
  of the plan: все.
- **Превышение бюджета `projects/agent-kit/assets/checks/flow-plan.mjs`:** 375 → 442 строки, плюс 67 вместо
  плюс 60. `plan-red` проверяет доказательства ролей и окно точной формы на месте, а `planAskInput` собирает
  вход хука рядом с `pathRoles`. Affected stage of the plan: 2.
- **Отказ от `projects/agent-kit/assets/task-flow/source/records.mjs:holdsRole` и `records.mjs:roleReads`:**
  записи ролей держит путь в `task-flow-script.mjs:GUARD_SETTINGS`, читает их `session.mjs:roleRecords`.
  Третий символ повторил бы обе работы. Affected stage of the plan: 2.
- **Отказ от SC-AK-2124 и SC-AK-2143 в `projects/agent-kit/tests/owner-waits-replay.test.sh`:** набор
  несёт SC-AK-2142 из диапазона строки Input, а мера читает только концы диапазона. Affected stage of the plan: 3.
- **Превышение бюджета `docs/specs/agent-kit/turn-guards/plan-read/scenarios.md`:** 163 строки вместо 160.
  Строки покрытия SC-AK-2138 и SC-AK-2143 называют, что проверяется рукой. Affected stage of the plan: 3.
- **Превышение числа новых файлов кода:** 7 вместо 6. Седьмой — набор `projects/agent-kit/tests/plan-proof.test.sh`,
  бюджет плана его не посчитал. Affected stage of the plan: 3.
- **Превышение связей `projects/agent-kit/assets/hooks/plan-ask-guard.sh`:** outgoing 0 → 4. Хук подключает
  `utf8.sh`, `hook-input.sh`, `time-limit.sh` и `decide.sh`, как соседние хуки; план числа для хука не называл.
  Affected stage of the plan: 3.
- **Отказ от правки `docs/specs/agent-kit/decision-table/scenarios.md`, `projects/agent-kit/assets/checks/flow-guard-run.mjs`
  и `projects/agent-kit/tests/flow-approval.test.sh`:** соседние хуки сценариев в таблице решений не держат, строку
  проверяет её собственная проба. Записи ролей защищает путь в `task-flow-script.mjs:GUARD_SETTINGS`, а
  `flow-approval.test.sh` зелёный без правки: случаи метки с отпечатком несёт `plan-proof.test.sh`.
  Affected stage of the plan: 3.
- **Отказ от прохода окна одобрения на ветке без плана в `projects/agent-kit/assets/checks/plan-commands.mjs:planAsk`:**
  окно о плане отказывается со словами «nothing to approve», как велит разбор, только на ветке с ключом задачи
  без `plan.md`, которую не называет строка `**Ветка эпика:**` ни одного плана в `docs/plans/`. Ветка эпика и
  главная остаются судье вопросов до RT-3898. Это находка второго круга ревью. Affected stage of the plan: 2.
- **Отказ от отпечатка без текстов коммитов в `projects/agent-kit/assets/task-flow/source/plan-text.mjs:planOf`:**
  тексты своих коммитов после коммита плана возвращаются в действующий план. `check-coupling.mjs` снимает рост
  связей по ним, а правка первого круга вывела их из отпечатка. Affected stage of the plan: 2.
- **Отказ от номера выпуска 0.44.0 в признаке вехи G:** 0.44.0 вышел 04.12.2026 с работой RT-3897. Работа
  RT-3887 и RT-3898 уходит в 0.45.0, и признак G читается с номером 0.45.0. Форма плана оставлена словом
  владельца 04.12.2026: «Оставить как есть». Affected stage of the plan: все.

<!-- «Цена» and «Отменено» are written before the set: `npm run task:archive` refuses without them. -->

- **Цена:** <what was paid for the decision and how it came out>
- **Отменено:** <each decision of the grill or of the progress the work cancelled and what replaced it, or «нет»>

## Круги ревью

### Первый круг — 04.12.2026, путь полный, коммит `6c5345295`

Исправлено, серьёзных находок 5:

- `plan-ask-guard.sh` не вызывался диспетчером: строка объявления через пробел (`product-strategist`).
- Выход из режима плана с указателем проходил без ролей (`goal-critic`, `qa-engineer`).
- На ветке с меткой правленный после коммита `plan.md` не отказывал окнам (`goal-critic`).
- В список старых меток шли метки после непрочитанных окон (`goal-critic`).
- Заголовок коммита сдвигал отпечаток плана (`qa-engineer`).
- Мелочь: `dirty` в выводе проверки шага давал ложный отказ (`qa-engineer`).
- Набор `task-flow-script.test.sh` покраснел на ветке: подставные метки судил список настоящей копии.

Не исправлено, с причиной:

- Признак вехи G не ловит форму строки хука: план после коммита не правится, вызов через диспетчер держит
  `plan-proof.test.sh`.
- Прогон `plan-run` дольше 180 с хост уводит в фон и доказательством не считает: это отказ, а не пропуск.
  Прогон этого плана укладывается.
- Подмена скрипта `task-flow-script.mjs` своим — умышленная подделка, спека выносит её за границу.
- Окно о плане на ветке без плана проходит: одобрять нечего, `plan-red` метки не даст.
- Без `jq` хук молчит, как все хуки пакета: `jq` — условие установки.
- Запись роли не связана с вызовом `Agent` по `toolUseId`: записи под `subagents/` защищены от записи.

## Sessions

### 03.12.2026

- план прошёл 23 круга ролей (169 свежих запусков) и разделение на RT-3887 и RT-3898; одобрен владельцем
- цена кругов остановила владельца; запрет на свежие роли записан, задача хука — RT-3897 в отдельном эпике

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-3887-plan-roles-after-last-write

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 2 of 5 — отпечаток, гейт и команды
- **Next step:** 2.1 — `plan-text.mjs:effectivePlan`
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3887-plan-roles-after-last-write/progress.md`; the plan lies next to it.

### Uncommitted

```
 M ../../../../../docs/tasks/RT-3887-plan-roles-after-last-write/progress.md
?? ../../checks/plan-proof.mjs
```

### Commits over the main branch

```
79d5d3e3b feat(rt:agent-kit): отпечаток действующего плана — plan-text.mjs, шаблоны пересмотра в одном месте (RT-3887)
72e50b591 docs: ход RT-3887 — этап 1 закрыт: спека plan-read, ветка эпика отправлена (RT-3887)
48d0b574c Merge branch 'RT-3886-plan-approval-after-review' into RT-3887-plan-roles-after-last-write
0bfa68c1f Merge remote-tracking branch 'origin/main' into RT-3886-plan-approval-after-review
3ab094f8c docs(rt:agent-kit): спека plan-read — отпечаток плана, чтение ролями, окно и метка; SC-AK-2124…2143 (RT-3887)
99288d4d1 docs: ход RT-3887 — план одобрен, метка записана, шаг 1.1: план виден целиком, роли в режиме плана запускают команды (RT-3887)
9b2350557 docs(rt:agent-kit): разбор и план RT-3887 — отпечаток плана, чтение ролями, сверка файлов ветки (RT-3887)
5b43c127a docs: план эпика RT-3886 — RT-3897 вынесена в отдельный эпик (RT-3886)
e9cbe0cab docs: план эпика RT-3886 — RT-3898 в составе до выпуска: проверка кода по одобренному плану вынесена из RT-3887 (RT-3886)
005a7adef docs: план эпика RT-3886 — RT-3897 сразу после RT-3887: роль ревью запускается в задаче один раз (RT-3886)
c6ef47201 docs: план эпика RT-3886 — код только по одобренному плану, сверка итога ролью, RT-3891 снята (RT-3886)
c0576f235 docs: план эпика RT-3886 заполнен — точки, состав из RT-3887 и выпуска (RT-3886)
a1ee5e8bc docs: эпик RT-3886 — одобрение плана только после чтения ролями его последней записи (RT-3886)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
