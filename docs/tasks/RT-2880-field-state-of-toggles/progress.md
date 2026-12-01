# Progress

## Where we stand

- **State:** `этапы-кончились`
- **Stage:** 2 of 2 — оба этапа закрыты
- **Done:** код, тесты, вид одобрен, договорённость влита, два круга ревью
- **Next step:** набор перед отправкой, разбор папки
- **PR:** not open yet

## Steps

- [x] 1.1 Закрепить тестами SC-UKV-2066, 2076 и 2077 прежние запись, тишину при открытии и порядок вызовов у четырёх полей до правки
- [x] 1.2 Вынести чтение состояния контрола из основы полей ввода
- [x] 1.3 Написать основу поля выбора и перевести на неё четыре поля, копии отключения снять
- [x] 1.4 Дать `rt-field` вход `choiceState` и написать тесты SC-UKV-2060…2083
- [x] 2.1 Нарисовать красный вид четырёх полей, тест SC-UKV-2084 и истории витрины: обычный, выбранный, смешанный, карточка, отключённый, две темы
- [x] 2.2 Одобрить вид у владельца и записать его слова
- [x] 2.3 Описать поля и вход в `CONTEXT.md`, в журнале кита и в спеке, влить договорённость

## Decisions along the way

- **Рабочее дерево — эта копия, ветка от ветки эпика `RT-2863-ui-kit-v2-foundations`.** Affected stage of the plan: 1.
- **Прежнее одобрение плана не используется** — оно дано до разбора читателями, план с тех пор другой. Affected stage of the plan: 1.
- **Стили написаны раньше макета** — правило `kit-approval` велит наоборот, это промах исполнителя. Макет нарисован вторым, с теми же числами, и показан владельцу вместе с витриной. Affected stage of the plan: 2.
- **Согласия владельца по киту** — «Одобряю макет» и «если матчится то ок», запись в `approvals.md`. Совпадение 108 из 108 чисел. Места и высоты блоков сошлись, кроме 0,5 px высоты текста в карточке: Figma её округляет. Affected stage of the plan: 2.
- **Превышение: `projects/ui-kit-v2/src/lib/components/field/rt-field.component.ts` вырос на 51 строку вместо 50** — регистрация полей выбора. Affected stage of the plan: 1.
- **Превышение: новых файлов кода 6 вместо 4** — пятый это компонент истории витрины, шестой `projects/ui-kit-v2/src/lib/components/form-control/rt-field-control.bounds.spec.ts` с тестами первого круга: прежний файл тестов стоит у предела в 500 строк. Affected stage of the plan: 2.
- **Пустой обязательный счётчик говорит об ошибке** — находка двух читателей: звёздочка стояла, а ошибки не было ни при каком касании. Молчание осталось только у поднятого до границы числа. Affected stage of the plan: 1.
- **Порог веса поднят: `form-control` 3684 → 5443 байт** — основа полей выбора лежит в той же точке входа. Порог проверки Angular: имя класса 528 → 530, тест 540 → 541, прежние формы 100 → 101, из них три находки у истории витрины. Числа — против главной с 0.56.0. Affected stage of the plan: 2.
- **Списано из первого круга: порядок негодных полей после переноса узла без пересоздания** — пересчёт придёт со следующей правкой состояния, предел назван в спеке. Affected stage of the plan: 1.
- **Списано из первого круга: два дела в `RtFieldControl`** — связь с полем читает контрол той же `registerOnChange`, раздельные классы дали бы два наследования. Affected stage of the plan: 1.
- **Отказ от номеров SC-UKV-2060 и SC-UKV-2061 в `projects/ui-kit-v2/src/lib/components/form-control/rt-field-control.spec.ts`** — их раньше влила в главную RT-3801; мои сценарии переехали на SC-UKV-2087 и SC-UKV-2088. Affected stage of the plan: 1.
- **Превышение: `projects/ui-kit-v2/src/lib/components/radio-button/rt-radio-group.component.ts` вырос на 33 строки вместо 10** — привязка на хосте стирала `aria-invalid` приложения, и знак ставит эффект, возвращающий прежний. Affected stage of the plan: 1.
- **Граница изменена: состояние снимается ещё раз за отрисовкой, а не после создания содержимого** — так виден и валидатор директивы после смены контрола. Точка входа `form-control/index.ts` даёт 5 исходящих связей вместо 6: класс состояния наружу не отдаётся. Affected stage of the plan: 1.
- **Правка вне плана: `tools/verify-ui-kit-v2-docs.cjs` читает входы и у `RtFieldControl`** — вход `disabled` переехал в основу, и сверка страниц витрины приняла его за исчезнувший; снятая строка страницы по-прежнему красная. Affected stage of the plan: 1.
- **Цена** — четыре поля стали общей основой, стартовый набор кита вырос на 1,9 КБ. Affected stage of the plan: 1.
- **Отменено** — обязательность и ошибка всем полям сразу: слово владельца «По входу rt-field». Affected stage of the plan: 1.
- **Превышение: новые файлы истории `projects/ui-kit-v2/src/lib/components/field/stories/component/test-field-choice.component.ts` и `projects/ui-kit-v2/src/lib/components/field/stories/component/test-field-choice.component.html`** — план назвал историю витрины, но не её файлы. Affected stage of the plan: 2.

