# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `разбор-кончился`
- **Stage:** 3 of 3 — все 27 шагов совпали, шаги с 2.1 перемерены по пересмотренному плану 7326a20c9
- **Done:** этап 1 — `tools/test-affected.mjs`, сценарий 14 ok; этап 2 — браузер для снимков в цели, для сквозных — в команде, выбор сценариев пакета по файлу `assets/`, 18 ok, на паре `997bfa3d0^1..997bfa3d0` — 164 из 203; этап 3 — набор называет одну строку `pnpm run test:affected`, CI — один шаг «Affected», `check-push-gate` 31/22/9; второй круг ревью закрыт (cfb36b97a), qa-engineer — `PLAN-DIFF b07c903f… match`
- **Next step:** набор перед отправкой, затем разбор папки задачи и PR в ветку эпика
- **PR:** not open yet

## Steps

- `[x]` done · `[>]` going on right now · `[ ]` not begun

- [x] 1.1 Тексты отбрасываются: правка только текстов не даёт ни одной задачи
- [x] 1.2 Код кита поднимает лёгкие и тяжёлые цели
- [x] 1.3 Схема поднимает проверку миграций
- [x] 1.4 Правка обвязки и проверок дерева не поднимает тяжёлых целей
- [x] 1.5 Правка корневого `package.json` не поднимает тяжёлых целей, а сценарии дерева поднимает
- [x] 1.6 Тяжёлые цели идут в постоянном порядке
- [x] 1.7 Каждый вызов тяжёлой цели идёт по одной задаче за раз
- [x] 1.8 База, которую копия не читает, — отказ с кодом 1 и словами
- [x] 1.9 Команда `test:affected` в `package.json`, прежняя `check:affected` уходит в неё
- [x] 1.10 Сценарий команды зелёный
- [x] 2.1 Цель `visual` ставит браузер сама, вызов `e2e` команда ставит браузер перед собой
- [x] 2.2 Выбор сценариев пакета на паре `997bfa3d0^1..997bfa3d0` берёт часть, а не все
- [x] 2.3 Общая настройка проверок берёт сценарии через проверки, которые её называют
- [x] 2.4 Текст правил пакета берёт сценарии, читающие `assets/rules`
- [x] 2.5 Путь `assets/`, который не называет ни один сценарий, не берёт ни одного
- [x] 2.6 Прогон сценариев пакета на ответе `none` не берёт ни одного
- [x] 2.7 Сценарий выбора сценариев пакета зелёный и знает ответ `none`
- [x] 3.1 Набор перед отправкой печатает одну строку `test:affected` и ни одной тяжёлой, `nx affected`, стилей и сценариев дерева
- [x] 3.2 CI зовёт ту же команду одним шагом, признака `docs_only` нет
- [x] 3.3 Шаг CI настройки Docker без демона предупреждает, а не падает
- [x] 3.4 Сверка набора с CI зелёная и называет шаг «Affected»
- [x] 3.5 Сценарий тяжёлых шагов набора дерева знает строку `test:affected` и зелёный
- [x] 3.6 Сценарий набора пакета по предмету правки знает строку `test:affected` и зелёный
- [x] 3.7 Отметка строки переживает коммит папки задачи
- [x] 3.8 Строка тяжёлая для набора, и карта правил зовёт на неё правило стенда
- [x] 3.9 Тексты правил и спеки называют одну команду
- [x] 3.10 Отступления этой задачи записаны в план эпика

## Decisions along the way

