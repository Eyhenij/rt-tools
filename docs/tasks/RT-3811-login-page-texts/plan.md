# План

**Task:** RT-3811 · **Branch:** RT-3811-login-page-texts
**Spec:** `docs/specs/auth/theme/spec.md`
**Behaviour:** changes

## Точки

- **A:** на странице выхода из аккаунта вопрос «Do you want to log out?» стоит у левого края под заголовком по центру и не говорит, что выход закрывает вход во всех приложениях; на странице смены пароля поля «Новый пароль» и «Подтверждение пароля» пустые, без подсказки.
- **Эта задача доводит до:** на странице выхода по центру карточки стоит «Вы выйдете из аккаунта во всех приложениях в этом браузере.»; в полях нового пароля — «Введите новый пароль» и «Повторите новый пароль»; на всех шести языках темы, у каждого языка свои слова.
- **Признак:** тесты SC-AUTH-135 и SC-AUTH-136 зелёные: русский и английский текст, центр абзаца выхода, свои строки у всех шести языков; живой замер обеих страниц на 375 и 1280: у текста выхода `text-align: center`, у полей — подсказки. Замер — на сервере разработки темы (`pnpm nx serve @rt-tools/auth-keycloak-theme`, порт 4220), которому страница даёт контекст Keycloak из мока Keycloakify, того же, что у тестов; без Docker и Keycloak. Если так страница не нарисуется, стенд `pnpm run serve:auth` поднимается только после вопроса владельцу.
- **Milestone G of the epic:** все правки эпика влиты в главную ветку и готовы к выпуску. Эта задача входит в состав эпика словом владельца «Да, задачей в эпик (Рекомендую)». Человек увидит правку только после выпуска темы: новая версия `@rt-tools/auth-keycloak-theme`, публикация её архива и архив в боевом Keycloak. Выпуск темы, как и выпуск кита, — отдельное решение владельца, он записан в оставшийся шаг PR.
- **Metric:** нет: исправляются тексты страниц, не правило.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/auth-keycloak-theme/src/login/kc-i18n.ts:getI18n` — свои слова темы; получает `rtLogoutConfirmText`, `rtPasswordNewPlaceholder`, `rtPasswordNewConfirmPlaceholder` на шести языках. `projects/auth-keycloak-theme/src/login/pages/logout-confirm/rt-kc-logout-confirm.component.ts:RtKcLogoutConfirmComponent` — страница выхода; берёт текст `rtLogoutConfirmText` и ставит его модификатором `centered`. `projects/auth-keycloak-theme/src/login/pages/update-password/rt-kc-update-password.component.ts:RtKcUpdatePasswordComponent` — страница нового пароля; отдаёт полям подсказки |
| Dependencies | страница выхода уже импортирует `@rt-tools/core` и берёт оттуда же `ModDirective`; страница пароля уже передаёт входы `rt-input`; новых направлений нет |
| Coupling | `projects/auth-keycloak-theme/src/login/pages/logout-confirm/rt-kc-logout-confirm.component.ts` outgoing 5 → 5; `projects/auth-keycloak-theme/src/login/pages/update-password/rt-kc-update-password.component.ts` outgoing 7 → 7; `projects/auth-keycloak-theme/src/login/kc-i18n.ts` outgoing 0 → 0 |
| Patterns | no pattern: три текста и модификатор, который уже стоит у страницы подтверждения адреса; dropped: перекрыть сообщение Keycloak `logoutConfirmHeader` — сменило бы текст и вне страниц темы; dropped: взять подсказки входа `rtPasswordPlaceholder` и `rtPasswordConfirmPlaceholder` — в них нет слова «новый», которое выбрал владелец |
| Terms | подсказка в поле — placeholder, слово уже в спеке темы; новых слов нет |
| Input | язык страницы из контекста Keycloak: `ru` — русский текст, `en` — английский, de, th, zh-CN, zh-TW — свои строки, не английские; язык вне набора темы — английский набор темы. SC-AUTH-135, `projects/auth-keycloak-theme/src/login/pages/logout-confirm/rt-kc-logout-confirm.component.spec.ts`; SC-AUTH-136, `projects/auth-keycloak-theme/src/login/pages/update-password/rt-kc-update-password.component.spec.ts` |
| Bounds | имена полей формы и адрес отправки не меняются; кнопка выхода и ссылка назад прежние; сообщения Keycloak не перекрываются; страницы входа и регистрации прежние; правило стилей `login__text--centered` прежнее, в `styles.scss` правится только комментарий о том, какие страницы держат текст по центру. Текст «во всех приложениях в этом браузере» выбран владельцем: выход Keycloak закрывает сессию входа браузера, приложения теряют вход при следующем обращении к Keycloak |
| Priority | простота: три ключа текста и один модификатор, без новых правил стилей |
| Budget | `projects/auth-keycloak-theme/src/login/kc-i18n.ts` plus 26; `projects/auth-keycloak-theme/src/login/pages/logout-confirm/rt-kc-logout-confirm.component.ts` plus 3; `projects/auth-keycloak-theme/src/login/pages/update-password/rt-kc-update-password.component.ts` plus 4; `projects/auth-keycloak-theme/src/styles.scss` plus 1; new code files: 0; new test files: 1; new dependencies: 0 |

## След задачи

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/auth/theme/` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/kc-i18n.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/pages/logout-confirm/rt-kc-logout-confirm.component.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/pages/logout-confirm/rt-kc-logout-confirm.component.html` |
| Tests (новый) | `projects/auth-keycloak-theme/src/login/pages/logout-confirm/rt-kc-logout-confirm.component.spec.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/pages/update-password/rt-kc-update-password.component.ts` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/pages/update-password/rt-kc-update-password.component.html` |
| Tests (правится) | `projects/auth-keycloak-theme/src/login/pages/update-password/rt-kc-update-password.component.spec.ts` |
| Code (правится, комментарий) | `projects/auth-keycloak-theme/src/styles.scss` |

