# План

**Task:** RT-4046 · **Branch:** RT-4046-one-affected-command
**Описание фичи:** не нужно — задача меняет выбор проверок в наборе перед отправкой и в CI; что она делает,
названо в плане эпика `docs/plans/affected-tests-only.md`, точка B2
**Behaviour:** changes
**Причина:** набор перед отправкой и CI выбирают тяжёлые шаги двумя разными механизмами — картой путей
`rt_push_touched` и признаком `docs_only`, — и CI пропускает только чистые тексты — план эпика
`docs/plans/affected-tests-only.md` и слово владельца «делай только nx affected, как локально так и в ci,
механизм должен быть одни и везде одинаков».

## Points

- **A:** набор перед отправкой печатает 9 тяжёлых строк по карте `rt_push_touched`, CI держит 9 тяжёлых
  шагов с условием `docs_only`; правка `tools/` или `.claude/` в CI поднимает снимки, сквозные тесты и образы.
  Выбор сценариев пакета правил (`projects/agent-kit/tests/select-suites.sh`) на паре `997bfa3d0^1..997bfa3d0`
  отвечает пусто, то есть все 203 файла сценариев.
- **This task reaches:** набор перед отправкой и шаг CI зовут одну команду `pnpm run test:affected` с базой;
  она отбрасывает тексты и отдаёт остальное `nx affected`, а тяжёлые цели сами готовят базу и браузер.
- **Sign:** `node tools/test-affected.mjs --base=997bfa3d0^1 --head=997bfa3d0 --print-tasks` не печатает
  `visual`, `e2e`, `image`, `schema-drift`; правка только текстов печатает «только тексты: целей нет»; набор
  перед отправкой и шаг CI называют одну строку `pnpm run test:affected`; видит исполнитель, роли ревью и
  владелец в PR.
- **Milestone G of the epic:** PR в `main` без файлов кита, входа и админки проходит CI без снимков, сквозных
  тестов, стендов и образов. Эта задача даёт сам выбор; время меряется на первом PR после слияния эпика.
- **Metric:** время CI на PR без кода кита, входа и админки: вниз.

Отступления от B2 плана эпика, они вносятся в план эпика этой задачей (шаг 3.6):

- функция `rt_push_touched` остаётся: её читает проверка покрытия сквозными тестами
  (`.claude/hooks/e2e-coverage-guard.sh`), а не выбор шагов; набор перед отправкой её больше не зовёт;
- команда зовёт `nx affected` дважды: лёгкие цели параллельно, тяжёлые (`schema-drift`, `e2e`, `visual`,
  `image`) по одной — стенды и витрина делят машину, как и раньше в CI по шагам;
