# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этапы-кончились`
- **Stage:** 2 of 2 — тексты, кончились
- **Done:** оба этапа (302e960f6, 9984cb07f); пересмотр одобрен 05.12 (4e390a3ad64b)
- **Next step:** живая проверка и первый круг ревью
- **PR:** ещё не открыт

## Steps

The steps of the plan, all of them, with a mark each. Rewritten by every turn that moves the work.

- `[x]` done · `[>]` going on right now · `[ ]` not begun

Exactly one step carries `[>]`. The numbers and the names are copied from the plan and not
reworded: a check matches the two lists, and the turn exit guard counts what is not done yet.

- [x] 1.1 Суд об отдаче файла плана
- [x] 1.2 Окно о плане задачи ждёт отдачи файла
- [x] 1.3 Окно о плане эпика ждёт отдачи файла
- [x] 1.4 Профиль дерева снимает проверку и даёт умолчание
- [x] 2.1 Статья закона о плане файлом
- [x] 2.2 Статья правила о плане файлом
- [x] 2.3 Подобласть спеки отдачи файла
- [x] 2.4 Журнал пакета

## Decisions along the way

- **Отказ от правки `projects/agent-kit/assets/defaults/project.sh`** — файл умолчаний профиля стоит у предела
  длины: строка `RT_PLAN_FILE_TOOL` давала его разложенной копии 502 строки при пределе 500. Умолчание
  `SendUserFile` даёт сам хук (`${RT_PLAN_FILE_TOOL-SendUserFile}`), пустая строка профиля дерева по-прежнему
  снимает проверку; SC-AK-2276 зелёный. Affected stage of the plan: 1.
- **Отказ от правки `.claude/rt-kit/defaults/project.sh`** — разложенная копия того же файла, по той же причине.
  Affected stage of the plan: 1.
- **Превышение связей `projects/agent-kit/tests/plan-handed.test.sh` исходящие 0 → 2** при плане 0 → 1 — набор
  кроме `tests/lib.sh` зовёт хук `assets/hooks/plan-ask-guard.sh` с поддельным движком: SC-AK-2276 проверяет, что
  хук без профиля передаёт движку `SendUserFile`, а пустая строка профиля — пустое имя. Affected stage of the plan: 1.
- **Пересмотр одобрен 05.12** — роли прочли отпечаток b949d498c84c (три ok), файл отдан в боковую панель, окно
  «Одобряю план RT-3954», `plan-red` записал метку.

- **Живая проверка 05.12** — в этой сессии новая проверка стояла в хуке окна дважды: перед каждым окном
  пересмотра файл `.claude/handoff/plan-<12 знаков>.md` отдан `SendUserFile` с видом `render`, и окно встало
  (b949d498c84c, затем 4e390a3ad64b; файлы отличаются ровно строкой пересмотра — имя идёт за отпечатком).
  Наборы: `plan-handed` 20 ok, `plan-proof` 86 ok, `cause-steps` 22 ok, `plan-claims` 49 ok, 0 провалов;
  `check-file-size` — 0 сверх предела, `check-doc-paths` — 0 расхождений.

- **Первый круг ревью 05.12** — три роли, блокеров нет, причина снята у всех трёх. Исправлено:
  вызов отдачи без результата засчитывался (goal-critic, низкая): `plan-handed.mjs` требует `failed === false`,
  случай SC-AK-2273 «вызов без результата, в одном ответе с окном»; помощник записи `plan-proof` пишет результат
  отдачи; пробел в заголовке хука (qa, низкая). Списано с причиной: суд пишет файл (qa, средняя) — так решено
  в строке Modules одобренного плана, запись файла и есть второе правило спеки «отказ кладёт файл»; склейка
  строки `flow-plan.mjs` (qa, низкая) — бюджет плана до 500 соблюдён; нет случая с папкой без права записи
  (qa, низкая) — исключение ловит `runPlanCommand`, окно отказано закрыто; `.claude/handoff/` в `.gitignore`
  потребителя (qa, низкая) — давняя черта папки передачи, её же пишет `handoff-write.sh`; план эпика судит
  отдачу и после одобрения (product-strategist, низкая) — у ветки эпика нет признака одобрения, чтение ролями
  там судится так же; выход из режима плана не судится (goal-critic) — решено в разборе и в «Что не делает».
  Серьёзных находок: 0. Наборы: `plan-handed` 21 ok, `plan-proof` 86 ok, `cause-steps` 22 ok, `plan-claims` 49 ok.

## Sessions

### 2026-12-05

- разбор и план записаны после слияния RT-3953; первый круг чтения плана — 3 блокера (профиль не доходит до
  движка, отдача привязана к пути, а не к отпечатку), план переписан до окна, второй круг — ok у всех трёх ролей

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-3954-plan-file-before-window

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 1 of 2 — движок
- **Next step:** суд об отдаче файла плана
- **PR:** ещё не открыт

The progress in full — `docs/tasks/RT-3954-plan-file-before-window/progress.md`; the plan lies next to it.

### Uncommitted

```
none
```

### Commits over the main branch

```
9984cb07f docs: закон и правило о плане файлом до окна, подобласть спеки handed, журнал пакета; умолчание инструмента отдачи в хуке (RT-3954)
302e960f6 feat: окно о плане задачи и эпика ждёт отдачи владельцу файла действующего текста плана в боковую панель (RT-3954)
20bdf6fe4 docs: ход RT-3954 — план прочтён тремя ролями, ждёт одобрения (RT-3954)
005c44a92 docs: план RT-3954 — окно о плане задачи и эпика ждёт отдачи файла плана в боковую панель (RT-3954)
1f9e1c90f docs: разбор RT-3954 — план до окна одобрения отдаётся владельцу файлом в боковой панели (RT-3954)
41578e522 Merge pull request #3955 from Eyhenij/RT-3953-cause-held-every-step
4de212c7c docs: папка задачи RT-3953 разобрана в запись архива (RT-3953)
e70207248 fix: пустая строка причины в ответе роли не засчитывается (RT-3953)
6fd5efa6c fix: строка причины в ответе роли принимает код после двоеточия, закон об эпиках в спеке законов (RT-3953)
d88a0b4fd fix: список старых меток с ответом без строки причины закреплён случаем после второго круга ревью (RT-3953)
3da597dae fix: замок отправки проверен через отправку, признак причины читает шапку плана после первого круга ревью (RT-3953)
5d240ce13 docs: ход RT-3953 — этапы кончились, живая проверка на задачах эпика и семи наборах (RT-3953)
aa91978f5 docs: сценарии SC-AK-2269…SC-AK-2272 в подобласти строки причины, журнал пакета (RT-3953)
b596e3b2f docs: семь ролей проверяют работу по строке причины, статьи об эпике в законе об эпиках, план эпика несёт строку причины (RT-3953)
5b402c831 feat: окно плана задачи судит причину плана и разбора, ответ роли о плане и о сверке итога называет причину (RT-3953)
80343545a docs: план RT-3953 — окно плана задачи, ответы ролей и сверка итога называют причину, закон об эпиках отдельно (RT-3953)
7f7d23b4a docs: разбор RT-3953 — причину держит машина в разборе, окне плана задачи, лёгком пути, этапе и ревью по находкам слепого ревью RT-3914 (RT-3953)
33370337b Merge pull request #3952 from Eyhenij/RT-3914-cause-not-symptom-law
9fcf792af docs: запись архива RT-3914 называет второе сворачивание доводов закона (RT-3914)
b0020350b fix: закон о ходе работы в пределе длины разложенной копии с возвращённой фразой о следующей задаче (RT-3914)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
