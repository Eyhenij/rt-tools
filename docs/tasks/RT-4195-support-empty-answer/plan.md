# Plan

**Task:** RT-4195 · **Branch:** RT-4195-support-empty-answer
**Spec:** `docs/specs/auth/support-chat/spec.md`
**Behaviour:** changes
**Причина:** клиент поддержки темы считает ответ `GetSupportConversation` без `conversation` чужим ответом, хотя по контракту поле необязательное и пустой ответ значит «разговора нет» — слово владельца 12.12 «В контракте `GetSupportConversationResponse.conversation` необязательное поле»

## Points

- **A:** тема 0.6.1 показывает посетителю без разговора «Чат недоступен» и «Повторить», когда сервис
  отвечает `{}`; форма первого письма появляется только на отказах `unauthenticated` и `not_found`.
- **This task reaches:** посетитель без разговора на страницах входа и регистрации видит пустую форму
  вопроса при ответе `{}`; тема выпущена версией 0.6.2.
- **Sign:** тесты SC-AUTH-164 зелёные, тесты SC-AUTH-160 зелёные; после слияния выпуск
  `rt-auth-keycloak-theme@0.6.2` несёт `rt-auth-keycloak-theme.jar`, его sha256 по
  `shasum -a 256` назван владельцу в последнем сообщении. Человек видит форму, когда потребитель кита
  поставит 0.6.2 у себя — это его шаг, он назван в просьбе.
- **Milestone G of the epic:** нет: работа вне эпика.
- **Metric:** нет: исправление дефекта клиента поддержки.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/auth-keycloak-theme/src/login/support/kc-support-api.ts:KcSupportApi` вызовы не меняются — вызывает сервис поддержки. `load()` зовёт `#call` без поля и сам решает по телу ответа 200: объект JSON (не массив) с объектом в `conversation` — разговор; объект JSON без `conversation` или с `conversation: null` — `KcSupportFailure(NoConversation)`; не объект (`null` от страницы прокси или в теле, строка, массив) — `KcSupportFailure(Failed)`. `start()` и `send()` не меняются. `projects/auth-keycloak-theme/src/login/support/kc-support-feed.ts:KcSupportFeed` вызовы не меняются — его `#reload` зовёт `load()` и на `NoConversation` уже зовёт `lose()`: ответ `{}` при переподключении возвращает форму, как `not_found` (SC-AUTH-157). Стор, лента и модель не меняются |
| Dependencies | `kc-support-api.ts` импортирует `kc-support.model.ts` и `kc-support-frames.ts`, как сейчас; стор и лента импортируют клиент; новых импортов нет |
| Coupling | `projects/auth-keycloak-theme/src/login/support/kc-support-api.ts` исходящие 2 → 2; `projects/auth-keycloak-theme/src/login/support/kc-support-api.spec.ts` исходящие 3 → 3; `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.spec.ts` исходящие 6 → 6; `projects/auth-keycloak-theme/src/login/support/kc-support-feed.spec.ts` исходящие 3 → 3 |
| Patterns | паттерна нет: одна проверка ответа в одном методе |
| Terms | новых слов нет: «разговора нет» — `EKcSupportRefusal.NoConversation`, уже в коде и спеке |
| Input | от сервиса поддержки на `GetSupportConversation`: 200 с `conversation` — разговор; 200 с `{}` — разговора нет; отказ `unauthenticated` или `not_found` — разговора нет; 200 с `{"conversation":null}` — разговора нет; 200 со страницей прокси, с `null`, `[]` или строкой — отказ `Failed`; при переподключении ленты ответ `{}` — форма. new: SC-AUTH-164; SC-AUTH-160, SC-AUTH-157 как образец; `projects/auth-keycloak-theme/src/login/support/kc-support-api.spec.ts`, `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.spec.ts`, `projects/auth-keycloak-theme/src/login/support/kc-support-feed.spec.ts` |
| Bounds | `StartSupportConversation` и `SendSupportMessage` без своего поля остаются отказом; контракт и карта кодов не меняются; остальное поведение окна не меняется, кроме ответа `{}` при переподключении ленты: он теперь возвращает форму, как `not_found`; дерево потребителя не правится |
| Priority | простота: что делать с «разговора нет», решают уже готовые ветки `NoConversation` стора и ленты; клиент только называет этот случай |
| Budget | `projects/auth-keycloak-theme/src/login/support/kc-support-api.ts` до 140; new code files: 0; new dependencies: 0 |