## Sessions

### 2026-12-01

- Проверено, что задача не сделана и ни одна ветка, PR или карточка её не содержит; эпик шторок её файлов не правит.
- План исправлен: вход `choiceState`, `requiredTrue` у флажка и переключателя, одна основа вместо четырёх копий.
- Живая проверка, витрина `Choice`, ширина 1100: 11 негодных полей красные в обеих темах, поле без входа прежнее, ошибок консоли нет. Отметка флажка убирает ошибку, снятие возвращает. Счётчик: 3 — чисто, 2 — «Не меньше трёх». Выбор радиокнопки ошибку убирает.
- Второе чтение плана, `product-strategist` и `goal-critic`, по 8 находок. Взяты все, кроме двух: звёздочка без подписи и связь текста для программ чтения названы пределами — у поля ввода их тоже нет.

- Снимки затронутых историй: 735 прежних кадров совпали, новый эталон один — `molecules-forms-field--choice.png`.
- Первый круг ревью, три роли. Исправлено: `aria-invalid` приложения на группе радиокнопок, слежение за контролом после исключения, пустой счётчик, валидатор директивы после смены контрола, контрол вне поля не слушается, двенадцать поломок, которых тесты не ловили. Каждая введена заново и теперь ловится.

- Второй круг ревью, три роли, блокирующих находок нет. Исправлено: знак приложения на группе возвращается после ошибки под входом, пустая строка у счётчика, пять уточнений текста. Не взято: знак, который приложение сняло привязкой при негодной группе, вернётся со следующей сменой состояния.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/olgakhutornaya/WebstormProjects/rt-tools
**Branch:** RT-2880-field-state-of-toggles

### Where we stand at the minute of the compaction

- **State:** `этапы-кончились`
- **Stage:** 1 of 2 — Состояние доходит до `rt-field`
- **Next step:** тесты прежнего поведения до правки
- **PR:** not open yet

The progress in full — `docs/tasks/RT-2880-field-state-of-toggles/progress.md`; the plan lies next to it.

### Uncommitted

```
D  docs/specs/ui-kit-v2/proposed/toggle-field-state/implementation.md
M  docs/specs/ui-kit-v2/radio-button/implementation.md
M  docs/specs/ui-kit-v2/radio-button/spec.md
M  docs/specs/ui-kit-v2/signal-forms/implementation.md
M  docs/specs/ui-kit-v2/spec.md
A  docs/specs/ui-kit-v2/toggle-field-state/implementation.md
R  docs/specs/ui-kit-v2/proposed/toggle-field-state/scenarios.md -> docs/specs/ui-kit-v2/toggle-field-state/scenarios.md
R  docs/specs/ui-kit-v2/proposed/toggle-field-state/spec.md -> docs/specs/ui-kit-v2/toggle-field-state/spec.md
A  docs/tasks/RT-2880-field-state-of-toggles/approvals.md
M  docs/tasks/RT-2880-field-state-of-toggles/progress.md
```

### Commits over the main branch

```
4142d341a feat(rt:ui-kit-v2): поле по входу choiceState показывает ошибку флажка, переключателя, счётчика и радиокнопки (RT-2880)
6449922f8 docs(rt:ui-kit-v2): разбор, договорённость и план ошибки полей выбора (RT-2880)
f4ca82e06 docs(rt:ui-kit-v2): объявлен эпик общих основ второго кита (RT-2863)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
