# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `задача-взята`
- **Stage:** этапы 1–4 кончились, движок ветки меряет `этапы-кончились`; идёт ревью результата
- **Done:** 14 из 14 шагов, договорённость влита, живая проверка, правки первого круга ревью
- **Next step:** второй круг ревью и набор перед отправкой, затем разбор папки и PR в ветку эпика
- **PR:** not open yet

## Steps

- `[x]` done · `[>]` going on right now · `[ ]` not begun

- [x] 1.1 Строку замены читает одна функция целиком во всех читателях
- [x] 1.2 plan-run на плане ветки исполняет замену, отпечаток один
- [x] 1.3 Возврат plan.md к тексту коммита плана проходит инструментом правки
- [x] 1.4 Возврат plan.md к коммиту проходит командой оболочки
- [x] 2.1 Отказ plan-drift называет форму «Файл добавлен», которую читает
- [x] 2.2 Повтор остановки отпущен и записан, отправка отказана
- [x] 2.3 Неотслеживаемый файл не файл ветки
- [x] 2.4 Лёгкий план с полным диффом называет правку plan.md первым ходом
- [x] 3.1 goal-critic с отпечатком плана получает ход к чтению разбора
- [x] 3.2 Прогон qa-engineer дольше предела получает ход к сокращению
- [x] 3.3 plan-red без записи сессии называет ход
- [x] 3.4 Окно плана эпика и окно после отдачи файла проходят
- [x] 4.1 Копии совпадают с пакетом и несут одну функцию замены
- [x] 4.2 Договорённость влита в спеки plan-read

## Decisions along the way

- **Файл добавлен:** `projects/agent-kit/tests/plan-revised.test.sh` — случай SC-AK-2281 держал старое чтение замены (только первая строка), его проверка переписана на правило SC-AK-2410
- **Возврат plan.md оболочкой — одна форма из двух в решении плана:** `git restore --source=HEAD --staged --worktree`.
  Форму `git checkout HEAD --` проверка отбрасывания правок (`git-guard-discard`) отказывает всегда, потому что
  правлен сам plan.md; пропуск её там — правка другой проверки вне следа плана. Возврат по-прежнему никогда не
  отказан: инструментом правки и этой формой. Находка `goal-critic` первого круга.
- **Файл добавлен:** `projects/agent-kit/tests/plan-proof-lib.sh` — набор `plan-proof` перерос предел 500 строк, его пролог стал общим для двух наборов
- **Файл добавлен:** `projects/agent-kit/tests/plan-proof-run.test.sh` — случаи запуска плана SC-AK-2184, 2185, 2280 вынесены из `plan-proof` по пределу длины
- **Файл добавлен:** `projects/agent-kit/tests/task-flow-script-rerun.test.sh` — случаи перемера перед PR вынесены из набора шагов по пределу длины
- **Файл добавлен:** `projects/agent-kit/tests/task-flow-script.test.sh` — подключает вынесенный набор перемера
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/flow-script/step-mark/scenarios.md` — строки «Covered» вынесенных случаев перемера
- **Два плана прошлых эпиков** (`docs/plans/plan-approval-from-main.md`, `docs/plans/plan-approval-once.md`) называли
  снятую папку договорённости; ссылка заменена местом, куда договорённость влита. Без этого `check-doc-paths` красный.
- **Неотслеживаемые файлы в `check-coupling`** (`coupling-read.mjs:ownPaths`) — вне решения плана, которое назвало
  `plan-drift.mjs:changesOf`; вынесено в «Open questions» спеки `plan-drift`.

## Sessions

### 2026-12-07

- Ветка взята от ветки эпика RT-4005; карточки RT-3961 и RT-4005 переведены в работу. Из карточки #3961 сняты
  ключи задач другого дерева.
- План одобрен в окне, этапы 1–4 сделаны, 14 из 14 шагов совпали; метрика B1 — 9 тупиков из 9 воспроизведены
  наборами и проходят (SC-AK-2410…2421).
- Живая проверка на этой ветке: `plan-read` и `plan-run` плана задачи дали один отпечаток 81220abe85e0;
  `plan-drift-call` отказал о `plan-revised.test.sh` и напечатал строку «Файл добавлен» в форме, которую читает
  план; эта строка в ходе работы сняла отказ (`refuse: false`).
- Строку состояния не поднять выше `задача-взята`: хуки зовут движок главной копии, а тот мерит ветку ниже;
  `measure` движка ветки даёт `этапы-кончились`. Главная копия не тронута.
- Ревью: первый круг — 4 серьёзные находки, правки e4eb73ef3; `review-path --round-two --serious 4` — второй
  круг нужен. Второй круг: последний отказ `plan-drift-stop` хранится по сессии и стирается чистым ответом.
  Вне задачи: страж оболочки пропускает запись через `xargs … <<< путь` (было и до задачи); неотслеживаемые
  файлы в `check-coupling`.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools/.claude/worktrees/plan-approval
**Branch:** RT-3961-plan-steps-one-reading

### Where we stand at the minute of the compaction

- **State:** `задача-взята`
- **Stage:** план написан, ждёт чтения ролями, `plan-red` и окна
- **Next step:** роли читают план, затем `plan-red`, затем окно одобрения
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3961-plan-steps-one-reading/progress.md`; the plan lies next to it.

### Uncommitted

```
none
```

### Commits over the main branch

```
7a157aa51 docs(rt:agent-kit): план задачи после второго чтения ролями (RT-3961)
c4c5a0449 docs(rt:agent-kit): план задачи после первого чтения ролями — признак B1 целиком (RT-3961)
352271f55 docs(rt:agent-kit): план задачи — одно чтение строки замены и проверки без тупиков (RT-3961)
e137449ce docs(rt:agent-kit): разбор называет договорённость задачи (RT-3961)
07e19f685 docs(rt:agent-kit): договорённость об одном чтении шагов сужена до задачи (RT-3961)
8ca4ce844 docs(rt:agent-kit): разбор задачи — одно чтение шагов плана и проверки без тупиков (RT-3961)
15242e7d8 docs(rt:agent-kit): план эпика RT-4005 заполнен, строка копии называет RT-4005
28f0d455b Merge remote-tracking branch 'origin/main' into RT-4005-plan-approval-finish
8b11d5ffc docs: план эпика RT-4005
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
