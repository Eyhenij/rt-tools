# Progress

## Where we stand

- **State:** `этап-идёт`
- **Stage:** 2, шаг 2.3
- **Done:** этап 1 — отметку держит текст плана, `approvalFault(mark, task)` без сверки записи,
  `plan-red`, читатели плана и `changedSincePlan` берут текст последней правки; шаги 2.1–2.2 — окно,
  чтение ролей, `plan-red` и `plan-drift-call` по отпечатку текста плана; `plan-proof` 70 ok,
  `plan-drift` 60 ok
- **Next step:** шаг 2.3 — `agent-kit:sync`, разложенные копии, десять наборов зелёные
- **PR:** not open yet

## Steps

- [x] 1.1 `git.lastChangedBy` и `planTextAt` читают текст плана, `fingerprintFault` судит отметку по нему без разбора и без sha, новый набор проверяет ход работы, разбор, правку плана, старые отметки и перебазирование
- [x] 1.2 Сверка записи сессии и ответа уходит в момент записи `plan-red`, `approvalFault` судит только форму отметки и текст плана
- [x] 1.3 `plan-red` запускает проверки нового текста на дереве начала работы и отказывает при незакоммиченной правке, читатели плана берут новый текст и старое начало работы
- [x] 1.4 `changedSincePlan` сравнивает plan.md с текстом последней правки и не держит grill.md, второй случай SC-AK-1539 и случай SC-AK-1407 заменены случаями SC-AK-2331, сценарии SC-AK-1407 и SC-AK-1539 и привязка SC-AK-1539 в спеке `flow-script` говорят о тексте последней правки
- [x] 2.1 `plan-read`, `plan-window`, `plan-ask-call` и `plan-red` берут отпечаток текста плана, роли доказывают чтение текста плана при строке пересмотра в progress
- [x] 2.2 `plan-drift-call` пишет «план изменён после одобрения» только после правки plan.md
- [x] 2.3 Разложенные копии совпадают с ресурсами пакета, все наборы окна, отметки и читателей плана зелёные
- [x] 3.1 Черновик `plan-approval-once` получает сценарии SC-AK-2322…2331 со ссылками на наборы и термин «начало работы», `node tools/check-specs.mjs` зелёный

## Decisions along the way

- **RT-3942 остаётся на ветке эпика RT-3869, её карточка — в эпике RT-3958.** Режим папки задачи на
  диске есть только на той ветке; PR в RT-3958 унёс бы весь незавершённый эпик RT-3869. Строка плана
  эпика RT-3869 о RT-3942 правится в ветке того эпика при следующем заходе в неё. Affected stage of the
  plan: нет.

- **Бывший случай SC-AK-1407 становится случаем SC-AK-2331 «правка разбора шаг не отказывает»** — критик
  цели в четвёртом круге назвал неясным, под каким номером он окажется; счёт шага 1.4 (`>= 2`) это
  покрывает. Строка привязки SC-AK-1407 в `docs/specs/agent-kit/turn-guards/flow-script/implementation.md`
  правится в шаге 1.4 (находка стратега). Affected stage of the plan: 1.
- **Сам этап плана RT-3959 повторил тупик, который чинит эпик** — окно пропустил `plan-ask-guard`, а
  `plan-red` после ответа владельца отказал: `goal-critic` должен кончать ответ строкой по отпечатку
  разбора, а не плана; запуск `qa-engineer` в возобновлённом экземпляре не засчитан; без
  `RT_FLOW_TRANSCRIPT` запись сессии не найдена. Это входы задачи RT-3961. Affected stage of the plan: нет.

- **Пункт 2.3 плана правлен после одобрения по слову владельца «Да, правь 2.3 (Recommended)»** — запуск
  плана ролью QA шёл ~4 мин и уходил в фон через 180 с. Теперь проверка начинается с набора
  `approval-holds`; замер до работы — 139 с, все шаги красные, отпечаток 64fdd0a5…. Нужно новое окно.
  Affected stage of the plan: 2.
