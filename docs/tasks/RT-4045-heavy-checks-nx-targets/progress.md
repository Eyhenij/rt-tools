# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этап-идёт`
- **Stage:** 3 of 3 — Ссылки, замер, проверка
- **Done:** этапы 1 и 2: шаги 1.1–1.8 и 2.1–2.8 совпали по `step N.M`
- **Next step:** шаг 3.1 — ссылки на перенесённые скрипты во всём дереве, пересборка `graphify-out`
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
- **Шаги CI «Auth stand» и «E2E auth» слиты, образы — один шаг `deploy:image`** — стенд поднимает сама
  цель `e2e`, оба образа собирает одна цель. Affected stage of the plan: 2.

## Sessions

### 08.12.2026

- План написан и трижды прочитан ролями: первое чтение — 12 блокеров (переносы ломали образы, разложенную
  проверку схемы, экспорт груза, корень дерева в скриптах); переписан, второе и третье чтения без блокеров.
- Машина под нагрузкой соседей (load average 50): проверка шагов дважды не уложилась в 60 с.