## Что считается сделанным

- На странице выхода по центру карточки — «Вы выйдете из аккаунта во всех приложениях в этом браузере.» и его перевод на остальные пять языков темы.
- В полях нового пароля — «Введите новый пароль» и «Повторите новый пароль» и их переводы.
- Спека темы получает одно новое правило — текст выхода, слово темы, по центру карточки — и исключение в правиле «тексты страниц — сообщения Keycloak»; правило подсказок паролей уже есть, к нему добавляется привязка страницы нового пароля. Сценарии SC-AUTH-135 и SC-AUTH-136 закреплены тестами.

## Этапы

### 1. Тексты страниц выхода и нового пароля

- **Steps:**
    1. Страница выхода ставит текст выхода из всех приложений по центру на шести языках
       Check: `pnpm exec nx test @rt-tools/auth-keycloak-theme --testFile=rt-kc-logout-confirm --maxWorkers=2 --passWithNoTests=false --skip-nx-cache --output-style=stream` → /Tests:\s+(\S*m)?3 passed\S*, 3 total/
    2. Поля страницы нового пароля получают подсказки на шести языках
       Check: `pnpm exec nx test @rt-tools/auth-keycloak-theme --testFile=rt-kc-update-password --maxWorkers=2 --passWithNoTests=false --skip-nx-cache --output-style=stream` → /Tests:\s+(\S*m)?12 passed\S*, 12 total/
    3. Правило текста выхода и сценарии SC-AUTH-135, SC-AUTH-136 записаны в спеку темы
       Check: `grep -c "The logout page says that leaving signs out of every application" docs/specs/auth/theme/spec.md` → >= 1
- **Readiness sign:** тесты SC-AUTH-135 и SC-AUTH-136 зелёные; живой замер страниц на 375 и 1280 записан в ход.
- **Verified by:** `pnpm exec nx test @rt-tools/auth-keycloak-theme --maxWorkers=2` — зелёный; `node tools/check-specs.mjs` — зелёный.
