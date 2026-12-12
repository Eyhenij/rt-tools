# Grill

Задача RT-4195. Работа вне эпика. Груза из приёмника нет: просьба пришла словом владельца в чате.

## The owner request

> Дефект темы входа `rt-auth-keycloak-theme` 0.6.1, окно поддержки (`rt-kc-support`, стор с методом
> `start()`, клиент с методом `load()` процедуры `GetSupportConversation`).
>
> Сервер на `GetSupportConversation` посетителю без cookie поддержки и без входа отвечает 200 с пустым
> телом `{}` (без поля `conversation`): так он говорит «разговора нет». Тема 0.6.1 в `load()` требует
> поле `conversation`, на `{}` бросает ошибку с кодом Failed, и `start()` ставит состояние Failed.
> Человек на странице входа видит «Чат недоступен» и кнопку «Повторить» вместо пустой формы вопроса.
> Карта кодов темы считает «нет разговора» только отказы `unauthenticated` и `not_found`. В контракте
> `GetSupportConversationResponse.conversation` необязательное поле.
>
> Что сделать: ответ `GetSupportConversation` без поля `conversation` тема читает как «разговора нет»
> и показывает пустую форму (то же, что сейчас на `not_found`). Отказы `unauthenticated` и `not_found`
> остаются «нет разговора». Тест на оба случая. Остальное поведение окна не трогать.
>
> Готово, когда: правка влита в main кита и тема выпущена новой версией (ожидаю 0.6.2) с архивом в
> выпуске. Верни в последнем сообщении номер версии и sha256 архива `rt-auth-keycloak-theme.jar`.

Слово владельца 12.12.2026: «Заведи задачу в очереди rt-tools по правилам этой копии». Просьба
пришла от потребителя кита; его дерево здесь не правится.

## What the tree already has

- `projects/auth-keycloak-theme/src/login/support/kc-support-api.ts:KcSupportApi.load` зовёт
  `#call('GetSupportConversation', {}, 'conversation')`; `#call` на ответ без поля бросает
  `KcSupportFailure(supportRefusalOf(read))`, а `supportRefusalOf({})` даёт `Failed`. Симптом виден
  в коде на `f3fb979f5` (главная, тема 0.6.1).
- `projects/auth-keycloak-theme/src/login/support/kc-support.store.ts:KcSupportStore.start` на
  `NoConversation` зовёт `#forget()` — форма первого письма; на всё прочее ставит `Failed`.
- `projects/auth-keycloak-theme/src/login/support/kc-support.model.ts:REFUSALS` —
  `unauthenticated` и `not_found` дают `NoConversation`.
- Спека `docs/specs/auth/support-chat/spec.md` пишет: `GetSupportConversation` «answers with the same
  `conversation`». Тест `kc-support-api.spec.ts` «SC-AUTH-160 — JSON of another service in place of an
  answer is a failure» держит `{}` на `load()` как отказ — его часть про `load()` уходит.
- Сценарий SC-AUTH-158 («the window does not call to sign in») — про плашку входа у браузера без
  разговора; ответ `{}` в нём не проверяется. Своё правило получает новый сценарий (раздел решений).
- `kc-support-feed.ts:KcSupportFeed.#reload` — второй вызов `load()`: на `NoConversation` лента зовёт
  `lose()`, окно возвращает форму (SC-AUTH-157).
- Образец — нынешняя ветка `not_found`: `NoConversation` в сторе.
- Выпуск — `.github/workflows/publish-auth-keycloak-theme.yml`, ручной запуск; версия берётся из
  `projects/auth-keycloak-theme/package.json` (сейчас 0.6.1). Образец — RT-4179.

## What the rules already say

- Слияние в главную — кнопка владельца (`task-delivery-loop`). Исполнитель готовит PR и ждёт.
- Выпуск темы — после слияния, запуском процедуры выпуска с главной.

**Cause:** клиент поддержки темы считает ответ `GetSupportConversation` без `conversation` чужим ответом, хотя по контракту поле необязательное и пустой ответ значит «разговора нет» — слово владельца 12.12 «В контракте `GetSupportConversationResponse.conversation` необязательное поле»

**Tasks of the grill:** 1

## Questions and answers

Вопросов к владельцу нет: просьба закрывает все шесть.

- Меняет ли поведение — да, окно показывает форму вместо отказа. Закрыт просьбой.
- Правка закона или правила — нет. Закрыт допущением: правится код темы и спека чата.
- Одна задача или несколько — одна: правка и выпуск откатываются вместе. Закрыт просьбой.
- Чего нет в задаче — «Остальное поведение окна не трогать»; дерево потребителя не правится.
- Признак конца — «правка влита в main кита и тема выпущена новой версией (ожидаю 0.6.2) с архивом».
- Образец — ветка `not_found` в сторе. Закрыт деревом.

## Decisions

- **Поле `conversation` необязательно только для `load()`** — `StartSupportConversation` и
  `SendSupportMessage` без своего поля остаются отказом: просьба называет одну процедуру. Rejected:
  снять требование поля со всех вызовов — меняет поведение окна вне просьбы.
- **Ответ без поля даёт тот же `KcSupportFailure(NoConversation)`, что и `not_found`** — стор не
  меняется, «разговора нет» решается в одном месте. Rejected: `load()` возвращает `null` — меняет тип
  и вызывающих в двух местах стора.
- **Ответ 200 с любым JSON без `conversation` — «разговора нет»** — по контракту такой ответ законен;
  отличить «пустой» ответ от «чужого» JSON нельзя. Страница прокси (не JSON) остаётся отказом.
- **Версия 0.6.2** — исправление без новой функции; номер назван владельцем.
- **Отдельный сценарий SC-AUTH-164, а не SC-AUTH-158** — SC-AUTH-158 про плашку входа; ответ без
  разговора — своё поведение. Rejected: дописать SC-AUTH-158 — смешивает два правила.
- **Что сервис отвечает `{}`, взято из слов владельца** — его сквозной тест на сервисе показал ответ
  `{}` и красные сценарии. Rejected: проверять сервис потребителя отсюда — его стенд вне этого дерева.
- **Риск принят:** чужой JSON с 200 на `GetSupportConversation`, например `{"status":"ok"}`, тоже даёт
  пустую форму — по контракту он неотличим от пустого ответа.

## What is left unclear

- Нет.
