# План

**Task:** RT-3989 · **Branch:** RT-3989-auth-cloud-sql
**Behaviour:** unchanged — приложения не трогаются, правится состав узла входа и его выкатка (слово владельца «Запускай сессию» по поручению VM-4536)
**Причина:** состав прода узла входа в ките описывает узел до переезда, с Postgres в контейнере, и прогон «Deploy Auth» кладёт его на узел, где база живёт в Cloud SQL `vm-auth-db`; прогон при этом не замечает, что люди пропали — прогон «Deploy Auth» №13 06.12.2026 08:56 UTC зелёный при нуле людей, слово владельца «Запускай сессию»

## Точки

- **A:** главная ветка несёт состав с `db: postgres:18.3-alpine`; прогон «Deploy Auth» поднимает `db`,
  снимает `cloud-sql-proxy` ключом `--remove-orphans` и зелёный при пустой базе. Ветка RT-3978 без PR
  переводит состав на прокси, но снимает копию базы.
- **Эта задача доводит до:** прогон «Deploy Auth» с главной ветки ходит в `vm-auth-db` через
  `cloud-sql-proxy` и краснеет, когда в любой области людей стало меньше, чем до перезапуска; копия
  базы, проба и дорога назад идут через тот же прокси.
- **Признак:** на `vm-auth`, из временного каталога с файлами ветки, без перезапуска:
  1. `docker compose config` состава ветки и рабочего `/opt/auth/docker-compose.prod.yml`, оба с
     `--project-directory /opt/auth --env-file /opt/auth/.env.prod`, совпадают;
  2. текст шага «Restart stack and apply realms» из ветки, поданный вводом `ssh … 'bash -s'`, где
     `cd` ведёт во временный каталог, `dc` идёт с `--dry-run` и `--project-directory /opt/auth`, а
     наложение областей снято, печатает
     счёт людей до и после и маркер конца, не создаёт `db` и не снимает `cloud-sql-proxy`;
  3. `DUMP_NAME=auth bash dump.sh probe` загружает копию в одноразовую базу; отпечатки сходятся или
     расходятся только в таблицах, которые пишет работающий Keycloak, — `offline_user_session`,
     `offline_client_session`, `jgroups_ping`; расхождение в любой другой, `user_entity` прежде
     всего, делает признак красным;
  4. `show max_connections` и `show superuser_reserved_connections` того же клиента оставляют место
     пулу 20 и одному клиенту.
  Набор `tools/tests/auth-node-scripts.test.sh` зелёный с новыми сценариями. Владелец после слияния
  видит в журнале прогона строки `люди до:` и `люди после:` с числом областей и людей.
- **Milestone G of the epic:** вне эпика кита; веха эпика VillaManager VM-4598 — прод в Google.
- **Metric:** нет: состав описывал прежний узел, и прогон не замечал пропажи людей.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `deploy/dump.sh:db` — ведёт команду клиента Postgres в базу узла: в службу `db` состава, где она есть, иначе одноразовым клиентом в сеть контейнера `cloud-sql-proxy`; показывает её подкомандой `client`, а образ одноразовой базы пробы берёт из `deploy/dump.sh:db_image`. `deploy/auth/prod/people.sh:count` — считает людей по областям базы, куда смотрит Keycloak, и сверяет счёт с прежним |
| Dependencies | `restore.sh` и `people.sh` зовут `dump.sh client`; `dump.sh` никого из них не зовёт; выкатка зовёт `people.sh` |
| Coupling | `deploy/dump.sh` исходящие 0 → 0; `deploy/auth/prod/restore.sh` исходящие 0 → 1; `deploy/auth/prod/people.sh` исходящие 0 → 1; циклов нет: `dump.sh` не зовёт ни одного из них |
| Patterns | Adapter — `deploy/dump.sh:db`; где живёт база узла, знают четыре вызывающих, а знать должен один; dropped: в каждом сценарии своя ветка `db` или прокси |
| Terms | человек — запись `user_entity` без связи со служебным клиентом; слово уже в спеке входа |
| Input | счёт людей из базы узла: области с людьми, область без людей; отказ — пропавшая область, людей стало меньше, людей до перезапуска ноль, база не отвечает 30 с, клиент смотрит не туда, куда `KC_DB_URL` Keycloak. Состав со службой `db` и состав с прокси; отказ — прокси не запущен. new: SC-AUTH-141…SC-AUTH-142; SC-AUTH-130 как образец; `tools/tests/auth-node-scripts.test.sh` |
| Bounds | состав по пунктам 1–2 владельца и имена служб `keycloak`, `keycloak-config`, `caddy`, `cloud-sql-proxy`, проект `auth-prod`; копия приёмника через `db` не меняется; пароль базы не попадает в командную строку и журнал; журнал выкатки не называет областей |
| Priority | надёжность важнее скорости: лишняя минута прогона дешевле двенадцати минут без людей |
| Budget | `deploy/dump.sh` плюс 50; `deploy/auth/prod/restore.sh` плюс 10; `deploy/auth/prod/people.sh` до 140; `.github/workflows/deploy-auth.yml` плюс 30; new code files: 1; new dependencies: 0 |

