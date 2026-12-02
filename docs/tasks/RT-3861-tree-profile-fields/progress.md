# Progress

## Where we stand

- **State:** `этапы-кончились`
- **Stage:** 4 of 4 — Тексты и раскладка
- **Done:** все шаги; соглашение слито в `docs/specs/agent-kit/tree-profile/`, пакет разложен в это
  дерево, `agent-kit:check` и `check-specs` зелёные; живая проверка ниже
- **Next step:** путь ревью по `tools/review-path.mjs`, круг ревью, набор перед отправкой, разбор папки, PR в ветку эпика

## Live check

Пакет разложен командой `agent-kit sync` во временное дерево другого вида: база `develop`, ветка
`fix/AB-1`, `flow.epics: false`, `variants.host: azure`, `origin` на `dev.azure.com`, подставной `az`.
Переопределений нет, только конфиг. Движок прошёл 13 состояний по порядку:

| Замер | Результат |
| --- | --- |
| раскладка | `sync exit 0`, 79 файлов в `tools/`; 24 ресурса без вида под `azure` названы в `skip` (см. решения) |
| разбор без эпика | `разбор-закрыт (3 of 13)`, `эпик-заведён: met` |
| карточка 1 в `New` / `Active` | `договорённость-записана` / `задача-взята (5 of 13)` |
| `plan-red` на ветке `fix/AB-1` | `the approval mark is written — «Одобряю план AB-1»`, `замысел-записан` |
| `step 1.1` | `ожидалось \`1\` · получено 1 · совпало`, затем `разбор-кончился (9 of 13)` |
| без PR / PR в `develop` с ревьюером | `{"block": …папка-разобрана…}` / `{"release":"the end of the scenario"}` |

Тот же путь закреплён группой `scenario` набора `tree-profile.test.sh`: 12/0, весь набор 74/0.
- **PR:** not open yet

## Steps

- [x] 1.1 Модуль профиля заполняет умолчания и режет ветку по форме, раскладка отказывает на неизвестном значении поля
- [x] 1.2 Умолчания хуков берут базу и форму ветки из профиля, папка задачи по форме ветки собирается из шаблона
- [x] 2.1 Источник истории и меры берут базу, номер задачи и отсутствие эпиков из профиля
- [x] 2.2 Одобрение плана, plan-red, гард, счёт записей, прогноз и вызовы ролей читают ключ задачи по форме профиля
- [x] 2.3 Чтения Azure DevOps через подставной `az`
- [x] 2.4 Образец дерева другого вида проходит сценарий целиком, прежние наборы движка зелёные
- [x] 3.1 Хуки эпика молчат без эпиков, запись передачи и проверка готовности берут базу профиля
- [x] 3.2 Наборы затронутых хуков зелёные
- [x] 4.1 README пакета описывает блок `flow` и каждое его поле
- [x] 4.2 Разложенные копии этого дерева совпадают с пакетом, описания поведения проходят проверку

## Decisions along the way

- **Задача ведётся в своей рабочей копии `.claude/worktrees/RT-3861`.** Рядом работают другие сессии,
  главную копию не трогаю. Affected stage of the plan: нет.
- **Объём разделён на эпик RT-3869 из трёх задач по слову владельца «Эпик из трёх задач».** Первый
  проход ролей показал, что папка в рабочей копии и сдача на Azure — отдельные части. RT-3861 стала
  первой задачей эпика, её ветка переставлена на ветку эпика до первой отправки. Affected stage of the
  plan: все, план переписан до одобрения.
- **Правка ожидаемого строки проверки снята.** `product-strategist` показал: ожидаемое в обратных
  кавычках — это форма `line`, жалоба отчёта ложная. Affected stage of the plan: 2.
- **`taskOfBranch` переехал в `checks/flow-profile.mjs`.** Номер задачи режут десять мест; таблица форм
  ветки теперь одна. Affected stage of the plan: 1, 2.
- **Проверки 2.4, 3.2 и 4.2 переписаны в коммите плана до метки.** `plan-red` нашёл их зелёными до
  работы: в 2.4 `; echo green` печатал `green` и при красной первой части, 3.2 и 4.2 гоняли только
  прежние наборы. Шаги и их имена не менялись, одобрение засчитано той же меткой. Affected stage of
  the plan: 2, 3, 4.
