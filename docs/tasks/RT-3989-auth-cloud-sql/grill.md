# Grill

## The owner request

> Запускай сессию.

Задача пришла от сессии VillaManager (VM-4536) по этому слову владельца, дословно:

> Переведи состав прода общего узла Keycloak в этом репозитории (`auth/prod/docker-compose.prod.yml` и всё, что прогон «Deploy Auth» кладёт на узел) с Postgres на машине на Cloud SQL. Работай по правилам этого дерева: задача, ветка, ревью, PR. Слияние в main делает только владелец.
>
> Что должно стать верно:
>
> 1. В составе нет службы `db` и тома `db`. Вместо неё стоит служба `cloud-sql-proxy`: образ `gcr.io/cloud-sql-connectors/cloud-sql-proxy:2.18.2@sha256:fc224915ef435afeb5b2a9421260a0d31986d5c8b7c7f5783c7f5d5885700cd2`, команда `['--address', '0.0.0.0', '--port', '5432', '${CLOUD_SQL_INSTANCE:?set in .env.prod}']`, `restart: unless-stopped`, тот же `logging`.
> 2. У `keycloak` стоят `KC_DB_URL: jdbc:postgresql://cloud-sql-proxy:5432/${POSTGRES_DB}` и `KC_DB_POOL_MAX_SIZE: '20'` (у db-f1-micro 25 соединений на всех), `depends_on: cloud-sql-proxy: condition: service_started`. Остальное в составе не меняется: имена служб `keycloak`, `keycloak-config`, `caddy` и `cloud-sql-proxy`, проект `auth-prod`.
> 3. Копия базы (`dump.sh`, `dump.crontab`, `restore.sh`) и всё, что зовёт службу `db`, работает через `cloud-sql-proxy` либо честно снято. Опиши в PR, что выбрано и почему.
> 4. Шаг «Restart stack and apply realms» прогона «Deploy Auth» не поднимает `db`, а поднимает `cloud-sql-proxy`. Перед рестартом он сверяет счёт людей в realm с базы узла и после рестарта сверяет его снова. Если людей стало меньше, прогон красный.
> 5. Текст кита про узел входа называет машину `vm-auth` (Google, europe-west3-a, проект `rent-ops-prod`) и экземпляр Cloud SQL `vm-auth-db`.
>
> На машине ничего не перезапускай. «Deploy Auth» не жми ни до слияния, ни после: прогон после слияния — шаг владельца.
>
> Готово, когда PR в main кита открыт, оба круга ревью пройдены, а в PR названо, чем проверено, что прогон «Deploy Auth» с новым составом не сбросит людей.

Предыстория: 06.12.2026 узел Keycloak переехал с дроплета DigitalOcean на машину Google `vm-auth`, база — в Cloud SQL `vm-auth-db` (PostgreSQL 18). Прогон «Deploy Auth» №13 в 08:56 UTC положил на узел состав с Postgres в контейнере: пустой том, Keycloak на пустой базе, `cloud-sql-proxy` снят ключом `--remove-orphans`. 12 минут людей во всех realm было ноль.

## What the tree already has

- `deploy/auth/prod/docker-compose.prod.yml` — состав с `db: postgres:18.3-alpine` и томом `db`.
- `.github/workflows/deploy-auth.yml` — кладёт на узел состав, `Caddyfile`, `dump.crontab`, `deploy/dump.sh`, `restore.sh`, `admin-scope.py`, `realm-check.py`. Шаг рестарта делает `dc up -d --wait db`, потом `--remove-orphans`.
- `deploy/dump.sh` — общий с приёмником, зовёт `compose exec -T db pg_dump`. Проба берёт образ из `compose config --images db`.
- `deploy/auth/prod/restore.sh` — `compose exec -T db psql` и `pg_restore`.
- На машине: `/opt/auth/docker-compose.prod.yml` — рабочий состав по пунктам 1–2. `.env.prod` несёт `CLOUD_SQL_INSTANCE` и `POSTGRES_*`. На хосте нет `psql`, есть `python3`. Том `auth-prod_db` остался от прогона №13.

## What the rules already say

Прод выкатывает владелец (`deploy-flow`). Слияние в main — кнопка владельца (`task-delivery-loop`).

**Cause:** состав прода узла входа в ките описывает узел до переезда, с Postgres в контейнере, и прогон «Deploy Auth» кладёт его на узел, где база живёт в Cloud SQL — источник: прогон «Deploy Auth» №13 06.12.2026 08:56 UTC и слово владельца «Запускай сессию».

**Tasks of the grill:** 1

## Questions and answers

Вопросы закрыты текстом поручения. Поведение приложений не меняется: меняется выкатка узла. Правка закона и правила не нужна. Задача одна. Границы и признак готовности названы владельцем.

**В ките уже есть ветка RT-3978 (переезд узла входа в Google, PR не открыт): состав на прокси, ключ хоста из секрета, ночная копия и restore.sh сняты, сверки людей нет. Как поступить с RT-3978?**
Варианты: «Взять в RT-3989 (Recommended)» — RT-3989 от main забирает из RT-3978 состав и ключ хоста из секрета `AUTH_DEPLOY_KNOWN_HOSTS`, добавляет сверку людей и копию через прокси, RT-3978 закрывается как вошедшая в RT-3989, один PR в main; «Цепочка поверх RT-3978»; «Только RT-3989, RT-3978 не трогать».
Ответ владельца в окне: «Взять в RT-3989 (Recommended)».

## Decisions

- **Копия базы идёт через `cloud-sql-proxy` одноразовым клиентом `postgres:18.3-alpine` в сети состава** — в образе прокси нет `pg_dump`, на хосте нет `psql`, а клиент той же старшей версии, что сервер. Rejected: снять копию и полагаться только на резервные копии Cloud SQL — `restore.sh` служит дорогой назад при смене версии Keycloak, и копия на узле перед ней нужна.
- **Счёт людей сверяется запросом к базе тем же одноразовым клиентом** — `user_entity` по realm, перед рестартом и после. Rejected: счёт через админ-API Keycloak — он требует живого Keycloak и не видит realm, если тот не поднят.

## What is left unclear

- Том `auth-prod_db`, оставленный прогоном №13, на машине не снимается: на машине ничего не трогать.
