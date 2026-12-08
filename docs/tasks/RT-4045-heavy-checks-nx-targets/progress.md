# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этапы-кончились`
- **Stage:** 3 of 3 — Ссылки, замер, проверка
- **Done:** шаги 1.1–3.6 совпали по `step N.M`; живая проверка; два круга ревью и их правки
- **Next step:** набор перед отправкой, PR в `RT-4044-affected-tests-only`
- **PR:** not open yet

## Steps

- `[x]` done · `[>]` going on right now · `[ ]` not begun

- [x] 1.1 Схема и миграции — проект `message-bus-schema`, `message-bus` неявно зависит от него
- [x] 1.2 Файлы выкатки — проект `deploy`, стенд входа — проект `auth-stand`; `.dockerignore` убирает из образов каталоги проектов снимков
- [x] 1.3 Браузер снимков — проект `shot-browser` в `tools/shot/`, корень дерева считается от нового места
- [x] 1.4 Скрипты снимков — проект `visual-tests` в `tools/visual/`
- [x] 1.5 Формат груза — проект `agent-kit-cargo`, приёмник зависит только от него, файл пакета правил вне него не задевает тяжёлых целей
- [x] 1.6 Экспорт cargo пакета после сборки ведёт на существующий файл
- [x] 1.7 Тема входа и `auth-import` поднимают сквозные тесты входа, виджет — сквозные тесты админки
- [x] 1.8 Сценарии дерева поднимаются от перенесённых скриптов
- [x] 2.1 Миграции на чистой базе — цель `schema-drift` у `message-bus`, тело в `prisma/schema-drift.sh`
- [x] 2.2 Образы — цель `image` у `deploy`, она собирает оба образа
- [x] 2.3 Снимки — цель `visual` у `visual-tests`, история берётся по `RT_AFFECTED_BASE`
- [x] 2.4 Стенд входа — внутри цели `e2e` у `auth-example-e2e`
- [x] 2.5 Разделы сквозных тестов админки — `apps/message-bus-admin-e2e/e2e-specs.sh` внутри цели `e2e`
- [x] 2.6 Стили — цель `lint-styles` у проектов со стилями
- [x] 2.7 Сценарии дерева — цель `test-hooks` у `@rt/workspace`
- [x] 2.8 Шаги CI снимков, сквозных тестов, стенда входа, миграций и образов зовут цели nx при прежнем выборе шагов
- [x] 3.1 Ссылки на перенесённые скрипты правятся во всём дереве
- [x] 3.2 Время сценариев дерева на паре `997bfa3d0^1..997bfa3d0` и отступления этой задачи записаны в план эпика
- [x] 3.3 Перенесённые скрипты и их сценарии зелёные
- [x] 3.4 Линтер пакета правил, формата груза и приёмника зелёный, исключение правила границ пропускает переадресацию
- [x] 3.5 Проверка неиспользуемого видит перенесённые скрипты как точки входа
- [x] 3.6 Разложенные файлы совпадают с пакетом

## Decisions along the way

