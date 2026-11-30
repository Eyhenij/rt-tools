# Grill

## The owner request

> Задача кита для VM-4355. Тема входа Keycloak `rt` (архив `rt-auth-keycloak-theme.jar`) сейчас грузит GA4 и Метрику на всех страницах входа и регистрации. Нужно, чтобы на машине оператора платформы счётчики не грузились.
>
> 1. Тема НЕ загружает googletagmanager и mc.yandex, если выполнено любое из условий: в адресе страницы есть параметр `vm_operator=1` (тогда тема также кладёт в своё `localStorage` ключ `vm.analytics.operator-machine` со значением `true`, чтобы следующие страницы без параметра тоже не грузили счётчики); в `localStorage` страницы лежит `vm.analytics.operator-machine` = true; в браузере есть кука `vm_operator_machine=1`. Её ставит админка на домен rent-ops.com с поддоменами.
> 2. Ключ `vm.analytics.internal` тема НЕ читает: он счётчики не гасит.
> 3. Без признака, ключа и куки поведение остаётся прежним, счётчики грузятся.
> 4. Решение вынести в чистую функцию с юнит-тестами на все пять случаев выше. Отдельный тест на то, что `vm.analytics.internal` счётчики не гасит.
> 5. Провести правку по правилам кита (ветка, PR, проверки, слияние), выпустить архив темы.
> 6. В ответе вернуть номер новой версии темы и sha256 архива `rt-auth-keycloak-theme.jar`.
>
> Готово, когда PR кита влит, архив выпущен, а версия и сумма названы в ответе.

The request came from the session of another product's epic; the owner's decisions it carries are
quoted below as answers.

## What the tree already has

- `projects/auth-keycloak-theme/src/login/kc-counters.ts:startCounters` loads both tags when the
  realm has numbers; `projects/auth-keycloak-theme/src/main.ts` calls it after the page is drawn, on
  theme and standard pages alike.
- The domain spec `docs/specs/auth/counters/` holds the counter rules; the scenarios of the `auth`
  domain run up to `SC-AUTH-123`.
- The theme version stands in `projects/auth-keycloak-theme/package.json` (0.4.0); the release is the
  hand-started workflow `.github/workflows/publish-auth-keycloak-theme.yml`, tag
  `rt-auth-keycloak-theme@<version>`.

## What the rules already say

`platform-access`: the runtime objects come through the page object passed in, not the global one;
`testing-unit`: the scenario id stands at the start of a test title.

**Tasks of the grill:** 1

## Questions and answers

**Признак в адресе, кука или оба?**
Решение владельца: признак в адресе и кука вместе.

**Читает ли тема `vm.analytics.internal`?**
Решение владельца: тема читает только метку оператора, `vm.analytics.internal` не читает.

**Откуда номера счётчиков?**
Номера счётчиков приходят теме с сервера входа, как сейчас.

## Decisions

- **The operator check runs first in `startCounters`, before any mark or tag** — an operator page is
  left the way Keycloak drew it. Rejected: a check per tag — two places to miss.
- **The decision is a pure function of the address query, the stored value and the cookie string** —
  the request names a pure function with tests. Rejected: reading the page object inside it.
- **The theme version rises to 0.5.0** — a new behaviour, nothing breaks.

## What is left unclear

- Nothing blocks: the stored value is the string `true`, the way the browser storage keeps it.
