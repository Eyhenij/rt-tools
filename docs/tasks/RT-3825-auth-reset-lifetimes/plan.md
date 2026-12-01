# План

**Task:** RT-3825 · **Branch:** RT-3825-auth-reset-lifetimes
**Spec:** `docs/specs/auth/spec.md`
**Behaviour:** changes
**Путь:** лёгкий · 90 строк

## Точки

- **A:** на письмо сброса пароля и ввод нового пароля даётся 5 минут. Позже пароль не принимается.
  Ссылка подтверждения адреса почты живёт столько же.
- **Эта задача доводит до:** ссылка из письма живёт 24 часа, на действие на странице входа даётся
  30 минут, ссылка подтверждения адреса живёт 6 месяцев. Со страниц сообщения, ошибки и выхода есть
  путь назад в админку приёмника.
- **Цена:** тот, кто получил доступ к чужому ящику, сможет воспользоваться ссылкой сброса в течение
  суток, а не 5 минут.
- **Признак:** на отдельном Keycloak область с прежними настройками отклоняет пароль, отправленный
  через 330 секунд. После наложения новых настроек та же область принимает его. На боевом узле это
  увидит человек после выкатки.
- **Milestone G of the epic:** эпика нет.
- **Metric:** нет: починка отказа нового пароля.

## Decision

Решения нет: правка добавляет значения в файл настроек, строку в сборку файла прода и сценарии в
имеющиеся проверки; новых файлов, функций и зависимостей нет.

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/auth/spec.md`, `docs/specs/auth/scenarios.md`, `docs/specs/auth/implementation.md` |
| Руководство подключения (правится) | `docs/auth-integration.md` |
| Laws | `docs/constitution/verifiability.md` |
| Rules | `.claude/skills/task-delivery-loop/` |
| Code (правится) | `deploy/auth/realm/rt.json`, `tools/auth-realm-prod.mjs` |
| Проверки (правится) | `tools/auth-stand-check.mjs`, `tools/tests/auth-realm-prod.test.sh` |
| Назначение копии (правится) | `.claude/rt-kit/assignments.md` |

## What counts as done

- Файл прода несёт срок ссылки из письма 86400, срок действия на странице 1800, срок ссылки
  подтверждения адреса 15552000 и адрес админки приёмника у её клиента.
- Настройки накладываются поверх уже работающей области, прочие свойства области остаются.
- Новый пароль, отправленный через 330 секунд, принимается.
- Файл прода не называет срок всего входа и срок ссылки от администратора.
- Руководство подключения называет эти настройки тому, кто заводит свою область.

## Stages

### 1. Настройки и проверки

- **Steps:**
    1. Записать сроки и адрес админки в файл области и в сборку файла прода
       Check: `set -o pipefail; node tools/auth-realm-prod.mjs --bus-origin https://message-bus.dev | node -e 'let t="";process.stdin.on("data",d=>t+=d).on("end",()=>{const r=JSON.parse(t);console.log(r.actionTokenGeneratedByUserLifespan,r.accessCodeLifespanUserAction,r.attributes?.["actionTokenGeneratedByUserLifespan.verify-email"],r.clients.find(c=>c.clientId==="rt-message-bus-admin").baseUrl)})'` → `86400 1800 15552000 https://message-bus.dev/`
    2. Добавить три сценария сборки файла прода
       Check: `bash tools/tests/auth-realm-prod.test.sh` → /the production realm: 20 ok, 0 failures/
    3. Добавить опрос стенда, который сбивает настройки и накладывает файл заново
       Check: `grep -c "scenario('SC-AUTH-136'" tools/auth-stand-check.mjs` → `1`
    4. Записать правило и два сценария в описание входа
       Check: `node tools/check-specs.mjs && grep -c '^### SC-AUTH-13[56] ' docs/specs/auth/scenarios.md` → `2`
    5. Добавить настройки в руководство подключения
       Check: `grep -c '"actionTokenGeneratedByUserLifespan"' docs/auth-integration.md` → >= 1
- **Readiness sign:** файл прода несёт четыре настройки, и сценарии это судят.
- **Verified by:** `bash tools/tests/auth-realm-prod.test.sh` — 20 пройденных и ни одной неудачи.

### 2. Живая проверка

- **Steps:**
    1. Наложить прежний и новый файлы прода на отдельный Keycloak и измерить сброс пароля
       Check: `tail -1 /private/tmp/claude-501/-Users-eyhenij-WebstormProjects-rt-tools--claude-worktrees-laughing-hodgkin-882d65/9c442080-6ed5-4374-9e8c-8bad04ba0953/scratchpad/live-3825.log` → `RT-3825 live: ok`
    2. Поднять общий стенд из этой ветки, когда его не занимает CI, и опросить его
       Check: `set -o pipefail; pnpm run check:auth-stand | grep -c '^ok   SC-AUTH-136'` → `1`
- **Readiness sign:** область после наложения несёт новые значения, пароль через 330 секунд принят,
  опрос стенда проходит целиком.
- **Verified by:** `pnpm run check:auth-stand` — ни одной строки отказа.

## What this work does not do

- Не выкатывает настройки на боевой узел. Это отдельное слово владельца после слияния. После
  выкатки на узле читаются значения области и один раз проверяется настоящий сброс пароля.
- Не меняет области других продуктов и настройки самого узла.
- Не меняет срок всего входа (30 минут) и срок ссылки от администратора.
