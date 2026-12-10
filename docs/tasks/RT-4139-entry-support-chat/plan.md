# План

**Task:** RT-4139 · **Branch:** RT-4139-entry-support-chat
**Путь:** полный · на страницах входа и регистрации появляется чат, у темы новые настройки
**Spec:** `docs/specs/auth/support-chat/spec.md`
**Behaviour:** changes
**Cause:** со страниц входа написать в поддержку нельзя: тема ничего не знает о чате — слово владельца «Новое: виджет встаёт на страницы входа и регистрации»

## Точки

- **A:** на страницах входа чата нет: человек, у которого не получается войти, не может написать в поддержку.
- **Эта задача доводит до:** на страницах входа и регистрации человек пишет в поддержку, видит ответ без перезагрузки и точку непрочитанного; на широком окне чат стоит в углу, на планшете и телефоне его открывают наушники в шапке карточки. Узел без настроек показывает прежние страницы.
- **Признак:** владелец посмотрел стенд входа на 1440, 768 и 375 и сказал «одобряю»; команда `gh release view rt-auth-keycloak-theme@0.6.0` показывает выпуск с файлом темы.
- **Milestone G of the epic:** эпика нет: части просьбы сливаются и выпускаются порознь.
- **Metric:** нет: новая возможность страниц входа, а не правило или проверка.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/auth-keycloak-theme/src/login/kc-realm-entry.ts:realmEntryOf` — находит запись области в настройке узла; `projects/auth-keycloak-theme/src/login/support/kc-support-settings.ts:supportSettingsOf` — читает адрес сервиса и ключ проверки; `projects/auth-keycloak-theme/src/login/support/kc-support.model.ts:conversationOf` — переводит ответ сервиса в разговор темы; `projects/auth-keycloak-theme/src/login/support/kc-support-frames.ts:KcSupportFrames` — собирает кадры ленты из кусков потока; `projects/auth-keycloak-theme/src/login/support/kc-support-api.ts:KcSupportApi` — зовёт сервис; `projects/auth-keycloak-theme/src/login/support/kc-support-feed.ts:KcSupportFeed` — держит ленту и восстанавливает её после обрыва; `projects/auth-keycloak-theme/src/login/support/kc-support.store.ts:KcSupportStore` — держит состояние чата; `projects/auth-keycloak-theme/src/login/support/kc-support-texts.ts:SUPPORT_LABEL_PROVIDERS` — отдаёт подписи чата на языке страницы, в том числе подписи переписки кита: окно и наушники получают свои `RT_KIT_TRANSLATOR` и `RT_KIT_LABELS`; `projects/auth-keycloak-theme/src/login/support/kc-turnstile.ts:whenTurnstileReady` — загружает проверку «я не робот»; `projects/auth-keycloak-theme/src/login/support/rt-kc-support-captcha.component.ts:RtKcSupportCaptchaComponent` — рисует проверку; `projects/auth-keycloak-theme/src/login/support/rt-kc-support-button.component.ts:RtKcSupportButtonComponent` — рисует наушники в шапке карточки; `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.ts:RtKcSupportComponent` — показывает окно чата кита; `projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.ts:RtKcRootComponent` (вызовы не меняются) — решает, есть ли на странице чат; `projects/auth-keycloak-theme/src/login/kc-counters.ts:countersOf` (вызовы не меняются) — берёт запись области из общего модуля |
| Dependencies | рамка страниц берёт только настройки чата, а окно и наушники зовёт отложенно; окно и наушники берут состояние и подписи, а узкое окно узнают у `BreakpointsService` кита; состояние берёт ленту и вызовы; вызовы берут разбор ответа и кадров. Разбор ответа, кадры и настройки сети и страницы не знают. Папка чата не знает рамку, страницы и счётчики |
| Coupling | `projects/auth-keycloak-theme/src/login/support/` исходящие 0 → 7; `projects/auth-keycloak-theme/src/login/support/kc-support-settings.ts` исходящие 0 → 1; `projects/auth-keycloak-theme/src/login/support/kc-support.model.ts` исходящие 0 → 0; `projects/auth-keycloak-theme/src/login/support/kc-support-frames.ts` исходящие 0 → 0; `projects/auth-keycloak-theme/src/login/support/kc-support-api.ts` исходящие 0 → 2; `projects/auth-keycloak-theme/src/login/support/kc-support-feed.ts` исходящие 0 → 2; `projects/auth-keycloak-theme/src/login/support/kc-support.store.ts` исходящие 0 → 6; `projects/auth-keycloak-theme/src/login/support/kc-support-texts.ts` исходящие 0 → 2; `projects/auth-keycloak-theme/src/login/support/kc-turnstile.ts` исходящие 0 → 1; `projects/auth-keycloak-theme/src/login/support/rt-kc-support-captcha.component.ts` исходящие 0 → 4; `projects/auth-keycloak-theme/src/login/support/rt-kc-support-button.component.ts` исходящие 0 → 3; `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.ts` исходящие 0 → 8; `projects/auth-keycloak-theme/src/login/kc-realm-entry.ts` исходящие 0 → 0; `projects/auth-keycloak-theme/src/testing/kc-support-service.ts` исходящие 0 → 0; `projects/auth-keycloak-theme/src/login/kc-counters.ts` исходящие 1 → 2; `projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.ts` исходящие 7 → 10; `projects/auth-keycloak-theme/jest.config.ts` исходящие 0 → 0; `apps/auth-example-e2e/stand/auth-fresh.mjs` исходящие 0 → 0; циклов нет, импортов мимо входа нет |
| Patterns | Adapter — `projects/auth-keycloak-theme/src/login/support/kc-support-api.ts:KcSupportApi`, формат сервиса известен только ему и разбору ответа; dropped: вызовы прямо из состояния |
| Terms | разговор, первое письмо, лента, проверка «я не робот» — записаны в `docs/specs/auth/support-chat/spec.md`; в глоссарий не идут: слова одного поддомена |
| Input | от узла входа: `SUPPORT_API_BY_REALM` — адрес по `https` или местный по `http`; `SUPPORT_CAPTCHA_BY_REALM` — ключ; нет любого из двух, нет области или адрес негодный — чата нет. От сервиса: разговор, разговор без пустых полей, отказ «разговора нет» — форма первого письма; отказ проверки — сообщение у формы; «разговор уже есть» — он и показан; прочий отказ, обрыв, чужая страница вместо ответа и молчание 15 секунд — сбой с повтором. Лента: новое сообщение, пустой кадр, кадр двумя кусками, конец ленты, отказ «разговора нет»; обрыв или молчание минуту — новая лента с пустым разбором кадров и разговор целиком, пауза между попытками от 1 до 30 секунд. Проверка «я не робот»: пройдена, просрочена, не прошла, скрипт не загрузился. От человека: первое письмо, реплика, быстрый вопрос, «Войти» — в поле логина, в поле пароля, когда логин спрятан, и без курсора, когда формы пароля нет; повтор реплики — перед ним разговор перечитан, и реплика, которую сервис уже взял, второй раз не уходит. Сервис в тестах подменён: в тестах темы — `projects/auth-keycloak-theme/src/testing/kc-support-service.ts`, в сквозных — перехватом запросов страницы; стенд поднят без настроек, и сквозной тест кладёт обе в свойства страницы до её загрузки. Сценарии описания: SC-AUTH-145…SC-AUTH-163, правится SC-AUTH-117; `projects/auth-keycloak-theme/src/login/support/kc-support-settings.spec.ts`, `projects/auth-keycloak-theme/src/login/support/kc-support.model.spec.ts`, `projects/auth-keycloak-theme/src/login/support/kc-support-frames.spec.ts`, `projects/auth-keycloak-theme/src/login/support/kc-support-api.spec.ts`, `projects/auth-keycloak-theme/src/login/support/kc-support-feed.spec.ts`, `projects/auth-keycloak-theme/src/login/support/kc-support.store.spec.ts`, `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.spec.ts`, `apps/auth-example-e2e/src/support-chat.spec.ts`, `apps/auth-example-e2e/src/entry.spec.ts` |
| Bounds | без настроек страница не меняется, запросов не шлёт и главный кусок сборки не растёт; вход, формы и счётчики не меняются; чат не хранит ничего в браузере; адрес и ключ в код не пишутся; в запись визита окно чата не попадает; время реплики пишет `Intl`, данные локалей Angular не нужны |
| Priority | вход над чатом: сбой чата не мешает войти; простота над гибкостью — без своей библиотеки Connect |
| Budget | `projects/auth-keycloak-theme/src/login/kc-realm-entry.ts` до 40; `projects/auth-keycloak-theme/src/login/support/kc-support-settings.ts` до 70; `projects/auth-keycloak-theme/src/login/support/kc-support.model.ts` до 170; `projects/auth-keycloak-theme/src/login/support/kc-support-frames.ts` до 80; `projects/auth-keycloak-theme/src/login/support/kc-support-api.ts` до 150; `projects/auth-keycloak-theme/src/login/support/kc-support-feed.ts` до 110; `projects/auth-keycloak-theme/src/login/support/kc-support.store.ts` до 270; `projects/auth-keycloak-theme/src/login/support/kc-support-texts.ts` до 360; `projects/auth-keycloak-theme/src/login/support/kc-turnstile.ts` до 80; `projects/auth-keycloak-theme/src/login/support/rt-kc-support-captcha.component.ts` до 110; `projects/auth-keycloak-theme/src/login/support/rt-kc-support-button.component.ts` до 60; `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.ts` до 170; `projects/auth-keycloak-theme/src/testing/kc-support-service.ts` до 160; `projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.ts` до 115; `projects/auth-keycloak-theme/src/login/kc-counters.ts` плюс 5; `projects/auth-keycloak-theme/jest.config.ts` плюс 1; `apps/auth-example-e2e/stand/auth-fresh.mjs` плюс 2; new code files: 13; new dependencies: 0 |

## След задачи

| Что | Где |
| --- | --- |
| Specs (правится) | `docs/specs/auth/support-chat/spec.md` |
| Specs (правится) | `docs/specs/auth/support-chat/scenarios.md` |
| Specs (правится) | `docs/specs/auth/support-chat/implementation.md` |
| Specs (правится) | `docs/specs/auth/counters/spec.md` |
| Specs (правится) | `docs/specs/auth/counters/scenarios.md` |
| Specs (правится) | `docs/specs/auth/counters/implementation.md` |
| Specs (правится) | `docs/specs/auth/theme/spec.md` |
| Specs (правится) | `docs/specs/auth/spec.md` |
| Specs (правится) | `docs/specs/README.md` |
| Laws | `docs/constitution/frontend-application.md` |
| Rules | `.claude/skills/reuse-first/` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/kc-realm-entry.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/kc-support-settings.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/kc-support.model.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/kc-support-frames.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/kc-support-api.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/kc-support-feed.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/kc-support.store.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/kc-support-texts.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/kc-turnstile.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/rt-kc-support-captcha.component.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/rt-kc-support-captcha.component.html` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/rt-kc-support-button.component.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/rt-kc-support-button.component.html` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.html` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.html` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/kc-counters.ts` |
| Code (правится) | `projects/auth-keycloak-theme/package.json` |
| Code (правится) | `projects/auth-keycloak-theme/jest.config.ts` |
| Tests (правится) | `projects/auth-keycloak-theme/src/testing/kc-support-service.ts` |
| Tests (правится) | `projects/auth-keycloak-theme/src/login/support/kc-support-settings.spec.ts` |
| Tests (правится) | `projects/auth-keycloak-theme/src/login/support/kc-support.model.spec.ts` |
| Tests (правится) | `projects/auth-keycloak-theme/src/login/support/kc-support-frames.spec.ts` |
| Tests (правится) | `projects/auth-keycloak-theme/src/login/support/kc-support-api.spec.ts` |
| Tests (правится) | `projects/auth-keycloak-theme/src/login/support/kc-support-feed.spec.ts` |
| Tests (правится) | `projects/auth-keycloak-theme/src/login/support/kc-support.store.spec.ts` |
| Tests (правится) | `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.spec.ts` |
| Tests (правится) | `projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.spec.ts` |
| Tests (правится) | `projects/auth-keycloak-theme/src/login/kc-counters.spec.ts` |
| Tests (правится) | `apps/auth-example-e2e/src/support-chat.spec.ts` |
| Tests (правится) | `apps/auth-example-e2e/src/entry.spec.ts` |
| Tests (правится) | `tools/tests/auth-stand-fresh.test.sh` |
| Stand (правится) | `apps/auth-example-e2e/stand/auth-fresh.mjs` |
| Deploy (правится) | `deploy/auth/compose.yml` |
| Deploy (правится) | `deploy/auth/prod/docker-compose.prod.yml` |
| Deploy (правится) | `deploy/auth/realm/rt.json` |
| Texts (правится) | `projects/auth-keycloak-theme/README.md` |
| Texts (правится) | `docs/auth-integration.md` |
| Texts (правится) | `docs/plans/support-chat-three-parts.md` |
| Texts (правится) | `docs/plans/support-chat-three-parts-findings.md` |

