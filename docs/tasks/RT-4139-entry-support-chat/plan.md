# План

**Task:** RT-4139 · **Branch:** RT-4139-entry-support-chat
**Путь:** полный · на страницах входа появляется чат, у темы новые настройки
**Spec:** `docs/specs/auth/support-chat/spec.md`
**Behaviour:** changes
**Cause:** со страниц входа написать в поддержку нельзя: тема ничего не знает о чате — слово владельца «Новое: виджет встаёт на страницы входа и регистрации»

## Точки

- **A:** на страницах входа чата нет: человек, у которого не получается войти, не может написать в поддержку.
- **Эта задача доводит до:** на странице входа человек пишет в поддержку, видит ответ без перезагрузки и точку непрочитанного; на широком окне чат стоит в углу, на планшете и телефоне его открывают наушники в шапке карточки. Чат стоит на всех страницах, которые рисует тема. Узел без настроек показывает прежние страницы.
- **Признак:** владелец посмотрел стенд входа на 1440, 768 и 375 и сказал «одобряю»; команда `gh release view rt-auth-keycloak-theme@0.6.0` показывает выпуск с файлом темы.
- **Milestone G of the epic:** эпика нет: части просьбы сливаются и выпускаются порознь.
- **Metric:** нет: новая возможность страниц входа, а не правило или проверка.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/auth-keycloak-theme/src/login/kc-realm-entry.ts:realmEntryOf` — находит запись области в настройке узла; `projects/auth-keycloak-theme/src/login/support/kc-support-settings.ts:supportSettingsOf` — читает адрес сервиса и ключ проверки; `projects/auth-keycloak-theme/src/login/support/kc-support.model.ts:conversationOf` — переводит ответ сервиса в разговор темы; `projects/auth-keycloak-theme/src/login/support/kc-support-frames.ts:KcSupportFrames` — собирает кадры ленты из кусков потока; `projects/auth-keycloak-theme/src/login/support/kc-support-api.ts:KcSupportApi` — зовёт сервис; `projects/auth-keycloak-theme/src/login/support/kc-support.store.ts:KcSupportStore` — держит состояние чата; `projects/auth-keycloak-theme/src/login/support/kc-support-texts.ts:supportTextsOf` — отдаёт подписи чата на языке страницы; `projects/auth-keycloak-theme/src/login/support/kc-turnstile.ts:whenTurnstileReady` — загружает проверку «я не робот»; `projects/auth-keycloak-theme/src/login/support/rt-kc-support-captcha.component.ts:RtKcSupportCaptchaComponent` — рисует проверку; `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.ts:RtKcSupportComponent` — показывает окно чата кита; `projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.ts:RtKcRootComponent` (вызовы не меняются) — ставит чат на страницу и наушники в шапку карточки; `projects/auth-keycloak-theme/src/login/kc-counters.ts:countersOf` (вызовы не меняются) — берёт запись области из общего модуля; `projects/auth-keycloak-theme/src/login/kc-kit-labels.ts:kitTranslatorFor` (вызовы не меняются) — отдаёт и подписи чата |
| Dependencies | рамка страниц берёт настройки, состояние и окно чата; окно берёт состояние, подписи и проверку; состояние берёт вызовы сервиса; вызовы берут разбор ответа и кадров. Разбор ответа, кадры и настройки сети и страницы не знают. Папка чата не знает рамку, страницы и счётчики |
| Coupling | `projects/auth-keycloak-theme/src/login/support/` исходящие 0 → 7; `projects/auth-keycloak-theme/src/login/support/kc-support-settings.ts` исходящие 0 → 1; `projects/auth-keycloak-theme/src/login/support/kc-support.model.ts` исходящие 0 → 1; `projects/auth-keycloak-theme/src/login/support/kc-support-frames.ts` исходящие 0 → 0; `projects/auth-keycloak-theme/src/login/support/kc-support-api.ts` исходящие 0 → 3; `projects/auth-keycloak-theme/src/login/support/kc-support.store.ts` исходящие 0 → 5; `projects/auth-keycloak-theme/src/login/support/kc-support-texts.ts` исходящие 0 → 1; `projects/auth-keycloak-theme/src/login/support/kc-turnstile.ts` исходящие 0 → 1; `projects/auth-keycloak-theme/src/login/support/rt-kc-support-captcha.component.ts` исходящие 0 → 5; `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.ts` исходящие 0 → 8; `projects/auth-keycloak-theme/src/login/kc-realm-entry.ts` исходящие 0 → 0; `projects/auth-keycloak-theme/src/login/kc-counters.ts` исходящие 1 → 2; `projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.ts` исходящие 7 → 10; `projects/auth-keycloak-theme/src/login/kc-kit-labels.ts` исходящие 1 → 2; `projects/auth-keycloak-theme/jest.config.ts` исходящие 0 → 0; `apps/auth-example-e2e/stand/auth-fresh.mjs` исходящие 0 → 0; циклов нет, импортов мимо входа нет |
| Patterns | Adapter — `projects/auth-keycloak-theme/src/login/support/kc-support-api.ts:KcSupportApi`, формат сервиса известен только ему и разбору ответа; dropped: вызовы прямо из состояния |
| Terms | разговор, первое письмо, лента, проверка «я не робот» — записаны в `docs/specs/auth/support-chat/spec.md`; в глоссарий не идут: слова одного поддомена |
| Input | от узла входа: `SUPPORT_API_BY_REALM` — адрес по `https` или местный по `http`; пусто, нет области или адрес негодный — чата нет; `SUPPORT_CAPTCHA_BY_REALM` — ключ, без него проверки в форме нет. От сервиса: разговор, пустой разговор, отказ «разговора нет» — форма первого письма; отказ проверки — сообщение у формы; «разговор уже есть» — он и показан; прочий отказ и обрыв — сбой с повтором. Лента: новое сообщение, пустой кадр, кадр двумя кусками, конец ленты, отказ «разговора нет». От человека: первое письмо, реплика, быстрый вопрос, повтор, «Войти». Сценарии описания: SC-AUTH-145…SC-AUTH-163; `projects/auth-keycloak-theme/src/login/support/kc-support.store.spec.ts`, `projects/auth-keycloak-theme/src/login/support/kc-support-frames.spec.ts`, `projects/auth-keycloak-theme/src/login/support/kc-support-settings.spec.ts`, `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.spec.ts`, `apps/auth-example-e2e/src/support-chat.spec.ts` |
| Bounds | без настроек страница не меняется и запросов не шлёт; вход, формы и счётчики не меняются; чат не хранит ничего в браузере; адрес и ключ в код не пишутся; в запись визита окно чата не попадает |
| Priority | вход над чатом: сбой чата не мешает войти; простота над гибкостью — без своей библиотеки Connect |
| Budget | `projects/auth-keycloak-theme/src/login/kc-realm-entry.ts` до 40; `projects/auth-keycloak-theme/src/login/support/kc-support-settings.ts` до 70; `projects/auth-keycloak-theme/src/login/support/kc-support.model.ts` до 170; `projects/auth-keycloak-theme/src/login/support/kc-support-frames.ts` до 80; `projects/auth-keycloak-theme/src/login/support/kc-support-api.ts` до 190; `projects/auth-keycloak-theme/src/login/support/kc-support.store.ts` до 340; `projects/auth-keycloak-theme/src/login/support/kc-support-texts.ts` до 360; `projects/auth-keycloak-theme/src/login/support/kc-turnstile.ts` до 110; `projects/auth-keycloak-theme/src/login/support/rt-kc-support-captcha.component.ts` до 110; `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.ts` до 170; `projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.ts` до 135; `projects/auth-keycloak-theme/src/login/kc-counters.ts` плюс 5; `projects/auth-keycloak-theme/src/login/kc-kit-labels.ts` плюс 10; `projects/auth-keycloak-theme/jest.config.ts` плюс 1; `apps/auth-example-e2e/stand/auth-fresh.mjs` плюс 2; new code files: 10; new dependencies: 0 |

## След задачи

| Что | Где |
| --- | --- |
| Specs (правится) | `docs/specs/auth/support-chat/spec.md` |
| Specs (правится) | `docs/specs/auth/support-chat/scenarios.md` |
| Specs (правится) | `docs/specs/auth/support-chat/implementation.md` |
| Specs (правится) | `docs/specs/auth/counters/spec.md` |
| Specs (правится) | `docs/specs/auth/counters/implementation.md` |
| Specs (правится) | `docs/specs/auth/spec.md` |
| Specs (правится) | `docs/specs/README.md` |
| Laws | `docs/constitution/frontend-application.md` |
| Rules | `.claude/skills/reuse-first/` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/kc-realm-entry.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/kc-support-settings.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/kc-support.model.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/kc-support-frames.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/kc-support-api.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/kc-support.store.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/kc-support-texts.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/kc-turnstile.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/rt-kc-support-captcha.component.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.html` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.html` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/kc-counters.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/kc-kit-labels.ts` |
| Code (правится) | `projects/auth-keycloak-theme/package.json` |
| Code (правится) | `projects/auth-keycloak-theme/jest.config.ts` |
| Tests (правится) | `projects/auth-keycloak-theme/src/login/support/kc-support-settings.spec.ts` |
| Tests (правится) | `projects/auth-keycloak-theme/src/login/support/kc-support-frames.spec.ts` |
| Tests (правится) | `projects/auth-keycloak-theme/src/login/support/kc-support.store.spec.ts` |
| Tests (правится) | `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.spec.ts` |
| Tests (правится) | `projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.spec.ts` |
| Tests (правится) | `projects/auth-keycloak-theme/src/login/kc-counters.spec.ts` |
| Tests (правится) | `projects/auth-keycloak-theme/src/login/kc-kit-labels.spec.ts` |
| Tests (правится) | `apps/auth-example-e2e/src/support-chat.spec.ts` |
| Tests (правится) | `tools/tests/auth-stand-fresh.test.sh` |
| Stand (правится) | `apps/auth-example-e2e/stand/auth-fresh.mjs` |
| Deploy (правится) | `deploy/auth/compose.yml` |
| Deploy (правится) | `deploy/auth/prod/docker-compose.prod.yml` |
| Texts (правится) | `projects/auth-keycloak-theme/README.md` |
| Texts (правится) | `docs/auth-integration.md` |
| Texts (правится) | `docs/plans/support-chat-three-parts.md` |