- выбор сценариев пакета на пути, который не называет ни один сценарий, отвечает `none` и не берёт ни одного:
  пустой ответ по-прежнему значит «все».

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `tools/test-affected.mjs:codePaths` — отбрасывает тексты (`docs/`, `*.md`, `*.mdx`), кроме текстов пакета правил под `projects/agent-kit/`; `tools/test-affected.mjs:affectedCommands` — строит два вызова `nx affected --files` для лёгких и тяжёлых целей; `tools/test-affected.mjs:main` — читает изменённые файлы от базы, отказывает на базе, которую копия не читает, передаёт базу целям в `RT_AFFECTED_BASE` и `RT_SUITES_BASE`; `apps/message-bus-admin-e2e/db-up.sh:db_up` — поднимает базу стенда и ждёт её готовности, тело шага CI «E2E admin»; `projects/agent-kit/tests/select-suites.sh:rt_select_suites` — для любого пути пакета берёт сценарии, которые называют изменённый файл; `.claude/rt-kit/project.sh:rt_push_checks` — печатает одну строку `pnpm run test:affected -- --base=<база>` вместо девяти тяжёлых и строк `nx affected`; `.claude/rt-kit/project-heavy.sh:rt_push_check_heavy` — считает эту строку тяжёлой |
| Dependencies | `tools/test-affected.mjs` зовёт `git` и `nx` процессами и не импортирует модулей дерева; набор перед отправкой и шаг CI зовут его через `package.json`; цель `e2e` админки зовёт `db-up.sh`; цели `visual` и `e2e` входа ставят браузер сами; `projects/agent-kit/tests/run.sh` читает ответ `none` выбора сценариев |
| Coupling | `tools/test-affected.mjs` входящие 0 → 0, исходящие 0 → 0; `apps/message-bus-admin-e2e/db-up.sh` исходящие 0 → 0; `projects/agent-kit/tests/select-suites.sh` исходящие 0 → 0; `projects/agent-kit/tests/run.sh` исходящие 1 → 1; циклов нет; импортов мимо входа нет |
| Patterns | Strategy — `tools/test-affected.mjs:affectedCommands`; список целей — таблица строк, новая тяжёлая цель — строка в списке без новой ветки кода; dropped: ветвление по путям, как в `rt_push_touched` |
| Terms | «затронутый», «цель», «проект» — слова nx; «тексты» — `docs/`, `*.md`, `*.mdx`; «набор перед отправкой» есть в глоссарии; новых слов нет |
| Input | из git: список изменённых файлов от базы до вершины — только `docs/README.md` → «только тексты: целей нет»; `prisma/schema.prisma` → задача `message-bus:schema-drift`; база `no-such-ref` → отказ с кодом 1 и словами «is not readable». no number: сценарии дерева в `tools/tests` не нумеруются; `tools/tests/test-affected.test.sh` |
| Bounds | цели nx и их проекты из RT-4045 не меняются, кроме команд `e2e` админки и входа и `visual`; лёгкие проверки набора и CI (`check-*`, Angular Doctor, вес кита, неиспользуемое) остаются своими строками и шагами; `rt_push_touched` и проверка покрытия сквозными тестами не меняются; снимки в CI идут по затронутым историям через `RT_AFFECTED_BASE`; полный набор — RT-4047 |
| Priority | надёжность важнее скорости: база, которую копия не читает, — отказ, а не пустой зелёный итог; тяжёлые цели идут по одной |
| Budget | `tools/test-affected.mjs` до 120; `apps/message-bus-admin-e2e/db-up.sh` до 40; `projects/agent-kit/tests/select-suites.sh` плюс 40; `.claude/rt-kit/project.sh` плюс 5; новых файлов кода: 2; новых зависимостей: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Code (новый) | `tools/test-affected.mjs` |
| Code (новый) | `apps/message-bus-admin-e2e/db-up.sh` |
| Code (правится) | `projects/agent-kit/tests/select-suites.sh` |
| Code (правится) | `projects/agent-kit/tests/run.sh` |
| Config (правится) | `package.json` |
| Config (правится) | `apps/message-bus-admin-e2e/project.json` |
| Config (правится) | `apps/auth-example-e2e/project.json` |
| Config (правится) | `tools/visual/project.json` |
| CI (правится) | `.github/workflows/ci.yml` |
| Config (правится) | `.claude/rt-kit/project.sh` |
| Config (правится) | `.claude/rt-kit/project-heavy.sh` |
| Config (правится) | `.claude/rt-kit/checks.json` |
| Tests (новый) | `tools/tests/test-affected.test.sh` |
| Tests (правится) | `tools/tests/push-heavy-subjects.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/tree-push-checks.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/select-suites.test.sh` |
| Rules (правится) | `.claude/skills/deploy-flow/implementation.md` |
| Rules (правится) | `.claude/skills/git-workflow-push/implementation.md` |
| Specs (правится) | `docs/specs/agent-kit/delivery-gate/implementation.md` |
| Docs (правится) | `docs/plans/affected-tests-only.md` |

## What counts as done

- Все шаги совпали по `step N.M`.
- Живая проверка записана в progress: `pnpm run test:affected` на правке одного текста и на правке одной истории
  кита прошёл на машине исполнителя с итогом и временем.
- Набор перед отправкой зелёный и называет одну строку `pnpm run test:affected`.

## Stages

### 1. Одна команда

- **Steps:**
    1. Тексты отбрасываются: правка только текстов не даёт ни одной задачи
       Check: `node tools/test-affected.mjs --files=docs/README.md,projects/ui-kit-v2/README.md,projects/ui-kit-v2/docs/Colors.mdx --print-tasks` → `только тексты: целей нет`
    2. Код поднимает свои цели, схема — проверку миграций
       Check: `set -o pipefail; node tools/test-affected.mjs --files=prisma/schema.prisma --print-tasks | grep -c ':schema-drift$'` → >= 1
    3. Правка обвязки и проверок дерева не поднимает тяжёлых целей
       Check: `set -o pipefail; node tools/test-affected.mjs --base=997bfa3d0^1 --head=997bfa3d0 --print-tasks | awk '/:(visual|e2e|image|schema-drift)$/{n++} END{print n+0}'` → = 0
    4. База, которую копия не читает, — отказ с кодом 1 и словами
       Check: `node -e "const r=require('child_process').spawnSync('node',['tools/test-affected.mjs','--base=no-such-ref','--print-tasks'],{encoding:'utf8'});console.log(r.status, /no-such-ref is not readable/.test(r.stdout+r.stderr))"` → `1 true`
    5. Команда `test:affected` в `package.json`, прежняя `check:affected` уходит в неё
       Check: `node -p "const s=require('./package.json').scripts; s['test:affected']+' '+('check:affected' in s)"` → `node tools/test-affected.mjs false`
    6. Сценарий команды зелёный
       Check: `bash tools/tests/test-affected.test.sh >/dev/null 2>&1 && echo ok` → `ok`
