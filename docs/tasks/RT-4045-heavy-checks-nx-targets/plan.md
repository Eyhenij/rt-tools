# План

**Task:** RT-4045 · **Branch:** RT-4045-heavy-checks-nx-targets
**Описание фичи:** не нужно — правка графа nx и целей проверок дерева, продукт и его код не меняются; что
делает задача, названо в плане эпика `docs/plans/affected-tests-only.md`, точка B1
**Behaviour:** changes
**Причина:** граф nx относит файлы не к тем проектам, чьи проверки их читают, а тяжёлые проверки не цели nx —
поэтому `nx affected` не может их выбрать — план эпика `docs/plans/affected-tests-only.md` и слово владельца
«делай только nx affected, как локально так и в ci, механизм должен быть одни и везде одинаков».

## Points

- **A:** `prisma/`, `deploy/` и скрипты снимков и стенда входа лежат в корневом проекте `@rt/workspace` с одной
  целью `local-registry`: `nx show projects --affected --files=prisma/schema.prisma -t schema-drift --json` даёт
  `[]`. Приёмник импортирует `@rt-tools/agent-kit/cargo` и зависит от всего пакета правил: правка
  `projects/agent-kit/src/lib/snapshot.ts` с `-t e2e` даёт `["message-bus-admin-e2e"]`. Снимки, образы,
  миграции на чистой базе, стенд входа и стили — строки CI и набора перед отправкой, не цели nx.
- **This task reaches:** каждая тяжёлая проверка — цель nx своего проекта, и граф поднимает её ровно от тех
  файлов, которые она читает.
- **Sign:** команды `nx show projects --affected --files=<файл> -t <цель> --json` этапов 1 и 2 печатают ожидаемые
  списки; видит исполнитель и роли ревью.
- **Milestone G of the epic:** PR в `main` без файлов кита, входа и админки проходит CI без снимков, сквозных
  тестов, стендов и образов. Эта задача даёт цели и граф, по которым RT-4046 выберет шаги, и меряет время
  сценариев дерева для порога G.
- **Metric:** нет: граф относил файлы не тем проектам.