## Что считается готовым

- На стенде входа с настройками чат работает на 1440, 768 и 375; снимки сравнены с кадрами макета наложением.
- Вместо новых историй витрины владелец смотрит стенд: состояния самого окна уже стоят историями виджета кита и сравнены с кадрами в RT-3933 и RT-4138, а у темы витрины нет.
- На стенде без настроек страницы прежние: чата нет, запросов к сервису нет.
- Владелец посмотрел стенд и сказал «одобряю».
- PR влит в main после PR #4157, на ветке которого стоит эта, и вышел выпуск `rt-auth-keycloak-theme@0.6.0`. Выпуск идёт после слияния, поэтому шагом плана не стоит; тема собирается из исходников кита этого же дерева, с виджетом RT-4138. Кит не правится: новых входов и событий у него нет.
- Владельцу отданы номер версии, sha256 файла темы, имена двух настроек и три условия включения: обе настройки узла, рамка проверки в политике области, адрес узла входа среди разрешённых у сервиса.

## Этапы

### 1. Связь с сервисом поддержки

- **Steps:**
    1. Настройки темы: запись области читает общий модуль, адрес и ключ разобраны, без любого из них чата нет
       Check: `grep -c "it('SC-AUTH-146 — " projects/auth-keycloak-theme/src/login/support/kc-support-settings.spec.ts` → >= 1
    2. Вызовы сервиса и лента по договору: ответы и отказы переведены, кадры собраны, обрыв и молчание ленты восстанавливаются
       Check: `set -o pipefail; grep -lE "it\('SC-AUTH-[0-9]+ — " projects/auth-keycloak-theme/src/login/support/kc-support.model.spec.ts projects/auth-keycloak-theme/src/login/support/kc-support-api.spec.ts projects/auth-keycloak-theme/src/login/support/kc-support-frames.spec.ts projects/auth-keycloak-theme/src/login/support/kc-support-feed.spec.ts | wc -l` → = 4
    3. Состояние чата: первое письмо, переписка, непрочитанное, отказы и повторы
       Check: `set -o pipefail; grep -oE "'SC-AUTH-(149|15[0-7]|160) — " projects/auth-keycloak-theme/src/login/support/kc-support.store.spec.ts | sort -u | wc -l` → = 10
