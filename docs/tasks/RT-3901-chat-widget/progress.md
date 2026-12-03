# Progress

## Where we stand

- **State:** `этап-идёт`
- **Stage:** 3 of 4 — Витрина и совпадение
- **Done:** этапы 1 и 2. Компонент `rt-chat-widget` в `rich-editor`, 15 подписей кита, 16 тестов
  зелёные, линтер и типы кита зелёные.
- **Next step:** шаг 3.1 — истории витрины по правилу `rt-tools-storybook` (обёртка `TestRt*`,
  `Playground`, `States`, ширины 1440, 768, 375), затем числа витрины против макета (шаг 3.2) и окно
  владельцу (3.3).
- **PR:** not open yet

## Steps

- [x] 1.1 Связать точку «Rail Item» и строки меню телефона со свойством «Indicator»
- [x] 1.2 Нарисовать набор «Chat Widget» со всеми состояниями на двух раскладках
- [x] 1.3 Получить одобрение макета
- [x] 2.1 Написать логику формы и быстрого вопроса с тестами
- [x] 2.2 Написать компонент виджета, подписи кита и вход в `rich-editor`
- [x] 2.3 Пройти линтер и типы кита
- [x] 3.1 Показать все состояния в витрине на 1440, 768 и 375
- [>] 3.2 Снять числа витрины всего блока на трёх ширинах и сравнить с макетом: ключи с приставкой
- [ ] 3.3 Получить одобрение витрины
- [ ] 4.1 Влить PR в main
- [ ] 4.2 Выпустить кит версией minor запуском `gh workflow run publish-ui-kit-v2.yml -f version=minor`
- [ ] 4.3 Опубликовать библиотеку Figma; где вызов её не делает — кнопку жмёт владелец, и его ответ

## Decisions along the way

- **Знак кнопки вызова 24 вместо 32 у Icon Button xl** — кит сам задумал уменьшенный знак для
  плавающей кнопки чата (`iconSize` у `rt-icon-button`). В Figma размер вложенного знака в экземпляре
  не переопределяется, поэтому кнопка внутри «Chat Widget / Launcher» отвязана от Icon Button с
  сохранением переменных цвета, размера и скругления. Affected stage of the plan: 1.
- **Состояния формы с проверкой показаны прокрученными к низу** — форма длиннее окна 600, и слот
  проверки иначе уходит за край. Affected stage of the plan: 1.
- **У подписи загрузки в Button/Filled нет связи со свойством Label** — текст «Отправить» задан в
  экземпляре напрямую; правка набора Button вне этой задачи. Affected stage of the plan: 1.

## Sessions

### 2026-12-03

- Задача RT-3901 заведена, ветка `RT-3901-chat-widget` от главной, копия названа `rt-chat-widget`.
- План прочитан `product-strategist` и `goal-critic` дважды; находки первого круга закрыты правкой плана.
- Figma: «Rail Item» — `Indicator#8953:0`, строка меню телефона — `Indicator#8953:6`; страница
  «Chat Widget» — шапка, кнопка вызова, тело формы (4), переписки (4), сбоя загрузки, набор «Chat Widget»
  (20 вариантов, ключ `e739e87d44086c94c309dc5b4c7cfba4f300bdf2`); кадры 1440, 768, 375 на странице
  «RT-3901 Виджет чата».

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools/.claude/worktrees/chat-widget-0ee711
**Branch:** RT-3901-chat-widget

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 3 of 4 — Витрина и совпадение
- **Next step:** шаг 3.1 — истории витрины по правилу `rt-tools-storybook` (обёртка `TestRt*`,
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3901-chat-widget/progress.md`; the plan lies next to it.

### Uncommitted

```
?? ../../chat-widget/stories/
```

### Commits over the main branch

```
adbf62e73 feat(rt:ui-kit-v2): виджет чата поддержки rt-chat-widget (RT-3901)
83f465c1c docs(rt:ui-kit-v2): выгрузки макета, одобрение макета и ход работы (RT-3901)
da3b92285 docs(rt:ui-kit-v2): план, договорённость и макет виджета чата поддержки (RT-3901)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
