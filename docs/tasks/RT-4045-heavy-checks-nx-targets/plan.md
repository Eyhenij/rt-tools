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
  `projects/agent-kit/src/lib/snapshot.ts` с `-t e2e` даёт `["message-bus-admin-e2e"]`. Правка темы входа,
  `auth-import` и `chat-widget` не задевает ни стенда входа, ни сквозных тестов админки, ни образа админки.
  Снимки, образы, миграции на чистой базе, стенд входа и стили — строки CI и набора перед отправкой, не цели nx.
- **This task reaches:** каждая тяжёлая проверка — цель nx своего проекта, граф поднимает её от тех файлов,
  которые она читает, и CI этого PR запускает каждую новую цель.
- **Sign:** команды `nx show projects --affected --files=<файл> -t <цель> --json` этапов 1 и 2 печатают ожидаемые
  списки; CI этого PR зелёный на шагах, которые зовут цели nx; видит исполнитель, роли ревью и владелец в PR.
- **Milestone G of the epic:** PR в `main` без файлов кита, входа и админки проходит CI без снимков, сквозных
  тестов, стендов и образов. Эта задача даёт цели и граф, по которым RT-4046 выберет шаги, и меряет время
  сценариев дерева для порога G.
- **Metric:** нет: граф относил файлы не тем проектам.

Отступления от признаков B1 плана эпика, они вносятся в план эпика этой задачей (шаг 3.2):

- цель `visual` стоит у проекта скриптов снимков `visual-tests`, а не у кита: иначе правка скрипта снимков
  делала бы кит затронутым, а с ним сквозные тесты; правка истории кита с `-t visual` даёт `["visual-tests"]`;
- цель `image` стоит у проекта `deploy`, который неявно зависит от приёмника, админки, виджета и схемы: файл
  `project.json` каталога `deploy/` не попадает ни в один образ, и сборка образа не видит зависимости от
  проекта, которого в образе нет; `deploy/message-bus.Dockerfile` с `-t image` даёт `["deploy"]`;
- файл пакета правил для признака — `projects/agent-kit/src/lib/snapshot.ts`: путь движка хода работы в команде
  проверка шагов принимает за правку движка;
- только ночной запуск поднимает правку корневых файлов `docker-compose.yml`, `prisma.config.ts`,
  `stylelint.config.js`, `eslint.config.mjs` и разложенной проверки `tools/check-schema-drift.mjs`: они остаются в
  корневом проекте, у которого нет тяжёлых целей.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `prisma/schema-drift.sh:main` — миграции на чистой базе, тело шага CI: поднимает базу и зовёт разложенную проверку `tools/check-schema-drift.mjs` на её месте; `apps/message-bus-admin-e2e/e2e-specs.sh:main` — выбор разделов сквозных тестов админки по базе `RT_AFFECTED_BASE`, тело `rt_admin_e2e_step`; `projects/agent-kit/src/lib/cargo.ts:*` — переадресация на формат груза в каталоге cargo, чтобы экспорт cargo пакета, `tools/cargo-mark.mjs` и 13 внутренних импортов пакета не менялись. Проекты nx без нового кода: message-bus-schema в каталоге prisma; deploy в каталоге deploy с целью image (оба образа); auth-stand в каталоге deploy/auth; shot-browser в каталоге tools/shot (shot-browser, shot-forward, shot-browser-name переезжают туда); visual-tests в каталоге tools/visual с целью visual (visual-gate, visual-snapshots-v2, affected-stories, story-graph, showcase-probe, serve-static, snapshot-icon-probe, snapshot-window-probe переезжают туда); agent-kit-cargo в каталоге cargo пакета правил. Скрипты стенда входа auth-stand-check и auth-stand-busy переезжают в каталог stand проекта auth-example-e2e. Скрипты, которые считали корень дерева как `..` от своего файла, считают его от нового места. Цели: schema-drift у message-bus, image у deploy, e2e у auth-example-e2e со стендом, lint-styles у проектов со стилями, test-hooks у корневого проекта |
