# План

**Task:** RT-4077 · **Branch:** RT-4077-ci-visual-affected-stories
**Описание фичи:** не нужно — задача правит тексты правил, спецификацию снимков, сценарий и план эпика; приложения и кит не меняются
**Behaviour:** unchanged — владелец выбрал «Снимки по затронутому», а код снимает затронутое с 08.12; задача приводит к нему тексты
**Путь:** полный — правка правил `git-workflow-push` и `task-delivery-loop-run` относится к защите правил
**Причина:** правило дерева о снимках витрины в CI говорит, что заявка в `main` снимает весь набор, а код с 08.12 снимает только затронутое, и полный набор снимков теперь идёт в суточном запуске без кэша — `tools/visual/project.json`

## Points

- **A:** CI на заявке в `main` уже снимает только затронутые истории: цель `visual-tests:visual` получает
  `--affected $RT_AFFECTED_BASE` (коммит 59c86879d, 08.12). Три текста говорят обратное: правило
  `git-workflow-push` («the whole set is the pipeline's step on a PR into `main`»), правило цикла задач
  `task-delivery-loop-run` («The whole set is the step of a PR into `main`»), спецификация снимков
  («the whole set is not run on a request until the full run (RT-4047)»). План эпика называет снимки «целиком
  при любой правке кита» и ждёт от B3 ускорения CI.
- **This task reaches:** правила, спецификация и план эпика говорят, как есть: ветка и заявка снимают
  затронутое, весь набор снимает суточный и ручной запуск на `main`. Сценарий держит все три звена связки:
  шаг CI на заявке даёт базу, команда затронутого кладёт её в окружение, цель снимков превращает её в
  `--affected`.
- **Sign:** `node tools/visual/affected-stories.mjs --base 27d997fb4~1 --head 27d997fb4` → «снять: 5 из 323»
  (правка одного шаблона панели выбора диапазона дат); `bash tools/tests/test-affected.test.sh` — 20 проверок.
  Видят исполнитель и роли. В журнале CI строки выбора нет: nx прячет вывод успешной цели, и посылка держится
  на чтении кода и локальном выборе.
- **Milestone G of the epic:** время CI на PR тратится только на то, чего набор не делал; снимки по
  затронутому — часть G, полученная до эпика; задача делает её записанной и проверяемой.
- **Metric:** нет: тексты расходились с кодом.
- **Ускорение:** задача время CI не снимает: выбор историй на заявке работает с 08.12. Узкая правка всё равно
  собирает всю витрину (`tools/visual/visual-gate.mjs`: сборка идёт при любом непустом выборе), и это время
  задача не трогает.

## Decision

No decision: правка меняет тексты двух правил и спецификации, добавляет два сценария и правит строки плана
эпика — ни нового файла кода, ни новой функции или экспорта.

## Task footprint

| What | Where |
| --- | --- |
| Надстройка правила (правится: раздел «This tree») | `.claude/rt-kit/overrides/rules/git-workflow-push.github.md` |
| Разложенное правило (правится раскладкой) | `.claude/skills/git-workflow-push/SKILL.md` |
| Правило цикла задач дерева (правится: строка о снимках) | `.claude/skills/task-delivery-loop-run/SKILL.md` |
| Спецификация снимков (правится: строка привязки SC-UKV-1911) | `docs/specs/ui-kit-v2/snapshots/implementation.md` |
| Сценарии команды затронутого (правится: связка базы и цели снимков) | `tools/tests/test-affected.test.sh` |
| План эпика (правится: посылки, признак B3, порядок веток, строка о ночном наборе) | `docs/plans/ci-reuse-runner-work.md` |

## What counts as done

- Все шаги совпали по `step N.M`.
- Живая проверка: команда цели снимков с базой заявки даёт `--affected origin/main`, без базы — без флага;
  выбор историй на правке одного компонента — «снять: 5 из 323»; `grep -rn "step of a PR into\|pipeline's step on a PR" .claude/skills .claude/rt-kit docs/specs`
  ничего не находит (соседние копии в `.claude/worktrees` эта задача не правит).

## Stages

### 1. Правила, спецификация и сценарий говорят, как снимает CI

- **Steps:**
    1. Раздел «This tree» правила `git-workflow-push` называет снимки заявки затронутыми, а весь набор — суточным запуском
       Check: `grep -q "the whole set is shot by the daily run" .claude/skills/git-workflow-push/SKILL.md && ! grep -q "whole set is the pipeline's step on a" .claude/skills/git-workflow-push/SKILL.md && pnpm run agent-kit:check` → exit 0
    2. Правило цикла задач и спецификация снимков называют суточный запуск, а не заявку
       Check: `grep -q "the whole set is shot by the daily run" .claude/skills/task-delivery-loop-run/SKILL.md && ! grep -q "step of a PR into" .claude/skills/task-delivery-loop-run/SKILL.md && grep -q "the daily run" docs/specs/ui-kit-v2/snapshots/implementation.md && ! grep -q "until the full run (RT-4047)" docs/specs/ui-kit-v2/snapshots/implementation.md` → exit 0
    3. Сценарий держит все звенья: шаг CI на заявке даёт базу, команда кладёт её в окружение, цель снимков делает из неё `--affected`
       Check: `set -o pipefail; grep -q "the snapshot target takes the base" tools/tests/test-affected.test.sh && grep -q "the pull request run hands its base to the snapshot target" tools/tests/test-affected.test.sh && bash tools/tests/test-affected.test.sh | tail -1` → /^test-affected: 20 ok, 0 failures$/
- **Readiness sign:** правила, спецификация и сценарий говорят то же, что `tools/visual/project.json`.
- **Verified by:** проверки шагов.

### 2. План эпика говорит, как есть

- **Steps:**
    1. Признак B3 называет коммит, с которого CI снимает затронутое, и замер на правке одного компонента
       Check: `set -o pipefail; grep -q "B3 (RT-4077):.*59c86879d" docs/plans/ci-reuse-runner-work.md && grep -q "снять: 5 из 323" docs/plans/ci-reuse-runner-work.md && node tools/visual/affected-stories.mjs --base 27d997fb4~1 --head 27d997fb4 | head -1` → `снять: 5 из 323`
    2. План эпика называет посылки, которые не подтвердились, не ждёт от B3 ускорения, не связывает RT-4077 с CI и называет суточный запуск RT-4076 без закрытия RT-4047
       Check: `grep -q "Посылки, которые не подтвердились" docs/plans/ci-reuse-runner-work.md && ! grep -q "двигают B1 и B3" docs/plans/ci-reuse-runner-work.md && ! grep -q "его правят RT-4075 и RT-4077" docs/plans/ci-reuse-runner-work.md && ! grep -q "RT-4047, она отложена" docs/plans/ci-reuse-runner-work.md && grep -q "суточный запуск RT-4076 гонит полный набор без кэша" docs/plans/ci-reuse-runner-work.md` → exit 0
- **Readiness sign:** план эпика не обещает того, что уже сделано, и не отрицает того, что сделала RT-4076.
- **Verified by:** проверки шагов.

## What this work does not do

- Не правит заголовок `tools/visual/affected-stories.mjs`, хотя он повторяет ту же устаревшую фразу: файл —
  скрипт шага снимков (`STEP_SCRIPTS` в нём самом), и любая его правка снимает весь набор историй — в наборе
  перед отправкой этой задачи и на заявке эпика в `main`. Сейчас заявка эпика даёт «снять: нечего». Заголовок
  правится вместе с первой правкой кода этого скрипта.
- Не меняет выбор историй: правка настройки витрины, корневых `nx.json` и `package.json` законно снимает всё —
  так было в запуске 48199685693.
- Не меняет CI: шаг «Affected» уже передаёт базу, а суточный запуск RT-4076 с `--all` её не передаёт и снимает
  весь набор.
- Не ускоряет шаг снимков при узкой правке: `visual-gate.mjs` собирает всю витрину при любом непустом выборе.
  Куда уходит время шага — сборка витрины, браузер или съёмка — не замерено; кэш сборки витрины по входам —
  отдельная задача, если владелец её захочет.
- Не закрывает RT-4047: решает владелец по её карточке.
- Не правит причину плана эпика: она записана при одобрении; посылки, которые не подтвердились, план эпика
  называет отдельным разделом.
- Раскладка правила: правка идёт в надстройку, `pnpm run agent-kit:sync` раскладывает её в правило до проверки
  шага 1.1.
