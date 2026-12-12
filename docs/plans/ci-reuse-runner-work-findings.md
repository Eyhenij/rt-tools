# Находки эпика «CI не делает работу, которую машина раннера уже сделала»

Находки ревью правил по задачам эпика RT-4074. Раздел на задачу, строка на находку; владелец читает их
по концу эпика.

## RT-4075 — CI ставит зависимости из постоянного хранилища pnpm раннера

- **Измеритель `measure.progress.mirrors` читает коммиты, а не рабочую копию, и правило об этом молчит.**
  Progress закоммичен сразу со всеми `[x]`, измеритель не нашёл версии с одним `[>]`, пришлось разбивать
  неотправленный коммит (`tools/task-flow/measure/progress.mjs:14-29`). Предложение: после фразы «Exactly
  one step carries the mark of going on right now, while any step is not done.» дописать «The measure reads
  commits, not the working copy: the progress is committed once with the first step at `[>]` before any step
  is marked done.» **Address:** rules layer — `rules/task-flow-plan.md`.
- **Проверка набора сверяет шаги конвейера по имени, а холодная часть статьи «never narrower» этого не
  говорит.** План переименовывал шаг «Cache node_modules» и не трогал `.claude/rt-kit/checks.json:95`;
  `check-push-gate` стал бы красным (`tools/check-push-gate.mjs:59`). Предложение: в холодную часть
  `git-workflow` после «a warning reads as permission.» дописать «The step is matched by its name, so
  renaming a pipeline step renames its declaration in the same commit.» (github, gitlab, azure).
  **Address:** rules layer — `pitfalls/git-workflow.2.*.md`.
- **Паттерн входа по передаче не велит убрать раздел передачи из progress.** Блок «задача-взята» прошлой
  сессии ушёл в diff первого круга, его нашли две роли, понадобился лишний коммит. Предложение: в раздел
  «Entry from a session handover» добавить «The handover section leaves the progress by the first commit of
  the session — once the work moved on, its state is past, and a review reads it in the diff as a second
  truth.» **Address:** rules layer — `patterns/task-flow-resume.md`.
- **Отказы проверок называют недочёт, но не место текста, которое его даёт.** Строка причины плана была
  отказана, пока источник стоял до первого тире; роль прочла план через `2>&1 | head`, и чтение не
  засчиталось. Каждое стоило повтора. Предложение: в отказ `causeProblem` дописать «the source stands after
  the first « — » of the line, the cause before it»; в подсказку `promptFor` — «`plan-read <file> --part N` as
  a call of its own per part, with no pipe or redirection». **Address:** rules layer —
  `checks/flow-decision.mjs`, `checks/plan-proof.mjs`.

## RT-4076 — суточный и ручной запуск CI без кэша nx

- **Карта правил не видит `$GH pr …` и `$GH api …`** — серьёзная.
  - Где: `projects/agent-kit/assets/defaults/gate-map.sh:194-248`. Узоры зовут `gh` через переменную, и с ней
    правило `git-workflow-hosting` не требуется ни на создании PR, ни на правке тела.
  - На этой задаче `gh pr edit` упал на правах GraphQL, хотя незагруженное правило велит REST.
  - Предложение: в узорах `rt_gate_invokes` вместо `(gh|glab)` писать `(gh|glab|\\\$\{?GH\}?)`; добавить
    случаи в сценарии карты.
  - **Address:** rules layer — `defaults/gate-map.sh`.
