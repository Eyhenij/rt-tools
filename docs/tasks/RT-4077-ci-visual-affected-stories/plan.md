# План

**Task:** RT-4077 · **Branch:** RT-4077-ci-visual-affected-stories
**Описание фичи:** не нужно — задача правит текст правила, сценарий и план эпика; приложения и кит не меняются
**Behaviour:** unchanged — владелец выбрал «Снимки по затронутому», а код снимает затронутое с 08.12; задача приводит к нему текст правила
**Путь:** полный — правка правила `git-workflow-push` относится к защите правил
**Причина:** правило дерева о снимках витрины в CI говорит, что заявка в `main` снимает весь набор, а код с 08.12 снимает только затронутое, и полный набор снимков теперь идёт в суточном запуске без кэша — `tools/visual/project.json`

## Points

- **A:** CI на заявке в `main` уже снимает только затронутые истории: цель `visual-tests:visual` получает
  `--affected $RT_AFFECTED_BASE` (коммит 59c86879d, 08.12). Правило `git-workflow-push` говорит обратное —
  «the whole set is the pipeline's step on a PR into `main`», — и исполнитель, читая правило, ждёт полного
  набора снимков на заявке. Запуск CI 48199685693 снимал всё законно: правка задевала настройку витрины.
- **This task reaches:** правило говорит, как есть: ветка и заявка снимают затронутое, весь набор снимает
  суточный и ручной запуск на `main`. Сценарий держит связку «база заявки → `--affected` у цели снимков».
- **Sign:** `grep -n "daily" .claude/skills/git-workflow-push/SKILL.md` показывает новую строку раздела
  «This tree»; `bash tools/tests/test-affected.test.sh` — 20 проверок. Видят исполнитель и роли.
- **Milestone G of the epic:** время CI на PR тратится только на то, чего набор не делал; снимки по
  затронутому — часть G, полученная до эпика; задача делает её записанной и проверяемой.
- **Metric:** нет: текст правила расходился с кодом.
- **Ускорение:** задача время CI не снимает: выбор историй на заявке уже работает с 08.12.

## Decision

No decision: правка меняет текст надстройки правила, добавляет два сценария и правит две строки плана эпика —
ни нового файла кода, ни новой функции или экспорта.

## Task footprint

| What | Where |
| --- | --- |
| Надстройка правила (правится: раздел «This tree») | `.claude/rt-kit/overrides/rules/git-workflow-push.github.md` |
| Разложенное правило (правится раскладкой) | `.claude/skills/git-workflow-push/SKILL.md` |
| Сценарии команды затронутого (правится: связка базы и цели снимков) | `tools/tests/test-affected.test.sh` |
| План эпика (правится: признак B3, строка о ночном наборе RT-4047) | `docs/plans/ci-reuse-runner-work.md` |

## What counts as done

- Все шаги совпали по `step N.M`.
- Живая проверка: команда цели снимков с базой заявки даёт `--affected origin/main`, без базы — без флага;
  `pnpm run agent-kit:check` зелёный после раскладки.

## Stages

### 1. Правило и сценарий говорят, как снимает CI

- **Steps:**
    1. Раздел «This tree» правила называет снимки заявки затронутыми, а весь набор — суточным запуском
       Check: `grep -q "daily" .claude/skills/git-workflow-push/SKILL.md && ! grep -q "whole set is the pipeline's step on a" .claude/skills/git-workflow-push/SKILL.md && pnpm run agent-kit:check` → exit 0
    2. Сценарий держит: база заявки доходит до цели снимков как `--affected`, без базы флага нет
       Check: `set -o pipefail; grep -q "the snapshot target takes the base" tools/tests/test-affected.test.sh && bash tools/tests/test-affected.test.sh | tail -1` → /^test-affected: 20 ok, 0 failures$/
- **Readiness sign:** правило и сценарий говорят то же, что `tools/visual/project.json`.
- **Verified by:** проверки шагов.

### 2. План эпика говорит, как есть

- **Steps:**
    1. Признак B3 называет коммит, с которого CI снимает затронутое
       Check: `grep -q "B3 (RT-4077):.*59c86879d" docs/plans/ci-reuse-runner-work.md` → exit 0
    2. Раздел «Чего эпик не делает» больше не называет ночной полный набор отложенным
       Check: `! grep -q "RT-4047, она отложена" docs/plans/ci-reuse-runner-work.md` → exit 0
- **Readiness sign:** план эпика не обещает того, что уже сделано, и не отрицает того, что сделала RT-4076.
- **Verified by:** проверки шагов.

## What this work does not do

- Не меняет выбор историй (`tools/visual/affected-stories.mjs`): правка настройки витрины, корневых `nx.json`
  и `package.json` законно снимает всё — так было в запуске 48199685693.
- Не меняет CI: шаг «Affected» уже передаёт базу, а суточный запуск RT-4076 с `--all` её не передаёт и снимает
  весь набор.
- Не закрывает RT-4047: какой частью её покрывает суточный запуск RT-4076, решает владелец по её карточке.
