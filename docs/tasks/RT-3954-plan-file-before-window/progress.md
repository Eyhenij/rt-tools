# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этап-идёт`
- **Stage:** 1 of 2 — движок
- **Done:** план одобрен 05.12 (029e3e56f54c), файл плана отдан владельцу в боковую панель до окна
- **Next step:** суд об отдаче файла плана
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

## Sessions

### 2026-12-05

- разбор и план записаны после слияния RT-3953; первый круг чтения плана — 3 блокера (профиль не доходит до
  движка, отдача привязана к пути, а не к отпечатку), план переписан до окна, второй круг — ok у всех трёх ролей