- **Задача RT-3964 заведена в эпик первой после RT-3959 по слову владельца «Задачей эпика первой
  (Recommended)»** — механические находки ролей уходят в `plan-claims`. Строка плана эпика вносится в
  ветку эпика. Affected stage of the plan: нет.

- **Случаи SC-AK-1709, SC-AK-1710, SC-AK-1720, SC-AK-1730, SC-AK-1874 (третий), SC-AK-1718 (первый)
  переписаны как SC-AK-2326, случай SC-AK-1721 — как SC-AK-2329, случаи SC-AK-1875 сняты.** Они ждали
  отказа при перечитанной записи сессии и при другом коммите плана с тем же текстом; по договорённости
  запись сверяется только при записи отметки, а отметку держит текст. Взамен `approvalFault` проверяет,
  что ответ самой отметки одобряет план задачи (SC-AK-1372 остаётся). Тексты этих сценариев в спеке
  `turn-guards` меняются при слиянии черновика — RT-3962. Affected stage of the plan: 1.
- **Случаи SC-AK-2133 (первый), SC-AK-2136 (первый и второй), SC-AK-2137, SC-AK-2138 (третий) набора
  `plan-proof` переписаны как SC-AK-2327, SC-AK-2322, SC-AK-2323, SC-AK-2325; SC-AK-1823 (третий) набора
  архива и SC-AK-1726 — под правку plan.md, а не разбора.** План так и назвал: старые случаи
  переписываются под новые номера. Affected stage of the plan: 2.
- **Сценарии SC-AK-1709, SC-AK-1710, SC-AK-1720, SC-AK-1721, SC-AK-1730, SC-AK-1875, SC-AK-2137 сняты
  из спек `turn-guards`, а пять статей `step-mark` и статья метки `plan-read` переписаны уже здесь, не в
  RT-3962.** Без этого `node tools/check-specs.mjs` шага 3.1 красный: сценарии без случаев. Номера не
  переиспользуются, их место заняли SC-AK-2326, SC-AK-2329, SC-AK-2323 черновика. Остальные тексты
  (статьи SC-AK-2136, SC-AK-2138, термины «The effective plan») остаются RT-3962. Отказ от плана в
  части «тексты — RT-3962». Affected stage of the plan: 3.
- **Превышение: новых файлов кода 1 при бюджете 0** — это набор `projects/agent-kit/tests/approval-holds.test.sh`,
  план назвал его строкой «new test files: 1»; измеритель решения считает наборы `.sh` файлами кода.
  Affected stage of the plan: 1.
- **`records.mjs` берёт текст плана через `plan-text.mjs:heldText`, а не через `git.mjs`** — так его
  исходящие связи остаются 3, как в решении; `heldText` открывает историю копии и сверяет текст
  коммита старой отметки. Affected stage of the plan: 1.

- **Договорённость вливается частями, а не вся в RT-3962.** Выход «этапы кончились» требует, чтобы
  черновик из плана ушёл из ветки, и строкой «отказ от» это не снимается; стратег продукта показал это
  в первом круге. Влить весь черновик нельзя: спека заявила бы порядок окна и одно чтение шагов, которых
  ещё нет. Поэтому RT-3959 влила в `turn-guards/plan-read` правила метки, термины и сценарии
  SC-AK-2322…2331, а остальные правила ушли в черновик `proposed/plan-window-last/` для RT-3960 и
  RT-3961. Строка договорённости в плане эпика правлена в этой ветке. Спросить было некого: заход
  автономный. Цена ошибки: вернуть правила в один черновик — один коммит. Отказ от плана в части
  «слияние — RT-3962». Affected stage of the plan: 3.

