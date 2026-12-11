# The field sheets of the kit

**Status:** in force · **Revision:** 28 November 2026 · **Scenario prefix:** `SC-UKV`
**Depends on:** the header of a sheet (`../sheet-header-cards/spec.md`), the more of a sheet
behind «⋮» (`../sheet-more/spec.md`), the panel of choice in the bottom sheet
(`../popover-sheet/spec.md`), the colour palette (`../color-palette/spec.md`), the page filters
(`../page-header-vertical/spec.md`)
**Laws:** `frontend-application`, `verifiability`, `reuse-first`
**Procedures:** none

A subdomain of the second kit's spec, written by task RT-3748 of epic RT-3746, point C of the plan
of the epic. Its rules stand apart from the header of a sheet: the scenarios of that subdomain stand
near the file limit and take no more.

## Why

Task RT-3747 gave the sheet of the kit a place for its main action at the full width of the footer,
an info line above it and icon buttons in the header. The field sheets of the kit stood the old
way: the apply button was a small filled button on the right of the header, the chosen period and
the count of chosen values lay in the footer of the panel, and the reset was a button with a
label. The select, the autocomplete, the filter of a table column and the colour picker had no
apply button at all, and the choice of several values wrote on every press, so on a phone one
stray tap changed the form.

The owner's words, 27 November 2026: «кнопки действия типа "Сохранить" или "Применить" показывать в
футере на всю ширину (если была доп инфа в футере типа диапазон выбранных дат показываем на прежнем
месте но посередине над кнопкой действия), а кнопки доп действий показывать в шапке в стиле кнопки
крестика закрытия»; «"Применить" нужна в шторках выбора значения (Select, автодополнение,
динамический выбор, дата и остальные поля)»; «В дейтпикере без выбора и с выбором одинаковая высота,
шторка не должна прыгать в зависимости от выбора». The colour picker was added by «Добавить в
RT-3748».

## Terminology

| Term                   | What it is                                                                         |
| ---------------------- | ---------------------------------------------------------------------------------- |
| a field sheet          | the sheet a field of the kit opens on a phone to pick a value                      |
| a menu sheet           | the sheet of a menu whose item does an action at once: actions, navigation, tabs   |
| a mark                 | what a tap or a key set in a field sheet and the field has not received yet        |
| the main action        | the apply or done button of a sheet, in the place of the main action of the footer |
| the info line          | the muted line above the main action, in its centre                                |
| a second-screen filter | a page filter the application declares to stand on the second screen behind «⋮»    |

«A second-screen filter», not «a further filter»: «Ещё отборы» already names the button of the
filters that did not fit the row of a wide screen. The place of the main action, the info line and
an icon button of the header are those of the subdomain `sheet-header-cards`; «⋮» and the second
screen are those of the subdomain `sheet-more`.

### What it is called in the interface

| In the spec       | On the screen (the showcase and the admin, Russian)                       |
| ----------------- | ------------------------------------------------------------------------- |
| the main action   | «Применить»; «Готово» for a time and a choice of several values           |
| the info line     | the period, date, a time, «Выбрано: N», «Дата не выбрана», the app's line |
| the reset         | an icon button of the header named «Сбросить»                             |
| the question      | the title, the message and the answers of the question before closing     |
| the second screen | the title «Ещё»                                                           |

## Rules

### The places

- **Every field sheet puts its main action in the place of the main action, at the full width of
  the footer.** The field sheets are those of a period, a date, a date with time, a time, a choice
  of several values in both its looks, the dynamic selector, the select, the autocomplete, the
  comparison kinds of a table column filter, the custom colour of the colour palette and the page
  filters. A time and a choice of several values say «Готово», the dynamic selector says the apply
  label the application gives it, else «Применить», the rest say «Применить». No field sheet keeps a
  filled button on the right of its header, and the footer of the panel inside the sheet keeps no
  apply, done or reset button.