## Что считается готовым

- На стенде входа с настройкой чат работает на 1440, 768 и 375; снимки сверены с кадрами макета наложением.
- На стенде без настройки страницы прежние: чата нет, запросов к сервису нет.
- Владелец посмотрел стенд и сказал «одобряю».
- PR влит в main после PR #4157, на ветке которого стоит эта, и вышел выпуск `rt-auth-keycloak-theme@0.6.0`.
- Владельцу отданы номер версии, sha256 файла темы и имена двух настроек.

## Этапы

### 1. Связь с сервисом поддержки

- **Steps:**
    1. Настройки темы: запись области читает общий модуль, адрес и ключ разобраны, негодный адрес — это отсутствие чата
       Check: `grep -c 'SC-AUTH-146' projects/auth-keycloak-theme/src/login/support/kc-support-settings.spec.ts` → >= 1
    2. Вызовы сервиса и лента: ответ переведён в разговор темы, кадры собраны из кусков потока
       Check: `grep -c 'SC-AUTH-155' projects/auth-keycloak-theme/src/login/support/kc-support-frames.spec.ts` → >= 1
    3. Состояние чата: первое письмо, переписка, непрочитанное, лента с восстановлением, отказы и повторы
       Check: `grep -cE "it\('SC-AUTH-(149|15[0-7]|160) — " projects/auth-keycloak-theme/src/login/support/kc-support.store.spec.ts` → >= 10
