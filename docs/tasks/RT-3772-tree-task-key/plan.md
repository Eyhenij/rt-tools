# План

**Task:** RT-3772 · **Branch:** RT-3772-tree-task-key
**Spec:** `docs/specs/agent-kit/turn-guards/flow-script/spec.md`
**Behaviour:** changes

## Точки

- **A:** движок ставит в меню застревания `RT-` и номер задачи, отбросив ключ ветки: в дереве с ключом `VM`
  вариант выходит «отложить RT-4171», судья вопросов его отбивает, владельцу нечего выбрать. Выходы 11, 12 и
  13 ищут ветки задач эпика только с началом `RT-`: в таком дереве выход 11 не находит ветку следующей задачи.
- **Эта задача доводит до:** меню несёт ключ ветки целиком — «отложить VM-4171»; выходы 11–13 ищут ветки задач
  по ключу ветки эпика; текст судьи вопросов один раз определяет `RT-N` как ключ ветки задачи любого дерева,
  для всех мест файла, «Одобряю план RT-N» тоже.
- **Признак:** набор `task-key.test.sh` со случаями SC-AK-2034 и SC-AK-2035 даёт «0 провалов»; три хода
  SC-AK-2034 зелёные в `turn-replay.test.sh`; `judge-replay.mjs --key ask --only 2034` даёт «3 of 3 match» после
  правки текста судьи. Тот же прогон на прежнем тексте записан в ход работы: расхождение — правка текста
  причина исправления, совпадение — уточнение, а причина только в движке.
- **Веха G эпика:** обе правки эпика RT-3754 влиты в main и выпущены новой версией `@rt-tools/agent-kit`;
  признак вехи в плане эпика называет и правку RT-3772.