- **Файл добавлен:** `libs/message-bus-api/access/feature/src/lib/access.guard.ts` — импорт формата груза по псевдониму `@rt-tools/agent-kit-cargo`
- **Файл добавлен:** `libs/message-bus-api/access/feature/src/lib/access.guard.spec.ts` — то же
- **Файл добавлен:** `libs/message-bus-api/observations/feature/src/lib/metrics-intake.controller.ts` — то же
- **Файл добавлен:** `libs/message-bus-api/observations/feature/src/lib/metrics-intake.controller.spec.ts` — то же
- **Файл добавлен:** `libs/message-bus-api/observations/feature/src/lib/observations-intake.controller.ts` — то же
- **Файл добавлен:** `libs/message-bus-api/observations/feature/src/lib/observations-intake.controller.spec.ts` — то же
- **Файл добавлен:** `libs/message-bus-api/observations/feature/src/lib/summary-intake.controller.ts` — то же
- **Файл добавлен:** `libs/message-bus-api/observations/feature/src/lib/summary-intake.controller.spec.ts` — то же
- **Файл добавлен:** `libs/message-bus-api/observations/util/src/lib/epic-window.util.ts` — то же
- **Файл добавлен:** `libs/message-bus-api/observations/util/src/lib/metrics-day.util.ts` — то же
- **Файл добавлен:** `libs/message-bus-api/observations/util/src/lib/metrics-day.util.spec.ts` — то же
- **Файл добавлен:** `libs/message-bus-api/observations/util/src/lib/observation-cargo.util.ts` — то же
- **Файл добавлен:** `libs/message-bus-api/postmortems/feature/src/lib/postmortems-intake.controller.ts` — то же
- **Файл добавлен:** `libs/message-bus-api/proposals/feature/src/lib/proposals-intake.controller.ts` — то же
- **Файл добавлен:** `libs/message-bus-api/proposals/feature/src/lib/proposals-intake.controller.spec.ts` — то же
- **Файл добавлен:** `libs/message-bus-api/trees/feature/src/lib/enroll.controller.ts` — то же
- **Файл добавлен:** `libs/message-bus-api/trees/feature/src/lib/enroll.controller.spec.ts` — то же
- **Файл добавлен:** `libs/message-bus-common/src/lib/cargo.ts` — комментарий называет новый псевдоним
- **Файл добавлен:** `deploy/message-bus.Dockerfile` — комментарий называет новый псевдоним, сборка образа не меняется
- **Файл добавлен:** `.claude/skills/lib-layers/implementation.md` — текст правила называет новый псевдоним
- **Файл добавлен:** `eslint/ui-kit-v2.config.mjs` — разрешение импорта формата груза по новому псевдониму `@rt-tools/agent-kit-cargo`
- **Файл добавлен:** `tools/tests/affected-stories.test.sh` — путь перенесённого скрипта, каталог `tools/tests/` в следе
- **Файл добавлен:** `tools/tests/auth-stand-fresh.test.sh` — путь перенесённого скрипта, каталог `tools/tests/` в следе
- **Файл добавлен:** `tools/tests/gate-map-loop.test.sh` — путь перенесённого скрипта, каталог `tools/tests/` в следе
- **Файл добавлен:** `tools/tests/push-heavy-subjects.test.sh` — путь перенесённого скрипта, каталог `tools/tests/` в следе
- **Файл добавлен:** `tools/tests/select.test.sh` — путь перенесённого скрипта, каталог `tools/tests/` в следе
- **Файл добавлен:** `tools/tests/shot-forward.test.sh` — путь перенесённого скрипта, каталог `tools/tests/` в следе
- **Файл добавлен:** `tools/tests/showcase-probe.test.sh` — путь перенесённого скрипта, каталог `tools/tests/` в следе
- **Файл добавлен:** `tools/tests/visual-gate.test.sh` — путь перенесённого скрипта, каталог `tools/tests/` в следе
- **Файл добавлен:** `graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`: в нём стояли старые пути скриптов
- **Файл добавлен:** `apps/auth-example-admin/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `apps/auth-example-api/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `apps/auth-example-e2e/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `apps/chat-talks-embed/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `apps/chat-talks-page/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `apps/chat-widget/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `apps/message-bus-admin-e2e/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `apps/message-bus-admin/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `apps/message-bus/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `libs/message-bus-admin/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `libs/message-bus-api/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `libs/message-bus-common/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `projects/agent-kit/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `projects/auth-angular/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `projects/auth-contract/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `projects/auth-import/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `projects/auth-keycloak-theme/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `projects/auth-server/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `projects/cms-angular/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `projects/cms-contract/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `projects/cms-server/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `projects/core/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `projects/store/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `projects/ui-kit-v2/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`
- **Файл добавлен:** `projects/utils/graphify-out/graph.json` — граф кода пересобран `pnpm run graph:build`

- **Файл добавлен:** `apps/auth-example-admin/project.json` — строка цели `lint-styles`
- **Файл добавлен:** `apps/chat-talks-page/project.json` — строка цели `lint-styles`
- **Файл добавлен:** `apps/kit-ai-queue-page/project.json` — строка цели `lint-styles`
- **Файл добавлен:** `apps/message-bus-admin/project.json` — строка цели `lint-styles`
- **Файл добавлен:** `libs/message-bus-admin/chat/ui/project.json` — строка цели `lint-styles`
- **Файл добавлен:** `libs/message-bus-admin/common/container/feature/project.json` — строка цели `lint-styles`
- **Файл добавлен:** `libs/message-bus-admin/common/container/ui/project.json` — строка цели `lint-styles`
- **Файл добавлен:** `projects/auth-keycloak-theme/project.json` — строка цели `lint-styles`
- **Файл добавлен:** `projects/cms-angular/project.json` — строка цели `lint-styles`
- **Файл добавлен:** `projects/ui-kit-v2/project.json` — строка цели `lint-styles`
- **Файл добавлен:** `apps/auth-example-e2e/stand/auth-stand-busy.mjs` — новое место `tools/auth-stand-busy.mjs`, каталог `apps/auth-example-e2e/stand/` в следе
- **Файл добавлен:** `apps/auth-example-e2e/stand/auth-stand-check.mjs` — новое место `tools/auth-stand-check.mjs`, каталог в следе
- **Файл добавлен:** `projects/agent-kit/src/lib/cargo/cargo.ts` — формат груза в проекте `agent-kit-cargo`, переехал без правок внутри
- **Файл добавлен:** `tools/shot/shot-browser.mjs` — новое место, каталог `tools/shot/` в следе
- **Файл добавлен:** `tools/shot/shot-browser-name.mjs` — новое место, каталог `tools/shot/` в следе
- **Файл добавлен:** `tools/shot/shot-forward.mjs` — новое место, каталог `tools/shot/` в следе
- **Файл добавлен:** `tools/visual/visual-gate.mjs` — новое место, каталог `tools/visual/` в следе
- **Файл добавлен:** `tools/visual/visual-snapshots-v2.mjs` — новое место, каталог `tools/visual/` в следе
- **Файл добавлен:** `tools/visual/affected-stories.mjs` — новое место, каталог `tools/visual/` в следе
- **Файл добавлен:** `tools/visual/story-graph.mjs` — новое место, каталог `tools/visual/` в следе
- **Файл добавлен:** `tools/visual/showcase-probe.mjs` — новое место, каталог `tools/visual/` в следе
- **Файл добавлен:** `tools/visual/serve-static.mjs` — новое место, каталог `tools/visual/` в следе
- **Файл добавлен:** `tools/visual/snapshot-icon-probe.mjs` — новое место, каталог `tools/visual/` в следе
- **Файл добавлен:** `tools/visual/snapshot-window-probe.mjs` — новое место, каталог `tools/visual/` в следе
- **Файл добавлен:** `prisma/README.md` — описание нового проекта nx, его требует проверка документов
- **Файл добавлен:** `deploy/README.md` — описание нового проекта nx, его требует проверка документов
- **Файл добавлен:** `deploy/auth/README.md` — описание нового проекта nx, его требует проверка документов
- **Файл добавлен:** `projects/agent-kit/src/lib/cargo/README.md` — описание нового проекта nx, его требует проверка документов
- **Файл добавлен:** `tools/shot/README.md` — описание нового проекта nx, его требует проверка документов
- **Файл добавлен:** `tools/visual/README.md` — описание нового проекта nx, его требует проверка документов
- **Файл добавлен:** `docs/specs/agent-kit/metrics/implementation.md` — привязка к новому пути формата груза `cargo/cargo.ts`
- **Файл добавлен:** `docs/specs/agent-kit/observations/implementation.md` — привязка к новому пути формата груза
- **Файл добавлен:** `docs/specs/agent-kit/observations/cargo/implementation.md` — привязка к новому пути формата груза
- **Файл добавлен:** `docs/specs/agent-kit/work-result/implementation.md` — привязка к новому пути формата груза
- **Файл добавлен:** `docs/specs/message-bus/cargo-triage/implementation.md` — привязка к новому пути формата груза
- **Файл добавлен:** `docs/specs/message-bus/usage/implementation.md` — привязка к новому пути формата груза
- **Файл добавлен:** `docs/specs/message-bus/work-result/implementation.md` — привязка к новому пути формата груза
- **Файл добавлен:** `.claude/skills/cargo-triage/implementation.md` — привязка к новому пути формата груза
- **Файл добавлен:** `.claude/skills/entity-models/implementation.md` — новый путь формата груза
- **Файл добавлен:** `docs/specs/ui-kit-v2/snapshots/implementation.md` — шаг CI снимков зовёт цель `visual-tests:visual`
- **Файл добавлен:** `docs/plans/ai-chat-blocks-findings.md` — путь перенесённого скрипта снимков
- **Файл добавлен:** `docs/plans/delivery-speed-findings.md` — путь перенесённого скрипта выбора историй
- **Файл добавлен:** `docs/plans/field-selection-change-findings.md` — путь перенесённого скрипта браузера снимков
- **Файл добавлен:** `tools/tests/run.sh` — база, которую копия не читает, запускает все сценарии дерева
- **Файл добавлен:** `projects/agent-kit/tests/tree-push-checks.test.sh` — набор печатает одну строку образов `deploy:image`, скрипты снимков лежат в `tools/visual/` и `tools/shot/`
- **Файл добавлен:** `apps/message-bus-admin-e2e/src/metrics-intake.spec.ts` — сквозной тест приёмника берёт версию формата груза по новому псевдониму

- **Цель `lint-styles` — строкой `"lint-styles": {}` в `project.json` десяти проектов со стилями, команда в
  `targetDefaults` файла `nx.json`** — плагин nx был бы третьим новым файлом кода сверх бюджета. Файлы
  настроек проектов в следе плана не названы: `apps/auth-example-admin`, `apps/chat-talks-page`,
  `apps/kit-ai-queue-page`, `apps/message-bus-admin`, `libs/message-bus-admin/chat/ui`,
  `libs/message-bus-admin/common/container/feature`, `libs/message-bus-admin/common/container/ui`,
  `projects/auth-keycloak-theme`, `projects/cms-angular`, `projects/ui-kit-v2`. Affected stage of the plan: 2.
- `projects/agent-kit/src/lib/cargo.ts` исходящие 0 → 1 — превышение: файл стал переадресацией на формат груза
  в проекте `agent-kit-cargo`, чтобы экспорт `./cargo` пакета, `tools/cargo-mark.mjs` и 13 внутренних импортов
  пакета не менялись; первый план ветки называл 0 → 0, одобренный — 0 → 1. Affected stage of the plan: 1.
- **Приёмник берёт формат груза по своему псевдониму `@rt-tools/agent-kit-cargo`, а не по `@rt-tools/agent-kit/cargo`**
  — отказ от строк Bounds и Dependencies плана: «путь импорта `@rt-tools/agent-kit/cargo` не меняется», «приёмник
  импортирует `@rt-tools/agent-kit/cargo`», место — `tsconfig.base.json`. Проверка связей
  судит псевдоним по базе ветки: старое имя вело в `src/lib/cargo.ts`, и импорт нового файла под старым именем
  она считала обходом входа пакета. Новое имя — имя проекта nx, как у других проектов; опубликованный экспорт
  `./cargo` пакета не меняется. Affected stage of the plan: 1.
- **Шаги CI «Auth stand» и «E2E auth» слиты, образы — один шаг `deploy:image`** — стенд поднимает сама
  цель `e2e`, оба образа собирает одна цель. Affected stage of the plan: 2.
- **Первый круг ревью: набор перед отправкой сверен с CI** — `pushGate.steps` в `.claude/rt-kit/checks.json`
  называл удалённые шаги CI, `check-push-gate` давал 4 расхождения. Теперь шаг «Build images» закрыт строкой
  `pnpm exec nx run deploy:image`, а `rt_push_checks` печатает её вместо двух `docker build`. Отдельную строку
  стенда входа набор больше не печатает: её делает цель `auth-example-e2e:e2e`. Affected stage of the plan: 2.
- **Первый круг ревью: сценарии дерева выбираются по базе** — цель `test-hooks` корня зовёт
  `tools/tests/run.sh` с `RT_SUITES_BASE` из `RT_AFFECTED_BASE`, шаг CI «Hook suites» задаёт `origin/main`.
  Без этого правка `docs/` поднимала корень и гнала все сценарии, 192 с. Affected stage of the plan: 2.
- **Первый круг ревью: отклонено** — находка о сборке формата груза в приёмник: после `nx build message-bus`
  файл `dist/apps/message-bus/main.js` называет `agent-kit-cargo` только в комментарии. Находка о старом имени
  скрипта стенда в проверке занятости: main сам перейдёт на новое имя после слияния эпика. Находка о пути
  `${BASH_SOURCE[0]%/*}`: файл везде подключают с путём. Подготовка базы и браузера внутри целей и цена кита
  для `test-hooks` уходят в RT-4046: там одна команда зовёт цели без шагов CI вокруг; обе записаны в B2 плана
  эпика.
- **Второй круг ревью: сценарии дерева идут один раз и по базе** — цель `test-hooks` корня берёт
  `RT_AFFECTED_BASE`, а без неё `RT_SUITES_BASE` набора; строка `nx affected -t test-hooks` набора исключает
  `@rt/workspace`: сценарии дерева уже идут строкой `tools/tests/run.sh`. База, которую копия не читает, в
  `tools/tests/run.sh` запускает все сценарии, а не ни одного. Affected stage of the plan: 2.
- **Цена:** сверх плана — новый псевдоним формата груза и 17 импортов приёмника; два круга ревью; пять запусков набора перед отправкой (форматтер, тип проектов для Angular Doctor, сценарий набора пакета, повторные сверки с планом).
- **Отменено:** строки Bounds и Dependencies плана о пути импорта `@rt-tools/agent-kit/cargo`; отдельный шаг CI «Auth stand» и два шага сборки образов.
- `prisma/schema-drift.sh:main` — отказ от места `main`: скрипт оболочки без функций, его тело и есть вход. Affected stage of the plan: 1.
- `apps/message-bus-admin-e2e/e2e-specs.sh:main` — отказ от места `main`: скрипт оболочки без функций, его тело и есть вход. Affected stage of the plan: 1.
- **Превышение: новых файлов кода 13 при бюджете 2** — 12 файлов перенесены из `tools/` и 1 из `projects/agent-kit/src/lib/`; в них правлены только пути к корню и к соседним файлам (git: сходство 95–100%), а git видит их как новые пути. Affected stage of the plan: 1.
- `projects/agent-kit/src/lib/cargo/cargo.ts` — превышение следа: перенос `src/lib/cargo.ts` в проект `agent-kit-cargo` без правок.
- `tools/shot/shot-browser-name.mjs` — превышение следа: перенос из `tools/` в проект `shot-browser` без правок.
- `tools/shot/shot-browser.mjs` — превышение следа: перенос из `tools/` в проект `shot-browser`, правлен только путь к корню.
- `tools/shot/shot-forward.mjs` — превышение следа: перенос из `tools/` в проект `shot-browser` без правок.
- `tools/visual/affected-stories.mjs` — превышение следа: перенос из `tools/` в проект `visual-tests`, правлены только пути.
- `tools/visual/serve-static.mjs` — превышение следа: перенос из `tools/` в проект `visual-tests`, правлены только пути.
- `tools/visual/showcase-probe.mjs` — превышение следа: перенос из `tools/` в проект `visual-tests`, правлены только пути.
- `tools/visual/snapshot-icon-probe.mjs` — превышение следа: перенос из `tools/` в проект `visual-tests`, правлены только пути.
- `tools/visual/snapshot-window-probe.mjs` — превышение следа: перенос из `tools/` в проект `visual-tests`, правлены только пути.
- `tools/visual/story-graph.mjs` — превышение следа: перенос из `tools/` в проект `visual-tests`, правлены только пути.
- `tools/visual/visual-gate.mjs` — превышение следа: перенос из `tools/` в проект `visual-tests`, правлены только пути.
- `tools/visual/visual-snapshots-v2.mjs` — превышение следа: перенос из `tools/` в проект `visual-tests`, правлены только пути.

## Sessions

### 08.12.2026

- План написан и трижды прочитан ролями: первое чтение — 12 блокеров (переносы ломали образы, разложенную
  проверку схемы, экспорт груза, корень дерева в скриптах); переписан, второе и третье чтения без блокеров.
- Машина под нагрузкой соседей (load average 50): проверка шагов дважды не уложилась в 60 с.
- Все шаги 1.1–3.6 совпали по `step N.M`. Сценарии дерева на паре `997bfa3d0^1..997bfa3d0` в копии на
  997bfa3d0: 192 с, «ALL SETS ARE GREEN».
- Живая проверка целей на машине исполнителя: `message-bus:schema-drift` — код 0, 4 с, «the migrations and the
  schema match»; `deploy:image` — код 0, 192 с, оба образа собраны с `.dockerignore`; `auth-example-e2e:e2e` —
  код 0, 250 с, стенд поднят и опрошен самой целью; `visual-tests:visual` от `HEAD~1` — код 0, 790 с, 1319 из
  1319 тестов, «снять: всё», потому что база задела скрипты снимков. Выбор одной истории из нового места:
  `node tools/visual/affected-stories.mjs --base c8920d731^ --head c8920d731` — «снять: 1 из 264».
- Проверка связей отказала на импорте формата груза мимо входа пакета: старый псевдоним судится по базе
  ветки. Приёмник переведён на псевдоним `@rt-tools/agent-kit-cargo`; `check-coupling` — код 0, мимо входа 78 → 78.

