# Progress

## Where we stand

- **State:** `этап-идёт`
- **Stage:** 4 of 4 — Образец и журнал
- **Done:** этапы 1–4: описание, код, сценарий SC-AK-2079 в наборе (146 ok), образец слияния и журнал пакета
- **Next step:** живая проверка на настоящем слиянии, затем первый круг ревью
- **PR:** не открыт

## Steps

- `[x]` done · `[>]` going on right now · `[ ]` not begun

- [x] 1.1 Записать сценарий удаления файла движка в слиянии
- [x] 1.2 Записать правило удаления в описание и привязку
- [x] 2.1 Слияние отдаёт пути, которые удалила база
- [x] 2.2 Проверка пропускает `git rm` файла, удалённого базой
- [x] 3.1 Сценарий SC-AK-2079 в наборе проверки движка
- [x] 4.1 Образец слияния называет ход для файлов движка
- [x] 4.2 Заметка в журнале пакета
- [x] 4.3 Разложить пакет и сверить копии, адреса и длину файлов

## Decisions along the way

- 02.12: удаление проходит, только если файл удалила база; файл, удалённый своей стороной, разрешается выбором
  стороны базы, как прежде.

- 02.12, первый круг ревью (qa-engineer, goal-critic, product-strategist), исправлено: путь из канала xargs
  снимал слитый файл (серьёзная); `git rm` шёл с чужим деревом, `-c` и `GIT_*` (серьёзная); сокращение `--ca`
  обходило запрет `--cached`; файл, добавленный своей стороной, считался удалённым базой (серьёзная), теперь
  нужна стадия общего предка, и файл, удалённый обеими сторонами, проходит; имя с не-ASCII не читалось, разбор
  слияния читает `-z`; простое имя рядом выпадало из проверки, `git rm` судит все свои операнды; образец
  называет `git add` после `checkout --theirs`; шапки `reviewedMerge` и `flow-merge.mjs` называют поле `deleted`.
  Серьёзных находок 3. Вне задачи: тот же обход через xargs у `checkout --ours` был и до неё — записан в находки
  эпика; `--pathspec-from-file` — класс команды git без имени файла, эпик RT-3758.

- 02.12, второй круг ревью (qa-engineer), исправлено: `--c` тоже сокращает `--cached`, отказ теперь по `--c`;
  `GIT_*`, собранный из переменной, судится по развёрнутым словам; путь с дефисом после `--` больше не выпадает;
  случай с именем не латиницей закрепляет чтение `-z` в наборе (156 ok). Отступление от строки «Bounds» плана:
  ветка `--ours`/`--theirs` получила общий `ownGit` с отказом `--exec-path` и развёрнутыми `GIT_*`, а путь не
  латиницей у неё теперь проходит; обе правки закрывают тот же обход, что у `git rm`. Вне задачи: `env -S`
  проводит любую команду мимо проверки, было и до неё — записано в находки эпика.
- **Цена:** два круга ревью нашли 3 и 4 обхода пропуска `git rm`; бюджет строк в пределах плана: `flow-guard`
  +1, `flow-guard-run` +4, `flow-merge` +4.
- **Отменено:** ничего из плана не отменено.

## Живая проверка

02.12, две временные копии дерева, настоящий хук `flow-step-guard.sh` и настоящий `git merge`: главная удалила
`projects/agent-kit/assets/task-flow/flow.md`, ветка его правила, конфликт `UD` (стадии 1 и 2, стадии 3 нет).

| Команда | Ядро вершины эпика | Ядро ветки |
| --- | --- | --- |
| `git rm -- <путь>` | deny | PASS |
| `git rm -r -- <путь>` | — | deny |
| `git rm --cached -- <путь>` | — | deny |
| `rm <путь>` | — | deny |

## Sessions

### 02.12.2026

- Разбор: проверка файлов движка при слиянии, разбор слияния, образец слияния.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-3827-engine-file-delete-merge

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 1 of 4 — Описание
- **Next step:** этап 1 — сценарий SC-AK-2079 и правило удаления в описании проверки движка
- **PR:** не открыт

The progress in full — `docs/tasks/RT-3827-engine-file-delete-merge/progress.md`; the plan lies next to it.

### Uncommitted

```
 M docs/specs/agent-kit/turn-guards/flow-script/guard/implementation.md
 M docs/specs/agent-kit/turn-guards/flow-script/guard/scenarios.md
 M docs/specs/agent-kit/turn-guards/flow-script/guard/spec.md
 M docs/tasks/RT-3827-engine-file-delete-merge/progress.md
```

### Commits over the main branch

```
72f11a01a docs: разбор и план задачи RT-3827 об удалении файла движка в слиянии (RT-3827)
b29ba8ac0 [RT-3826] На ветке эпика отказ называет задачу эпика и её ветку вместо папки задачи (#3847)
75083a322 docs: папка задачи RT-3826 разобрана в запись архива (RT-3826)
ef8c30218 docs: цена, отменённое и находки задачи RT-3826 (RT-3826)
1ce881e5c chore: убраны записи архива старше недели (RT-3826)
e8bdfd82e Merge remote-tracking branch 'origin/RT-3756-intake-merge-engine' into RT-3826-merge-guard-epic-branch
35c781db2 Merge remote-tracking branch 'origin/main' into RT-3756-intake-merge-engine
c903799cf fix(rt:agent-kit): ветка эпика узнаётся как у команды задачи после второго круга ревью (RT-3826)
f6eb51bbe fix(rt:agent-kit): отказ на ветке эпика выполним с первого раза после первого круга ревью (RT-3826)
8ed336f1d docs: живая проверка и решения в ходе задачи RT-3826 (RT-3826)
3f289a18a refactor(rt:agent-kit): функция ветки эпика стоит перед разбором слияния в фактах хода работы (RT-3826)
f08e096ce docs: журнал пакета, раскладка и план эпика после этапов (RT-3826)
502fb6a7a test(rt:agent-kit): сценарии отказа на ветке эпика в наборе проверки плана (RT-3826)
6644d569e fix(rt:agent-kit): отказ проверки плана на ветке эпика называет задачу и её ветку от вершины эпика (RT-3826)
bb74b0c38 docs: описание называет ход отказа на ветке эпика (RT-3826)
0359af61c docs: проверка шага 4.2 плана меряет разложенную копию (RT-3826)
5b66d1268 docs: разбор и план задачи RT-3826 об отказе на ветке эпика (RT-3826)
0c971913b docs: находки и предложение разбора правил по задаче RT-3789 (RT-3789)
fb9cc26b5 [RT-3789] Ночью без одобрения плана ждёт только код, а отказ перед вызовом не зовёт ждать слова (#3843)
30d60f717 docs: папка задачи RT-3789 разобрана в запись архива (RT-3789)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