- **Metric:** нет: меню и выходы эпика в дереве с ключом не `RT`.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/task-flow/measure/epic-text.mjs:keyOfBranch` — ключ задачи из имени ветки, `VM` из `VM-4171-x`, null без ключа. `projects/agent-kit/assets/task-flow/measure/epic.mjs:nextTaken`, `mergedMarked`, `finished` — начало имени веток задач берётся по ключу ветки эпика, без него — текущей ветки, без обоих — `RT-`, как сегодня. `projects/agent-kit/assets/checks/task-flow-script.mjs:runVerdict` — передаёт в меню ключ и номер, `VM-4171`. `projects/agent-kit/assets/checks/flow-verdict.mjs:menuOptions` — ставит переданный ключ задачи на место `RT-N`. `projects/agent-kit/assets/hooks/ask-judge.md` — одна фраза определяет `RT-N` для всего текста. `projects/agent-kit/tests/turn-replay-lib.mjs:stopFeedback` — меню записанного хода несёт ключ фикстуры |
| Dependencies | `epic.mjs` берёт `keyOfBranch` из `epic-text.mjs`, как уже берёт `taskOfBranch`; `flow-verdict.mjs` не читает ветку, ключ приходит аргументом |
| Coupling | `projects/agent-kit/assets/task-flow/measure/epic.mjs` исходящие 3 → 3; `projects/agent-kit/assets/task-flow/measure/epic-text.mjs` исходящие 0 → 0; `projects/agent-kit/assets/checks/flow-verdict.mjs` исходящие 2 → 2; циклов нет; импортов мимо входа нет |
| Patterns | Information Expert — `projects/agent-kit/assets/task-flow/measure/epic-text.mjs:keyOfBranch`: имя ветки разбирает модуль, который уже держит `taskOfBranch`; dropped: второе выражение в `epic.mjs`. Ключ из настройки дерева отклонён: `board.taskKey` пуст в деревьях без доски, а ветка несёт ключ всегда; так же уже делает `flow-guard-run.mjs` |
| Terms | ключ задачи — буквы перед номером в имени ветки, `RT` или `VM`; слово стоит в правиле `git-workflow`, новых слов нет |
| Input | имя ветки: `VM-4171-x` — меню «отложить VM-4171»; `RT-7-x` — «отложить RT-7», как раньше; `4171-x` без ключа и ветка без номера — вариант остаётся «отложить RT-N». Ветка эпика `VM-10-epic` — выход 11 находит ветку `VM-13-next` и не засчитывает `RT-13-next`; выход 13 берёт вершину ветки `VM-` задачи; ветки эпика без ключа и текущая ветка без ключа — поиск по `RT-`, как сегодня. SC-AK-2034, SC-AK-2035, `projects/agent-kit/tests/task-key.test.sh`. Выход 12: строка «влито», ветка `VM-12-x` осталась на сервере — не выход. Ветка эпика без ключа и текущая `VM-12-x` — поиск по `VM-`. Записанные ходы на ветке `VM-4171-x`, которую называет команда отправки: меню «отложить VM-4171», «подскажу путь» после двух отказов — пропуск; меню «отложить RT-4171» — задержка; «Одобряю план VM-4171» после ролей — пропуск. Меню в ходе собирает фикстура, а меню движка доказывает набор `task-key.test.sh`. SC-AK-2034, `projects/agent-kit/tests/turn-replay.test.sh` |
| Bounds | варианты меню и слова `words.menu` не меняются; ответ владельца читается с любым ключом, как раньше; деревья с ключом `RT` получают то же меню и те же выходы; фраза «The options are exactly two: «отложить RT-N» with the task number» судьи остаётся; хостинг не спрашивается чаще |
| Priority | простота над общностью: ключ берётся из ветки, которую дерево уже называет, без новой настройки |
| Budget | `projects/agent-kit/assets/task-flow/measure/epic-text.mjs` плюс 6; `projects/agent-kit/assets/task-flow/measure/epic.mjs` плюс 6; `projects/agent-kit/assets/checks/flow-verdict.mjs` плюс 2; `projects/agent-kit/assets/checks/task-flow-script.mjs` плюс 2; `projects/agent-kit/assets/hooks/ask-judge.md` плюс 3; `projects/agent-kit/tests/turn-replay-lib.mjs` плюс 2; new code files: 1; new dependencies: 0 |

## След задачи

| What                    | Where                                                                 |
| ----------------------- | --------------------------------------------------------------------- |
| Specs (правится)        | `docs/specs/agent-kit/turn-guards/spec.md`, `docs/specs/agent-kit/turn-guards/implementation.md`, `docs/specs/agent-kit/turn-guards/scenarios.md`, `docs/specs/agent-kit/turn-guards/flow-script/exit/spec.md`, `docs/specs/agent-kit/turn-guards/flow-script/exit/scenarios.md`, `docs/specs/agent-kit/turn-guards/flow-script/exit/implementation.md`, `docs/specs/agent-kit/turn-guards/flow-script/epic/spec.md`, `docs/specs/agent-kit/turn-guards/flow-script/epic/scenarios.md`, `docs/specs/agent-kit/turn-guards/flow-script/epic/implementation.md` |
| Plans (правится)        | `docs/plans/intake-plan-approval.md`                                  |
| Laws                    | `docs/constitution/work-conduct.md`                                   |
| Rules                   | `.claude/skills/task-flow/`, `.claude/skills/git-workflow/`           |
| Code (правится)         | `projects/agent-kit/assets/task-flow/measure/epic-text.mjs`, `projects/agent-kit/assets/task-flow/measure/epic.mjs`, `projects/agent-kit/assets/checks/flow-verdict.mjs`, `projects/agent-kit/assets/checks/task-flow-script.mjs`, `projects/agent-kit/assets/hooks/ask-judge.md` |
| Tests (правится)        | `projects/agent-kit/tests/task-key.test.sh` — новый, `projects/agent-kit/tests/turn-replay-lib.mjs`, `projects/agent-kit/tests/turn-replay.test.sh`, `projects/agent-kit/tests/turn-replay.expected.json`, `projects/agent-kit/tests/fixtures/turn-replay/`, `projects/agent-kit/tests/turn-exit-guard.test.sh`, `projects/agent-kit/tests/turn-exit-guard-foreign.test.sh` |

## Что считается сделанным

- На ветке `VM-4171-x` меню отказа несёт «отложить VM-4171» и «подскажу путь»; на ветке `RT-7-x` — «отложить
  RT-7»; на ветке без ключа и без задачи — «отложить RT-N».
- С веткой эпика `VM-10-epic` выход 11 засчитывает ветку `VM-13-next` следующей задачи и не засчитывает
  `RT-13-next`; выходы 12 и 13 находят ветки задач по тому же ключу; без ключа у обеих веток поиск идёт по
  `RT-`, как сегодня.
- Текст судьи вопросов одной фразой определяет `RT-N` как ключ ветки задачи любого дерева; модель судьи
  пропускает меню «отложить VM-4171» и «Одобряю план VM-4171» и задерживает «отложить RT-4171» на ветке
  `VM-4171-x`; прогон на прежнем тексте записан в ход работы.
- Признак вехи G в плане эпика называет фразу о ключе ветки в выпущенном `hooks/ask-judge.md`; вердикт записи
  2026-11-26 в плане эпика решает два её пункта об окнах разрешения для макетов; фраза о непересекающихся
  файлах задач поправлена.
- Прежние случаи меню и выходов эпика зелёные; разложенные копии совпадают с пакетом.

## Этапы

### 1. Меню несёт ключ ветки задачи

- **Steps:**
    1. Описать правило и сценарий SC-AK-2034 в описании выходов и в описании судьи вопросов
       Check: `set -o pipefail; grep -c 'SC-AK-2034' docs/specs/agent-kit/turn-guards/flow-script/exit/scenarios.md docs/specs/agent-kit/turn-guards/flow-script/exit/implementation.md docs/specs/agent-kit/turn-guards/implementation.md | grep -c ':[1-9]'` → = 3
    2. Записать случаи SC-AK-2034 в новый набор ключа задачи
       Check: `grep -c 'SC-AK-2034' projects/agent-kit/tests/task-key.test.sh` → >= 3
    3. Передать в меню ключ ветки целиком
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/task-key.test.sh 2>&1 | grep -c '^  ok .*SC-AK-2034'` → >= 3
    4. Записать три хода SC-AK-2034 на ветке `VM-4171-x`
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/turn-replay.test.sh 2>&1 | grep -c '^  ok .*SC-AK-2034'` → >= 3
    5. Прогнать модель судьи на ходах SC-AK-2034 с прежним текстом и записать итог в ход работы
       Check: `grep -c 'judge replay: ' docs/tasks/RT-3772-tree-task-key/progress.md` → >= 1
    6. Определить в тексте судьи `RT-N` как ключ ветки задачи любого дерева
       Check: `grep -c 'key of the task branch' projects/agent-kit/assets/hooks/ask-judge.md` → = 1
    7. Прогнать модель судьи на ходах SC-AK-2034 с новым текстом
       Check: `node projects/agent-kit/tests/judge-replay.mjs --key ask --only 2034` → `judge replay: 3 of 3 match`
- **Readiness sign:** меню на ветке с ключом `VM` несёт «отложить VM-4171», судья его пропускает.
- **Verified by:** меню на ветке `VM-4171-x` — `bash projects/agent-kit/tests/task-key.test.sh` и прогон шага 7; прежние ходы не сломаны — `bash projects/agent-kit/tests/turn-exit-guard.test.sh` и `bash projects/agent-kit/tests/turn-replay.test.sh`; последняя строка каждого набора «… ok, 0 провалов».

### 2. Выходы эпика ищут ветки задач по ключу ветки эпика

- **Steps:**
    1. Описать правило и сценарий SC-AK-2035 в описании эпика
       Check: `set -o pipefail; grep -c 'SC-AK-2035' docs/specs/agent-kit/turn-guards/flow-script/epic/scenarios.md docs/specs/agent-kit/turn-guards/flow-script/epic/implementation.md | grep -c ':[1-9]'` → = 2
    2. Записать случаи SC-AK-2035 в набор ключа задачи
       Check: `grep -c 'SC-AK-2035' projects/agent-kit/tests/task-key.test.sh` → >= 6
    3. Искать ветки задач эпика по ключу ветки эпика
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/task-key.test.sh 2>&1 | grep -c '^  ok .*SC-AK-2035'` → >= 6
- **Readiness sign:** выходы 11–13 в дереве с ключом `VM` находят ветки задач эпика, без ключа ищут как сегодня.
- **Verified by:** `bash projects/agent-kit/tests/task-key.test.sh` и `bash projects/agent-kit/tests/task-flow-script.test.sh` — последняя строка каждого «… ok, 0 провалов».

