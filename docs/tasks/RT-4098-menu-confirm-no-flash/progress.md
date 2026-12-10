# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этапы-кончились`
- **Stage:** all three done
- **Done:** stages 1–3, the live recordings with their frame numbers
- **Next step:** close the stages (kit weight, quick checks, affected tests), review round 1
- **PR:** not open yet

## Steps

The steps of the plan, all of them, with a mark each. Rewritten by every turn that moves the work.

- `[x]` done · `[>]` going on right now · `[ ]` not begun

- [x] 1.1 Rewrite the SC-UKV-1747 specs of the sheet, each titled by «шторка уезжает» or its case: the sheet
  slides out as the window opens and stays while the code has not come, «Подтвердить» gives the
  choice once after the sheet left, «Отмена» gives nothing and leaves no sheet, the focus goes to
  the menu button after the answer, the menu opened again before the answer slides the sheet back
- [x] 1.2 Add `rtHoldPopoverSheet` to the sheet helper, let the item announce its waiting when the window
  opens and the menu close on it and hold the sheet by the helper; drop the class
  `rt-menu__sheet--held`
- [x] 1.3 Bring the order of the waiting in the lazy specs to the window opening: an item destroyed before
  its code came says nothing to the menu
- [x] 2.1 Write the specs SC-UKV-2243: an item with a question asks for the code when drawn, a disabled one
  and one without a question do not; a failed early load reports nothing and the tap reports once
- [x] 2.2 Let `RtMenuItemComponent` ask for the code when it carries a question and is not disabled
- [x] 3.1 Write SC-UKV-1747 anew and SC-UKV-2243 into the scenarios of the popover sheet and the sentence
  about the leaving sheet into its spec
- [x] 3.2 Record the tap in the story «MenuSheet / Sheet» in Safari on the iPhone simulator, without a
  delay and with the code delayed 1.5 s and the tap right after the sheet opened, and write a line
  «кадры нажатия: …» with the frame numbers for each into the progress

## Decisions along the way

- **Нажатие до прихода кода окна оставляет шторку до окна** — вариант плана по умолчанию, владелец
  одобрил план с ним: «Одобряю план RT-4098». Значок ожидания на пункте — новый вид, в эту задачу не
  входит. Affected stage of the plan: 1.
- **Чтение плана ролями засчитано движку скриптом** — движок читает ответ роли только из записи
  SubagentHandback, а роли кончают ход текстом; `plan-handback.mjs` переносит их собственные ответы,
  своего текста не пишет. По слову владельца «проставляй отметку сам». Affected stage of the plan: нет.
- **`openedChange` в приложениях никто не слушает** — в `apps/` и `libs/` подписок нет; в ките одна,
  `projects/ui-kit-v2/src/lib/components/data-table/rt-data-table.component.html`, она названа в плане.
  Affected stage of the plan: 1.

- **Файл добавлен:** `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item-confirm-lazy-failure.spec.ts` —
  сбой загрузки кода окна проверяется только здесь, под заглушкой модуля окна: случай SC-UKV-2243 «сбой
  ранней загрузки молчит, нажатие называет его один раз» и новое правило «окно не встало — меню
  ожидания не объявляется». Affected stage of the plan: 2.
- **Файл добавлен:** `tools/kit-weight-threshold.json` — вес кита при старте вырос на 213 байт
  (помощник шторки в части popover, ранняя загрузка кода окна в части menu), порог переписан
  `check:kit-weight -- --write`. Affected stage of the plan: нет.
- **Превышение связей:** `projects/ui-kit-v2/src/lib/components/menu/rt-menu-sheet.spec.ts` outgoing 8 → 9 —
  спек «ждёт, пока придёт код» сбрасывает уже загруженный код окна через `forgetConfirmDialogCode` из
  `rt-menu-confirm.code.ts`: без сброса код, загруженный соседним спеком, приходит сразу, и случай
  нажатия до прихода кода не проверяется. Affected stage of the plan: 1.
- **Цена:** сверх плана — три чтения плана ролями до одобрения; ответы ролей записаны для движка
  скриптом, потому что движок не видит ответов ролей; запись с задержкой 1,5 с не вышла и повторена с
  20 с; второй круг ревью и две сверки итога с планом из-за файлов вне следа.
- **Отменено:** класс `rt-menu__sheet--held` — шторка больше не прячется стилем, а уезжает своим
  закрытием; задержка 1,5 с в записи заменена на 20 с.
- **Задержка кода окна в записи — 20 с вместо 1,5 с** — между вызовами инструмента симулятора проходит
  около 10 с, и за 1,5 с нажатие не успевает раньше кода: первая попытка нажала после прихода кода.
  Прокси задерживал только кусок `rt-menu-confirm-dialog`, остальной код страницы шёл без задержки;
  поведение то же, ожидание длиннее. Affected stage of the plan: 3.
