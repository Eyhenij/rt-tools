# Ход работы

## Where we stand

- **State:** `этап-идёт`
- **Stage:** 1 of 2 — модуль отказа
- **Done:** ветка от `origin/main` после слияния RT-3834; разбор закоммичен `1367f8fe9`; карточка в
  «In progress»; план записан, не закоммичен
- **Next step:** plan-red, затем этап 1
- **PR:** not open yet

## Steps

- [x] 1.1 Заменить в проверке стенда опрос по описанию на случаи решения и двойников для `auth-stand-busy.mjs`
- [x] 1.2 Написать `auth-stand-busy.mjs` и поставить его первым шагом `serve:auth`, `check:auth-stand` и `stand/up.mjs` примера
- [x] 1.3 Живая проверка: двойник набора входа из чужой копии, здесь `serve:auth` и строка `auth_stand` набора
- [x] 2.1 Заменить в надстройке опрос на `auth-stand-busy.mjs`, сказать про отказ трёх входов и разложить

## Decisions along the way

- **Модуль в `tools/`, не в `apps/auth-example-e2e/stand/`** — проверка плана считает всё под
  каталогом набора тестом; модуль служит обоим стендам и стоит рядом с `tools/auth-stand-check.mjs`.
  Affected stage of the plan: 1.

- **Роли по плану, приняты все находки** — `goal-critic`: засев людей в `stand/up.mjs` примера идёт
  мимо `serve:auth`, первым шагом встаёт отказ. `product-strategist`: копия процесса — ближайший `.git`
  (вложенная рабочая копия лежит внутри главной); `Runner.Worker` ловил чужие раннеры и выкатку — слово
  снято, шаги CI несут те же строки; сирота `up.mjs` упавшего набора держал бы стенд вечно — не держит,
  называется с `kill`; цикл опроса теста читал удаляемое выражение — заменён случаями модуля; живая
  проверка дополнена строкой `auth_stand` набора. Affected stage of the plan: 1, 2.

- **Проверка шага 2.1 заменена:** `set -o pipefail; P="$(sed -n '/a busy one is waited for/,/^The ports of the end-to-end stand/p' .claude/skills/browser-verification-stand/SKILL.md)"; echo "$(grep -c 'pgrep -f' <<<"$P") $(grep -c 'auth-stand-busy.mjs' <<<"$P")"` → `0 1`
- **Проверка шага 2.1 заменена по причине:** ожидание плана `0 1 ` кончалось пробелом, а движок
  сравнивает вывод без него; разложенный абзац тот же. Affected stage of the plan: 2.

- **Цена:** нет
- **Отменено:** нет

## Sessions

### 2026-12-02

- ветка `RT-3835-auth-stand-busy-refusal` от `f0ea8e2e0`; строка копии в таблице назначений переписана
  на RT-3835; разбор закоммичен; план прочитан двумя ролями, находки внесены.
- одобрение плана: «Одобряю план RT-3835 (Recommended)».

- **Живая проверка** — сосед настоящий, не двойник: в главной копии шёл набор перед отправкой
  (`git-guard-push-ahead.sh`, pid 82870, 1:48 от начала). Из этой копии `pnpm run serve:auth` — код 1,
  строка `auth_stand` набора (`pnpm run serve:auth && pnpm run check:auth-stand`) — код 1; оба отказа
  назвали pid и каталог `/Users/eyhenij/WebstormProjects/rt-tools`. `StartedAt` контейнера
  `rt-auth-keycloak-1` до и после — `2026-12-02T02:21:27.39995725Z`, не изменился. Главная копия для
  этой, вложенной в неё, — другая копия: отказ её назвал. Двойник из каталога с `.git` вне копии
  назван случаем проверки, `auth-stand-fresh: 45 ok, 0 failures`.
