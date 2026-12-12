# План

**Task:** RT-4197 · **Branch:** RT-4197-auth-node-gcloud
**Путь:** полный · правится выкатка общего входа
**Spec:** `docs/specs/auth/spec.md`
**Behaviour:** changes
**Cause:** значения узла входа живут только в файле `/opt/auth/.env.prod` на диске машины и правятся по SSH. У них нет версий и журнала доступа, а задать их из консоли Google нельзя. Журналы, проверка доступности и снимки диска не подключены — слово владельца «можно ли задать переменные через google cloud console?», задача RT-4197

## Точки

- **A:** значения узла правят руками в `/opt/auth/.env.prod`. Чтобы включить чат на страницах входа, владелец должен зайти на машину по SSH и дописать две строки. Журналы Keycloak видны только на машине, о падении входа никто не узнаёт, снимков диска нет.
- **Эта задача доводит до:** владелец один раз запускает в Cloud Shell `bash deploy/auth/prod/gcloud-setup.sh --email <адрес>`. Сценарий переносит значения файла в Secret Manager, даёт машине право их читать, ставит сбор журналов, проверку доступности с письмом и снимки диска. После этого любое значение, и настройки чата тоже, задаётся в консоли Google: Secret Manager → секрет `auth-node-<ПЕРЕМЕННАЯ>` → новая версия → выкатка «Deploy Auth».
- **Признак из репозитория (его доказывает агент):** наборы `tools/tests/auth-env-sync.test.sh` и `tools/tests/auth-gcloud-setup.test.sh` зелёные на заглушках сервера метаданных, Secret Manager и `gcloud`; запуск «Deploy Auth» с ветки зелёный. Запуск с ветки доказывает только скачивание темы, сборку области и раскладку файлов в `out/`: шаги на узле идут лишь с главной ветки.
- **Признак на проде (его видит владелец, после слияния):** первый шаг — `bash deploy/auth/prod/gcloud-setup.sh --email <адрес>` в Cloud Shell кончается строкой `узел входа настроен`. Второй — в журнале выкатки «Deploy Auth» с главной ветки, шаг «Restart stack and apply realms», стоит строка `из Secret Manager вписаны: <имена>` или `из Secret Manager без изменений: секретов N`, где N больше 0. Строка `::warning::Secret Manager закрыт` значит, что облачная часть не настроена. Третий — кнопка чата на странице входа `rt`: только после того, как владелец создаст секреты `auth-node-SUPPORT_API_BY_REALM` и `auth-node-SUPPORT_CAPTCHA_BY_REALM` и запустит выкатку. Без этих секретов кнопки нет и при рабочем переносе. Отсюда доступа к Google Cloud и к узлу нет: эти три строки подтверждает владелец.
- **Milestone G of the epic:** эпика нет: работа вне эпика по слову владельца.
- **Metric:** нет: значения узла нельзя было задать из консоли.

## Решение