## След задачи

| Что | Где |
| --- | --- |
| Code (правится) | `deploy/auth/prod/docker-compose.prod.yml` |
| Code (правится) | `.github/workflows/deploy-auth.yml` |
| Code (правится) | `deploy/dump.sh` |
| Code (правится) | `deploy/auth/prod/restore.sh` |
| Code (правится) | `deploy/auth/prod/people.sh` |
| Tests (правится) | `tools/tests/auth-node-scripts.test.sh` |
| Config (правится) | `.claude/rt-kit/push-inputs.json` |
| Config (правится) | `.claude/rt-kit/assignments.md` |
| Docs (правится) | `docs/PROD.md` |
| Specs (правится) | `docs/specs/auth/spec.md` |
| Specs (правится) | `docs/specs/auth/scenarios.md` |
| Specs (правится) | `docs/specs/auth/implementation.md` |

## Ограничения

- На `vm-auth` ничего не перезапускается и в `/opt/auth` ничего не пишется. Проверка идёт из
  временного каталога в домашнем каталоге `deploy`, права 700, с копией `.env.prod`; каталог
  удаляется в той же команде. Состав несёт `name: auth-prod`, поэтому из копии идут только чтение,
  `--dry-run`, `people.sh`, `dump.sh save` и `dump.sh probe`; `restore.sh` из копии не запускается.
- «Deploy Auth» не запускается ни до слияния, ни после.
- Слияние в main — кнопка владельца.

## Что считается готовым

- В составе нет `db` и тома `db`, стоит `cloud-sql-proxy` с образом, командой, `restart` и `logging`
  владельца, у `keycloak` адрес через прокси, пул 20 и зависимость `service_started`.
- Шаг «Restart stack and apply realms» поднимает `cloud-sql-proxy`, считает людей до перезапуска,
  сверяет после наложения областей при любом его коде и краснеет, когда людей стало меньше.
- Копия, проба и дорога назад ходят в базу через `dump.sh client`. Дорога назад на Cloud SQL не
  исполнялась — так и сказано в PR.
- Описание прода называет машину `vm-auth`, зону, проект, экземпляр `vm-auth-db` и секрет
  `AUTH_DEPLOY_KNOWN_HOSTS`; прежнего узла DigitalOcean в разделе входа нет; откат состава идёт не
  дальше состава этой задачи — прежний повёл бы `restore.sh` в локальную `db`.
- PR в main открыт, круги ревью пройдены, в PR названо, чем проверено, что прогон не сбросит людей;
  RT-3978 закрыта со ссылкой на него.

## Этапы

### 1. Состав и клиент базы

