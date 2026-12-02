# План

**Task:** RT-3880 · **Branch:** RT-3880-rules-review-3877
**Behaviour:** unchanged — пять правок текстов правил по разбору RT-3877, слово владельца «Все реальные»; приложения и кит не правятся

## Точки

- **A:** в RT-3877 две проверки плана были голыми наборами и зелёными до работы, план правился после одобрения без нового вопроса владельцу; пункт правила описывал код невлитой ветки RT-3860 как код дерева; новый промах образца метрики дважды противоречил образцовой строке своего файла; правило счёта метрики дописано после плана; `git commit … && git push` отказан целиком, коммит потерян. Ни один текст пакета этого не называет.
- **Эта задача доводит до:** холодная часть `task-flow-plan` велит сцеплять проверку набора со счётом своего текста и спрашивать владельца после правки плана, компаньон называет отказ `plan-red`; `task-flow-archive` велит сверять находку по невлитой ветке с основой новой ветки; `spec-driven-rule` велит читать новый промах против образцовой строки своего образца; `task-flow-cycle` называет промахом метрику по задачам без правила счёта; `git-workflow-commit` называет отказ отправки, сцепленной с коммитом.
- **Признак:** пять текстов стоят в своих файлах и разложены; `pnpm run -s agent-kit:check` → exit 0; `node tools/check-specs.mjs`, `node tools/check-file-size.mjs`, `node tools/check-dupes.mjs` → exit 0.
- **Milestone G of the epic:** нет эпика: работа вне эпика по слову владельца «Все реальные».
- **Metric:** серьёзные находки первого круга ревью на задачах слоя правил — число N, которое исполнитель передаёт `review-path.mjs --round-two --serious N` и которое запись архива задачи держит строкой «serious N»; направление — вниз. Выборка — задачи, чей diff, без файлов учёта задачи (`docs/tasks/`, `docs/archive/`, `.claude/rt-kit/assignments.md`), правит только тексты `.claude/skills/` и `projects/agent-kit/assets/`; одна задача — одно число; задача, в записи архива которой нет строки «serious N», не считается, и это пишется в ход. База RT-3877: 3 — `grep -o 'serious [0-9]*' docs/archive/RT-3877-rules-review-3860.md | head -1` → `serious 3` (в ветке `RT-3877-rules-review-3860`). Шум неизвестен: база с одной задачи текстов; вывод — после двух следующих таких задач, одна — наблюдение. Наблюдения без своего числа: отказ `plan-red` «green before the work» (A) и отказ сторожа отправки на `commit … && push` (E) в ходе следующих задач.

## Решение

No decision: правятся только тексты правил, образцов и компаньона, ни один символ кода не добавляется и не меняется.

## След задачи

| Что | Где |
| --- | --- |
| Package texts (правится) | `projects/agent-kit/assets/pitfalls/task-flow-plan.md`, `projects/agent-kit/assets/pitfalls/task-flow-archive.md`, `projects/agent-kit/assets/patterns/spec-driven-rule.md`, `projects/agent-kit/assets/patterns/task-flow-cycle.md`, `projects/agent-kit/assets/pitfalls/task-flow-cycle.md`, `projects/agent-kit/assets/pitfalls/git-workflow-commit.github.md`, `projects/agent-kit/assets/pitfalls/git-workflow-commit.gitlab.md`, `projects/agent-kit/assets/pitfalls/git-workflow-commit.azure.md` |
| Laid out (правится) | `.claude/skills/task-flow-plan/pitfalls.md`, `.claude/skills/task-flow-archive/pitfalls.md`, `.claude/skills/spec-driven-rule/SKILL.md`, `.claude/skills/task-flow-cycle/`, `.claude/skills/git-workflow-commit/pitfalls.md` |
| Companion (правится) | `.claude/skills/task-flow-plan/implementation.md` |
| Assignments | `.claude/rt-kit/assignments.md` — строка назначения, правлена коммитом плана |
| Laws | `docs/constitution/work-conduct.md`, `docs/constitution/project-documentation.md`, `docs/constitution/delivery.md` |

## Что считается сделанным

