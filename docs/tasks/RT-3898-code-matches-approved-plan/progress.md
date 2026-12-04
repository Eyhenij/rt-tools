# Progress

## Where we stand

- **State:** `этапы-кончились`
- **Stage:** 4 of 4 — живая проверка
- **Done:** все шаги этапов 1–4; наборы `plan-drift` 42 из 42, `plan-proof` 66 из 66, таблица решений 518 из 518.
- **Next step:** первый круг ревью тремя ролями, затем набор перед отправкой.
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

## Sessions

### 04.12.2026

- Разбор и план RT-3898; база меры — 22 из 56 файлов запроса RT-3887 вне её следа по точному пути.
- Живая проверка 4.1: `plan-drift-call --branch RT-3887-plan-roles-after-last-write` — отказ, 10 файлов. Из них
  5 вне следа: `.prettierignore`, два файла сценариев, `hooks-map-timeout.spec.ts`, `task-flow-script-steps.test.sh`.
  Ещё 5 — правки внутри слияния в копиях из пакета. Сверх того 5 превышений Budget. Копии из пакета по
  ресурсу и документы следа сняли 12 из 22 файлов базы.
- Живая проверка 4.2: эта ветка по своему плану — `{"refuse":false}`.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-3898-code-matches-approved-plan

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 1 of 4 — решение о файлах вне плана
- **Next step:** набор `plan-drift.test.sh`, красный на пустом решении.
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3898-code-matches-approved-plan/progress.md`; the plan lies next to it.

### Uncommitted

```
 M projects/agent-kit/assets/checks/plan-drift.mjs
```

### Commits over the main branch

```
fdcd53d34 feat(rt:agent-kit): plan-drift-call — файлы ветки вне одобренного плана отказаны (RT-3898)
cf1d8c482 test(rt:agent-kit): набор plan-drift — файлы ветки у одобренного плана, красный до решения (RT-3898)
0374f7e2e docs(rt:agent-kit): сценарии SC-AK-2154…2167 — файлы ветки у одобренного плана (RT-3898)
53986ac5f docs: ход RT-3898 — шаги плана и круги чтения ролями (RT-3898)
46253985c docs: план RT-3898 — файлы ветки, итог и ветка эпика у одобренного плана (RT-3898)
2a50162dd docs: разбор RT-3898 — слова владельца и решения из разбора RT-3887 (RT-3898)
3defc14fe Merge remote-tracking branch 'origin/main' into RT-3886-plan-approval-after-review
c8974eebe [RT-3887] Окно одобрения плана отказано, пока роли не прочли его последнюю запись (#3910)
ea2b976af fix(rt:agent-kit): страж окна плана объявляет, где он пропускает вызов (RT-3887)
85c53c607 test(rt:agent-kit): предел диспетчера PreToolUse в тесте раскладки — 6120 с, с хуком окна плана (RT-3887)
046b7ecd9 docs: папка RT-3887 разобрана в запись архива (RT-3887)
eec9b95ce docs: предложение владельца RT-3887 убрано из папки задачи — решения из него в разборе, текст в истории коммита 9b2350557 (RT-3887)
c3c03a7fe docs: ход RT-3887 — итог проверен ролью цели по словам владельца, окна главной и ветки эпика названы для RT-3898 (RT-3887)
8985256a4 docs: ход RT-3887 — второй круг ревью записан, этапы закрыты, цена работы названа (RT-3887)
6c8db1d9c fix(rt:agent-kit): окно без плана на ветке задачи отказано, тексты коммитов в отпечатке — после второго круга ревью (RT-3887)
95fb38c36 docs: ход RT-3887 — веха G с готовой командой выпуска 0.45.0, тело плана читается вместе с поправками (RT-3887)
dbab3962f Merge branch 'RT-3886-plan-approval-after-review' into RT-3887-plan-roles-after-last-write
163acb2aa docs: план эпика RT-3886 ведёт к выпуску 0.45.0: 0.44.0 вышел с работой RT-3897 (RT-3886)
3d0ef3b36 docs: план эпика RT-3886 ведёт к выпуску 0.45.0: 0.44.0 вышел с работой RT-3897 (RT-3887)
686882542 docs: ход RT-3887 — выпуск 0.45.0 записан, спека plan-read называет тексты коммитов в отпечатке и ветку эпика вне охвата (RT-3887)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
