# Progress

## Where we stand

- **State:** `этап-идёт`
- **Stage:** 2 of 4 — Код
- **Done:** задача RT-3933 заведена, ветка взята, план одобрен владельцем, макет одобрен владельцем
- **Next step:** записать одобрение макета и перейти к коду
- **PR:** not open yet

## Steps

- [x] 1.1 Получить одобрение макета кита
- [x] 2.1 Добавить заглушке вид ошибки
- [x] 2.2 Поправить виджет: слот проверки, сбой первого письма, заглушка ошибки, окно во весь экран уже 1080, колонка 560, подписи
- [x] 2.3 Поставить пустую ленту и ошибку `rt-chat` на заглушку кита
- [x] 2.4 Поставить ошибку списка разговоров на вид ошибки
- [x] 2.5 Добавить рабочему столу вход фона и плоские карточки уже 768
- [>] 2.6 Поставить точку непрочитанного у кнопки меню рейки
- [ ] 2.7 Поставить точку непрочитанного у кнопки меню шапки
- [ ] 2.8 Пройти линтер и типы кита
- [ ] 2.9 Переписать порог веса кита
- [ ] 3.1 Показать новые состояния в витрине на 1440, 768 и 375: виджет, чат, список, заглушка, рабочий стол, шапка
- [ ] 3.2 Повторить тексты брифа в подписях и историях
- [ ] 3.3 Завести свойство колонки 560 в стилях виджета
- [ ] 3.4 Снять числа витрины всего блока и сравнить с макетом
- [ ] 3.5 Получить одобрение витрины
- [ ] 4.1 Записать новые входы и состояния в описание виджета и его сценарии
- [ ] 4.2 Записать вид ошибки заглушки, фон рабочего стола и точку меню в описания компонентов
- [ ] 4.3 Сверить описания с кодом

## Decisions along the way

## Sessions

### 2026-12-04

- Бриф прочитан, макет проверен: все пятнадцать пунктов в файле vyV42sJXccfKNG8yFSCpSL нарисованы.
- Копия получила имя `rt-chat-widget-fixes` и строку назначения по требованию блокирующей проверки.
- Разбор промаха «гард окна одобрения судит основную копию» отправлен в приёмник: `agent-kit propose` ответил «разборы → 2026-12, запись дописана».
- Три роли прочли план; проверки 2.8, 2.9, 3.2 и 4.3 исправлены до одобрения, потому что `plan-red` нашёл их зелёными до работы. Владелец одобрил макет и план, `plan-red` записал отметку для отпечатка 03a98cefd259.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/eyhenij/WebstormProjects/rt-tools/.claude/worktrees/magical-kirch-a49023
**Branch:** RT-3933-chat-widget-fixes

### Where we stand at the minute of the compaction

- **State:** `этап-идёт`
- **Stage:** 2 of 4 — Код
- **Next step:** записать одобрение макета и перейти к коду
- **PR:** not open yet

The progress in full — `docs/tasks/RT-3933-chat-widget-fixes/progress.md`; the plan lies next to it.

### Uncommitted

```
 M rt-workspace.component.scss
 M rt-workspace.component.spec.ts
 M rt-workspace.component.ts
 M rt-workspace.model.ts
```

### Commits over the main branch

```
1c3c272e3 feat(rt:ui-kit-v2): заглушки ошибок чата, списка и виджета, сбой первого письма и окно во весь экран уже 1080 (RT-3933)
8cfa4c598 feat(rt:ui-kit-v2): вид ошибки у заглушки rt-empty-state (RT-3933)
ca538ce46 docs(rt:ui-kit-v2): одобрение макета и ход работы правок виджета чата (RT-3933)
08030dfe7 docs(rt:ui-kit-v2): план правок виджета чата, заглушек ошибок, рабочего стола и шапки (RT-3933)
e01e9be37 docs(rt:ui-kit-v2): уточнение задачи правок виджета чата по макету (RT-3933)
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
