# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этапы-кончились`
- **Stage:** 3 of 3 — Ссылки, замер, проверка
- **Done:** шаги 1.1–3.6 совпали по `step N.M`; живая проверка; первый круг ревью и его правки
- **Next step:** второй круг по `review-path.mjs --round-two`, набор перед отправкой, PR в `RT-4044-affected-tests-only`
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
  — отступление от строки Bounds плана «путь импорта `@rt-tools/agent-kit/cargo` не меняется». Проверка связей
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
  для `test-hooks` уходят в RT-4046: там одна команда зовёт цели без шагов CI вокруг.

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

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools
**Branch:** RT-4045-heavy-checks-nx-targets

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 3 of 3 — Ссылки, замер, проверка
- **Next step:** шаг 3.1 — ссылки на перенесённые скрипты во всём дереве, пересборка `graphify-out`
- **PR:** not open yet

The progress in full — `docs/tasks/RT-4045-heavy-checks-nx-targets/progress.md`; the plan lies next to it.

### Uncommitted

```
 M .claude/rt-kit/assignments.md
 M package.json
?? apps/kit-ai-queue-page/graphify-out/
?? docs/plans/judge-model-and-icon-font.md
?? docs/tasks/RT-4046-one-affected-command/
?? docs/tasks/RT-4047-nightly-full-run/
?? projects/ai-chat-protocol/graphify-out/
```

### Commits over the main branch

```
c0a10b43a build(rt:message-bus): приёмник берёт формат груза по псевдониму проекта agent-kit-cargo
27edbc786 build(rt:message-bus): ссылки на перенесённые скрипты, замер сценариев дерева для вехи G
59c86879d build(rt:message-bus): тяжёлые проверки стали целями nx своих проектов
d5f2411ba docs(rt:message-bus): план RT-4045 одобрен, первый этап начат
2ffa105cb docs(rt:message-bus): план задачи RT-4045 — проверки шагов 1.6 и 3.3 красные до работы
07885d651 docs(rt:message-bus): план задачи RT-4045 — признаки по второму чтению ролей
4cfd599c6 docs(rt:message-bus): план задачи RT-4045 по замечаниям ролей
bc228b204 docs(rt:message-bus): план задачи RT-4045 — тяжёлые проверки стали целями nx
8872b9ce7 docs(rt:message-bus): записи архива старше недели убраны (RT-4044)
b015a7928 docs(rt:message-bus): план эпика RT-4044 — выбор сценариев хуков по всему пакету
… and 2 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