Отступление от признака B1 плана эпика: цель `visual` стоит у проекта скриптов снимков, а не у кита — иначе
правка скрипта снимков делала бы кит затронутым, а с ним сквозные тесты. Правка истории кита с `-t visual` даёт
`["visual-tests"]`. Файл пакета правил для признака — `projects/agent-kit/src/lib/snapshot.ts`: путь движка хода
работы в команде проверка шагов принимает за правку движка.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `prisma/schema-drift.sh:main` — миграции на чистой базе, тело шага CI, которое сегодня стоит в `ci.yml`; `apps/message-bus-admin-e2e/e2e-specs.sh:main` — выбор разделов сквозных тестов админки по базе `RT_AFFECTED_BASE`, тело `rt_admin_e2e_step`. Новые проекты nx без кода: message-bus-schema в каталоге prisma (схема и миграции), deploy в каталоге deploy (Dockerfile и файлы выкатки), auth-stand в каталоге deploy/auth (стенд входа), shot-browser в каталоге tools/shot (браузер снимков: shot-browser, shot-forward, shot-browser-name), visual-tests в каталоге tools/visual с целью visual (visual-gate, visual-snapshots-v2, affected-stories, story-graph, showcase-probe, serve-static, snapshot-icon-probe, snapshot-window-probe), agent-kit-cargo в каталоге cargo пакета правил (формат груза, файл переезжает без правок внутри). Цели: schema-drift и image у message-bus, image у message-bus-admin, e2e у auth-example-e2e со стендом, lint-styles у проектов со стилями, test-hooks у корневого проекта |
| Dependencies | `message-bus` неявно зависит от message-bus-schema и deploy; `message-bus-admin` — от deploy; `auth-example-e2e` — от auth-stand; visual-tests — от `@rt-tools/ui-kit-v2` и shot-browser; `message-bus-admin-e2e` — от shot-browser; приёмник импортирует `@rt-tools/agent-kit/cargo`, путь ведёт в проект agent-kit-cargo; `@rt-tools/agent-kit` реэкспортирует его из `src/index.ts`; кит не зависит ни от visual-tests, ни от shot-browser |
| Coupling | `projects/agent-kit/src/index.ts` исходящие 13 → 13 (импорт груза меняет путь); `projects/agent-kit/src/lib/cargo.ts` исходящие 0 → 0 (переезжает в каталог cargo); `tools/visual-gate.mjs` исходящие 2 → 2; `tools/shot-browser.mjs` исходящие 2 → 2; `tools/affected-stories.mjs` исходящие 1 → 1; циклов нет; импортов мимо входа нет |
| Patterns | паттерна нет: файлы переходят в проекты своих проверок, цели — вызовы готовых команд |
| Terms | «цель», «проект», «затронутый» — слова nx; в глоссарии есть «снимок», «витрина», «стенд»; новых слов нет |
| Input | ввода нет: граф nx сам читает файлы дерева и `project.json`, признаки — команды `nx show projects` |
| Bounds | путь импорта `@rt-tools/agent-kit/cargo` и экспорт `./cargo` пакета не меняются; Dockerfile, файлы выкатки и миграции не переезжают; команды `pnpm run serve:auth`, `check:auth-stand`, `test:visual:v2` остаются с прежними именами; CI и набор перед отправкой зовут перенесённые скрипты по новым путям, их выбор шагов меняет RT-4046 |
| Priority | надёжность важнее скорости: файл, который не назван ни одним проектом, остаётся в корневом и поднимается ночным запуском |
| Budget | `prisma/schema-drift.sh` до 50; `apps/message-bus-admin-e2e/e2e-specs.sh` до 60; `.claude/rt-kit/project-heavy.sh` плюс 0; `nx.json` плюс 10; новых файлов кода: 2; новых зависимостей: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Config (новый) | `prisma/project.json` |
| Config (новый) | `deploy/project.json` |
| Config (новый) | `deploy/auth/project.json` |
| Config (новый) | `tools/shot/project.json` |
| Config (новый) | `tools/visual/project.json` |
| Config (новый) | `projects/agent-kit/src/lib/cargo/project.json` |
| Code (новый) | `prisma/schema-drift.sh` |
| Code (новый) | `apps/message-bus-admin-e2e/e2e-specs.sh` |
| Code (правится) | `projects/agent-kit/src/index.ts` |
| Config (правится) | `tsconfig.base.json` |
| Config (правится) | `nx.json` |
| Config (правится) | `project.json` |
| Config (правится) | `apps/message-bus/project.json` |
| Config (правится) | `apps/message-bus-admin/project.json` |
| Config (правится) | `apps/message-bus-admin-e2e/project.json` |
| Config (правится) | `apps/auth-example-e2e/project.json` |
| Config (правится) | `package.json` |
| CI (правится) | `.github/workflows/ci.yml` |
| Config (правится) | `.claude/rt-kit/project.sh` |
| Config (правится) | `.claude/rt-kit/project-heavy.sh` |
| Docs (правится) | `docs/plans/affected-tests-only.md` |
| Rules | `.claude/skills/git-workflow-push/implementation.md` |
| Spec | `docs/plans/affected-tests-only.md` |

Скрипты снимков, браузера снимков, стенда входа и `tools/check-schema-drift.mjs` переезжают `git mv`; ссылки на
старые пути правятся во всех файлах дерева, кроме архива, папок задач и планов. Цель `lint-styles` получают все
проекты, где лежат `*.scss`.

## What counts as done

- Все шаги совпали по `step N.M`.
- `bash tools/tests/run.sh` печатает «ALL SETS ARE GREEN»; сборка, типы и модульные тесты пакета правил,
  формата груза и приёмника зелёные.
- Время сценариев дерева на паре `997bfa3d0^1..997bfa3d0` записано в точку G плана эпика.

## Stages

### 1. Файлы — к проектам своих проверок

- **Steps:**
    1. Схема и миграции — проект `message-bus-schema`, `message-bus` неявно зависит от него
       Check: `pnpm exec nx show projects --affected --files=prisma/schema.prisma -t build --json 2>/dev/null` → /"message-bus"/
    2. Файлы выкатки — проект `deploy`, стенд входа — проект `auth-stand`
       Check: `pnpm exec nx show projects --affected --files=deploy/message-bus.Dockerfile -t build --json 2>/dev/null` → /"message-bus-admin"/
    3. Браузер снимков — проект `shot-browser` в `tools/shot/`
       Check: `pnpm exec nx show projects --affected --files=tools/shot/shot-browser.mjs -t e2e --json 2>/dev/null` → `["message-bus-admin-e2e"]`
    4. Скрипты снимков — проект `visual-tests` в `tools/visual/`
       Check: `pnpm exec nx show projects --affected --files=tools/visual/visual-gate.mjs -t e2e --json 2>/dev/null` → `[]`
    5. Формат груза — проект `@rt-tools/agent-kit-cargo`, приёмник зависит только от него
       Check: `pnpm exec nx show projects --affected --files=projects/agent-kit/src/lib/snapshot.ts -t e2e --json 2>/dev/null` → `[]`
