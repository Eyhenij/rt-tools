# Plan

**Task:** RT-3791 · **Branch:** RT-3791-keycloak-26-8
**Spec:** `docs/specs/auth/spec.md`
**Behaviour:** changes

## Points

- **A:** общий узел входа прода и стенды репозитория работают на Keycloak 26.5.5; готовность судится
  по слову «UP», и тело отказа 503 тоже несёт это слово.
- **This task reaches:** узел прода отвечает на 26.8.2, служебные клиенты всех областей получают от
  административного API те же ответы, что до подъёма, а вход открывается в каждой области.
- **Sign:** отчёт из пяти пунктов поручения с временем и увиденным; видят владелец и сессия продукта.
- **Milestone G of the epic:** эпика нет: задача по отдельному слову владельца.
- **Metric:** нет: на 26.8.2 административный API отвечал бы клиентам без области отказом 401.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `deploy/auth/prod/docker-compose.prod.yml:keycloak` — версии по сумме, отключённые возможности, готовность по коду 200; `deploy/auth/compose.yml:keycloak` — то же на стенде, том базы по версии; `deploy/auth/realm/rt.json:defaultClientScopes` — область административного API двум клиентам; `deploy/auth/prod/restore.sh:compose` — возвращает базу из копии; `deploy/auth/prod/admin-scope.py:main` — даёт область каждому клиенту административного API; `deploy/auth/prod/realm-check.py:main` — судит ответ каждой области; `.github/workflows/deploy-auth.yml:THEME_SHA256` — кладёт тему выпуска и сценарии узла; `tools/auth-stand-check.mjs:scenario` — спрашивает допуск в административный API |
| Dependencies | выкатка читает состав, сценарии узла и тему выпуска; сценарии узла читают окружение узла и сам Keycloak, имён областей и клиентов в них нет; состав о выкатке не знает |
| Coupling | `tools/auth-stand-check.mjs` исходящие 1 → 1; сценарии узла берут только стандартную библиотеку и не зовут друг друга; циклов нет |
| Patterns | паттерна нет: каждая обязанность — один сценарий без вариантов, дороже обойдётся общий слой над тремя вызовами |
| Terms | новых слов нет |
| Input | файл копии: годный, пустой, не копия — отвергается до остановки Keycloak. Клиент с ролью административного API, клиент без неё, отказ 401. Область с ответом 200 и без него. SC-AUTH-129, SC-AUTH-130, SC-AUTH-131, SC-AUTH-132, `tools/tests/auth-realm-prod.test.sh`, `tools/tests/auth-node-scripts.test.sh` |
| Bounds | имена, секреты и файлы чужих областей не меняются и в дерево и открытый журнал не пишутся; проверка аудитории не выключается; секреты клиентов не печатаются и не сохраняются; на узле руками файлы не правятся |
| Priority | сохранность входа важнее срока: подъём только после пройденного отката, свежей проверенной копии и зелёного обратного запроса |
| Budget | `deploy/auth/prod/restore.sh` до 60; `deploy/auth/prod/admin-scope.py` до 150; `deploy/auth/prod/realm-check.py` до 80; `tools/tests/auth-node-scripts.test.sh` до 140; `.github/workflows/deploy-auth.yml` плюс 60; `tools/auth-stand-check.mjs` плюс 40; `tools/tests/auth-realm-prod.test.sh` плюс 8; `deploy/auth/prod/docker-compose.prod.yml` плюс 8; `deploy/auth/compose.yml` плюс 8; `deploy/auth/realm/rt.json` плюс 2; new code files: 4; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/auth/` |
| Laws | `docs/constitution/delivery.md` |
| Rules | `.claude/skills/deploy-flow/` |
| Code (правится) | `deploy/auth/` |
| Code (правится) | `.github/workflows/deploy-auth.yml` |
| Code (правится) | `tools/auth-stand-check.mjs` |
| Code (правится) | `tools/tests/auth-realm-prod.test.sh` |
| Code (правится) | `tools/tests/auth-node-scripts.test.sh` |
| Texts (правится) | `docs/PROD.md` |
| Texts (правится) | `docs/auth-integration.md` |
| Texts (правится) | `projects/auth-import/README.md` |
| Texts (правится) | `projects/auth-server/README.md` |
| Texts (правится) | `.claude/rt-kit/assignments.md` |

## What counts as done

- Оба состава называют Keycloak 26.8.2 и инструмент настройки 6.6.0 вместе с суммой образа.
- Контейнер здоров только после ответа 200 на `/health/ready`.
- Выкатка кладёт на узел файл темы 0.5.0 с суммой выпуска, перезапускает Keycloak один раз и
  краснеет, когда сумма не сошлась или хоть одна область не отвечает 200 на описание и вход. Имён
  областей её шаги не печатают.
- Команда области называет каждого клиента административного API, даёт область и краснеет, когда
  API отвечает хоть одному 401.
- Откат одной командой базы и обратным запросом пройден на стенде.
- Узел поднят, и отчёт из пяти пунктов отдан владельцу и сессии продукта; разбор отправлен.

## Stages

### 1. Составы и область

- **Steps:**
    1. Назвать новые образы, отключённые возможности и готовность по коду в обоих составах
       Check: `set -o pipefail; cat deploy/auth/compose.yml deploy/auth/prod/docker-compose.prod.yml | grep -c -e '26.8.2-3@sha256:7e66a96e' -e '6.6.0-26.8.1@sha256:1fafe08'` → = 4
    2. Выдать область административного API двум клиентам области rt
       Check: `grep -c 'kc-admin-api' deploy/auth/realm/rt.json` → = 2
    3. Назвать том базы стенда по версии
       Check: `grep -c 'keycloak-db-26-8' deploy/auth/compose.yml` → = 2
- **Readiness sign:** составы называют новую версию, сценарии области зелёные
- **Verified by:** `bash tools/tests/auth-realm-prod.test.sh` — ноль провалов

### 2. Сценарии узла

- **Steps:**
    1. Вернуть базу из копии одним сценарием узла
       Check: `grep -c 'SC-AUTH-130' tools/tests/auth-node-scripts.test.sh docs/specs/auth/scenarios.md` → exit 0
    2. Выдать и проверить область административного API сценарием узла
       Check: `grep -c 'SC-AUTH-131' tools/tests/auth-node-scripts.test.sh docs/specs/auth/scenarios.md` → exit 0
    3. Судить ответ каждой области сценарием узла
       Check: `bash tools/tests/auth-node-scripts.test.sh` → exit 0
- **Readiness sign:** три сценария узла проверены набором
- **Verified by:** `bash tools/tests/auth-node-scripts.test.sh` — ноль провалов

### 3. Выкатка, проверка и описания

- **Steps:**
    1. Брать тему файлом выпуска по сумме, перезапускать один раз и скрывать имена областей
       Check: `grep -c 'd73ba2155d2538b5af528bcc4e535a0025efb3b8b98a12dc82097e167353731c' .github/workflows/deploy-auth.yml` → = 1
    2. Дописать сценарий SC-AUTH-129 в проверку стенда и в сценарии домена
       Check: `grep -c 'SC-AUTH-129' tools/auth-stand-check.mjs docs/specs/auth/scenarios.md` → exit 0
    3. Обновить описание прода, пакетные описания и спек домена
       Check: `set -o pipefail; node tools/check-specs.mjs && node tools/check-doc-paths.mjs && grep -c 'restore.sh' docs/PROD.md` → exit 0
- **Readiness sign:** выкатка и описания говорят о новой версии и об откате
- **Verified by:** `node tools/check-specs.mjs` — расхождений нет

### 4. Живая проверка

- **Steps:**
    1. Поднять стенд репозитория на новой версии и спросить его
       Check: `pnpm run check:auth-stand` → exit 0
    2. Пройти на стенде прод-составом путь со старой версии, команду области и откат
       Check: `grep -c 'Путь обновления на стенде' docs/tasks/RT-3791-keycloak-26-8/progress.md` → = 1
- **Readiness sign:** подъём, выдача области и откат пройдены на тех же сценариях, что уедут на узел
- **Verified by:** запись замеров в `docs/tasks/RT-3791-keycloak-26-8/progress.md`

## The upgrade of the node — after the merge

Каждая команда, меняющая узел, и каждое слияние — по отдельному ответу владельца в меню.

До подъёма, и без любого из условий узел не поднимается:

1. Выкатка из ветки зелёная до слияния: тема скачана и сошлась по сумме.
2. Запрос влит владельцем; открыт обратный запрос (составы и `deploy/auth/realm/rt.json`), его
   проверки зелёные, он не влит.
3. Сессия продукта подтвердила новую сумму темы, ответила на вопросы и назвала приложения, которые
   перезапускаются; владельцу сказано, что в этот час продукты ничего не выкатывают.
4. Команда области в режиме списка названа на узле: все пять клиентов в списке, клиент без роли
   добавлен доводом `--also`.

Подъём:

1. Сказать владельцу и сессии продукта о начале.
2. Остановить Keycloak, снять копию `dump.sh probe`, отложить файл из ротации. Не сошлось —
   поднять Keycloak обратно и встать.
3. Владелец запускает «Deploy Auth».
4. Выкатка зелёная: версия по строке `Using version`, каждая область отвечает 200, тема по сумме.
5. Выдать область командой узла; её итог — ни одного отказа.
6. Сообщить «сервер поднялся, области выданы»; продукт накатывает свои области, до конца его
   проверок других накатов нет; назвать время последнего наложения, перезапустить приложения,
   вписывающие адреса, и убедиться, что стёртые адреса вернулись.
7. Проверить клиентов ещё раз, отдать отчёт из пяти пунктов и разбор.

Откат: вход не вернулся за 30 минут от остановки. Сказать владельцу о пропаже всего после копии,
получить его ответ, вернуть базу сценарием `restore.sh`, влить обратный запрос, выкатить его.

## What this work does not do

- Тему входа не правит: поле пароля при регистрации с подтверждением адреса не задевает ни одну
  область прода и берётся отдельной задачей.
- Файлы областей других продуктов не правит.