| Dependencies | `message-bus` неявно зависит от message-bus-schema; deploy — от `message-bus`, `message-bus-admin`, `chat-widget`, message-bus-schema; `message-bus-admin-e2e` — от shot-browser и `chat-widget`; `auth-example-e2e` — от auth-stand, `@rt-tools/auth-keycloak-theme`, `@rt-tools/auth-import`; visual-tests — от `@rt-tools/ui-kit-v2` и shot-browser; корневой `@rt/workspace` — от visual-tests, shot-browser, `auth-example-e2e`, message-bus-schema, потому что сценарии дерева читают их скрипты; приёмник импортирует `@rt-tools/agent-kit/cargo`, путь ведёт в проект agent-kit-cargo; переадресация пакета правил импортирует его файл, исключение правила границ — одна строка allow; кит не зависит ни от visual-tests, ни от shot-browser; каталоги tools/visual и tools/shot не входят в контекст сборки образов (`.dockerignore`) |
| Coupling | `projects/agent-kit/src/lib/cargo.ts` исходящие 0 → 1 (переадресация); `projects/agent-kit/src/index.ts` исходящие 13 → 13; `tools/visual-gate.mjs` исходящие 2 → 2; `tools/shot-browser.mjs` исходящие 2 → 2; `tools/affected-stories.mjs` исходящие 1 → 1; `tools/auth-stand-check.mjs` исходящие 0 → 0; `tools/auth-stand-busy.mjs` исходящие 0 → 0; `apps/auth-example-e2e/src/stand-busy.spec.ts` исходящие 0 → 0; `apps/auth-example-e2e/stand/up.mjs` исходящие 3 → 3; `tools/story-sweep-v2.mjs` исходящие 1 → 1; циклов нет; импортов мимо входа нет |
| Patterns | паттерна нет: файлы переходят в проекты своих проверок, цели — вызовы готовых команд |
| Terms | «цель», «проект», «затронутый» — слова nx; в глоссарии есть «снимок», «витрина», «стенд»; новых слов нет |
| Input | ввода нет: граф nx сам читает файлы дерева и `project.json`, признаки — команды `nx show projects` |
| Bounds | путь импорта `@rt-tools/agent-kit/cargo`, экспорт cargo пакета и выход сборки `dist/agent-kit/lib/cargo.js` не меняются; Dockerfile, файлы выкатки, миграции и разложенные файлы пакета не переезжают; команды `pnpm run serve:auth`, `check:auth-stand`, `test:visual:v2` остаются с прежними именами; выбор шагов набора перед отправкой и CI остаётся прежним — шаги CI зовут цели nx вместо скриптов, выбор меняет RT-4046 |
| Priority | надёжность важнее скорости: правка, которую граф не относит ни к одному проекту с тяжёлой целью, поднимается ночным запуском, а файлы, которые тяжёлая проверка читает, переходят в её проект |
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
| Config (новый) | `.dockerignore` |
| Code (новый) | `prisma/schema-drift.sh` |
| Code (новый) | `apps/message-bus-admin-e2e/e2e-specs.sh` |
| Code (правится) | `projects/agent-kit/src/lib/cargo.ts` |
| Code (правится) | `tools/shot-browser.mjs` |
| Code (правится) | `tools/auth-stand-check.mjs` |
| Code (правится) | `tools/auth-stand-busy.mjs` |
| Code (правится) | `apps/auth-example-e2e/src/stand-busy.spec.ts` |
| Code (правится) | `apps/auth-example-e2e/stand/up.mjs` |
| Code (правится) | `tools/story-sweep-v2.mjs` |
| Config (правится) | `tsconfig.base.json` |
| Config (правится) | `eslint.config.mjs` |
| Config (правится) | `knip.json` |
| Config (правится) | `nx.json` |
| Config (правится) | `project.json` |
| Config (правится) | `apps/message-bus/project.json` |
| Config (правится) | `apps/message-bus-admin-e2e/project.json` |
| Config (правится) | `apps/message-bus-admin-e2e/playwright.config.ts` |
| Config (правится) | `apps/auth-example-e2e/project.json` |
| Config (правится) | `projects/ui-kit-v2/.storybook/main.ts` |
| Config (правится) | `projects/ui-kit-v2/.storybook/test-runner-jest.config.js` |
| Config (правится) | `package.json` |
| CI (правится) | `.github/workflows/ci.yml` |
| Config (правится) | `.claude/rt-kit/project.sh` |
| Config (правится) | `.claude/rt-kit/project-heavy.sh` |
| Config (правится) | `.claude/rt-kit/checks.json` |
| Config (правится) | `.claude/rt-kit/gate-map.sh` |
| Rules (правится) | `.claude/rt-kit/overrides/patterns/browser-verification-stand.md` |
| Rules (правится) | `.claude/skills/git-workflow-push/implementation.md` |
| Rules (правится) | `.claude/skills/task-delivery-loop-run/SKILL.md` |
| Rules (правится) | `.claude/skills/testing/implementation.md` |
| Rules (правится) | `.claude/skills/ui-component-tests/implementation.md` |
| Rules (правится) | `.claude/skills/ui-component-tests-screens/implementation.md` |
| Rules (правится) | `.claude/skills/ui-component-tests-visual/SKILL.md` |
| Rules (правится) | `.claude/skills/ui-component-tests-visual/pitfalls.md` |
| Specs (правится) | `docs/specs/auth/implementation.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/snapshots/implementation.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/template-slots/implementation.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/tokens/implementation.md` |
| Docs (правится) | `apps/message-bus-admin-e2e/README.md` |
| Docs (правится) | `docs/plans/affected-tests-only.md` |
| Tests (правится) | `tools/tests/` |
| Scripts (переезжают и правятся) | `tools/visual/` |
| Scripts (переезжают и правятся) | `tools/shot/` |
| Scripts (переезжают и правятся) | `apps/auth-example-e2e/stand/` |