- **Steps:**
    1. Состав зовёт базу через прокси с суммой и пулом 20
       Check: `grep -cE 'cloud-sql-proxy:2\.18\.2@sha256:fc224915|jdbc:postgresql://cloud-sql-proxy:5432/|KC_DB_POOL_MAX_SIZE: .20.|CLOUD_SQL_INSTANCE:\?|condition: service_started' deploy/auth/prod/docker-compose.prod.yml` → = 5
    2. В составе нет службы и тома db
       Check: `grep -qE '^    db:' deploy/auth/prod/docker-compose.prod.yml` → exit 1
    3. Дорога назад зовёт базу только через клиент
       Check: `grep -qE 'exec -T db|config --images db' deploy/auth/prod/restore.sh` → exit 1
    4. Копия и проба зовут службу db только из клиента
       Check: `grep -cE 'exec -T db|config --images db' deploy/dump.sh` → = 2
- **Readiness sign:** в составе нет `db`; `exec -T db` и `config --images db` живут только в
  `dump.sh:db` и `dump.sh:db_image`.
- **Verified by:** `bash tools/tests/auth-node-scripts.test.sh` — строка итога без FAIL.

### 2. Сверка людей и выкатка

- **Steps:**
    1. Сценарий сверки людей отвечает по областям
       Check: `grep -c 'u.realm_id = r.id and u.service_account_client_link is null' deploy/auth/prod/people.sh` → = 1
    2. Выкатка кладёт сценарий сверки на узел
       Check: `grep -cE '^ +cp .*people\.sh' .github/workflows/deploy-auth.yml` → = 1
    3. Выкатка поднимает прокси и сверяет людей до и после
       Check: `grep -cE 'up -d --wait cloud-sql-proxy|people.sh count|people.sh check' .github/workflows/deploy-auth.yml` → = 3
    4. Выкатка не зовёт db и опрос ключа хоста
       Check: `grep -qE 'ssh-keyscan|--wait db' .github/workflows/deploy-auth.yml` → exit 1
    5. Проверки сценариев узла зелёные
       Check: `set -o pipefail; bash tools/tests/auth-node-scripts.test.sh | sed -n 's/.*: \([0-9]*\) ok, 0 failures$/\1/p'` → >= 46
- **Readiness sign:** набор узла зелёный с SC-AUTH-141 и SC-AUTH-142.
- **Verified by:** `bash tools/tests/auth-node-scripts.test.sh` — FAIL нет.

### 3. Тексты

- **Steps:**
    1. Описание прода называет машину, экземпляр и секрет ключа хоста
       Check: `grep -q 'vm-auth-db' docs/PROD.md && grep -q 'europe-west3-a' docs/PROD.md && grep -q 'rent-ops-prod' docs/PROD.md && grep -q 'AUTH_DEPLOY_KNOWN_HOSTS' docs/PROD.md` → exit 0
    2. В разделе входа нет прежнего узла
       Check: `grep -qE 'DigitalOcean, Сингапур, 2 ГБ|Keycloak, Postgres( и|,) Caddy|Узлу 2 ГБ' docs/PROD.md deploy/auth/prod/docker-compose.prod.yml .github/workflows/deploy-auth.yml` → exit 1
    3. Спека входа несёт сценарии сверки людей и клиента базы
       Check: `grep -cE '^### SC-AUTH-14[12] ' docs/specs/auth/scenarios.md` → = 2
    4. Пути и спеки сходятся
       Check: `node tools/check-specs.mjs > /dev/null && node tools/check-doc-paths.mjs > /dev/null && grep -q 'deploy/auth/prod/people.sh' docs/specs/auth/implementation.md` → exit 0
- **Readiness sign:** проверки текстов зелёные.
- **Verified by:** `node tools/check-specs.mjs` — без отказов.

## What this work does not do

- Том `auth-prod_db`, оставленный прогоном №13 на `vm-auth`, не снимается: на машине ничего не трогать.
- Операционные шаги RT-3978 — TTL и записи имён, секреты выкатки — сделаны сессией VillaManager руками
  и сюда не идут.
- Дорога назад `restore.sh` на Cloud SQL не исполняется: она удаляет базу, а другой базы для пробы нет.