- **Отказ от правки `projects/agent-kit/assets/hooks/git-guard-delivery-epic.sh`: условия эпика
  снимает `projects/agent-kit/assets/hooks/git-guard-delivery.sh`.** Гард поставки просто не подключает
  файл условий эпика при `epics: false`. Так одна строка снимает все пять условий и назначение копии,
  а не пять ранних выходов. Affected stage of the plan: 3.
- **Отказ от места `projects/agent-kit/assets/checks/flow-ready.mjs:refusal`: база профиля стоит в
  `projects/agent-kit/assets/checks/flow-ready.mjs:unjudged`.** Функции `refusal` в файле нет, базу
  сравнивает `unjudged`. Affected stage of the plan: 3.
- **Ожидание SC-AK-1994 сменено, хотя граница плана обещала прежние ожидания.** Сценарий закреплял
  ограничение: дерево с другой главной веткой не судится, потому что движок читал только `main`. Теперь
  движок читает базу профиля, и такое дерево судится от своей базы. Правка в
  `projects/agent-kit/tests/push-ready.test.sh`, `docs/specs/agent-kit/push-ready/scenarios.md` и
  `docs/specs/agent-kit/push-ready/spec.md`. Affected stage of the plan: 3.
- **Отказ от места `projects/agent-kit/assets/task-flow/measure/epic-text.mjs:taskOfBranch`: функция снята.**
  План так и назвал её — «снят»: номер задачи режет `checks/flow-profile.mjs`, меры берут его через
  `git.taskOf`. Affected stage of the plan: 2.
- **Отказ от места `projects/agent-kit/assets/checks/flow-plan.mjs:planRed`: ключ берёт `runPlanRed`.**
  Функции `planRed` в файле нет, команду `plan-red` ведёт `runPlanRed`, правка стоит в ней. Affected
  stage of the plan: 2.
- **Отказ от места `projects/agent-kit/assets/checks/task-flow-script.mjs:verdictOf`: ключ берёт `runVerdict`.**
  Функции `verdictOf` нет, ключ задачи для вердикта хода режется в `runVerdict`. Affected stage of the
  plan: 2.
- **Превышение `projects/agent-kit/assets/task-flow/source/git.mjs`: плюс 22 при бюджете 20.** Поиск
  модуля профиля по двум путям и запасной разбор ветки без него заняли две строки сверх счёта. Affected
  stage of the plan: 2.
- **Превышение `projects/agent-kit/assets/hooks/task-flow-guard.sh`: плюс 7 при бюджете 3.** Ход для
  вложенной папки описан комментарием, почему родителя делают первым. Affected stage of the plan: 1.
- **Превышение `projects/agent-kit/src/lib/config.ts`: плюс 55 при бюджете 45.** Два перечисления и
  описание каждого поля профиля в комментариях к интерфейсу. Affected stage of the plan: 1.
- **Соглашение слито в спеку до закрытия.** Проверка шага 4.2 требует зелёного `check-specs`, а он не
  видит сценариев под `proposed/`. Соглашение переехало в `docs/specs/agent-kit/tree-profile/` со своими
  сценариями и привязкой, строка добавлена в индекс `docs/specs/agent-kit/spec.md`. Affected stage of the
  plan: 4.
- **Сценарий SC-AK-2079 получил свою группу `scenario`.** Прежний случай под этим номером мерил только
  чтение профиля и переименован в SC-AK-2072. Обещание сценария — прогон движка до конца — проверяет
  группа на дереве без раскладки. Affected stage of the plan: 2.
- **Ресурсы, которые есть только под GitHub, дерево на `azure` пока называет в `skip`.** Их 24: доска,
  заведение задачи, сверка очереди, таблица эпика, шаблон тела PR. Это объём сдачи на Azure DevOps,
  RT-3871, а не профиля. Affected stage of the plan: нет.
- **Имя ресурса `az devops invoke --resource workItemTypeStates` с настоящим `az` не сверено.** В наборе
  стоит подставной клиент. Настоящий вызов проверит потребитель после выпуска, и это строка письма.
  Affected stage of the plan: 2.