## Task footprint

| What              | Where |
| ----------------- | ----- |
| Specs (правится)  | `docs/specs/auth/support-chat/spec.md`, `docs/specs/auth/support-chat/scenarios.md` |
| Laws              | `docs/constitution/work-conduct.md` |
| Rules             | `.claude/skills/package-release/` |
| Code (правится)   | `projects/auth-keycloak-theme/src/login/support/kc-support-api.ts`, `projects/auth-keycloak-theme/src/login/support/kc-support-api.spec.ts`, `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.spec.ts`, `projects/auth-keycloak-theme/src/login/support/kc-support-feed.spec.ts`, `projects/auth-keycloak-theme/package.json` |

## What counts as done

- `load()` на ответ `{}` даёт отказ `NoConversation`, на `unauthenticated` и `not_found` — тоже; окно
  показывает форму первого письма на всех трёх ответах (SC-AUTH-164).
- Страница прокси с ответом 200 на `load()` остаётся отказом `Failed` (SC-AUTH-160).
- Спека в разделе процедур и в разделе кодов отказа пишет, что ответ `GetSupportConversation` без
  `conversation` значит «разговора нет»; сценарий SC-AUTH-164 описывает это.
- Версия темы 0.6.2 в ветке. Выпуск и sha256 — в «Оставшийся шаг» PR: шаг не может стать зелёным до
  слияния.

## Stages

### 1. Пустой ответ сервиса — «разговора нет»

- **Steps:**
    1. Тесты SC-AUTH-164 на ответ `{}` и `{"conversation":null}` в клиенте, окне и ленте, на отказы `unauthenticated`, `not_found`; тесты SC-AUTH-160 на `null`, `[]` и строку; часть `load()` теста SC-AUTH-160 о чужом JSON уходит
       Check: `set -o pipefail; npx jest -c projects/auth-keycloak-theme/jest.config.ts projects/auth-keycloak-theme/src/login/support --json 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const r=JSON.parse(s);console.log(r.testResults.flatMap(t=>t.assertionResults).filter(a=>a.status==="passed"&&/without a conversation|not an object/.test(a.title)).length)})'` → >= 7
    2. Спека называет ответ без `conversation` в разделах процедур и кодов отказа, сценарий SC-AUTH-164 записан
       Check: `node tools/check-specs.mjs > /dev/null && grep -q "SC-AUTH-164" docs/specs/auth/support-chat/scenarios.md && grep -c "without \`conversation\`" docs/specs/auth/support-chat/spec.md` → >= 2
    3. Версия темы поднята до 0.6.2
       Check: `node -p "require('./projects/auth-keycloak-theme/package.json').version"` → `0.6.2`
- **Readiness sign:** тесты темы зелёные, версия 0.6.2.
- **Verified by:** `npx jest -c projects/auth-keycloak-theme/jest.config.ts` — все наборы темы прошли.

## What this work does not do

- Выпуск 0.6.2 идёт после слияния PR владельцем: исполнитель запускает `publish-auth-keycloak-theme.yml`
  с главной, скачивает `rt-auth-keycloak-theme.jar` командой
  `gh release download rt-auth-keycloak-theme@0.6.2 -p rt-auth-keycloak-theme.jar`, считает
  `shasum -a 256` и называет версию и сумму владельцу в последнем сообщении.
- Узел входа rt-tools на 0.6.2 не переводится: это отдельная задача, если владелец её попросит.
- Дерево потребителя кита не правится: версию в своей выкатке поднимает он сам.
