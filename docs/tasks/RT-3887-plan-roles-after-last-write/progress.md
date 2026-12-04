# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `разбор-кончился`
- **Stage:** 5 of 5 — все этапы закрыты, два круга ревью закрыты
- **Done:** гейт плана, хук окна и выхода, роли и петля, раскладка и мера; план одобрен владельцем
  04.12.2026 на отпечатке 724dc08d; ветка эпика с планом на 0.45.0 отправлена
- **Next step:** разобрать папку задачи командой `npm run task:archive`, затем набор перед отправкой и PR
  в ветку эпика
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
- **Отказ от номера выпуска 0.44.0 в вехе G и в пункте «Не выпускает пакет»:** 0.44.0 вышел 04.12.2026 с
  работой RT-3897. Измерено `npm pack @rt-tools/agent-kit@0.44.0`: `hooks/role-once-guard.sh` в нём есть,
  `hooks/plan-ask-guard.sh`, `checks/plan-proof.mjs` и `task-flow/source/plan-text.mjs` нет. Работа RT-3887 и
  RT-3898 уходит в 0.45.0, его запускает владелец. Признак вехи G: `cd "$(mktemp -d)" && npm pack
  @rt-tools/agent-kit@0.45.0 >/dev/null && tar -xzf rt-tools-agent-kit-0.45.0.tgz && cd package/assets &&
  grep -qE '^# rt-hook: PreToolUse .*AskUserQuestion.*ExitPlanMode' hooks/plan-ask-guard.sh && for f in
  task-flow/source/plan-text.mjs checks/plan-proof.mjs checks/plan-run.mjs checks/plan-commands.mjs; do test -f
  "$f" || exit 1; done` → exit 0. Affected stage of the plan: все.
- **Отказ от тела плана там, где его пункт отменён или превышен строкой этого раздела:** тело читается вместе
  с этим списком, и при расхождении прав пункт списка. Бюджет этапа 2 измерен 04.12.2026 по его же команде
  `wc -l`: вне бюджета только `flow-plan.mjs`, 441 строка, строка о нём выше. Affected stage of the plan: все.

<!-- «Цена» and «Отменено» are written before the set: `npm run task:archive` refuses without them. -->

- **Цена:** план прошёл 23 круга ролей 03.12.2026 и ещё пять окон одобрения 04.12.2026. Владелец оценил
  форму плана на 5/10: тело и список поправок расходятся, а тело после коммита правила не дают править.
  Список поправок в конце плана держит действующий текст, и роли читают его целиком.
- **Отменено:** вывод текстов коммитов из отпечатка, сделанный в первом круге: тексты возвращены, кроме
  коммита разбора папки. Проход окна о плане на ветке задачи без плана: теперь окно получает ответ
  «nothing to approve».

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

### Второй круг — 04.12.2026, по риску, коммит `6c8db1d9c`

Исправлено, серьёзных находок 2:

- Окно о плане на ветке задачи без плана проходило (`product-strategist`): теперь ответ «nothing to
  approve», ветку эпика и главную по-прежнему судит модель до RT-3898. Случаи SC-AK-2131.
- Отпечаток не видел текстов своих коммитов, хотя проверка связей снимает рост по ним (`qa-engineer`):
  тексты возвращены, коммит разбора папки пропускается. Случаи SC-AK-2136.
- Журнал пакета называет, что незаконченные задачи с прежней меткой без чтения ролями теряют одобрение.

Не исправлено, с причиной:

- Любой абзац коммита со словом пересмотра входит в отпечаток шире, чем снимает проверка связей: так
  строже, а слова пересмотра пишутся только в ходе работы (`qa-engineer`).
- Строгий список старых меток оставлен: метка, чьё окно прошло без чтения ролями, держать не должна.

### Итог против слов владельца — 04.12.2026

`goal-critic` по разбору и диффу ветки: окно задачи, выход из режима плана, метка и пересмотр по ходу
работы держатся. Окно с планом в `preview` на главной, на ветке эпика и на ветке без ключа задачи проходит
(`plan-commands.mjs:157`). Одобренный план оставляет эти ветки судье до RT-3898, поэтому здесь не
исправлено. Задача RT-3898 должна назвать окна этих веток явно: её строка в плане эпика говорит о коде.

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
none
```

### Commits over the main branch

```
686882542 docs: ход RT-3887 — выпуск 0.45.0 записан, спека plan-read называет тексты коммитов в отпечатке и ветку эпика вне охвата (RT-3887)
9a42df9db Merge branch 'RT-3886-plan-approval-after-review' into RT-3887-plan-roles-after-last-write
93d3ece2d Merge remote-tracking branch 'origin/main' into RT-3886-plan-approval-after-review
8dfe2a45e docs: ход RT-3887 — отказ окну без плана не трогает ветку эпика (RT-3887)
74088dfb1 docs: ход RT-3887 — две находки второго круга ревью записаны в план строками решений (RT-3887)
3e36a0a38 docs: ход RT-3887 — итог первого круга ревью записан (RT-3887)
6c5345295 fix(rt:agent-kit): хук плана вызывается диспетчером, выход по доказательствам — после первого круга ревью (RT-3887)
0e54f4147 docs: ход RT-3887 — три пути следа коду не понадобились, решение записано (RT-3887)
6ead1514a fix(rt:agent-kit): отпечаток плана читает пункты пересмотра только из раздела решений; qa-engineer запускает plan-run на переднем плане (RT-3887)
8f364e20e refactor(rt:agent-kit): flow-plan берёт гейт через фасад plan-commands; ход RT-3887 — решения по итогу этапов (RT-3887)
1d7074030 docs(rt:agent-kit): привязки спеки plan-read сходятся с кодом (RT-3887)
f06346023 test(rt:agent-kit): живая мера гейта плана — plan-ask-live.sh, база unread 8 of 8 (RT-3887)
8d87bb9e8 chore(rt:agent-kit): гейт плана разложен в дерево, журнал пакета (RT-3887)
ceaf57979 feat(rt:agent-kit): роли читают план и разбор каноническим чтением, образец петли — окно plan-window (RT-3887)
c86f651e9 feat(rt:agent-kit): судья окна знает точную форму и три роли, повтор дня с чтением ролей, мера знает хук (RT-3887)
260488e59 feat(rt:agent-kit): набор гейта плана, защита новых путей, лёгкий путь только по команде главной (RT-3887)
8c3b00507 feat(rt:agent-kit): хук plan-ask-guard.sh и строка plan_unread в таблице решений (RT-3887)
6af1299ea fix(rt:agent-kit): plan-red берёт форму окна из вызова, хост не хранит превью в ответе; шаг 2.7 — метка с отпечатком (RT-3887)
17dc4cd4e fix(rt:agent-kit): гейт плана засчитывает последний ход роли, а не первый (RT-3887)
c90b6095b fix(rt:agent-kit): plan-run сверяет только метки шагов и одобрения, не журналы хуков (RT-3887)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