| Часть | Что выбрано |
| --- | --- |
| Modules | `deploy/auth/prod/env-sync.py:merge` — вписывает значения в текст env-файла, ничего не читает и не пишет; `deploy/auth/prod/env-sync.py:fetch` — берёт секреты `auth-node-*` по REST с токеном машины; `deploy/auth/prod/env-sync.py:main` — связывает их и пишет файл, только если он изменился. `deploy/auth/prod/gcloud-setup.sh:main` — облачная часть узла по шагам, каждый повторяется без вреда; файл узла он читает и Ops Agent ставит через `gcloud compute ssh` с `sudo` под учётной записью владельца |
| Dependencies | `env-sync.py` берёт только стандартную библиотеку Python; выкатка копирует его на узел и зовёт до `docker compose`. `gcloud-setup.sh` зовёт `gcloud` и `python3` Cloud Shell. Состав не знает ни того, ни другого |
| Coupling | `deploy/auth/prod/env-sync.py` outgoing 0 → 0; `deploy/auth/prod/gcloud-setup.sh` outgoing 0 → 0; `.github/workflows/deploy-auth.yml` outgoing 5 → 6; cycles none; imports past the entry none |
| Patterns | Dependency Inversion — `deploy/auth/prod/env-sync.py:merge`; решение о строках файла проверяется без сети, а адреса метаданных и Secret Manager приходят из окружения; dropped: одна функция, которая и ходит в сеть, и пишет файл. Adapter — `deploy/auth/prod/env-sync.py:fetch`; ответ REST Secret Manager кончается в одном месте и отдаёт словарь имя → значение; dropped: `gcloud` на узле — его может не быть |
| Terms | значение узла — строка `.env.prod`; секрет узла — секрет Secret Manager с именем `auth-node-<ПЕРЕМЕННАЯ>`. Новых слов в глоссарий не нужно: Secret Manager — имя сервиса |
| Input | из Secret Manager: секрет с префиксом и именем переменной — вписан; значение всегда вписано в одинарных кавычках, и compose, `bash .` у `deploy/dump.sh` и `deploy/auth/prod/restore.sh`, `deploy/auth/prod/admin-scope.py:environment` читают из строки одно и то же значение — с пробелом, `$`, `&`, `#`, `"`, обратной косой; значение с одним переводом строки в конце — вписано без него; с переводом строки внутри или с одинарной кавычкой — отказ с именем секрета; имя не вида `[A-Z][A-Z0-9_]*` после префикса — отказ; последняя версия выключена, уничтожена или отвечает 403, ответ без `payload.data` или с плохим base64 — отказ с именем секрета, файл не пишется совсем; ответ дольше 20 с — отказ; закрытый список секретов (401, 403) — предупреждение, файл прежний; ответ из нескольких страниц — прочитан весь. Из Cloud Shell: файл узла разбирается как его читают compose и `bash .`: `KEY=значение` без пробелов, кавычек и `$`, `KEY='…'`, `KEY="…"` без `"`, `\`, `$` внутри — перенесены без кавычек; строка с `\r` в конце — без него; повтор ключа — последний; любая другая строка — не перенесена и названа по имени ключа, чтобы владелец создал секрет руками; значение, которое `bash .` читает из файла, совпадает со значением секрета; первый запуск — всё создаётся; повтор — ничего не создаётся, кроме секрета переменной, которую в файл дописали после первого запуска; ответ «нет» на смену области — машина не останавливается; эфемерный внешний адрес закрепляется как статический до остановки, иначе он сменился бы после запуска; ошибка между остановкой и запуском — машина всё равно запускается; условие права чтения ссылается на номер проекта, не на имя; право списка секретов (`roles/secretmanager.viewer`) выдаётся на проект без условия, а право чтения (`roles/secretmanager.secretAccessor`) — с условием на префикс `auth-node-`: условие на список дало бы 403 и тихое предупреждение вместо переноса; запуск без `--email` — отказ до первого изменения. new: SC-AUTH-164…SC-AUTH-168; `tools/tests/auth-env-sync.test.sh`, `tools/tests/auth-gcloud-setup.test.sh` |
| Bounds | значения не печатаются ни выкаткой, ни сценарием; переменная без секрета остаётся в файле как была; права машины — чтение значений секретов `auth-node-*` и метаданные секретов проекта без значений (`roles/secretmanager.viewer`), не больше; права файла `.env.prod` — 600, запись атомарная: временный файл в том же каталоге и замена, ночной `dump.sh` видит прежний или новый файл целиком; `POSTGRES_PASSWORD`, `KC_ADMIN_PASSWORD` и `CLOUD_SQL_INSTANCE` из консоли не меняются: секрет не меняет пароль в Cloud SQL и пароль созданного администратора, это говорит `docs/PROD.md`; `rsync` по-прежнему не трогает `.env.prod`; Cloud Run и балансировщик не вводятся |
| Priority | надёжность входа выше полноты переноса: пока Secret Manager закрыт, выкатка идёт на прежнем файле. Испорченное значение — красная выкатка до перезапуска Keycloak |
| Budget | `deploy/auth/prod/env-sync.py` up to 140 lines; `deploy/auth/prod/gcloud-setup.sh` up to 260 lines; `.github/workflows/deploy-auth.yml` plus 10; new code files: 2 — a test suite is not counted; new dependencies: 0 |

## След задачи

| Что | Где |
| --- | --- |
| Spec (правится) | `docs/specs/auth/spec.md`, `docs/specs/auth/scenarios.md`, `docs/specs/auth/implementation.md` |
| Code (правится) | `deploy/auth/prod/env-sync.py`, `deploy/auth/prod/gcloud-setup.sh`, `.github/workflows/deploy-auth.yml` |
| Tests (правится) | `tools/tests/auth-env-sync.test.sh`, `tools/tests/auth-gcloud-setup.test.sh` |
| Docs (правится) | `docs/PROD.md`, `projects/auth-keycloak-theme/README.md` |
| Laws | `docs/constitution/delivery.md` |
| Rules | `.claude/skills/git-workflow-secrets/` |

## Что считается готовым

- Выкатка до перезапуска Keycloak вписывает в `.env.prod` значения секретов `auth-node-*` и не трогает остальные строки.
- Закрытый Secret Manager не роняет выкатку; испорченное значение роняет её до перезапуска и называет секрет.
- Один запуск `gcloud-setup.sh` в Cloud Shell делает всю облачную часть; повторный не создаёт ничего.
- `docs/PROD.md` говорит, как задать значение из консоли, что правка `.env.prod` по SSH переменной с секретом стирается следующей выкаткой, что пароли базы и администратора и строку экземпляра Cloud SQL из консоли не меняют и что прерванный сценарий запускают ещё раз.
- Запуск «Deploy Auth» с ветки зелёный.
- Прод из репозитория не проверяется: строку сценария, строку журнала выкатки и кнопку чата подтверждает владелец после слияния. Тело PR называет их оставшимся шагом и не выдаёт заглушки за прод.

## Этапы

### 1. Выкатка берёт значения из Secret Manager

- **Steps:**
    1. Узел вписывает в `.env.prod` значения секретов `auth-node-*`
       Check: `bash tools/tests/auth-env-sync.test.sh` → /: [0-9]+ ok, 0 failures$/
    2. Выкатка кладёт `env-sync.py` на узел и зовёт его до подъёма состава
       Check: `grep -q 'cp deploy/auth/prod/env-sync.py' .github/workflows/deploy-auth.yml && awk '/^ *cd \/opt\/auth$/{c=NR} /^ *python3 env-sync.py .env.prod$/{e=NR} /^ *dc --profile config pull$/{p=NR} END{print (c && c<e && e<p) ? "order" : "wrong"}' .github/workflows/deploy-auth.yml` → `order`
    3. Запуск с ветки разбирает `env-sync.py` тем Python, что стоит у раннера
       Check: `grep -c 'python3 -m py_compile deploy/auth/prod/env-sync.py' .github/workflows/deploy-auth.yml` → = 1
- **Readiness sign:** набор зелёный, выкатка зовёт файл.
- **Verified by:** `bash tools/tests/auth-env-sync.test.sh` — последняя строка с `0 failures`.

### 2. Облачная часть одной командой

- **Steps:**
    1. Сценарий Cloud Shell делает облачную часть узла и повторяется без вреда
       Check: `bash tools/tests/auth-gcloud-setup.test.sh` → /: [0-9]+ ok, 0 failures$/
    2. Сценарий разбирается оболочкой без ошибок
       Check: `bash -n deploy/auth/prod/gcloud-setup.sh` → exit 0
- **Readiness sign:** набор сценария зелёный.
- **Verified by:** `bash tools/tests/auth-gcloud-setup.test.sh` — последняя строка с `0 failures`.

### 3. Спек, документы, запуск с ветки

- **Steps:**
    1. Спек входа называет два новых правила, их сценарии и места в коде
       Check: `node tools/check-specs.mjs > /dev/null && grep -cE '^### SC-AUTH-16[4-8] ' docs/specs/auth/scenarios.md` → = 5
    2. `docs/PROD.md` и README темы говорят, как задать значение из консоли
       Check: `set -o pipefail; grep -l 'auth-node-' docs/PROD.md projects/auth-keycloak-theme/README.md | wc -l | tr -d ' '` → = 2
    3. Пути в текстах существуют, строки признака на проде стоят в коде дословно
       Check: `set -o pipefail; node tools/check-doc-paths.mjs > /dev/null && cat deploy/auth/prod/env-sync.py deploy/auth/prod/gcloud-setup.sh | grep -cE "из Secret Manager вписаны: |из Secret Manager без изменений: секретов |::warning::Secret Manager закрыт|узел входа настроен"` → = 4
    4. Запуск «Deploy Auth» с ветки на коммите правки зелёный (тема, область, раскладка `out/`)
       Check: `S=$(gh run list --workflow deploy-auth.yml --branch RT-4197-auth-node-gcloud --limit 1 --json headSha --jq '.[0].headSha'); test -n "$S" && git diff --quiet "$S" HEAD -- .github/workflows/deploy-auth.yml deploy/auth/prod && gh run list --workflow deploy-auth.yml --branch RT-4197-auth-node-gcloud --limit 1 --json conclusion --jq '.[0].conclusion'` → `success`
- **Readiness sign:** спек и тексты согласны с кодом, выкатка с ветки зелёная.
- **Verified by:** `gh run list --workflow deploy-auth.yml --branch RT-4197-auth-node-gcloud --limit 1` — строка с `completed success`.

## Чего эта работа не делает

- Не запускает сценарий в Google Cloud и не выкатывает на узел: доступа отсюда нет. Сценарий запускает владелец в Cloud Shell, выкатку «Deploy Auth» с главной ветки — тоже владелец.
- Не задаёт адрес сервиса поддержки и ключ Turnstile: их знает владелец, он создаёт секреты `auth-node-SUPPORT_API_BY_REALM` и `auth-node-SUPPORT_CAPTCHA_BY_REALM` в консоли.
- Не переводит Keycloak на Cloud Run и не ставит балансировщик.
- Не трогает узел приёмника и его `.env.prod`.