- **Превышение: `projects/agent-kit/assets/task-flow/source/plan-text.mjs` 149 строк при бюджете 125** —
  `freshOf` и чтение plan.md от корня копии добавлены по находкам первого и второго круга ревью. Второй
  круг перенёс отбор строк замены из `flow-step.mjs` в `freshOf`: теперь он считает шаги, чью проверку
  изменила правка плана. Affected stage of the plan: 1.
- **Превышение: `projects/agent-kit/assets/task-flow/source/plan-text.mjs` исходящие 1 → 2** — `freshOf`
  сравнивает проверки шагов до и после правки плана и берёт их разбор из соседнего порта `steps.mjs` той же
  папки. Передать разбор аргументом значило бы протянуть его через `planOf` в `plan-drift.mjs` и
  `epic-of.mjs`, которые шагов не читают. Циклов нет. Affected stage of the plan: 1.
- **Файл добавлен:** `docs/specs/agent-kit/proposed/plan-window-last/spec.md` — правила окна, не сделанные здесь, для RT-3960
- **Файл добавлен:** `docs/specs/agent-kit/proposed/plan-steps-one-reading/spec.md` — правила чтения шагов для RT-3961
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/plan-read/spec.md` — вливание договорённости
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/plan-read/implementation.md` — привязки влитых статей
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/plan-read/scenarios.md` — сценарии SC-AK-2322…2331
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/flow-script/spec.md` — статьи шага по тексту последней правки
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/flow-script/implementation.md` — привязки тех статей
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/flow-script/scenarios.md` — сценарии SC-AK-1407, SC-AK-1539
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/flow-script/step-mark/spec.md` — статьи метки без перечитывания записи
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/flow-script/step-mark/implementation.md` — их привязки
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/flow-script/step-mark/scenarios.md` — снятые сценарии
- **Файл добавлен:** `projects/agent-kit/tests/flow-step-guard.test.sh` — случаи сверки записи переписаны
- **Файл добавлен:** `projects/agent-kit/tests/task-flow-script-archive.test.sh` — случай разбора под рост grill.md
- **Файл добавлен:** `docs/plans/plan-approval-once.md` — строки черновиков, признаки B3 и B4, RT-3964 в составе
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/flow-script/decision/spec.md` — выход 8 судит решение по тексту плана, второй круг ревью
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/flow-script/decision/implementation.md` — привязка той же статьи
- **Файл добавлен:** `projects/agent-kit/tests/flow-design.test.sh` — случай SC-AK-1974 судит последнюю правку плана

## Первый круг ревью

- **goal-critic, 1 серьёзная.** Отметка держала возврат plan.md к неодобренному первому тексту
  (`records.mjs`, проверка по коммиту начала работы для любой отметки). Исправлено: по тексту коммита
  судится только отметка прошлой редакции. Случай SC-AK-2324. Удаление plan.md посреди работы теперь
  правка. Пробелы в конце строк правкой не считаются, как и в отпечатке, — так и записано в Bounds.
  Старая отметка без отпечатка до записи списка держит без сверки — было до этой работы, окно короткое.
- **qa-engineer, 5 серьёзных.** (1) то же, что у критика; (2) `edited` читался от текущего каталога —
  теперь от корня копии, случай из подкаталога; (3) строка замены, написанная до правки плана, перекрывала
  новую проверку — теперь отбрасывается, случаи SC-AK-2331; (4) случай SC-AK-2329 не мог упасть —
  разделён на два счёта; (5) измерители выходов 5, 6, 8 не проверены — три случая SC-AK-2330. Мелкие:
  `changedSincePlan` сравнивает plan.md как отметка, без `\r` и пробелов; устаревшие комментарии поправлены.
  Списаны: мутанты M13, M14, M7 (повторное использование красного вывода после перебазирования не
  проверено набором) и строка Bounds о метках шагов — метки держатся на отпечатке всего текста плана, а не
  шага, ложного прохода нет; `holdsOf(root, …)` не использует `root`, подпись не меняется ради вызывающих.
- **product-strategist, 3 серьёзных, все — к следующим задачам.** Окно о тексте, который отметка уже
  держит; ходы отказов `plan-drift`; план эпика и AVLN-2420. Записаны открытыми вопросами черновика
  `plan-window-last` для RT-3960 и RT-3961. Совет влить договорённость частями — принят выше.

## Live check

- 06.12, на этой ветке после этапов: отпечаток текста плана 64fdd0a56ba6 — тот, что в отметке;
  действующий план прежнего правила — 900dbd0fc6ee (3 строки пересмотра: «Отказ от», два
  «Превышение»); после плана 10 коммитов. Выход «план одобрен» (`measure --json`, `exits.planned`) —
  `true`. По прежнему правилу отметка не держалась бы с первой строки «Превышение».

## Sessions

### 2026-12-05

- Изучено 68 журналов, 148 записей приёмника, опрошено 8 сессий (ответили 6). Заведены эпик RT-3958 и
  задачи RT-3959–RT-3962, план эпика отправлен.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools/.claude/worktrees/plan-approval
**Branch:** RT-3959-approval-holds-plan-text

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 2, шаг 2.3
- **Next step:** шаг 2.3 — `agent-kit:sync`, разложенные копии, десять наборов зелёные
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3959-approval-holds-plan-text/progress.md`; the plan lies next to it.

