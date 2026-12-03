# Progress

## Where we stand

- **State:** `разбор-кончился`
- **Stage:** 4 of 4 — все шаги сделаны
- **Done:** код, витрина, макеты и тексты; два круга ревью
- **Next step:** набор перед отправкой, запись в архив, PR в ветку эпика
- **PR:** not open yet

## Steps

- [x] 1.1 В спеке раскладки записаны вид меню в шапке и место «Удалить» из слота, сценарии SC-UKV-2108 и SC-UKV-2109 заведены
- [x] 2.1 Меню кита в слоте шапки получает вид «×» в шторке и возвращает свой вид вне неё
- [x] 2.2 «Удалить» из слота стоит крайней справа в шторке, остаётся там при смене кнопок подвала и возвращается на место вне неё
- [x] 3.1 История `HeaderActions` показывает шапку с меню, «Дублировать» и «Удалить», история `ServiceBlock/Panel/Phone` — панель подключения, открытую шторкой; сняты только их снимки, они лежат в индексе
- [x] 3.2 Телефонные макеты панели подключения перерисованы под шторку, владелец их одобрил
- [x] 3.3 Замер обеих историй на 375 совпал с кадрами макета
- [x] 3.4 Владелец одобрил витрину, слово записано
- [x] 4.1 Описаний прежней раскладки шторки на витрине нет
- [x] 4.2 Страницы шапки асайда, выбора нескольких и панели инструментов называют главное действие в подвале
- [x] 4.3 В составе плана эпика стоит RT-3893, RT-3808 отмечена влитой

## Decisions along the way

- **История панели подключения службы переделывается под шторку** — ответ владельца «Переделать (Recommended)» 03.12.2026 на вопрос после показа картинки. Affected stage of the plan: 3.
- **Проверка шага 2.1 заменена:** `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-aside-header-sheet-actions-look --testNamePattern=SC-UKV-2108 --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1` → `2 passed`
- **Проверка шага 2.2 заменена:** `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --skip-nx-cache --output-style=stream --testFile=rt-aside-header-sheet-actions-look --testNamePattern=SC-UKV-2109 --maxWorkers=2 2>&1 | grep -Eo '[0-9]+ passed' | tail -1` → `3 passed`
- **Причина замены проверок 2.1 и 2.2** — nx не передаёт jest ключ `-t`, и прогоняется весь файл; слово владельца «Заменить (Recommended)» 03.12.2026. Affected stage of the plan: 2.
- **Превышение: `projects/ui-kit-v2/src/showcase/story-window.ts` outgoing 0 → 1** — новый файл витрины подменяет службу брейкпоинтов кита и берёт её тип. Affected stage of the plan: 3.
- **Сверены шапка, подвал и блок службы** — у первой истории тело в кадре другое, чем в витрине: в макете линия стоит под шапкой, в ките под номером брони и бэйджами. Так было до этой задачи, владельцу названо с витриной. Affected stage of the plan: 3.
- **Превышение: `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header.component.ts` outgoing 11 → 12** — шапка берёт новый файл `rt-aside-danger-actions.ts` своей папки. Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-danger-actions.ts` — превышение бюджета: new code files 4 при плане 3** — перенос «Удалить» в отдельное место ронял отрисовку, когда панель дополняла список значков при открытой шторке. Узлы остаются в своём ряду, и это отдельная обязанность со своим файлом; `RtAsideNodePlace` для неё не взят. Осталось у правила раскладки: `docs/specs/ui-kit-v2/aside/sheet-actions/implementation.md`. Affected stage of the plan: 2.
- **Новый сквозной тест не пишется** — ни одно приложение дерева не ставит эти кнопки в шапку панели; слово владельца «Без теста (Recommended)» 03.12.2026. Affected stage of the plan: 2.
- **`projects/ui-kit-v2/src/lib/components/service-block/stories/component/test-service-block-panel-sheet.component.ts` — отказ от имени файла из плана:** обёртка названа `test-rt-service-block-panel-sheet.component.ts` и получила свои шаблон, стили и тест, как соседняя обёртка асайда-шторки. Этого требуют проверки `check:ngdoctor` и `check-reuse`. Affected stage of the plan: 3.
- **Цена:** круг ревью нашёл падение до слияния; перенос переписан за один заход, 438 тестов асайда и меню зелёные.
- **Отменено:** решение разбора «Удалить» слота переносит `RtAsideNodePlace` — заменено перестановкой внутри ряда.

## Sessions

### 2026-12-03

- План прочитали `product-strategist` и `goal-critic`: 5 серьёзных находок внесены в план до одобрения.
- Живая проверка на 375: в шапке «Ещё», «Дублировать», «Удалить» по x 227, 275, 323, порядок фокуса тот же; меню открывается вторым экраном шторки. Замер 66 из 66.
- Первый круг ревью: `qa-engineer`, `goal-critic`, `product-strategist` — серьёзных находок 2 (падение на `@for`, старый текст рабочего места), все находки исправлены.
- Второй круг ревью: серьёзных находок нет. Исправлен порядок двух опасных кнопок после смены списка и старые комментарии. Списана одна: свои кнопки приложения внутри `ngProjectAs` с `@for` — шапка видит только кнопки кита, после выхода из шторки порядок верный.
- После второго круга: 526 тестов асайда, меню, кнопки и выбора из списка зелёные.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/sviatoslavkhutornoy/WebstormProjects/rt-sheet-actions
**Branch:** RT-3893-aside-sheet-header-leftovers

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 1 of 4 — Правила и сценарии
- **Next step:** записать правила и сценарии в спеку раскладки
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3893-aside-sheet-header-leftovers/progress.md`; the plan lies next to it.