- **Readiness sign:** тесты настроек, кадров и состояния зелёные.
- **Verified by:** `pnpm exec nx test @rt-tools/auth-keycloak-theme --testPathPattern=login/support` — все тесты прошли.

### 2. Чат на странице

- **Steps:**
    1. Подписи чата на шести языках темы
       Check: `grep -c 'SC-AUTH-161' projects/auth-keycloak-theme/src/login/kc-kit-labels.spec.ts` → >= 1
    2. Окно чата: форма, переписка, плашка входа и плашка почты
       Check: `grep -cE "it\('SC-AUTH-15[89] — " projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.spec.ts` → >= 2
    3. Проверка «я не робот» появляется с открытием окна и только с ключом
       Check: `grep -c 'SC-AUTH-162' projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.spec.ts` → >= 1
    4. Кнопка в углу на широком окне, наушники с точкой в шапке карточки на узком, без настройки ничего
       Check: `grep -cE "it\('SC-AUTH-14[578] — " projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.spec.ts` → >= 3
    5. Вебвизор окно чата не записывает
       Check: `grep -c 'SC-AUTH-163' projects/auth-keycloak-theme/src/login/kc-counters.spec.ts` → >= 1
    6. Новые тесты темы проходят
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/auth-keycloak-theme --skip-nx-cache --output-style=stream --testNamePattern='SC-AUTH-1(4[5-9]|5[0-9]|6[0-3])' --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1 | awk '{print $1}'` → >= 19
- **Readiness sign:** новые тесты темы зелёные, прежние не тронуты.
- **Verified by:** `pnpm exec nx run-many -t test lint build-app -p @rt-tools/auth-keycloak-theme` — без ошибок.

### 3. Узел входа и описание

- **Steps:**
    1. Обе настройки объявлены темой и переданы стендом и узлом, версия темы 0.6.0
       Check: `set -o pipefail; grep -lE 'SUPPORT_API_BY_REALM' projects/auth-keycloak-theme/package.json deploy/auth/compose.yml deploy/auth/prod/docker-compose.prod.yml apps/auth-example-e2e/stand/auth-fresh.mjs tools/tests/auth-stand-fresh.test.sh | wc -l` → = 5
    2. Привязки правил чата стоят, проверка описаний зелёная
       Check: `node tools/check-specs.mjs >/dev/null && grep -c 'kc-support' docs/specs/auth/support-chat/implementation.md` → >= 8
    3. Настройки, разрешение для проверки «я не робот» и порядок включения описаны в README темы и в руководстве
       Check: `set -o pipefail; grep -lE 'SUPPORT_CAPTCHA_BY_REALM' projects/auth-keycloak-theme/README.md docs/auth-integration.md | wc -l` → = 2
- **Readiness sign:** проверка описаний зелёная, стенд поднимается с настройкой и без неё.
- **Verified by:** `bash tools/tests/auth-stand-fresh.test.sh` — без отказа.

### 4. Стенд и показ

- **Steps:**
    1. Сквозные тесты на стенде: без настройки чата нет; с настройкой он стоит в углу и в шапке карточки, письмо уходит, ответ приходит
       Check: `grep -cE "test\('SC-AUTH-1(4[578]|5[05]) — " apps/auth-example-e2e/src/support-chat.spec.ts` → >= 5
    2. Снимки стенда на 1440, 768 и 375 сверены с кадрами макета наложением
       Check: `grep -c '^- \*\*Наложение:\*\* ' docs/tasks/RT-4139-entry-support-chat/progress.md` → = 1
    3. Владелец посмотрел стенд и одобрил
       Check: `grep -c '^- \*\*Показ:\*\* «' docs/tasks/RT-4139-entry-support-chat/progress.md` → = 1
- **Readiness sign:** сквозные тесты зелёные, владелец сказал «одобряю».
- **Verified by:** `pnpm exec nx run auth-example-e2e:e2e` — все тесты прошли.

## Чего эта работа не делает

- Рабочий стол оператора — RT-4140.
- Процедуры сервера, письма и страницы приложений.
- Страницы стандартной раскладки Keycloak остаются без чата.
- Макет не правится: на нём язык и тема стоят в карточке и на 1440, а в теме они в углу окна по прежнему слову владельца.
- Узел входа продукта настраивает сам продукт: тема даёт имена настроек и строку для политики безопасности.