Скрипты снимков, браузера снимков и стенда входа переезжают `git mv`; ссылки на старые пути правятся во всех
файлах дерева, кроме архива, папок задач и планов, записанных фикстур и сценариев пакета правил и сгенерированных
графов `graphify-out`. Разложенный текст `.claude/skills/browser-verification-stand/SKILL.md` правится через
надстройку и `pnpm run agent-kit:sync`. Цель `lint-styles` получают все проекты, где лежат `*.scss`.

## What counts as done

- Все шаги совпали по `step N.M`.
- CI этого PR зелёный, и шаги снимков, сквозных тестов, стенда входа, миграций и образов в нём зовут цели nx.
- Живая проверка записана в progress: цель `visual` на правке одной истории, `auth-example-e2e:e2e`,
  `message-bus:schema-drift` и `deploy:image` прошли на машине исполнителя с итогом и временем.
- Время сценариев дерева на паре `997bfa3d0^1..997bfa3d0` записано в точку G плана эпика.

## Stages

### 1. Файлы — к проектам своих проверок

- **Steps:**
    1. Схема и миграции — проект `message-bus-schema`, `message-bus` неявно зависит от него
       Check: `pnpm exec nx show projects --affected --files=prisma/schema.prisma -t build --json 2>/dev/null` → `["message-bus"]`
    2. Файлы выкатки — проект `deploy`, стенд входа — проект `auth-stand`; `.dockerignore` убирает из образов каталоги проектов снимков
       Check: `pnpm exec nx show projects --affected --files=deploy/auth/compose.yml -t e2e --json 2>/dev/null` → `["auth-example-e2e"]`
    3. Браузер снимков — проект `shot-browser` в `tools/shot/`, корень дерева считается от нового места
       Check: `pnpm exec nx show projects --affected --files=tools/shot/shot-browser.mjs -t e2e --json 2>/dev/null` → `["message-bus-admin-e2e"]`
    4. Скрипты снимков — проект `visual-tests` в `tools/visual/`
       Check: `pnpm exec nx show projects --affected --files=tools/visual/visual-gate.mjs -t visual --json 2>/dev/null` → `["visual-tests"]`
    5. Формат груза — проект `agent-kit-cargo`, приёмник зависит только от него, файл пакета правил вне него не задевает тяжёлых целей
       Check: `set -o pipefail; for t in e2e image visual schema-drift; do pnpm exec nx show projects --affected --files=projects/agent-kit/src/lib/snapshot.ts -t $t --json 2>/dev/null; done | paste -sd' ' -` → `[] [] [] []`
    6. Экспорт cargo пакета после сборки ведёт на существующий файл
       Check: `test -f projects/agent-kit/src/lib/cargo/cargo.ts && pnpm exec nx build @rt-tools/agent-kit >/dev/null 2>&1 && node -e "import('./dist/agent-kit/lib/cargo.js').then(()=>console.log('ok'))"` → `ok`
    7. Тема входа и `auth-import` поднимают сквозные тесты входа, виджет — сквозные тесты админки
       Check: `set -o pipefail; for f in projects/auth-keycloak-theme/package.json projects/auth-import/package.json apps/chat-widget/src/main.ts; do pnpm exec nx show projects --affected --files=$f -t e2e --json 2>/dev/null; done | paste -sd' ' -` → `["auth-example-e2e"] ["auth-example-e2e"] ["message-bus-admin-e2e"]`
    8. Сценарии дерева поднимаются от перенесённых скриптов
       Check: `pnpm exec nx show projects --affected --files=tools/visual/visual-gate.mjs -t test-hooks --json 2>/dev/null` → /"@rt\/workspace"/
- **Readiness sign:** правка файла пакета правил вне `cargo` не задевает тяжёлых целей, правка схемы, стенда,
  темы входа и виджета задевает свои проверки.
- **Verified by:** `pnpm exec nx show projects --affected --files=projects/agent-kit/src/lib/snapshot.ts -t e2e --json` — `[]`.

### 2. Тяжёлые проверки — цели nx