### 3. Разложенные копии и веха эпика

- **Steps:**
    1. Разложить пакет в дерево
       Check: `grep -c 'key of the task branch' .claude/hooks/ask-judge.md` → = 1
    2. Назвать правку RT-3772 в признаке вехи G плана эпика
       Check: `grep -c 'key of the task branch' docs/plans/intake-plan-approval.md` → = 1
    3. Решить в вердикте записи 2026-11-26 её пункты об окнах разрешения для макетов в тексте судьи
       Check: `set -o pipefail; grep '2026-11-26-mockup-word-and-question-judge-loop' docs/plans/intake-plan-approval.md | grep -c 'ask-judge.md'` → = 1
    4. Поправить в плане эпика фразу о непересекающихся файлах задач
       Check: `grep -q 'не пересекаются по файлам' docs/plans/intake-plan-approval.md` → exit 1
- **Readiness sign:** разложенные копии совпадают с пакетом, признак вехи называет обе правки эпика.
- **Verified by:** `pnpm run agent-kit:check` — код 0.

## Чего эта работа не делает

- Не вводит ключ задачи в настройку дерева: ветка его уже несёт, а `board.taskKey` пуст в деревьях без доски.
- Не правит хук макетов из той же записи: он дерева, не пакета; меру вне эпика закрыл выпуск 0.41.0.
- Не правит примеры «отложить RT-N» в правилах `turn-conduct` и `defaults/turn-map.md`: там это образец, а
  меню судья сверяет с отказом проверки.
- Не правит подстановку `?? 'RT'` в `checks/flow-forecast.mjs:211` и пустой `settings.key` в
  `checks/flow-guard-run.mjs:81` на ветке без ключа: сценарий с ключом `VM` они не ломают.
- Не учит проигрыватель записанных ходов деревьям с веткой не `RT`: меню движка доказывает набор
  `task-key.test.sh`.