- **Readiness sign:** тесты папки чата зелёные.
- **Verified by:** `pnpm exec nx test @rt-tools/auth-keycloak-theme --testPathPatterns=login/support` — все тесты прошли.

### 2. Чат на странице

- **Steps:**
    1. Окно чата на шести языках: форма, переписка, плашка почты и «Войти»
       Check: `set -o pipefail; grep -oE "'SC-AUTH-(158|159|161) — " projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.spec.ts | sort -u | wc -l` → = 3
    2. Проверка «я не робот» появляется с открытием окна, а незагрузившаяся названа у формы
       Check: `grep -c "it('SC-AUTH-162 — " projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.spec.ts` → >= 1
    3. На страницах входа и регистрации кнопка в углу широкого окна, наушники с точкой в шапке карточки на узком; без настроек и на прочих страницах ничего
       Check: `set -o pipefail; grep -oE "'SC-AUTH-(145 — |14[78] — .*(sign-in|registration) page)" projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.spec.ts | sort -u | wc -l` → = 5
    4. Вебвизор окно чата не записывает
       Check: `grep -c "it('SC-AUTH-163 — " projects/auth-keycloak-theme/src/login/kc-counters.spec.ts` → >= 1
    5. Новые тесты темы проходят
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/auth-keycloak-theme --skip-nx-cache --output-style=stream --testNamePattern='SC-AUTH-1(4[5-9]|5[0-9]|6[0-3])' --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1 | awk '{print $1}'` → >= 40
    6. Чат собран отдельно: ни вызовов, ни окна, ни подписей нет ни в главном куске сборки, ни в кусках, которые он тянет сразу
       Check: `pnpm exec nx run @rt-tools/auth-keycloak-theme:build-app >/dev/null 2>&1 && node -e 'const fs=require("fs"),d="dist/auth-keycloak-theme/app/",first=new Set(),read=f=>fs.readFileSync(d+f,"utf8"),walk=f=>{if(first.has(f))return;first.add(f);for(const m of read(f).matchAll(/(?:from|import) *.\.\/([\w-]+\.js)/g))walk(m[1])},js=fs.readdirSync(d).filter(f=>f.endsWith(".js"));walk(js.find(f=>f.startsWith("main-")));const ok=t=>{const w=js.filter(f=>read(f).includes(t));return w.length>0&&w.every(f=>!first.has(f))};console.log(["StartSupportConversation","kc-support-widget","rt-chat-widget","Отвечаем в течение часа"].filter(ok).length)'` → = 4
- **Readiness sign:** новые тесты темы зелёные, прежние не тронуты.
- **Verified by:** `pnpm exec nx run-many -t test lint build-app -p @rt-tools/auth-keycloak-theme` — без ошибок.

### 3. Узел входа и описание

- **Steps:**
    1. Обе настройки объявлены темой и переданы стендом и узлом, версия темы 0.6.0
       Check: `set -o pipefail; grep -q '"version": "0.6.0"' projects/auth-keycloak-theme/package.json && for f in projects/auth-keycloak-theme/package.json deploy/auth/compose.yml deploy/auth/prod/docker-compose.prod.yml apps/auth-example-e2e/stand/auth-fresh.mjs tools/tests/auth-stand-fresh.test.sh; do grep -q SUPPORT_API_BY_REALM $f && grep -q SUPPORT_CAPTCHA_BY_REALM $f && echo $f; done | wc -l` → = 5
    2. Политика безопасности области пускает рамку проверки «я не робот»
       Check: `set -o pipefail; cat deploy/auth/realm/rt.json apps/auth-example-e2e/src/entry.spec.ts | grep -c 'https://challenges.cloudflare.com'` → = 2
    3. Привязки правил чата стоят, проверка описаний зелёная
       Check: `node tools/check-specs.mjs >/dev/null && grep -c 'kc-support' docs/specs/auth/support-chat/implementation.md` → >= 8
    4. Настройки и три условия включения описаны в README темы и в руководстве
       Check: `set -o pipefail; grep -lE 'SUPPORT_CAPTCHA_BY_REALM' projects/auth-keycloak-theme/README.md docs/auth-integration.md | wc -l` → = 2
- **Readiness sign:** проверка описаний зелёная, стенд поднимается с настройками и без них.
- **Verified by:** `bash tools/tests/auth-stand-fresh.test.sh` — без отказа.

### 4. Стенд и показ

- **Steps:**
    1. Сквозные тесты на стенде: без настроек чата нет; с ними он стоит в углу и в шапке карточки, письмо уходит, ответ приходит, «Войти» ставит курсор в форму
       Check: `set -o pipefail; grep -oE "test\('SC-AUTH-1(4[578]|5[058]) — " apps/auth-example-e2e/src/support-chat.spec.ts | sort -u | wc -l` → = 6
    2. Снимки входа и регистрации на 1440, 768 и 375 в трёх состояниях — чат закрыт с точкой непрочитанного, форма с плашкой входа, переписка — сравнены с кадрами макета наложением, строка хода называет снимок и расхождение
       Check: `set -o pipefail; grep -E '^- \*\*Наложение:\*\* .* — .*[0-9] px' docs/tasks/RT-4139-entry-support-chat/progress.md | grep -oE '(вход|регистрация), (1440|768|375), (закрыт|форма|переписка)' | sort -u | wc -l` → = 18
    3. Владелец посмотрел стенд и одобрил
       Check: `grep -c '^- \*\*Показ:\*\* «' docs/tasks/RT-4139-entry-support-chat/progress.md` → = 1
- **Readiness sign:** сквозные тесты зелёные, владелец сказал «одобряю».
- **Verified by:** `pnpm exec nx run auth-example-e2e:e2e` — все тесты прошли.

## Чего эта работа не делает

- Рабочий стол оператора — RT-4140.
- Процедуры сервера, письма и страницы приложений.
- Остальные страницы темы — сброс пароля, подтверждение почты, ошибка — и страницы стандартной раскладки остаются без чата.
- Макет не правится: на нём язык и тема стоят в карточке и на 1440, а в теме они в углу окна по прежнему слову владельца.
- Узел входа продукта настраивает сам продукт: тема даёт имена настроек и строку для политики безопасности.
