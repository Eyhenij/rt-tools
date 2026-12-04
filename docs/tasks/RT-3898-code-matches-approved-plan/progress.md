# Progress

## Where we stand

- **State:** `этапы-кончились`
- **Stage:** 4 of 4 — живая проверка
- **Done:** все шаги этапов 1–4, два круга ревью; наборы `plan-drift` 48 из 48, `plan-proof` 66 из 66.
- **Next step:** запись архива, набор перед отправкой, запрос в ветку эпика.
- **PR:** not open yet

## Steps

- [x] 1.1 Сценарии SC-AK-2154…SC-AK-2167 в описании `plan-read`
- [x] 1.2 Набор `plan-drift.test.sh` с этими случаями, красный на пустом решении
- [x] 1.3 `plan-drift.mjs:driftFault`, строка «Файл добавлен» в `plan-text.mjs` и команда `plan-drift-call`
- [x] 2.1 Команда `plan-diff-read` и решение `diffProofFault`, случаи SC-AK-2168 и SC-AK-2169
- [x] 2.2 Тело `qa-engineer` называет `plan-diff-read` и строку `PLAN-DIFF`
- [x] 3.1 `plan-epic.mjs:epicPlanOf`, окна о плане в `planAsk` и метка в `runPlanRed`, случаи SC-AK-2170…SC-AK-2172
- [x] 3.2 Хук `plan-drift-stop.sh`, его строки в таблице решений, мера событий на 32 и строка `plan-drift-call --push` набора, случай SC-AK-2173
- [x] 3.3 Установка файлов из пакета и журнал пакета
- [x] 4.1 Ветка RT-3887 по её плану даёт отказ с именами файлов вне следа; число — в ход работы как база меры
- [x] 4.2 Эта ветка по своему плану проходит

## Decisions along the way

- **Круги чтения плана.** Первый круг — 9 блокеров, второй — 4, все узкие; закрыты сужением: задачи, влитые до
  хука, — история. Правка о таблице решений прочитана тремя ролями без нового круга. Affected stage of the plan: 3.
- **Превышение связей хука.** `projects/agent-kit/assets/hooks/plan-drift-stop.sh` outgoing 0 → 4: хук зовёт
  движок, решение о файлах, план эпика и общий вызов таблицы решений, а строка Coupling плана хук не назвала.
  Affected stage of the plan: 3.
- **Отказ от полного ряда в наборе окна.** Набор `projects/agent-kit/tests/plan-proof.test.sh` несёт только
  SC-AK-2170…SC-AK-2172: случаи SC-AK-2154…SC-AK-2169 и SC-AK-2173 судят файлы ветки и лежат в наборе
  `projects/agent-kit/tests/plan-drift.test.sh` рядом со своим решением. Affected stage of the plan: 3.
- **Отказ от чтения «документа» как любого `.md`.** Документы — только служебные каталоги, как в разборе RT-3887:
  `docs/tasks/`, `docs/archive/`, `docs/plans/`, предложения, разборы инцидентов, назначения. Любой другой файл,
  `.md` тоже, на ветке без плана отказан, а на ветке с планом требует держащейся метки и строки `PLAN-DIFF`.
  Место — `projects/agent-kit/assets/checks/plan-drift.mjs:documentOf`, случай — в `plan-drift.test.sh`. Affected stage of the plan: 1.
- **Отказ от голого плана на ветке эпика.** Ветка эпика судит влитую задачу по её действующему плану: план коммита
  плана и строки «Файл добавлен» последнего `progress.md` со стороны задачи. Место —
  `projects/agent-kit/assets/checks/plan-drift.mjs:epicFault`, случай — в `plan-drift.test.sh`. Affected stage of the plan: 1.
- **Отказ от строк Modules и Dependencies о чистом решении.** `driftFault` читает git и файлы дерева сам, через
  корень из контекста: подставной git в каждый вызов удвоил бы код. `plan-drift.mjs` берёт `plan-text.mjs` и
  `git.mjs`, а не `plan-proof.mjs`: строки `DIFF-SHA256` и `PLAN-DIFF` иной формы, чем `readProof`. Связи
  `projects/agent-kit/assets/checks/plan-drift.mjs` outgoing 0 → 2, превышение не нужно. Affected stage of the plan: 1.
- **Бюджет читает и превышения хода работы.** Рост «plus N» считается от прежнего числа строк без потери
  последней, а пункт превышения с путём и числом поднимает бюджет файла. Место —
  `projects/agent-kit/assets/checks/plan-drift.mjs:budgetsOf`, случай SC-AK-2162. Affected stage of the plan: 1.
- **Проверка шага 1.2 заменена:** `bash projects/agent-kit/tests/plan-drift.test.sh` → exit 0
  Шаг 1.2 ждал красный набор до кода, а перемер шагов перед запросом идёт по готовому коду: такой шаг не сходится
  никогда. Красный набор на пустом решении записан в истории коммитом `cf1d8c482`. Affected stage of the plan: 1.
- **Файл добавлен:** `projects/agent-kit/assets/checks/flow-step.mjs` — перемер шагов перед запросом брал ход работы
  таким, каким он был при отметке шага, без строк решений, записанных позже. Шаг 4.2 проверяет метку одобрения,
  и на такой версии отпечаток плана другой: шаг не сходится никогда. `progressOfStep` берёт разделы решений
  последней версии через `plan-text.mjs:withDecisions`. Affected stage of the plan: 4.