- **Превышение `projects/agent-kit/assets/task-flow/source/host-azure.mjs`: 143 строки при бюджете до 120.**
  Первый круг ревью добавил адреса ssh и старую форму, preview-версию API, отказы с пометкой и разбор
  без падения. Affected stage of the plan: 2.
- **Превышение `projects/agent-kit/src/lib/config.ts`: плюс 68 при бюджете 45.** Отказ раскладки для
  `azure` без `"epics": false`; второй круг вынес его в `flowFault`, чтобы аудит дерева читал такой
  конфиг. Affected stage of the plan: 1.
- **Превышение: `projects/agent-kit/assets/checks/action-of.mjs` исходящие 1 → 2.** Второй круг ревью:
  разбор действий берёт форму ветки `type/key-number` из `flow-profile.mjs`, а не держит свою копию
  списка типов. Affected stage of the plan: 3.
- **Отказ от места `projects/agent-kit/assets/checks/flow-forecast.mjs:TASK_BRANCH`: выражение снято.** Второй круг ревью
  заменил выражение функцией `isTaskBranch`: она узнаёт обе формы ветки и проверяется набором
  профиля. Affected stage of the plan: 2.
- **Превышение: `projects/agent-kit/assets/defaults/project.sh` исходящие 3 → 4.** Набор перед
  отправкой отказал по длине: форма ветки (`RT_BRANCH_TYPES` и две функции) вынесена в соседний
  `projects/agent-kit/assets/defaults/branch.sh`, который `project.sh` подключает тем же приёмом, что
  `shell.sh`. Раздел «Конфиг» описания пакета по той же причине вынесен в
  `projects/agent-kit/CONFIG.md`. Affected stage of the plan: 3.
- **Отказ от места `projects/agent-kit/assets/defaults/project.sh:rt_task_branch_ok_default`: функция
  переехала.** Она стоит в соседнем файле умолчаний той же папки целиком, вместе с разбором номера;
  причина — предел длины. Affected stage of the plan: 3.
- **Превышение бюджета новых файлов кода: 4 при бюджете 3, четвёртый — `projects/agent-kit/assets/defaults/branch.sh`.** Новый файл
  умолчаний сверх плана: форма ветки вынесена из `project.sh`, иначе тот выходит за предел длины.
  Affected stage of the plan: 3.
- **Превышение `projects/agent-kit/assets/checks/task-flow-script.mjs`: строка `hosting:` в замере.**
  Отказ настроек хоста раньше читался одним «unknown» без причины. Affected stage of the plan: 2.
- **Превышение `projects/agent-kit/assets/defaults/project.sh`: список типов ветки `RT_BRANCH_TYPES` и
  разбор `null` в `rt_flow_field`.** Оболочка читала поле иначе, чем движок. Affected stage of the plan: 1.

- **Цена:** до RT-3871 дерево на Azure DevOps называет 24 ресурса только под GitHub в ручном `skip`, а
  поле `taskFolder: workcopy` до RT-3870 только принимается; два круга ревью и три повтора набора
  перед отправкой.
- **Отменено:** нет

## Первый круг ревью

Роли `qa-engineer`, `goal-critic`, `product-strategist` читали весь diff ветки. Вердикты: `goal-critic`
— «цель частично достигнута», `product-strategist` — «достигает». Находки сверены с кодом.