- **Общий файл сценариев пакета (`tests/*.sh`, кроме `run.sh`, `lib.sh`, `select-suites.sh`) берёт сценарии, которые его называют** — правка обвязки 997bfa3d0 несла `tests/plan-proof-lib.sh`, и без этого шаг 2.2 отвечал «все». Спек `docs/specs/agent-kit/push-gate-ahead/` (SC-AK-1352) правится вместе с выбором. Affected stage of the plan: 2.
- **Файл добавлен:** `docs/specs/agent-kit/push-gate-ahead/spec.md` — статья выбора сценариев пакета (SC-AK-1352) называет файлы `assets/` и ответ `none`.
- **Файл добавлен:** `docs/specs/agent-kit/push-gate-ahead/scenarios.md` — сценарий SC-AK-1352 описывает новый выбор.
- **Файл добавлен:** `docs/specs/agent-kit/push-gate-ahead/implementation.md` — привязка статьи называет ответ `none` в `run.sh`.
- **Файл добавлен:** `docs/specs/agent-kit/checks/spec.md` — статья о тяжёлых шагах по предмету теперь говорит о проектах графа и одной команде.
- **Файл добавлен:** `docs/specs/agent-kit/checks/scenarios.md` — сценарий SC-AK-569 судит одну строку команды при любом составе правки.
- **Файл добавлен:** `docs/specs/agent-kit/checks/implementation.md` — привязка SC-AK-569 ведёт в `tools/test-affected.mjs:affectedProjects`.
- **Файл добавлен:** `.claude/skills/testing/implementation.md` — компаньон называл `rt_admin_e2e_step` и шаг CI «E2E admin», которых больше нет.
- **Файл добавлен:** `tools/tests/run.sh` — сценарии дерева теперь идут целью `test-hooks` под nx, nx включает цвет, и 25 сценариев падали на цветном выводе node; `unset FORCE_COLOR` и `NO_COLOR=1`, как в `projects/agent-kit/tests/run.sh`. Найдено живой проверкой.
- **Первый круг ревью, исправлено:** вход `tools/test-affected.mjs` сравнивает URL настоящего пути — в пути с пробелом или через ссылку команда молча выходила зелёной (product-strategist 1, qa-engineer 1); выбор сценариев пакета на правке `assets/task-flow/` берёт сценарии, которые зовут поток (`task-flow-script`, `task-flow/`): поток грузит измерители по ключу, правка `measure/footprint.mjs` брала 1 сценарий, теперь 60 (qa-engineer 2); `run.sh` пакета берёт `RT_AFFECTED_HEAD` (product-strategist 4); устаревший комментарий `project.sh` (qa-engineer 4); цена правки истории кита записана в отступления плана эпика (goal-critic 1, qa-engineer 3, product-strategist 2).
- **Второй круг ревью, исправлено:** шаг 2.4 отвечал 6 вместо 7 — переписанный `projects/agent-kit/tests/tree-push-checks.test.sh` перестал называть `assets/rules`; добавлена проба «правило внутри пакета», шаг снова 7 (qa-engineer 1); `tools/tests/run.sh` берёт `RT_AFFECTED_HEAD`, как `run.sh` пакета (qa-engineer 2); у шага CI «Affected» предел 90 минут — зависшая цель не держит единственный раннер шесть часов (goal-critic 1). product-strategist находок не назвал.
- **Шаг 2.1 пересмотрен: браузер перед сквозными тестами входа ставит `tools/test-affected.mjs:affectedCommands`, `apps/auth-example-e2e/project.json` остаётся как в базе** — правка команды запуска в файле набора читалась проверкой покрытия как правка кода входа и требовала нового теста, хотя поведение входа не менялось. Проверку покрытия план не трогает (строка Bounds). План исправлен отдельным коммитом и одобряется заново. Affected stage of the plan: 2.
- **Первый круг ревью, списано:** предел времени шага «Affected» (goal-critic 4) — план решил: под одним шагом действует предел задания; спеки и правила дерева гонят `@rt/workspace:test-hooks` (goal-critic 2) — сценарии дерева читают спеки и правила, это записано в плане («тексты» вне `.claude/` и `docs/specs/`); выбор внутри целей (goal-critic 3) — ответ владельца о затронутых историях и сценариях, назван в PR; экспорты `tools/test-affected.mjs` читает сценарий через `node -e`, передачу переменных целям подтвердил живой прогон — снимки взяли 1 из 329 по базе (qa-engineer 5); диагностика базы стенда и параллельные сценарии (qa-engineer 6, 7) — смотреть первый прогон CI эпика; след и блок передачи (qa-engineer 8, 9) — след назван строками выше, блок передачи пишет хук.
- **Цена:** одна команда по графу nx гонит на правке истории кита всё, что от кита зависит, — 683 с вместо прежних ~70 с одних снимков; зато правка текстов, обвязки и корневых настроек не гонит ни одной тяжёлой цели, а набор и CI выбирают одно и то же. Живая проверка нашла цвет под nx в сценариях дерева — исправлено до ревью.
- **Отменено:** признак `docs_only` и шаг CI «Состав правки»; карта `rt_push_touched` как выбор шагов набора (осталась для проверки покрытия сквозными тестами); `rt_admin_e2e_step`, `rt_push_texts_only`, `rt_push_text_path`; команда `check:affected`; отдельные шаги CI «Test, Lint, Typecheck, Build», «Hook suites», «Stylelint», «E2E admin», «E2E auth», «Visual tests», «Verify built packages», «Build images», «Migrations against a clean database» — их заменил шаг «Affected»; из B2 плана эпика — `--graph=stdout` и сборка кита на правке `CONTEXT.md`.
- **Превышение бюджета `.claude/rt-kit/project.sh`: минус 68 строк при бюджете минус 20** — вместе со строками ушла длинная история выбора тяжёлых шагов по предмету: её место заняла одна строка команды. Affected stage of the plan: 3.
- **`.claude/rt-kit/project-texts.sh` теряет `rt_push_texts_only` и `rt_push_text_path`, минус 40 строк** — их звал только `rt_push_checks`; тексты отбрасывает `tools/test-affected.mjs:codePaths`. Affected stage of the plan: 3.
- **Шаг CI «Migrations against a clean database» уходит в шаг «Affected»** — проверка миграций — цель `message-bus:schema-drift`, `prisma/schema-drift.sh` сам задаёт свой `DATABASE_URL`. Affected stage of the plan: 3.
- **Спеки `docs/specs/agent-kit/checks/` (SC-AK-569) и компаньон `.claude/skills/testing/implementation.md` правятся вне следа плана** — они называли выбор по предмету, `rt_admin_e2e_step` и шаг «E2E admin»; сценарий `tree-push-checks.test.sh` судит теперь одну строку команды при любом составе правки. Affected stage of the plan: 3.