- **Цена:** два круга ревью и четыре чтения плана ролями после одобрения. Владелец одобрял план трижды: решения
  первого круга сменили отпечаток, и проверка этой же задачи потребовала нового окна; замена проверки шага 1.2
  потребовала ещё одного.
- **Отменено:** ни один шаг плана не снят. Поздние находки второго круга названы в записи сессии для
  отдельной задачи.

## Sessions

### 04.12.2026

- Разбор и план RT-3898; база меры — 22 из 56 файлов запроса RT-3887 вне её следа по точному пути.
- Живая проверка 4.1: `plan-drift-call --branch RT-3887-plan-roles-after-last-write` — отказ, 10 файлов. Из них
  5 вне следа: `.prettierignore`, два файла сценариев, `hooks-map-timeout.spec.ts`, `task-flow-script-steps.test.sh`.
  Ещё 5 — правки внутри слияния в копиях из пакета. Сверх того 5 превышений Budget. Копии из пакета по
  ресурсу и документы следа сняли 12 из 22 файлов базы.
- Живая проверка 4.2: эта ветка по своему плану — `{"refuse":false}`.
- Первый круг ревью: роль цели — 2 блокера, `qa-engineer` — 2 блокера бюджета и расхождение со строками Modules.
  Всё закрыто четырьмя решениями хода работы, новым одобрением владельца (отпечаток `374abb69`) и коммитом
  исправлений. После правки бюджета ложные отказы по бюджету на ветке RT-3887 ушли: было 5, стало 0.
- Второй круг ревью: роль цели — `ok`; `qa-engineer` — `PLAN-DIFF 8dd98d41… 374abb69… match`, набор 48 из 48.
- Не сделано здесь, отдельной задачей: в `budgetsOf` число под стрелкой в пункте о связях без слова outgoing
  читается как бюджет строк; пустые строки в конце файла базы не входят в счёт «plus N»; `epicFault` берёт
  папку задач из кода, а не из `tasksDir`; у случая RT-24 нет двойника без строки «Файл добавлен». Каталог
  записей сессий в `task-flow-script.mjs` и `records.mjs:encodeCopy` считают имя по-разному. Первые три
  только ужесточают проверку или касаются дерева с другой папкой задач.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-3898-code-matches-approved-plan

### Where we stand at the minute of the compaction

- **State:** `этапы-кончились`
- **Stage:** 4 of 4 — живая проверка
- **Next step:** запись архива, набор перед отправкой, запрос в ветку эпика.
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3898-code-matches-approved-plan/progress.md`; the plan lies next to it.

### Uncommitted

```
none
```

### Commits over the main branch

```
de46ccc85 docs: ход RT-3898 — проверка шага 1.2 заменена: перемер перед запросом идёт по готовому коду (RT-3898)
1edf0933c Revert "docs: папка RT-3898 разобрана в запись архива (RT-3898)"
0d56e96f1 test(rt:agent-kit): случай старой сверки печатает код строкой — набор зелёный и под цветным выводом (RT-3898)
ccda99f8b docs(rt:agent-kit): описание plan-read — пути-примеры словами, хук привязан к месту отказа (RT-3898)
93f98bdf3 docs: папка RT-3898 разобрана в запись архива (RT-3898)
5ad80843e docs: ход RT-3898 — снятого из плана нет (RT-3898)
2e1ca2107 docs: ход RT-3898 — цена работы названа (RT-3898)
e1ebabc50 docs: ход RT-3898 — второй круг ревью записан, поздние находки названы для отдельной задачи (RT-3898)
245d7cc56 fix(rt:agent-kit): проверка ветки по плану после первого круга ревью (RT-3898)
1c406bf01 docs: ход RT-3898 — документ, план задачи на ветке эпика и связи решения после первого круга ревью (RT-3898)
f4e585557 docs: ход RT-3898 — превышение связей хука и отказ от полного ряда в наборе окна (RT-3898)
aa0598967 docs: ход RT-3898 — этапы закрыты, живая проверка на ветке RT-3887 записана (RT-3898)
9c01428ec chore(rt:agent-kit): установка проверки ветки по плану и журнал пакета (RT-3898)
7189ba8f7 feat(rt:agent-kit): plan-drift-stop — конец хода и отправка судят файлы ветки по одобренному плану (RT-3898)
e8e712773 feat(rt:agent-kit): план эпика — окно на главной отказано, на ветке эпика судит движок, plan-red пишет метку (RT-3898)
0d30f782f feat(rt:agent-kit): plan-diff-read — роль qa-engineer сверяет итог ветки с планом до отправки (RT-3898)
fdcd53d34 feat(rt:agent-kit): plan-drift-call — файлы ветки вне одобренного плана отказаны (RT-3898)
cf1d8c482 test(rt:agent-kit): набор plan-drift — файлы ветки у одобренного плана, красный до решения (RT-3898)
0374f7e2e docs(rt:agent-kit): сценарии SC-AK-2154…2167 — файлы ветки у одобренного плана (RT-3898)
53986ac5f docs: ход RT-3898 — шаги плана и круги чтения ролями (RT-3898)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