| Находка | Решение |
| --- | --- |
| `az devops invoke` без `--api-version`: ресурс состояний есть только в preview | исправлено: `6.0-preview.1`, подставной `az` отказывает без preview |
| ssh-адрес origin не узнаётся, задача не берётся молча | исправлено, плюс старая форма без проекта и битая кодировка |
| отказ настроек хоста виден как «unknown» без причины | исправлено: отказ с пометкой не повторяется, замер печатает `hosting:` |
| `azure` с эпиками застревает на `эпик-заведён` | исправлено: раскладка отказывает и называет `flow.epics` |
| таблица форм ветки не в одном месте, `feature/RT-7` читался по-разному | исправлено: счёт записей и прогноз берут `taskKeyOfBranch`, оболочка и вызовы ролей — тот же список типов |
| типы `feature` и `bugfix` вне списка | исправлено: добавлены в список |
| `flow.base: null` и база с пробелами читались по-разному | исправлено в `profileOf` и `rt_flow_field` |
| отказ конфига выходит стеком | исправлено: одна строка с полем |
| поиск состояния по простому объекту, `pullOf(null)`, ответ `az` не JSON | исправлено: `Object.hasOwn`, фильтр, отказ с текстом |
| экспорты, которые никто не берёт | исправлено: сняты в `flow-profile.mjs` и `host-azure.mjs` |
| случаи набора проверяли текст кода | исправлено: вызовы ролей проверяются по наблюдению; прогноз берёт проверенную `taskKeyOfBranch` |
| README обещал больше, чем код | исправлено: названы ограничения `azure`, `workcopy` и ручной `skip` |
| 24 ресурса только под GitHub, заведение карточки на Azure, `action-of` и проверка конфликта | вне цели RT-3861: строки в плане эпика под RT-3871 |
| папка задачи в рабочей копии | вне цели RT-3861: RT-3870 |
| `flow.epics` строкой `"false"` хуки читают по-разному | списано: раскладка отказывает такому значению, до хуков оно не доходит |
| SC-AK-1994 сменил ожидание | списано: решение записано выше |

Наборы после правок: `tree-profile` 84/0, `task-flow-script` 291/0, `task-flow-script-steps` 69/0,
`real-record` 46/0, `metric-events` 64/0, прочие затронутые — 0 провалов; спеки пакета 617/617, линтер
чистый.

## Второй круг ревью

Второй круг по риску: правки первого круга задели разбор адресов, отказ раскладки и списки типов
ветки в трёх местах. Роли читали весь diff ветки. Находки сверены с кодом.

| Находка | Решение |
| --- | --- |
| спек обещал ветку `fix/RT-7` всем проверкам, а разбор действий и проверка конфликта её не узнавали | исправлено: `action-of.mjs` и `git-guard-delivery-conflict.sh` берут тот же список типов; случаи в наборах профиля и конфликта |
| три копии списка типов ничем не сверены | исправлено: набор профиля сравнивает модуль, умолчания оболочки и вызовы ролей |
| старая форма `dev.azure.com/org/_git/repo`, ssh-адрес вида URL, путь `_optimized` не разбирались | исправлено, случаи в наборе |
| отказ с пометкой без случая в наборе, прогноз без случая | исправлено: счёт вызовов `az` и случай `isTaskBranch` |
| путь конфига дважды в тексте отказа | исправлено |
| отказ `azure` с эпиками ломал аудит дерева | исправлено: отказ перенесён из разбора конфига в начало раскладки, `flowFault` |
| строка `hosting:` в несколько строк | исправлено: только первая строка отказа |
| «не ответил дважды» на пути, где все ответы неизвестны | списано: текст верен для обоих путей, ответ хостинга не получен |
| строка `hosting:` появляется и в дереве на GitHub | списано: строка добавочная и печатается только при отказе |
| признак готовности RT-3871 не записан, ответы потребителя ждут выпуска | исправлено в плане эпика: признак назван, два ответа спрашиваются до выпуска |

Наборы после правок: `tree-profile` 91/0 по семи группам, `git-guard-conflict` 27/0, `task-flow-script` 291/0,
`task-flow-script-steps` 69/0, прогноз 23/0, `record-count` 37/0, `push-ready` 69/0, `guard-epic-base`
59/0, `defaults` 133/0, `real-record` 46/0, `metric-events` 64/0; спеки пакета 618/618, линтер чистый,
`agent-kit:check` сходится.

После второго круга набор перед отправкой отказал по длине семи файлов, а `goal-critic`, читая тело
PR, нашёл пометку `branch_create_bad_name` на каждой ветке `fix/AB-1`. Исправлено: форма ветки
вынесена в `defaults/branch.sh`, раздел «Конфиг» — в `CONFIG.md`, разбор действий не судит регистр
ключа формы `type/key-number`. Наборы: `tree-profile` 93/0, `defaults` 133/0, `flow-step-guard`
138/0, `task-flow-guard` 85/0, `pre-push` 49/0, `tree-push-checks` 47/0; `check-file-size` без
превышений. План эпика получил третий вопрос потребителю и строку о `gitlab` под RT-3871.