- **Steps:**
    1. Миграции на чистой базе — цель `schema-drift` у `message-bus`, тело в `prisma/schema-drift.sh`
       Check: `pnpm exec nx show projects --affected --files=prisma/schema.prisma -t schema-drift --json 2>/dev/null` → `["message-bus"]`
    2. Образы — цель `image` у `deploy`, она собирает оба образа
       Check: `set -o pipefail; for f in deploy/message-bus.Dockerfile prisma/schema.prisma apps/chat-widget/src/main.ts; do pnpm exec nx show projects --affected --files=$f -t image --json 2>/dev/null; done | paste -sd' ' -` → `["deploy"] ["deploy"] ["deploy"]`
    3. Снимки — цель `visual` у `visual-tests`, история берётся по `RT_AFFECTED_BASE`
       Check: `pnpm exec nx show projects --affected --files=projects/ui-kit-v2/src/lib/components/accordion/rt-accordion.component.ts -t visual --json 2>/dev/null` → `["visual-tests"]`
    4. Стенд входа — внутри цели `e2e` у `auth-example-e2e`
       Check: `pnpm exec nx show project auth-example-e2e --json 2>/dev/null` → /serve:auth/
    5. Разделы сквозных тестов админки — `apps/message-bus-admin-e2e/e2e-specs.sh` внутри цели `e2e`
       Check: `RT_AFFECTED_BASE= bash apps/message-bus-admin-e2e/e2e-specs.sh` → `all`
    6. Стили — цель `lint-styles` у проектов со стилями
       Check: `set -o pipefail; pnpm exec nx show projects -t lint-styles --json 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.parse(s).length))'` → >= 9
    7. Сценарии дерева — цель `test-hooks` у `@rt/workspace`
       Check: `pnpm exec nx show projects -t test-hooks --json 2>/dev/null` → /"@rt\/workspace"/
    8. Шаги CI снимков, сквозных тестов, стенда входа, миграций и образов зовут цели nx при прежнем выборе шагов
       Check: `grep -cE 'nx run (visual-tests:visual|message-bus-admin-e2e:e2e|auth-example-e2e:e2e|message-bus:schema-drift|deploy:image)' .github/workflows/ci.yml` → >= 5
- **Readiness sign:** каждая тяжёлая проверка из CI — цель nx, признак шага называет её проект, и CI зовёт цель.
- **Verified by:** `pnpm exec nx show projects --affected --files=prisma/schema.prisma -t schema-drift --json` — `["message-bus"]`.

### 3. Ссылки, замер, проверка

- **Steps:**
    1. Ссылки на перенесённые скрипты правятся во всём дереве
       Check: `set -o pipefail; { git grep -l -E 'tools/(visual-gate|visual-snapshots-v2|affected-stories|story-graph|showcase-probe|serve-static|snapshot-icon-probe|snapshot-window-probe|shot-browser|shot-forward|shot-browser-name|auth-stand-check|auth-stand-busy)\.mjs' -- ':!docs/archive' ':!docs/tasks' ':!docs/plans' ':!projects/agent-kit/tests' ':!**/graphify-out/**' || true; } | wc -l | tr -d ' '` → = 0
    2. Время сценариев дерева на паре `997bfa3d0^1..997bfa3d0` и отступления этой задачи записаны в план эпика
       Check: `grep -cE 'сценарии дерева идут [0-9]+ с' docs/plans/affected-tests-only.md` → >= 1
    3. Перенесённые скрипты и их сценарии зелёные
       Check: `set -o pipefail; test -f tools/visual/visual-gate.mjs && test -f tools/shot/shot-browser.mjs && test -f apps/auth-example-e2e/stand/auth-stand-check.mjs && for s in visual-gate affected-stories showcase-probe shot-forward auth-stand-fresh; do bash tools/tests/$s.test.sh >/dev/null 2>&1 || echo "red $s"; done | wc -l | tr -d ' '` → = 0
    4. Линтер пакета правил, формата груза и приёмника зелёный, исключение правила границ пропускает переадресацию
       Check: `NX_TUI=false pnpm exec nx run-many -t lint -p @rt-tools/agent-kit agent-kit-cargo message-bus --outputStyle=static >/dev/null 2>&1 && echo ok` → `ok`
    5. Проверка неиспользуемого видит перенесённые скрипты как точки входа
       Check: `pnpm run check:unused >/dev/null 2>&1 && echo ok` → `ok`
    6. Разложенные файлы совпадают с пакетом
       Check: `pnpm run agent-kit:check >/dev/null 2>&1 && echo ok` → `ok`
- **Readiness sign:** дерево не ссылается на старые пути, сборка, линтер и сценарии перенесённых скриптов
  зелёные, порог G посчитан.
- **Verified by:** `pnpm run check:unused` — код 0.

## What this work does not do

- Не меняет выбор шагов набора перед отправкой и CI: одна команда `test:affected` — RT-4046.
- Не заводит ночной запуск — RT-4047.
- Не расширяет выбор сценариев хуков пакета и сценариев дерева — RT-4046.
- Не переносит разложенную проверку `tools/check-schema-drift.mjs` и корневые файлы настроек: их правка идёт
  под ночной запуск.
