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

- **State:** `задача-взята`
- **Stage:** план одобрен владельцем в окне 05.12 («Одобряю план RT-3959»), отметка ещё не записана
- **Next step:** `plan-red` с `RT_FLOW_TRANSCRIPT=~/.claude/projects/-Users-eyhenij-WebstormProjects-rt-tools/f225deb6-bf47-47f9-a3da-09451d3a828f.jsonl`;
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3959-approval-holds-plan-text/progress.md`; the plan lies next to it.

### Uncommitted

```
 M .claude/rt-kit/assignments.md
 M docs/tasks/RT-3959-approval-holds-plan-text/progress.md
?? docs/tasks/RT-3960-window-last-full-path/
?? docs/tasks/RT-3961-one-step-reading/
?? docs/tasks/RT-3962-plan-texts-release/
?? docs/tasks/RT-3964-plan-claims-mechanics/
```

### Commits over the main branch

```
7654bf73f docs(rt:agent-kit): план RT-3959 — отметку одобрения держит текст файла плана (RT-3959)
5eded4254 docs(rt:agent-kit): разбор этапа плана и договорённость об одном одобрении (RT-3959)
daa97cfb3 docs: план эпика RT-3958 — точки, порядок задач и стопка веток (RT-3958)
b1d8af3da docs: план эпика RT-3958
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