### Uncommitted

```
 M docs/plans/plan-approval-once.md
 M docs/specs/agent-kit/proposed/plan-window-last/spec.md
 M docs/tasks/RT-3959-approval-holds-plan-text/progress.md
 M projects/agent-kit/tests/approval-holds.test.sh
 M projects/agent-kit/tests/task-flow-script-steps.test.sh
 M projects/agent-kit/tests/task-flow-script.test.sh
?? docs/specs/agent-kit/proposed/plan-steps-one-reading/
```

### Commits over the main branch

```
69b784dc3 docs(rt:agent-kit): превышения бюджета строк после первого круга записаны (RT-3959)
e4d1ad2a3 fix(rt:agent-kit): правки после первого круга ревью (RT-3959)
b93a88029 docs(rt:agent-kit): правила метки одобрения влиты в plan-read, остальное — в черновик plan-window-last (RT-3959)
fa01db32e docs(rt:agent-kit): живая проверка — отметка держится после хода работы (RT-3959)
ba4cadfc1 refactor(rt:agent-kit): records берёт текст плана через plan-text, связи по решению (RT-3959)
a2544750a docs(rt:agent-kit): сценарии SC-AK-2322…2331 в черновике, статьи метки по тексту плана (RT-3959)
841abc169 chore(rt:agent-kit): разложенные копии движка после правки текста плана (RT-3959)
c699217fc feat(rt:agent-kit): «план изменён после одобрения» — только после правки plan.md (RT-3959)
fba589fba feat(rt:agent-kit): окно, чтение ролей и plan-red — по отпечатку текста плана (RT-3959)
14c295d1e feat(rt:agent-kit): шаг сверяет plan.md с последней правкой, разбор растёт (RT-3959)
2070c184b feat(rt:agent-kit): plan-red и читатели плана берут текст последней правки (RT-3959)
9bee57517 feat(rt:agent-kit): запись сессии сверяется только при записи отметки (RT-3959)
569dfd773 feat(rt:agent-kit): отметку одобрения держит текст плана, а не ход работы (RT-3959)
5b9c0813e docs(rt:agent-kit): план одобрен, шаги в ходе работы, начат этап 1 (RT-3959)
7654bf73f docs(rt:agent-kit): план RT-3959 — отметку одобрения держит текст файла плана (RT-3959)
5eded4254 docs(rt:agent-kit): разбор этапа плана и договорённость об одном одобрении (RT-3959)
daa97cfb3 docs: план эпика RT-3958 — точки, порядок задач и стопка веток (RT-3958)
b1d8af3da docs: план эпика RT-3958
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