- В холодной части `task-flow-plan` стоит пункт о проверке целого набора, зелёной до работы: она сцепляется со счётом своего текста шага, а после правки плана владельца спрашивают снова, со ссылкой на соседнюю статью о неизменном одобренном плане; компаньон называет отказ `plan-red`.
- В холодной части `task-flow-archive` стоит пункт о находке по невлитой ветке.
- В образце `spec-driven-rule` промах о статье над чужим предметом дополнен сверкой нового промаха с образцовой строкой.
- В образце `task-flow-cycle` и его холодной части стоит промах «метрика по задачам без правила счёта».
- В холодной части `git-workflow-commit` всех трёх вариантов (GitHub, GitLab, Azure) пункт о двух коммитах в одном вызове дополнен отправкой, сцепленной с коммитом; дописка не длиннее двух строк, а если разложенная копия выходит за предел длины, сжимается сам этот пункт.
- Пакет разложен, проверки спек, длины и повторов зелёные.

## Этапы

### 1. Тексты правил и раскладка

- **Steps:**
    1. Пункт о проверке целого набора, зелёной до работы, стоит в холодной части `task-flow-plan` вместе с вопросом владельцу после правки плана
       Check: `awk '/measures nothing alone/ { a = 1 } /count of the step.s own text/ { b = 1 } /the owner is asked again/ { c = 1 } END { print a + b + c }' projects/agent-kit/assets/pitfalls/task-flow-plan.md` → = 3
    2. Компаньон `task-flow-plan` называет отказ `plan-red`
       Check: `awk '/runPlanRed/ { n++ } END { print n + 0 }' .claude/skills/task-flow-plan/implementation.md` → = 1
    3. Пункт о находке по невлитой ветке стоит в холодной части `task-flow-archive`
       Check: `awk '/checked against the base of the new branch/ { n++ } END { print n + 0 }' projects/agent-kit/assets/pitfalls/task-flow-archive.md` → = 1
    4. Промах о статье над чужим предметом в образце `spec-driven-rule` дополнен сверкой с образцовой строкой
       Check: `awk '/a miss the sample breaks teaches both/ { n++ } END { print n + 0 }' projects/agent-kit/assets/patterns/spec-driven-rule.md` → = 1
    5. Промах «метрика по задачам без правила счёта» стоит в образце `task-flow-cycle`
       Check: `awk '/without its rule of counting/ { n++ } END { print n + 0 }' projects/agent-kit/assets/patterns/task-flow-cycle.md` → = 1
    6. Тот же промах стоит в холодной части `task-flow-cycle`
       Check: `awk '/without its rule of counting/ { n++ } END { print n + 0 }' projects/agent-kit/assets/pitfalls/task-flow-cycle.md` → = 1
    7. Пункт о двух коммитах в одном вызове дополнен отправкой, сцепленной с коммитом, во всех трёх вариантах
       Check: `awk '/A push chained after a commit/ && !s[FILENAME]++ { n++ } END { print n + 0 }' projects/agent-kit/assets/pitfalls/git-workflow-commit.github.md projects/agent-kit/assets/pitfalls/git-workflow-commit.gitlab.md projects/agent-kit/assets/pitfalls/git-workflow-commit.azure.md` → = 3
    8. Пакет разложен в дерево, тексты в пределах длины, без повторов, спеки сходятся
       Check: `pnpm run -s agent-kit:check && node tools/check-specs.mjs && node tools/check-file-size.mjs && node tools/check-dupes.mjs && awk '/measures nothing alone|checked against the base of the new branch|a miss the sample breaks teaches both|without its rule of counting|A push chained after a commit/ { n++ } END { print n + 0 }' .claude/skills/task-flow-plan/pitfalls.md .claude/skills/task-flow-archive/pitfalls.md .claude/skills/spec-driven-rule/SKILL.md .claude/skills/task-flow-cycle/SKILL.md .claude/skills/task-flow-cycle/pitfalls.md .claude/skills/git-workflow-commit/pitfalls.md` → = 6
- **Readiness sign:** пять текстов стоят, раскладка и проверки текстов зелёные.
- **Verified by:** `pnpm run -s agent-kit:check` и `node tools/check-file-size.mjs` — exit 0.

## Чего эта работа не делает

- Движок `plan-red` не чинится: `tools/flow-plan.mjs:approvingEntry` засчитывает одобрение, данное до правки плана, на полном пути; это код и его сценарии, а вопрос владельцу был о текстах. Вопрос о нём владельцу задаётся в ответе о сдаче этой задачи.
- Предложения в приём не отправляются: приём отвечает 400 на токен этого дерева.
- Ветка взята от ветки RT-3877 (цепочка #3874 → #3879 → эта): промах D стоит после промаха RT-3877; вливается после #3879.
