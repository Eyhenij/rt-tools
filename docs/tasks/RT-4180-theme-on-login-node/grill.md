# Grill

Задача RT-4180 заведена при разборе плана RT-4179. Работа вне эпика.

## The owner request

> доведи всю работу до конца

Слово владельца 12.12.2026. После слияния PR #4187 (тема 0.6.1): «Влил, продолжай».

## What the tree already has

- `.github/workflows/deploy-auth.yml` держит `THEME_VERSION: '0.5.0'` и `THEME_SHA256` файла этого
  выпуска. Шаг «Fetch the theme and build the realm» скачивает `rt-auth-keycloak-theme.jar` выпуска
  `rt-auth-keycloak-theme@${THEME_VERSION}` и сверяет сумму; шаг «Theme check» сверяет файл на узле.
- `docs/PROD.md`, раздел «Версия, тема и административный API входа»: новая тема попадает на узел
  правкой обеих строк, сумма заранее сообщается продуктам, чьи выкатки её сверяют.
- `docs/PROD.md`, порядок выкатки: перед ней Keycloak останавливается, снимается копия базы и
  копия прежнего файла темы.
- `docs/specs/auth/implementation.md:14` привязывает статью «A production rollout puts the released
  theme named by version and sum» к `deploy-auth.yml:THEME_SHA256`.
- Темы 0.6.0 и 0.6.1 выпущены, на узел не попали ни одна.

## What the rules already say

- `deploy-flow`: «A pipeline edit runs before the merge by a manual run.» и «A merge rolls nothing
  out: the owner starts `deploy.yml` by hand.» — выкатку на узел жмёт владелец.
- Комментарий `deploy-auth.yml`: запуск с ветки берёт тему, собирает область и на этом встаёт —
  так проверяется правка конвейера, не трогая узел.

**Cause:** выкатка входа закрепляет тему по номеру и сумме, а после выпусков 0.6.0 и 0.6.1 закрепление никто не передвинул — `.github/workflows/deploy-auth.yml`

**Tasks of the grill:** 1

## Questions and answers

Вопросов к владельцу нет: что сделать, сказано его словами. Кнопку выкатки владелец жмёт сам —
это записано в правилах.

## Decisions

- **Сразу 0.6.1, без 0.6.0** — 0.6.1 несёт и правки 0.6.0, и снятие обхода. Rejected: две выкатки
  подряд — два перезапуска входа.
- **Проверка конвейера запуском с ветки до слияния** — шаг скачивания и сверки суммы идёт без узла.
  Rejected: проверять только на узле — ошибка в сумме выбила бы выкатку на середине.

## What is left unclear

- Каким продуктам сообщить новую сумму — знает владелец; PR называет сумму.