## Sessions

### 2026-12-08

- Ветка задачи взята от ветки эпика на c919e2c26, карточка #4046 переведена в «In progress».
- План прошёл четыре версии; qa-engineer и product-strategist — `PLAN-REVIEW 2736a4a6… ok`, владелец одобрил.
- Живая проверка, правка текста: `pnpm run test:affected -- --base=017a29f4d^ --head=017a29f4d` (коммит одного progress) — «только тексты: целей нет», код 0, 0 с.
- Живая проверка, правка одной истории кита (`accordion-matrix.stories.ts`, вторая копия от d56a62529, проба-коммит): `node tools/test-affected.mjs --base=HEAD~1` — код 0, 683 с. Лёгкие цели 202 задачи (180 из кэша) 150 с; сквозные входа и админки 350 с; `deploy:image` 111 с; снимки 70 с — «снять: 1 из 329», кадров 5. По графу nx история кита поднимает кит и всех, кто от него зависит: админку, вход, образы.
- Первый прогон живой проверки нашёл дефект: `@rt/workspace:test-hooks` под nx — 25 сценариев дерева падали на цветном выводе node; исправлено в `tools/tests/run.sh`, повтор 179 с зелёный. Второй прогон упал на порту базы стенда 55462 (его держит стенд основной копии) — во второй копии задан `E2E_DB_PORT=55469`, это свойство двух копий на одной машине, не кода.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-4046-one-affected-command

### Where we stand at the minute of the compaction

- **State:** `этапы-кончились`
- **Stage:** 3 of 3 — все 27 шагов совпали
- **Next step:** второй круг ревью по правкам первого (4f282864b) рядом с набором перед отправкой
- **PR:** not open yet

The progress in full — `docs/tasks/RT-4046-one-affected-command/progress.md`; the plan lies next to it.

### Uncommitted

```
 M .github/workflows/ci.yml
 M projects/agent-kit/tests/tree-push-checks.test.sh
 M tools/tests/run.sh
```

### Commits over the main branch

```
c4d90d78e docs(rt:message-bus): цена и отменённое RT-4046 в ходе работы
d51fa0a5d docs(rt:message-bus): записи архива старше недели убраны
4f282864b fix(rt:message-bus): одна команда test:affected после первого круга ревью (RT-4046)
dcbac2dca fix(rt:message-bus): сценарии дерева под nx без цвета, живая проверка test:affected (RT-4046)
d56a62529 feat(rt:message-bus): набор перед отправкой и CI зовут одну команду test:affected (RT-4046)
5fc951a14 feat(rt:message-bus): цели ставят браузер сами, сценарии пакета выбираются по файлу assets (RT-4046)
364572f31 feat(rt:message-bus): одна команда test:affected — затронутые проекты по пересечению двух ответов nx (RT-4046)
017a29f4d docs(rt:message-bus): ход задачи RT-4046 — план одобрен, шаги в progress
01790d935 docs(rt:message-bus): план задачи RT-4046 — признаки 3.5 и 3.6 красные до работы
65cc13e21 docs(rt:message-bus): план задачи RT-4046 — признаки по второму чтению ролей
… and 27 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