- **Readiness sign:** команда печатает задачи по изменённым файлам, тексты не дают ни одной, плохая база — отказ.
- **Verified by:** `node tools/test-affected.mjs --base=997bfa3d0^1 --head=997bfa3d0 --print-tasks` — без `visual`, `e2e`, `image`, `schema-drift`.

### 2. Цели готовят себя, сценарии пакета — по файлу

- **Steps:**
    1. Цель `e2e` админки поднимает базу стенда сама
       Check: `pnpm exec nx show project message-bus-admin-e2e --json 2>/dev/null` → /db-up\.sh/
    2. Цели `visual` и `e2e` входа ставят браузер сами
       Check: `set -o pipefail; cat tools/visual/project.json apps/auth-example-e2e/project.json | grep -c 'install chromium'` → = 2
    3. Выбор сценариев пакета на паре `997bfa3d0^1..997bfa3d0` берёт часть, а не все
       Check: `set -o pipefail; n=$(git diff --name-only 997bfa3d0^1 997bfa3d0 | (cd projects/agent-kit/tests && bash ./select-suites.sh) | grep -vx none | wc -l); [ "$n" -gt 0 ] && [ "$n" -lt 203 ] && echo ok` → `ok`
    4. Текст правил пакета берёт сценарии, читающие `assets/rules`
       Check: `set -o pipefail; echo projects/agent-kit/assets/rules/testing.md | (cd projects/agent-kit/tests && bash ./select-suites.sh) | wc -l | tr -d ' '` → = 7
    5. Путь пакета, который не называет ни один сценарий, не берёт ни одного
       Check: `set -o pipefail; echo projects/agent-kit/src/lib/no-such-file.ts | (cd projects/agent-kit/tests && bash ./select-suites.sh)` → `none`
    6. Сценарий выбора сценариев пакета зелёный и знает ответ `none`
       Check: `bash projects/agent-kit/tests/select-suites.test.sh >/dev/null 2>&1 && grep -c none projects/agent-kit/tests/select-suites.test.sh` → >= 1
- **Readiness sign:** цели идут без шагов CI вокруг, правка пакета правил берёт свои сценарии, а не все 203.
- **Verified by:** `pnpm exec nx show project message-bus-admin-e2e --json` — команда `e2e` зовёт `db-up.sh`.

### 3. Набор перед отправкой и CI зовут одну команду

- **Steps:**
    1. Набор перед отправкой печатает одну строку `test:affected` и ни одной `nx affected`, `nx run`, снимков
       Check: `set -o pipefail; bash -c '. .claude/rt-kit/defaults/project.sh; . .claude/rt-kit/project.sh; rt_push_checks origin/main' 2>/dev/null | awk '/test:affected/{a++} /nx (affected|run)|visual-gate/{b++} END{print a+0, b+0}'` → `1 0`
    2. CI зовёт ту же команду одним шагом, признака `docs_only` нет
       Check: `printf '%s %s\n' "$(grep -c 'pnpm run test:affected' .github/workflows/ci.yml)" "$(grep -c docs_only .github/workflows/ci.yml)"` → `1 0`
    3. Сверка набора с CI зелёная и называет шаг «Affected»
       Check: `grep -q '"Affected"' .claude/rt-kit/checks.json && node tools/check-push-gate.mjs >/dev/null 2>&1 && echo ok` → `ok`
    4. Сценарии набора дерева и пакета зелёные
       Check: `set -o pipefail; bash tools/tests/push-heavy-subjects.test.sh 2>&1 | tail -1; bash projects/agent-kit/tests/tree-push-checks.test.sh 2>&1 | tail -1` → /0 failures[\s\S]*0 расхождений/
    5. Тексты правил и спеки называют одну команду вместо признака `docs_only`
       Check: `set -o pipefail; grep -l 'test:affected' .claude/skills/deploy-flow/implementation.md docs/specs/agent-kit/delivery-gate/implementation.md | wc -l | tr -d ' '` → = 2
    6. Отступления этой задачи записаны в план эпика
       Check: `grep -c 'Отступления RT-4046' docs/plans/affected-tests-only.md` → >= 1
- **Readiness sign:** набор перед отправкой и шаг CI называют одну команду, сверка набора с CI зелёная.
- **Verified by:** `node tools/check-push-gate.mjs` — код 0.

## What this work does not do

- Не заводит ночной и ручной полный запуск — RT-4047.
- Не убирает `rt_push_touched`: её читает проверка покрытия сквозными тестами.
- Не меняет лёгкие проверки набора и CI и их порядок.
- Не правит выбор сценариев дерева `tools/tests/select.sh`: он уже идёт по базе.