- **The info line of a field sheet always stands above the main action, in its centre.** The period
  shows the chosen period, or the prompt to pick its start or its end; the date with time shows the
  chosen date and time; the time shows the time on its drum; the date without time shows the
  marked day or «Дата не выбрана»; the page filters show the line the application gives, «Найдено:
  12» on the mockup, and no line without it; the choice
  of several values in the list look and the dynamic selector picking several values show
  «Выбрано: N», «Выбрано: 0» included. A change of the line is announced to a screen reader
  politely. What the footer of the panel showed moves there and is not shown twice. The other field
  sheets have no info line. The date without time draws its line in the panel, above «Сегодня»,
  and «Сегодня» stands above the main action (the owner's word on the mockup, 10 December 2026).
- **«Выбрано: N» counts the marks of the open sheet.** The choice of several values counts the
  marked options, disabled ones included, and not a value outside the options; the dynamic selector
  counts the rows marked in this sheet, not the records the field already holds.
- **The date without time keeps one height.** The sheet is the same height with no day marked and
  with a day marked.
- **«Сегодня» of a date and «Сейчас» of a time stay in the panel, above the footer.** «Сегодня» marks
  today the same as a tap on the day, «Сейчас» marks the current time; neither writes the field.
  In the sheet the panel draws no line above them: the one line at the bottom is the line of the
  sheet footer (the owner's word, 28 November 2026).
- **The reset of a field sheet is an icon button of its header named «Сбросить».** The period, the
  choice of several values in the list look and the page filters carry it; it keeps the sheet open
  and stands with the icon buttons of the header, with «⋮» on its left. The reset of the period and
  of the choice of several values takes the marks off: the main action is then on and writes an
  empty value. The reset of the page filters reports to the application as before.
- **The choice of several values in the toggles look has only «Готово».** It has no info line and no
  reset, and its rows stay switches: the look is the application's choice by an input. Its switches
  mark until «Готово» the same as the list look.
- **A choice of one value marks its card with a radio button, a choice of several values with a
  checkbox.** The comparison kinds of a column filter are radio buttons; the dynamic selector
  picking several values uses checkboxes, picking one value radio buttons. The owner's word to the
  frames: «Где одиночный выбор то радиобатон если множественный то чекбокс».
- **The dynamic selector keeps its navigation link in the panel.** It moves neither to the footer
  nor to the header.
- **The footer with the main action stands above the screen keyboard, and the sheet rises almost to
  the full height.** It holds for every field sheet with a search or a text field; the owner's word
  «Макеты с открытой клавиатурой тлф ботомшит сдвигается вверх почти на всю высоту доступную».

### The mark

- **In a field sheet a tap, Enter and Space on a row only mark.** It holds for the select, the
  autocomplete, the comparison kinds of a column filter, the colour picker, the choice of several
  values, the dynamic selector and the date without time. Enter in the search of the sheet marks
  the highlighted option. The sheet stays open, the field and the form keep their value, and the
  main action writes the mark into the field and closes the sheet.
- **A select given the input of a tap that applies writes on a tap and closes the sheet.** Its
  sheet has no main action and asks no question. The language choice of the entry page sets it.
- **The sheet opens with the value of the field marked.** A value outside the options marks
  nothing. A value written into the field from outside while the sheet is open replaces the mark.
- **The mark lives until the sheet closes.** Every close drops a mark not applied. A close the
  application or the form asks for — the field disabled, the sheet taken away — drops it without
  the question. The text of the autocomplete after a close without applying returns to the label
  of the value of the field.
- **A mark survives a search and a new page of the list; a mark whose option left the list is
  taken off.** With no options and no value the main action is not drawn. The main action of the
  autocomplete is off while its hints load or an error is shown.
- **The main action of a field sheet is on as soon as anything is marked.** The value the field
  holds at the opening counts as marked. The colour picker keeps its own condition: off until the
  picked colour differs from the current one. The dynamic selector is off while its list is
  loading.
- **The main action with a mark equal to the value closes without a change.** The field reports no
  change of value; only a mark written by the main action or by the apply answer changes the value
  and makes the field dirty. Any close of the sheet makes the field touched.
- **A repeated press of the main action while the sheet slides out writes nothing more.**
- **A field sheet asks before it closes with a mark not applied.** The close button, the backdrop, a
  swipe and Escape all ask, with the three answers of the question of the subdomain
  `sheet-header-cards`: «apply» writes the mark and closes, «do not apply» closes and leaves the
  value of the field, «cancel» keeps the sheet open. With no mark other than the value the sheet
  closes at once. For the colour picker on a phone this replaces the rule that Escape and a press
  outside close it without a change.
- **The sheet of the custom colour has no «Отмена».** The close button cancels and asks first.
- **The behaviour follows where the panel opened, not the width of the screen.** A panel opened next
  to its field — on a wide screen or with the sheet switched off — keeps the behaviour it had: a
  click on an option, a hint or a comparison kind writes it and closes, the date without time is
  chosen by a click on a day, the choice of several values writes on every press, the colour picker
  keeps «Отмена» and «Применить» under its area. The place is taken at the opening, and the window
  crossing the threshold while the panel is open changes nothing.

### The panel of choice and the second screen

- **The panel of choice in the sheet carries the main action, the info line and the more template
  the part that opens it gives.** The select, the autocomplete, the choice of several values, the
  dynamic selector, the column filter and the colour palette give them through it. The main action
  comes by an input of its own; the action input that put a button on the right of the header stays
  the place of the icon buttons of the header.
- **A header template of the application gets the request to reset, and a footer template of the
  application stands together with the main action.** The header template draws the reset itself
  by that request; the footer template replaces the nodes of the footer, never the info line and
  the main action.
- **A field of the kit puts no «⋮» by itself, except the page filters.** A more template the
  application gives to a field opened through the panel of choice reaches its sheet, and the sheet
  then shows «⋮» and the second screen by the rules of the subdomain `sheet-more`. The application
  gives it by the input of the field named under «Screens and states».
- **Escape on the second screen returns to the first screen under the overlay of the panel of choice
  as well.** On the first screen Escape asks or closes as before.

### The page filters

- **A second-screen filter stands on the second screen of the filters sheet, behind «⋮».** «⋮»
  stands on the left of the reset; the other filters and the search stay on the first screen; with
  no second-screen filter the sheet has no «⋮». Wider than a phone a second-screen filter is an
  ordinary filter. The application declares it by the input of the filter named under «Screens and
  states».
- **A field changed on the second screen of the filters sheet counts the same as one on the first.**
  The question before closing asks about it, the reset reports it to the application, and
  «Применить» on the first screen applies it.
- **A field inside the filters sheet applies into the filter by its own main action, and
  «Применить» of the filters applies the filters.** The sheet of the field stands over the filters
  sheet, and Escape closes the upper sheet only.

### Menus and labels

- **Menu sheets do not change.** The actions menu, the menu of the tabs, the menus of the page
  header, the profile menu, the quick menu and the split button get no main action and no info
  line: a tap on an item does its action and closes the sheet.
- **The admin's Russian labels carry every label the field sheets show.** «Применить», «Готово»,
  «Сбросить», «Выбрано: N», «Дата не выбрана», the title, the message and the answers of the
  question before closing, and «Ещё». Without them the admin shows them in English on a Russian
  screen.

## What is out of scope

- The look of the fields and their panels next to the trigger.
- The screen of the question before closing; the phone threshold of 480 points and the setting
  that switches the sheet off.
- The side panel opened as a sheet: task RT-3749.
- The filters panel of a thread list and the filters of a toolbar behind a button: a separate task
  of the epic, by the owner's answer «Нет, отдельной задачей».
- The tree selectors and the toggle choice: the request does not name them.
- A more template for the date fields, which draw their sheet themselves rather than through the
  panel of choice: the request does not ask for it.

## Contract

Not applicable: no procedures. The inputs the parts give one another are listed under «Screens and
states».

### Refusal codes

Not applicable.

## Data

Not applicable.

## Screens and states

| Field sheet             | Main action            | Info line                    | Header icons                           |
| ----------------------- | ---------------------- | ---------------------------- | -------------------------------------- |
| period                  | «Применить»            | the period or the prompt     | reset                                  |
| date without time       | «Применить», off empty | the day or «Дата не выбрана» | none                                   |
| date with time          | «Применить»            | the date and the time        | none                                   |
| time                    | «Готово»               | the time on the drum         | none                                   |
| several values, list    | «Готово»               | «Выбрано: N»                 | reset                                  |
| several values, toggles | «Готово»               | none                         | none                                   |
| dynamic selector, many  | the app's label        | «Выбрано: N»                 | none                                   |
| dynamic selector, one   | the app's label        | none                         | none                                   |
| select, autocomplete    | «Применить»            | none                         | none                                   |
| select, a tap applies   | none                   | none                         | none                                   |
| column filter kinds     | «Применить»            | none                         | none                                   |
| custom colour           | «Применить»            | none                         | none                                   |
| page filters            | «Применить»            | the application's line       | «⋮» with a second-screen filter, reset |

Every field sheet has the close button on the left of its header and the title in its centre, as
the subdomain `sheet-header-cards` says. A list with no options and a field with no value: no main
action. The autocomplete loading its hints or showing an error: the main action off. A choice stands
as cards by default; with `sheetCards` off the column filter and the autocomplete show rows, and
the marked row carries the selected background, a semibold label and a check on the right in both
looks (frames 8797:457 and 8798:472, approved by «Одобряю»). The background and the weight are the
tokens of the select's chosen row; the select's own check stays hidden in the kit's own look.

### The surface

| what                    | where                                      | meaning                                      |
| ----------------------- | ------------------------------------------ | -------------------------------------------- |
| `rtPopoverSheetPrimary` | the panel of choice                        | the template of the main action              |
| `rtPopoverSheetInfo`    | the panel of choice                        | the text of the info line                    |
| `rtPopoverSheetMore`    | the panel of choice                        | the more template of the sheet               |
| `rtPopoverSheetReset`   | the panel of choice                        | the reset request an own header gets         |
| `sheetMoreTemplate`     | a field opened through the panel of choice | the more template the field passes on        |
| `sheetTapApplies`       | the select                                 | a tap writes and closes                      |
| `rtPageBarFilterSecond` | a filter of the page bar                   | the filter stands on the second screen («⋮») |

## Cross-cutting requirements

### Locales

One new key of the kit dictionary, `uiDateNotChosen`, for the empty line of the date without time;
the kit carries it in English, and the showcase reads «Дата не выбрана». The other labels are kit
keys that exist already. The admin's Russian set is the subject of the last rule.

### SEO

Not applicable: the kit lives inside an application behind a sign-in.

### Mobile layout

The subject is a phone, width 375. The sizes of the footer, of the header and of an icon button are
those of the subdomain `sheet-header-cards`. Every field sheet of the subdomain has an approved
frame on the page Bottom Sheet of the kit's design file, section «Адаптив · Телефон 375»: the row
RT-3746 (period, choice of several values, date with time, page filters, their «⋮» and second
screen), the row RT-3748
(https://www.figma.com/design/vyV42sJXccfKNG8yFSCpSL?node-id=8776-2360, approved by «Одобряю кадры
RT-3748»: the date empty and chosen, the time, the dynamic selector of several values, the column
filter, the custom colour), and the earlier phone frames moved to the new layout by task RT-3747
(the select, with a search and with the keyboard on iOS and Android, the autocomplete, a long list,
the toggles look, the date with time by tabs, the period with chips).

### Several objects

Every field has its own sheet; two fields on a page do not share a mark. A field sheet opened over
the filters sheet keeps its own mark and its own question.

## Decisions

- **One field sheet for every field: a tap marks, the main action in the footer applies.** The
  owner's answer «Касание отмечает»; a tap that applies disagrees with the approved frames of the
  select and the autocomplete.
- **The choice of several values marks until «Готово» in both looks.** The owner's answer «Отмечает
  до «Готово»» names the list look; the toggles look follows it, so one field does not write in one
  look and mark in the other.
- **The select keeps a tap that applies as an input.** The owner's answer «Одно касание» for the
  language of the entry page, where one tap is the whole work.
- **The places of the main action, the info line and «⋮» come through the panel of choice to every
  field at once.** Six parts open their sheet through it; one edit instead of six.
- **The main action is on as soon as anything is marked, for every field sheet but the colour.**
  The date and the period already behaved so. Rejected: off while the mark equals the current
  value — a third rule with no word of the owner.
- **The dynamic selector picking several values shows «Выбрано: N».** With checkboxes it stands as
  the choice of several values. Rejected: no info line — two sheets of one look would differ.

## Open questions

None. Closed by the owner on 28 November 2026: `Q-1` — the main action is on as soon as anything is
marked; `Q-2` — «Сегодня» and «Сейчас» stay in the panel; `Q-3` — no «Отмена» in the colour sheet;
`Q-4` — the toggles look keeps only «Готово»; `Q-5` — the surface is the executor's choice; `Q-6` —
the thread list and toolbar filters are a separate task; `Q-7` — the dynamic selector of several
values shows «Выбрано: N».

## History of changes

- 28 November 2026 — the agreement written by the grill of task RT-3748 with scenarios 1943…1961.
- 28 November 2026 — the owner's answers folded in: `Q-1`…`Q-7` closed, the radio button and the
  checkbox, the approved frames of the row RT-3748; scenarios 1962…1964 (RT-3748).
- 28 November 2026 — the second revision after the review and three more answers of the owner: the
  choice of several values marks until «Готово», the select's tap that applies, the reset of the
  period, the life of a mark, keys, lists, touched and dirty, the filters sheet, the keyboard, the
  admin's labels; scenarios 1965…1990 (RT-3748).
- 28 November 2026 — the code written; the agreement merged into this subdomain. The rules the new
  layout replaced changed with it in the subdomains `sheet-header-cards`, `popover-sheet`,
  `color-palette` and `sheet-more`, and so did their scenarios whose tests were rewritten
  (RT-3748).
- 28 November 2026 — the measurement of the showcase against the approved frames: the time shows
  its time above «Готово» (frame 8776:2672), and the page filters take the application's info line
  (frame 8762:2095); scenario 1991 (RT-3748).
- 28 November 2026 — the first review round: Escape in the autocomplete search asks, «Применить» on
  the held day closes without a change, a mark whose hint left is taken off, rows without cards show
  their mark by the owner's word «Пусть режим будет, но выбранное должно быть видно по бг и иконке
  галочки, но по дефолту карточки»; scenarios 1992…1994 (RT-3748).
