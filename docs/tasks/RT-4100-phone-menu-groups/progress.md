# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `этапы-кончились`
- **Stage:** 3 of 3 — The texts, the showcase and the live check
- **Done:** code, specs and stories; match 92 of 92; the showcase approved («Одобряю витрину»)
- **Next step:** the review round over the branch diff
- **PR:** not open yet

## Steps

- `[x]` done · `[>]` going on right now · `[ ]` not begun

- [x] 1.1 Draw the opened section of the phone menu at the width 375 with two groups whose titles carry the icon, with the numbers of the group title and the group gap of the mobile menu, in the Figma file of the second kit, measure it and record the owner's approval with the frame link in the approvals of the task
- [x] 2.1 Write the specs SC-UKV-2255 and SC-UKV-2256: a group title draws the group icon and the label, a group without an icon draws the label alone, each group is its own node; the menu opens on the first current section with a panel and marks its current link, «Назад» is the first row of an opened section and returns to the sections, a new `Set` with the same current section after «Назад» keeps the sections, a new current section opens it, two current sections with a panel open the first, a current section without a panel and no current section open the sections
- [x] 2.2 Let `RtPagePhoneMenuComponent` start the opened section from the id of the current section with a panel, wrap each group in its node and draw the group icon in the title with the look of the frame
- [x] 2.3 Write the specs SC-UKV-2257: a group title of the panel of the rail draws the group icon and the label, a group without an icon draws the label alone
- [x] 2.4 Let the panel of the rail draw the group icon in the title with the look of the frame
- [x] 3.1 Write SC-UKV-2255…SC-UKV-2257 and the rules into the spec of the vertical header, bind them in its implementation table and say in `CONTEXT.md` of the header that the phone menu opens on the current section with focus on «Назад» and the group titles of the vertical menu carry the icon
- [x] 3.2 Give «Брони» of the story data a second group with new exact routes, every group of «Брони» and «Финансы» an icon, let `PhoneMenu` and `PhoneMenuDisabled` reach the sections through «Назад» and `PhoneMenuNested` show the section the current page opens, with no play pressing the row «Брони»
- [x] 3.3 Measure `PhoneMenuNested` at the width 375 and `PanelOpen` against the frames, retake the ten snapshots of the phone menu and the panel, show the stories to the owner and record the match and the showcase approval
- [x] 3.4 Record the burger of `PhoneMenuNested` in Safari on the iPhone simulator and write a line «кадры меню: …» naming the opened section «Брони», the file of the recording and its times into the progress

## Decisions along the way

- **The minor findings of the plan reading are kept in the work, not in the plan** — qa, strategist and
  critic named them with no blocker: the stories press `phone-menu-back`, the new routes of the second
  group of «Брони» are exact and no prefix of another, a test that «Назад» is the first row of an opened
  section, `node tools/check-specs.mjs` run at stage 3, and the PR names that the application gives its
  groups an `icon`. Affected stages: 2, 3.
- **The revised plan's readings left minor findings, kept in the work** — the rail's `__group-label`
  truncates too and both titles keep a fixed height, so a long label never runs over the first item (qa,
  serious); step 3.3 measures the full height of the phone column and the colour, size and weight of a
  title and of a row in both menus (critic); a scenario that «Назад» is the first row (strategist). Step
  1.1 keeps its first wording: the approved frame sets the look, and the Decision names it. Affected
  stages: 2, 3.
- **Превышение:** `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.ts` 100 → 107 строк — «Назад» ставит фокус на строку раздела, из которого вышли (находка qa первого круга: иначе фокус падал на страницу за затемнением), и ищет её сравнением `dataset` без сборки селектора из id (находка второго круга). Affected stage: 3.
- **Цена:** превышение `rt-page-phone-menu.component.ts` на 7 строк; два круга ревью и четыре запуска
  набора перед отправкой; десять эталонов витрины пересняты, четыре из них дважды из-за фокуса после
  «Назад».
- **Отменено:** вид разделов аккордеоном в меню телефона — владелец снял его словами «11а это
  опцианальная вьюха? ее верни как было тогда»; формулировка «панель и меню рисуют название
  одинаково» сужена до цвета, размера и веса, высоты 32 и 28 по кадрам.
- **`docs/plans/phone-review-fixes-findings.md` — отказ от правки после плана:** находки разбора правил
  RT-4099 записаны коммитом разбора e2b56ed91 до плана; после плана файл не менялся.
- **Второй круг ревью** — исправлено: строка раздела после «Назад» ищется сравнением `dataset`, а не селектором из id; витрина снимает фокус после своего нажатия «Назад», кадры `PhoneMenu` и `PhoneMenuDisabled` снова без кольца, как одобрено; тест фокуса убирает узел в `finally`; правило спецификации перенесено по ширине.
- **Первый круг ревью** — исправлено: фокус после «Назад», `role="group"` у группы меню телефона, значки групп через `glyph` вместо устаревшего `icon` в витрине и тестах, правило о названии группы сужено до цвета, размера и веса с высотами 32 и 28 по кадрам, в одобрения добавлены все четыре кадра макета. Списано: две строки привязки одного правила — проверка шага 3.1 считает строки по сценарию; маршруты второй группы не точные — ни один маршрут не префикс другого; рамка фокуса на «Назад» при касании — фокус на первой строке окна был и до задачи (SC-UKV-1202); подсказка `title` на каждом названии — так же, как у строк. Кадр 7717:13866 в сверке — компонент «Панель раздела / 1», из которого собран кадр 7628:892. Запись живой проверки временная, её файл передан владельцу и назван в PR.

## Sessions

### 11.12.2026

- RT-4099 handed over (PR #4166), RT-4100 taken: grill with two answers of the owner, plan read by three
  roles twice, approved.
- Stages 2 and 3: phone menu spec 16 passed, rail spec 14 passed; match with frames 9224:15744 and
  7717:13866 — 92 of 92 numbers; ten references retaken through the image gate, only the planned ten
  changed. Live check in Safari on the iPhone 18 Pro simulator:
- кадры меню: «Брони» открыт с группами «Заезды» и «Оплата» на 0:05, «Назад» к разделам на 0:10, файл
  `/private/tmp/claude-501/s/057979797499/scratchpad/rec/phone-menu-4100.mov`, 14 с, начало 10:30:02.