### Uncommitted

```
none
```

### Commits over the main branch

```
20e81e5cc docs(rt:ui-kit-v2): превышения бюджета названы в ходе правок шапки (RT-3893)
f0a5dc2ab docs: из архива убраны 3 записи, отстоявшие срок в семь дней (RT-3893)
11126c8c8 fix(rt:ui-kit-v2): «Удалить» остаётся в ряду шапки, тексты о шторках после первого круга ревью (RT-3893)
622e77cd0 feat(rt:ui-kit-v2): витрина показывает шапку шторки с меню и «Удалить», тексты о шторках по новой раскладке (RT-3893)
e754f1de1 fix(rt:ui-kit-v2): меню в шапке асайда-шторки серым кругом, «Удалить» крайняя справа (RT-3893)
f22e3a938 docs(rt:ui-kit-v2): ход правок шапки асайда-шторки (RT-3893)
27f46e5fe docs(rt:ui-kit-v2): разбор и план правок шапки асайда-шторки (RT-3893)
c640d1629 Merge remote-tracking branch 'origin/main' into RT-3746-sheet-actions-layout
b47674aa0 Merge remote-tracking branch 'origin/main' into RT-3746-sheet-actions-layout
d3c462a18 [RT-3808] Истории шторки панели даты и периода: подвал и значки шапки, как у полей (#3885)
0639bc7a0 docs(rt:ui-kit-v2): разбор правил по закрытию RT-3808 рядом с планом эпика (RT-3808)
1c63bdfea docs(rt:ui-kit-v2): папка задачи историй шторки разобрана в запись архива (RT-3808)
a6dd17ca7 docs(rt:ui-kit-v2): входы сверки с макетом сняты с папки задачи, история хранит их в 584ab504a (RT-3808)
ef2a43e93 docs(rt:ui-kit-v2): цена и отменённое в ходе историй шторки (RT-3808)
0c096df45 docs(rt:ui-kit-v2): точка H плана эпика без адресов историй, которые проверка путей читает как файлы (RT-3808)
c86951b8e fix(rt:ui-kit-v2): описание истории времени в шторке после второго круга ревью (RT-3808)
584ab504a fix(rt:ui-kit-v2): тексты и окно снимков историй шторки после первого круга ревью (RT-3808)
e7b7bc36a docs(rt:ui-kit-v2): тексты витрины и план эпика об историях шторки (RT-3808)
b097a309d fix(rt:ui-kit-v2): ящики историй шторки шириной 375, как кадры макета (RT-3808)
85e0dfa4d feat(rt:ui-kit-v2): истории шторки панели даты и периода — подвал как у полей (RT-3808)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
