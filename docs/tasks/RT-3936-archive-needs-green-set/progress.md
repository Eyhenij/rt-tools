# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этапы-кончились`
- **Stage:** 2 of 2 — тексты, кончились
- **Done:** этап 1 (e854acfe8) и этап 2 — правило записи архива и образец хода задачи о коде 3
- **Next step:** второй круг по риску, набор перед отправкой, тело PR
- **PR:** ещё не открыт

## Steps

The steps of the plan, all of them, with a mark each. Rewritten by every turn that moves the work.

- `[x]` done · `[>]` going on right now · `[ ]` not begun

Exactly one step carries `[>]`. The numbers and the names are copied from the plan and not
reworded: a check matches the two lists, and the turn exit guard counts what is not done yet.

- [x] 1.1 Суд итога набора
- [x] 1.2 Запись архива ждёт зелёного итога
- [x] 1.3 Правило записи архива грузится на task:archive
- [x] 2.1 Правило записи архива о коде 3
- [x] 2.2 Образец хода задачи о коде 3

## Decisions along the way

- **Живая проверка 05.12** — на этой ветке лог набора в копии остался от зелёного прогона RT-3954 (база
  `41578e522`, дерево `218450404`). `npm run task:archive` отказал кодом 1: «the base origin/RT-3913-cause-not-symptom
  moved since the green run at 41578e522: merge it in — run the push set…»; копия не изменилась. Наборы:
  `archive-record` 176 ok (29 строк итога набора), `gate-map-loop` 137 ok, 0 провалов; `check-file-size` и
  `check-doc-paths` — без отказов.
- **Первый круг ревью 05.12** — исправлено: вопрос набора о PR, кончившийся ненулевым кодом, теперь отказ
  (goal-critic 1); `git diff` и `git status` судят с `--no-renames`, перенос файла извне в папку отказывает,
  а переименование внутри папки не режет старый путь (qa 2, goal-critic 2); строка `dirty` разнесена под
  prettier (qa 1); шаблон карты гейта ловит `task:archive` перед `)`, `;`, `&`, `|` (замечание qa). Мутанты:
  без правок три провала, с ними `archive-record` 180 ok, `gate-map-loop` 138 ok. Списано с причиной:
  сдвиг базы без fetch не виден — гард готовности PR читает ту же ссылку (goal-critic 3); переменная пути
  лога названа в плане, подложить лог — нарочный обход, правила его запрещают (goal-critic 4,
  product-strategist); строгая сверка базы и лишние прогоны после слияния соседа — решение одобренного плана
  (qa, product-strategist); команда набора в тексте отказа повторяет образец — отказ обязан назвать команду
  целиком, а суд не читает файлов (qa); старое имя при переименовании даёт лишний отказ, не пропуск
  (product-strategist).
- **Второй круг ревью 05.12** — по риску (`review-path --round-two --serious 2`): новых находок у qa и
  product-strategist нет, две низкие у goal-critic списаны с причиной — карта гейта грузит правило архива на
  любое упоминание файла, лишняя загрузка раз за сессию без пропуска; раздел передачи от хука без цитат
  владельца, а запись берёт из него только их. Сверка итога qa — PLAN-DIFF match; набор перед отправкой на
  df5c3c640 зелёный.
- **Цена:** каждое слияние соседа в ветку эпика требует нового прогона набора перед разбором папки.
- **Отменено:** нет.

<!-- «Цена» and «Отменено» are written before the set: `npm run task:archive` refuses without them. -->

## Sessions

### 2026-12-05

- разбор и план после слияния RT-3954; первое чтение — блокеры (обход `--no-pr`, итог списком отказов,
  незакоммиченная правка вне папки, формат лога в двух модулях), план переписан до окна; второе чтение — ok у
  трёх ролей

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-3936-archive-needs-green-set

### Where we stand at the minute of the compaction

- **State:** `этапы-кончились`
- **Stage:** 2 of 2 — тексты, кончились
- **Next step:** живая проверка и первый круг ревью
- **PR:** ещё не открыт

The progress in full — `docs/tasks/RT-3936-archive-needs-green-set/progress.md`; the plan lies next to it.

### Uncommitted

```
 M docs/tasks/RT-3936-archive-needs-green-set/progress.md
```

### Commits over the main branch

```
88fa1e64e docs: правило записи архива и образец хода задачи — код 3 не вердикт, разбор ждёт зелёного итога (RT-3936)
e854acfe8 feat: папка задачи разбирается только по зелёному итогу набора перед отправкой (RT-3936)
02446c7ca docs: ход RT-3936 — план одобрен, первый этап (RT-3936)
d8bbf6d6e docs: план RT-3936 — запись архива ждёт зелёного итога набора перед отправкой (RT-3936)
e64213067 docs: разбор RT-3936 — разбор папки задачи спрашивает итог набора перед отправкой (RT-3936)
a8581c095 [RT-3954] Окно одобрения плана ждёт отдачи владельцу файла плана в боковую панель (#3957)
9ead49223 docs: папка задачи RT-3954 разобрана в запись архива (RT-3954)
0013cb46c docs: цена и отменённое RT-3954 в ходе работы (RT-3954)
fd04f60fd fix: проходы окна в наборе причины идут с отдачей файла плана, отказ ждёт её результата, после второго круга ревью (RT-3954)
fa67cf696 docs: просроченные записи архива RT-3747 и RT-3763 убраны (RT-3954)
e097e8200 fix: вызов отдачи файла плана без результата не засчитывается после первого круга ревью (RT-3954)
14994184f docs: ход RT-3954 — пересмотр плана одобрен, этапы кончились (RT-3954)
9984cb07f docs: закон и правило о плане файлом до окна, подобласть спеки handed, журнал пакета; умолчание инструмента отдачи в хуке (RT-3954)
302e960f6 feat: окно о плане задачи и эпика ждёт отдачи владельцу файла действующего текста плана в боковую панель (RT-3954)
20bdf6fe4 docs: ход RT-3954 — план прочтён тремя ролями, ждёт одобрения (RT-3954)
005c44a92 docs: план RT-3954 — окно о плане задачи и эпика ждёт отдачи файла плана в боковую панель (RT-3954)
1f9e1c90f docs: разбор RT-3954 — план до окна одобрения отдаётся владельцу файлом в боковой панели (RT-3954)
41578e522 Merge pull request #3955 from Eyhenij/RT-3953-cause-held-every-step
4de212c7c docs: папка задачи RT-3953 разобрана в запись архива (RT-3953)
e70207248 fix: пустая строка причины в ответе роли не засчитывается (RT-3953)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
