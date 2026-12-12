# План

**Task:** RT-4180 · **Branch:** RT-4180-theme-on-login-node
**Путь:** полный · правится выкатка общего входа
**Behaviour:** unchanged — владелец велел довести работу до конца («доведи всю работу до конца», «Влил, продолжай»), правятся две строки выкатки, поведение темы пришло в RT-4140 и RT-4179
**Cause:** выкатка входа закрепляет тему по номеру и сумме, а после выпусков 0.6.0 и 0.6.1 закрепление никто не передвинул — `.github/workflows/deploy-auth.yml`

## Точки

- **A:** на узле входа стоит тема 0.5.0, чата поддержки в ней нет совсем. `deploy-auth.yml` держит `THEME_VERSION: '0.5.0'`; узел отдаёт точку входа темы `main-VQIVTM4V.js`.
- **Эта задача доводит до:** выкатка «Deploy Auth» ставит на узел тему 0.6.1. После слияния владелец жмёт выкатку, и страницы входа рисует тема 0.6.1. Чат у области появится, когда владелец задаст две вещи из `projects/auth-keycloak-theme/README.md`: обе настройки `SUPPORT_API_BY_REALM` и `SUPPORT_CAPTCHA_BY_REALM` в `.env.prod` узла и адрес входа среди разрешённых у сервиса поддержки. Это секреты и чужой сервис — шаги владельца. Третье условие, `https://challenges.cloudflare.com` в `frame-src`, уже даёт область, которую собирает `tools/auth-realm-prod.mjs` и накладывает эта же выкатка.
- **Признак:** запуск «Deploy Auth» с ветки на коммите правки скачал выпуск 0.6.1 и сошёлся по сумме. После выкатки с главной ветки шаг «Theme check» зелёный, и узел отдаёт точку входа темы 0.6.1: `K=$(curl -s https://auth.message-bus.dev/realms/rt/account | grep -oE '/resources/[a-z0-9]+/' | head -1); curl -s "https://auth.message-bus.dev${K}login/rt/dist/index.html" | grep -oE 'main-[A-Z0-9]+\.js'` → `main-VDQBUET3.js`.
- **Milestone G of the epic:** эпика нет: работа вне эпика по слову владельца.
- **Metric:** нет: на узле стояла тема двух выпусков назад.

## Решение

No decision: правятся две строки переменных выкатки, новых модулей и символов нет.

## След задачи

| Что | Где |
| --- | --- |
| Code (правится) | `.github/workflows/deploy-auth.yml` |
| Docs | `docs/PROD.md` |
| Spec | `docs/specs/auth/implementation.md` |
| Laws | `docs/constitution/delivery.md` |

## Что считается готовым

- `deploy-auth.yml` называет тему 0.6.1 и сумму файла этого выпуска.
- Запуск «Deploy Auth» с ветки зелёный.

## Этапы

### 1. Тема 0.6.1 в выкатке

- **Steps:**
    1. Выкатка называет тему 0.6.1
       Check: `grep -c "^    THEME_VERSION: '0.6.1'$" .github/workflows/deploy-auth.yml` → = 1
    2. Сумма в выкатке совпадает с файлом выпуска 0.6.1
       Check: `set -o pipefail; curl -fsSL 'https://github.com/Eyhenij/rt-tools/releases/download/rt-auth-keycloak-theme%400.6.1/rt-auth-keycloak-theme.jar' | shasum -a 256 | cut -d' ' -f1 | grep -cxF "$(sed -n 's/^    THEME_SHA256: //p' .github/workflows/deploy-auth.yml)"` → = 1
    3. Запуск выкатки с ветки скачал тему и сошёлся по сумме
       Check: `S=$(gh run list --workflow deploy-auth.yml --branch RT-4180-theme-on-login-node --limit 1 --json headSha --jq '.[0].headSha'); test -n "$S" && git diff --quiet "$S" HEAD -- .github/workflows/deploy-auth.yml && gh run list --workflow deploy-auth.yml --branch RT-4180-theme-on-login-node --limit 1 --json conclusion --jq '.[0].conclusion'` → `success`
- **Readiness sign:** выкатка с ветки зелёная на теме 0.6.1.
- **Verified by:** `gh run list --workflow deploy-auth.yml --branch RT-4180-theme-on-login-node --limit 1` — строка с `completed success`.

## Чего эта работа не делает

- Не выкатывает на узел: выкатку «Deploy Auth» с главной ветки после слияния жмёт владелец. До нажатия, по `docs/PROD.md`: новая сумма сообщена продуктам, чьи выкатки её сверяют, и их выкатки закончены.
- Не включает чат: два условия из `projects/auth-keycloak-theme/README.md` задаёт владелец — секреты узла и чужой сервис.
- Откат темы — PR, возвращающий две строки на 0.5.0, и повторная выкатка: выкатка скачивает файл по версии.
- Не меняет тему. Строки `Docs`, `Spec` и `Laws` следа читаются, не правятся: в них нет номера версии.