- **Файл добавлен:** `docs/specs/ui-kit-v2/popover-sheet-lazy/spec.md` — правило «код окна пункта меню
  просится, когда пункт нарисован» стоит в подобласти ленивой загрузки: `scenarios.md` шторки уже на
  пределе в 500 строк. Affected stage of the plan: 3.
- **Файл добавлен:** `docs/specs/ui-kit-v2/popover-sheet-lazy/scenarios.md` — сценарий SC-UKV-2243 той же
  подобласти. Affected stage of the plan: 3.
- **Файл добавлен:** `docs/specs/ui-kit-v2/popover-sheet-lazy/implementation.md` — привязка нового
  правила к конструктору `RtMenuItemComponent`, где эффект зовёт `loadConfirmDialog`. Affected stage
  of the plan: 3.
- **Файл добавлен:** `docs/plans/phone-review-fixes-findings.md` — находки разбора правил после RT-4097,
  записаны рядом с планом эпика по правилу разбора правил до плана этой задачи; к меню не относятся.
  Affected stage of the plan: нет.
- **Файл добавлен:** `docs/specs/ui-kit-v2/popover-sheet/implementation.md` — привязка правила об уходе
  шторки к `onConfirm` и `rtHoldPopoverSheet`. Affected stage of the plan: 3.

## Sessions

### 2026-12-10

- Разбор, план, три чтения плана ролями (qa-engineer, goal-critic, product-strategist), одобрение плана.
- Воспроизведение: Safari на симуляторе iPhone 18 Pro, кусок кода окна задержан прокси на 1,5 с —
  шторка стоит около 1,5 с без изменений, затем окно над ней.
- Живая проверка после правки, Safari на симуляторе iPhone 18 Pro, история «MenuSheet / Sheet», запись
  `simctl recordVideo`. Запись пишет кадр на каждое изменение экрана, с переменным шагом; метки ниже —
  время кадров по `ffprobe`, номер кадра — метка × 30 с округлением:
  - кадры нажатия: без задержки — нажатие 42, окно 47, первый кадр без шторки 48; шторка уезжает
    вместе с появлением окна, пустого экрана между ними нет.
  - кадры нажатия: код окна задержан — нажатие 208, шторка с подсвеченным пунктом стоит до 704, окно
    705, первый кадр без шторки 708; пустого экрана и мелькания нет.
  - движение шторки по меткам записи: без задержки 1,55 с — первый кадр проявляющегося окна, шторка
    ещё на месте; она съезжает на 1,57 и 1,58 с, край виден на 1,60 с, нет её с 1,61 с; с задержкой
    окно — 23,51 с, шторка съезжает с 23,52 по 23,58 с, нет её с 23,59 с. Неподвижная шторка под
    окном держится не дольше одного кадра записи, в первом кадре окна.

## Handover of the session

Put together by a hook before the compaction of the context (auto).

**Working tree:** /Users/sviatoslavkhutornoy/WebstormProjects/rt-tools
**Branch:** RT-4098-menu-confirm-no-flash

### Where we stand at the minute of the compaction

Superseded: the section «Where we stand» above holds the current state; this snapshot is older.

The progress in full — `docs/tasks/RT-4098-menu-confirm-no-flash/progress.md`; the plan lies next to it.

### Uncommitted

```
 M docs/tasks/RT-4098-menu-confirm-no-flash/progress.md
```

### Commits over the main branch

```
9acca9a1c docs(rt:ui-kit-v2): шторка меню уходит с окном подтверждения, код окна — с меню, SC-UKV-1747 и SC-UKV-2243 (RT-4098)
910e4cdc6 fix(rt:ui-kit-v2): пункт меню с вопросом просит код окна подтверждения, когда нарисован (RT-4098)
6305c94f7 test(rt:ui-kit-v2): пункт меню с вопросом просит код окна, когда нарисован — SC-UKV-2243 (RT-4098)
7c2b91bb0 test(rt:ui-kit-v2): ожидание пункта меню объявляется с окном, снесённый до кода пункт молчит (RT-4098)
3b255ece2 fix(rt:ui-kit-v2): шторка меню уезжает, когда встаёт окно подтверждения (RT-4098)
b5fce036d test(rt:ui-kit-v2): шторка меню уезжает, когда встаёт окно подтверждения — SC-UKV-1747 (RT-4098)
5764b0ae7 docs(rt:ui-kit-v2): ход работы RT-4098 — план одобрен, первый этап начат (RT-4098)
389eed825 docs(rt:ui-kit-v2): план RT-4098 после второго чтения ролями — граница признака, нажатие до прихода кода (RT-4098)
f5ca2d566 docs(rt:ui-kit-v2): план RT-4098 после чтения ролями — шторка уходит, когда встаёт окно (RT-4098)
de2f8bc2b docs(rt:ui-kit-v2): план RT-4098 — шторка меню уходит на нажатие пункта с подтверждением, код окна грузится с меню (RT-4098)
… and 40 more
```

Written by a hook before the compaction of the context. Everything standing here is checked
against the tree: a handover retells what was written and describes the minute it was put together.
