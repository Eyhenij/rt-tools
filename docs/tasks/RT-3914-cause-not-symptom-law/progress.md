# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этапы-кончились`
- **Stage:** 3 of 3 — все шаги отмечены движком
- **Done:** этапы 1–3: закон, тексты и роли, движок, сценарии, раскладка, журнал. План одобрен 05.12
  (cd9f2a7e1dff), пересмотр со спекой и компаньонами прочитан ролями, `plan-red` перенёс одобрение на
  8654cb9f5eed; `plan-run` у qa — 12 шагов green.
- **Живая проверка (05.12):** из 159 планов эпиков в `docs/plans` строки причины нет ни у одного — каждое
  новое окно эпика её потребует; план эпика RT-3886 из истории получает отказ «carries no cause line»; план
  этой задачи проходит, источник — путь разбора. Наборы: flow-decision 158/158, plan-proof 83/83,
  plan-claims 49/49, flow-plan-forms 28/28, flow-step-guard-limits 38/38, flow-step-guard 140/140,
  flow-stage 68/68, hooks-silent-pass 107/107, owner-nudges 85/85.
- **Next step:** первый круг ревью ролями по диффу ветки
- **PR:** ещё не открыт

## Steps

The steps of the plan, all of them, with a mark each. Rewritten by every turn that moves the work.

- `[x]` done · `[>]` going on right now · `[ ]` not begun

Exactly one step carries `[>]`. The numbers and the names are copied from the plan and not
reworded: a check matches the two lists, and the turn exit guard counts what is not done yet.

- [x] 1.1 Статья закона о ходе работы
- [x] 1.2 Частные места ссылаются на закон
- [x] 1.3 Тексты хода задачи называют причину и её источник
- [x] 1.4 Роли сверяют работу с причиной и миссией
- [x] 1.5 Шаблон плана несёт строку причины
- [x] 2.1 Отказ плану без строки причины
- [x] 2.2 Запись плана судит строку причины
- [x] 2.3 Чтение разбора ролями эпика
- [x] 2.4 Окно о плане эпика ждёт строки причины и чтения разбора
- [x] 3.1 Сценарии спеки чтения плана
- [x] 3.2 Закон разложен в дерево
- [x] 3.3 Журнал пакета

## Decisions along the way

- **План эпика RT-3913 строки причины не несёт** — он одобрен до этой задачи; при его следующей правке
  окно потребует строку. Affected stage of the plan: нет.
- **Превышение:** `docs/specs/agent-kit/turn-guards/plan-read/spec.md` — две статьи раздела плана эпика и строка
  истории: проверка спек требует статью для каждой привязки новых `causeProblem`, `causeSources`,
  `analysisFault` в компаньоне спеки. Affected stage of the plan: 3.
- **Файл добавлен:** `docs/specs/agent-kit/turn-guards/plan-read/spec.md` — две статьи раздела плана эпика и строка истории: без них проверка спек отказывает привязкам новых функций.
- **Файл добавлен:** `.claude/skills/task-flow/implementation.md` — компаньон дерева называет новую статью правила `task-flow`: без него раскладка пишет долг статьи без адреса.
- **Файл добавлен:** `.claude/skills/task-flow-plan/implementation.md` — компаньон дерева называет новую статью о строке причины в шапке плана.
- **Файл добавлен:** `.claude/skills/epic-flow/implementation.md` — компаньон дерева называет новую статью об эпике из инцидента.
- **Файл добавлен:** `.claude/skills/task-delivery-loop/implementation.md` — компаньон правки правила цикла задачи: страж коммита не пускает правку статьи без компаньона.
- **Файл добавлен:** `projects/agent-kit/assets/checks/task-new-epic.github.mjs` — заготовка плана эпика несёт строку причины, иначе каждый новый эпик упирается в отказ окна (находка первого круга ревью).
- **Файл добавлен:** `tools/task-new-epic.mjs` — разложенная копия заготовки плана эпика.
- **Файл добавлен:** `projects/agent-kit/tests/task-new-epic.test.sh` — случай SC-AK-2267: заготовка эпика несёт строку причины.
- **Файл добавлен:** `projects/agent-kit/assets/samples/tasks/_template/grill.md` — шаблон разбора называет причину и источник, которые план переносит в шапку (находка первого круга ревью).
- **Файл добавлен:** `docs/tasks/_template/grill.md` — разложенная копия шаблона разбора.
- **Отказ от правки:** `projects/agent-kit/tests/flow-step-guard-limits.test.sh` — его записи плана отказаны раньше по форме проверки, до суда строки причины, и набор зелёный без правки (38 из 38).

## Sessions

### 2026-12-05

- разбор и план записаны, первое чтение ролями: 8 замечаний, все исправлены в разборе и плане