- **Проверка текстов спорит с «таблицы ролей дословно»** — средняя.
  - `task-delivery-loop-run` велит брать таблицы ролей дословно, а проверка текстов запретила в них одно
    слово своего словаря, и таблицу пришлось поправить.
  - Предложение: таблицы ролей в теле PR идут в блоке ```` ```text ````, его проверка не судит.
  - **Address:** tree — `.claude/skills/task-delivery-loop-run/SKILL.md`.
- **Роль читает `docs/plans/`, проверка его не судит** — средняя.
  - `plan-drift.mjs:diffReadOf` прячет от роли только `docs/tasks` и `docs/archive`, а вердикт не судит ещё
    `docs/plans/` и служебные файлы `.claude/rt-kit/`.
  - qa-engineer дал `drift` на файле находок, который проверка не судит; это стоило круга.
  - Предложение: прятать от роли те же каталоги, что `SERVICE`.
  - **Address:** rules layer — `checks/plan-drift.mjs`.
- **Находкам ревью правил при открытом PR нет места в тексте** — низкая.
  - Отправка в ветку открытого PR или прямо в ветку эпика требует набора той ветки.
  - Предложение: в `task-flow-archive` сказать, что находки после открытия PR идут веткой следующей задачи.
  - **Address:** rules layer — `pitfalls/task-flow-archive.md`.
- **Проверка шага с новым флагом запускает старую команду по-настоящему** — низкая.
  - Чтение плана запустило настоящий набор затронутого: старый скрипт не знал `--all --print-base`.
  - Предложение: в `task-flow-plan` сказать, что такая проверка сначала ищет флаг в тексте скрипта.
  - **Address:** rules layer — `pitfalls/task-flow-plan.md`.

## RT-4077 — правила и спецификация снимков говорят, как снимает CI

- **Чтения ролей не засчитаны из-за `cd … &&`** — высокая.
  - `tools/plan-proof.mjs:27` требует голый вызов, а роли добавляют `cd`, потому что хост сбрасывает их
    каталог; тексты ролей запрещают только пайп и перенаправление. Два отказа plan-red в этой задаче.
  - Предложение: в `qa-engineer`, `goal-critic`, `product-strategist` и в `promptFor` дописать «без `cd` и
    другой команды перед вызовом; пути абсолютные».
  - **Address:** rules layer — `agents/*.md`, `checks/plan-proof.mjs`.
- **Исполнитель не знает, что файл передачи плана кладёт проверка** — средняя.
  - Write и shell отказаны; файл кладёт `plan-handed.mjs` на первом окне.
  - Предложение: в `task-flow-plan` дописать это к статье о передаче плана.
  - **Address:** rules layer — `rules/task-flow-plan.md`.
- **Ветку каскада судят против ветки эпика** — средняя.
  - `plan-drift.mjs:baseOf` не видит базу PR; файлы соседней ветки требуют строк «Файл добавлен», которые
    после её слияния устаревают и уходят в запись архива.
  - Предложение: брать базу PR или ветку сверху; иначе — строка в `git-workflow-stack`.
  - **Address:** rules layer — `checks/plan-drift.mjs`.
- **Поиск по дереву в проверке плана задевает соседние копии** — средняя.
  - `grep -r` по `.claude` читает `.claude/worktrees`.
  - Предложение: в `task-flow-plan` — «поиск по дереву — `git grep`».
  - **Address:** rules layer — `rules/task-flow-plan.md`.
- **Правка скрипта шага снимков снимает весь набор** — средняя.
  - `STEP_SCRIPTS` в `tools/visual/affected-stories.mjs` ловит и правку комментария.
  - Предложение: строка в `ui-component-tests-visual`.
  - **Address:** tree — `.claude/skills/ui-component-tests-visual/SKILL.md`.
- **Сценарии наследуют окружение набора** — средняя.
  - Сценарий команды затронутого наследовал `RT_AFFECTED_BASE` и краснел под набором.
  - Предложение: в `git-workflow-push` к статье о настройках сценариев — «сценарий команды, которую зовёт
    набор, снимает её переменные».
  - **Address:** rules layer — `rules/git-workflow-push.github.md`.
- **Задачи эпика заведены по посылкам одного запуска CI** — высокая.
  - Посылки RT-4076 и RT-4077 ложны: шаг прячет вывод целей.
  - Предложение: в `epic-flow-declare` — посылку сверять с настройкой шага и `git log` его файлов до карточки.
  - **Address:** rules layer — `patterns/epic-flow-declare.md`.
- **`task-delivery-loop-run` на пределе строк** — средняя.
  - 329 из 330; перенос строки в этой задаче дал красный набор.
  - Предложение: вынести закрытие, набор и PR в шаблон `task-delivery-loop-ship`.
  - **Address:** tree — `.claude/skills/task-delivery-loop-run/SKILL.md`.

## Left unresolved

- **Все находки RT-4075, RT-4076 и RT-4077** — правки пакета правил и дерева ждут решения владельца по
  концу эпика.
