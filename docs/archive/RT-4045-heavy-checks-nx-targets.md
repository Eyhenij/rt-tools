# RT-4045 — Тяжёлые проверки стали целями nx своих проектов

Задача RT-4045 эпика RT-4044, запись от 2026-12-08. Прежний адрес: `docs/tasks/RT-4045-heavy-checks-nx-targets/`.

## Шапка разбора

Работа начата не из груза приёмника: записей с ключами нет.

## The owner request

> Подсоедини свежий мейл локально, почисти все ветки. Ты будешь заниматься новой работой. Нам нужно ускорить
> прогон тестов. Сейчас я вижу, что на правки, которые связаны с документацией, запускаются визуальные тесты.
> Проверь, так ли это. Проверь вообще механизм запуска тестов. Нам нужно гонять минимум тестов, которые были
> затронуты. То есть только по тем файлам и частям приложения, которые были затронуты изменениями. Все остальные
> тесты нужно пока что скипать. И то же самое в CI. Сейчас CI идет час, на любой merge в main гоняется полный
> набор тестов. Это слишком дорого по ресурсам и по времени. Нужно гонять только то, что затронуто.

> делай только nx affected, как локально так и в ci, механизм должен быть одни и везде одинаков

> полный прогон тестов запускай раз в ночь

> Заводи эпик

## Questions and answers

**Как CI решает, какие тяжёлые шаги запускать?**
делай только nx affected, как локально так и в ci, механизм должен быть одни и везде одинаков

**Сценарии хуков в CI — только затронутые?**
Да, только затронутые (Recommended)

**Снимки кита в CI?**
Затронутые истории (Recommended)

**Полный набор?**
полный прогон тестов запускай раз в ночь

**Эпик?**
Заводи эпик

## Решения разбора

- **Скрипты снимков переезжают в свой проект nx** — иначе их правка либо не поднимает снимки (корневой
  проект), либо поднимает весь кит и сквозные тесты (проект кита). Rejected: держать их в `tools/` и чинить
  выбор картой путей — это второй механизм.
- **`cargo` пакета правил — отдельный проект nx** — приёмник импортирует только его. Rejected: `.nxignore` для
  текстов пакета — сборка пакета читает их.
- **`prisma/` и `deploy/` получают свои `project.json`** — их правка поднимает шаги приёмника. Rejected: перенос
  файлов — пути зашиты в Dockerfile и выкатку.

## What is left unclear

- Сколько секунд идут сценарии дерева в CI на паре #4038: меряется в этой задаче и пишется в G плана эпика.

## Решения по ходу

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

## Одобрение плана

«Одобряю план RT-4045»

## Чем подтверждено

- Путь — полный, два круга ревью: `review-path.mjs --round-two --serious 2` — «второй круг: нужен — серьёзных находок первого круга 2».
- Живая проверка: `message-bus:schema-drift` — код 0, 4 с; `deploy:image` — код 0, 192 с; `auth-example-e2e:e2e` — код 0, 250 с; `visual-tests:visual` — код 0, 790 с, 1319 из 1319; правка одной истории — «снять: 1 из 264».
- Граф: `prisma/schema.prisma -t schema-drift` → `["message-bus"]`; `deploy/message-bus-web.Dockerfile -t image` → `["deploy"]`; `projects/agent-kit/src/lib/snapshot.ts -t e2e` → `[]`, до правки `["message-bus-admin-e2e"]`.
- `node tools/check-push-gate.mjs` — код 0; `tools/tests/push-heavy-subjects.test.sh` — 39 ok, 0 failures; `projects/agent-kit/tests/tree-push-checks.test.sh` — 47 ok, 0 расхождений; `check-specs`, `check-doc-paths`, `check-file-size` — без расхождений.
- Сквозной тест строки дня берёт версию формата из `@rt-tools/agent-kit-cargo`.
- Набор перед отправкой на 2b2d53302 зелёный: lint, типы, тесты и сборка затронутых — 123 с; verify — 39 с; сквозные админки — 305 с; сквозные входа со стендом — 64 с; снимки затронутых историй — 560 с; `deploy:image` — 152 с; сценарии дерева по базе — 139 с.
- Ревью: qa-engineer — `PLAN-DIFF … 85f6af8c… match`; product-strategist — `PLAN-REVIEW 193a1d7b… ok`; goal-critic — `PLAN-REVIEW 193a1d7b… ok`, `PLAN-REVIEW d34c159d… ok` (grill), два круга ревью результата.

## Оставшийся шаг

- RT-4046: одна команда `test:affected` для набора и CI; шаги CI начнут выбираться по графу. Туда переходят два условия ревью: цели сами готовят базу и браузер; `test-hooks` корня идёт на правке кита и входа и выбирает сценарии по базе.
- RT-4047: полный запуск ночью и по кнопке.
- Веха G проверяется на настоящих запусках CI после слияния эпика.
- PR идёт в ветку эпика `RT-4044-affected-tests-only`; задача #4045 закроется с PR эпика в `main`.