Повторный набор перед отправкой отказал на наборах хуков: подставной `git` в `flow-doubles.mjs` и в
двух наборах выхода из хода не знал `taskOf` и `profile`, а случаи меню искали в исходнике движка
выражение, которого там больше нет. Исправлено: замеры эпика берут профиль через `profileOf` с
умолчанием дерева без блока `flow`, подставной `git` получил оба метода, случаи меню берут ключ
функцией профиля. Наборы: `task-key` 15/0, `turn-exit-guard` 477/0, `turn-exit-guard-stop` 184/0,
`cargo-mark-guard` 15/0, `conscience-guard` 24/0, `hooks-silent-pass` 107/0.

## Sessions

### 2026-12-02

- Отчёт сессии потребителя сверен с кодом пакета: шесть жалоб подтверждены, пять — её промахи или
  задумка, жалоба на ожидаемое строки проверки ложная.
- Владелец ответил на шесть вопросов и уточнил три особенности потребителя.
- Заведены эпик RT-3869 и задачи RT-3870, RT-3871. Ветка эпика на сервере. Команда заведения эпика
  упала на уборке временного клона, ветка заведена руками по шаблону.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools/.claude/worktrees/RT-3861
**Branch:** RT-3861-tree-profile-fields

### Where we stand at the minute of the compaction

- **State:** `этапы-кончились`
- **Stage:** 4 of 4 — Тексты и раскладка
- **Next step:** путь ревью по `tools/review-path.mjs`, круг ревью, набор перед отправкой, разбор папки, PR в ветку эпика
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3861-tree-profile-fields/progress.md`; the plan lies next to it.

### Uncommitted

```
 M ../assets/checks/action-of.mjs
 M ../assets/checks/flow-forecast.mjs
 M ../assets/checks/task-flow-script.mjs
 M ../assets/hooks/git-guard-delivery-conflict.sh
 M ../assets/task-flow/source/host-azure.mjs
 M ../src/bin/agent-kit.ts
 M ../src/lib/commands.ts
 M ../src/lib/config.spec.ts
 M ../src/lib/config.ts
 M tree-profile.test.sh
```

### Commits over the main branch

```
3d86efb5f chore(rt:agent-kit): истёкшие записи архива сняты (RT-3861)
060596095 fix(rt:agent-kit): профиль дерева после первого круга ревью (RT-3861)
e589610d6 docs(rt:agent-kit): спека движка зависит от профиля дерева, имена веток формы type/key-number в исключениях путей (RT-3861)
8a1baf294 docs(rt:agent-kit): прогресс называет превышения бюджета строк и место вердикта (RT-3861)
579aaced3 docs(rt:agent-kit): прогресс называет места плана, которые в коде звучат иначе (RT-3861)
84f878b8c feat(rt:agent-kit): профиль дерева в силе — спека, раскладка и прогон сценария на дереве другого вида (RT-3861)
a4d0ae861 docs(rt:agent-kit): описание пакета называет профиль дерева flow и чтения Azure DevOps (RT-3861)
00e48712f feat(rt:agent-kit): хуки эпика молчат при epics: false, передача и готовность берут базу профиля (RT-3861)
542a5de18 docs(rt:agent-kit): этап движка закрыт — образец дерева другого вида и прежние наборы зелёные (RT-3861)
b0efd392b feat(rt:agent-kit): движок читает задачи и PR из Azure DevOps по профилю дерева (RT-3861)
c9db1b774 feat(rt:agent-kit): одобрение плана, plan-red и счёт записей узнают ветку fix/KEY-n (RT-3861)
87e324cb6 feat(rt:agent-kit): движок берёт базу, номер задачи и работу без эпиков из профиля дерева (RT-3861)
07e04e495 feat(rt:agent-kit): хуки берут базу и форму ветки из профиля, папка fix/KEY-n собирается из шаблона (RT-3861)
0f9d37eda feat(rt:agent-kit): профиль дерева читается из блока flow, раскладка отказывает на неизвестном поле (RT-3861)
182cac197 docs(rt:agent-kit): план RT-3861 — профиль дерева для движка, одобрения и хуков (RT-3861)
71c3b2309 docs(rt:agent-kit): разбор и соглашение о профиле дерева для task flow (RT-3861)
9894d00a5 docs(rt:agent-kit): план эпика RT-3869 и строка назначения копии rt-tree-profile
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