- **Readiness sign:** правка файла пакета правил вне `cargo` не задевает сквозных тестов, правка схемы и
  Dockerfile задевает приёмник.
- **Verified by:** `pnpm exec nx show projects --affected --files=projects/agent-kit/src/lib/snapshot.ts -t e2e --json` — `[]`.

### 2. Тяжёлые проверки — цели nx

- **Steps:**
    1. Миграции на чистой базе — цель `schema-drift` у `message-bus`, тело в `prisma/schema-drift.sh`
       Check: `pnpm exec nx show projects --affected --files=prisma/schema.prisma -t schema-drift --json 2>/dev/null` → `["message-bus"]`
    2. Образы — цель `image` у `message-bus` и `message-bus-admin`
       Check: `pnpm exec nx show projects --affected --files=deploy/message-bus.Dockerfile -t image --json 2>/dev/null` → /"message-bus-admin"/
    3. Снимки — цель `visual` у `visual-tests`, история берётся по `RT_AFFECTED_BASE`
       Check: `pnpm exec nx show projects --affected --files=projects/ui-kit-v2/src/lib/components/accordion/rt-accordion.component.ts -t visual --json 2>/dev/null` → `["visual-tests"]`
    4. Стенд входа — внутри цели `e2e` у `auth-example-e2e`
       Check: `pnpm exec nx show projects --affected --files=deploy/auth/compose.yml -t e2e --json 2>/dev/null` → `["auth-example-e2e"]`
    5. Разделы сквозных тестов админки — `apps/message-bus-admin-e2e/e2e-specs.sh` внутри цели `e2e`
       Check: `RT_AFFECTED_BASE= bash apps/message-bus-admin-e2e/e2e-specs.sh` → `all`
    6. Стили — цель `lint-styles` у проектов со стилями
       Check: `set -o pipefail; pnpm exec nx show projects -t lint-styles --json 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.parse(s).length))'` → >= 9
    7. Сценарии дерева — цель `test-hooks` у `@rt/workspace`
       Check: `pnpm exec nx show projects -t test-hooks --json 2>/dev/null` → /"@rt\/workspace"/
- **Readiness sign:** каждая тяжёлая проверка из CI — цель nx, и признак шага называет её проект.
- **Verified by:** `pnpm exec nx show projects --affected --files=prisma/schema.prisma -t schema-drift --json` — `["message-bus"]`.

### 3. Ссылки, замер, проверка

- **Steps:**
    1. Ссылки на перенесённые скрипты правятся во всём дереве
       Check: `set -o pipefail; { git grep -l -E 'tools/(visual-gate|visual-snapshots-v2|affected-stories|story-graph|showcase-probe|serve-static|snapshot-icon-probe|snapshot-window-probe|shot-browser|shot-forward|shot-browser-name|auth-stand-check|auth-stand-busy|check-schema-drift)\.mjs' -- ':!docs/archive' ':!docs/tasks' ':!docs/plans' || true; } | wc -l | tr -d ' '` → = 0
    2. Время сценариев дерева на паре `997bfa3d0^1..997bfa3d0` записано в точку G плана эпика
       Check: `grep -cE 'сценариев дерева[^.]*[0-9]+ с' docs/plans/affected-tests-only.md` → >= 1
    3. Пакет правил, формат груза и приёмник собираются, типы и модульные тесты зелёные
       Check: `NX_TUI=false pnpm exec nx run-many -t build typecheck test -p @rt-tools/agent-kit @rt-tools/agent-kit-cargo message-bus --outputStyle=static` → /Successfully ran targets/
    4. Сценарии дерева зелёные
       Check: `bash tools/tests/run.sh` → `ALL SETS ARE GREEN`
- **Readiness sign:** дерево не ссылается на старые пути, сборка и наборы зелёные, порог G посчитан.
- **Verified by:** `bash tools/tests/run.sh` — последняя строка «ALL SETS ARE GREEN».

## What this work does not do

- Не меняет выбор шагов набора перед отправкой и CI: одна команда `test:affected` — RT-4046.
- Не заводит ночной запуск — RT-4047.
- Не расширяет выбор сценариев хуков пакета — RT-4046.
