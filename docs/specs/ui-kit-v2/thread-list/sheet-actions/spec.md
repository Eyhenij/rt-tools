# The filters sheet of a thread list

**Status:** in force · **Revision:** 30 November 2026 · **Scenario prefix:** `SC-UKV`
**Depends on:** the header of a sheet (`../../sheet-header-cards/spec.md`), the field sheets of the
kit (`../../sheet-fields/spec.md`), the panel of choice in the bottom sheet
(`../../popover-sheet/spec.md`), the page header and its filters sheet
(`../../page-header-vertical/spec.md`), the panel of the operator
(`../../../chat/operator-panel/spec.md`)
**Laws:** `frontend-application`, `verifiability`, `reuse-first`, `mockups`
**Procedures:** none

The filters sheet of a thread list, by task RT-3766, the last task of epic RT-3746, point E. It
replaced the sheet without buttons, where a change wrote at once.

## Why

On a phone the filter button of a thread list opens its filters in a bottom sheet. The sheet has
no buttons: neither «Применить» nor «Сбросить». A filter changed in it reaches the list at once, so
one stray tap re-reads the list under the person's finger, and the sheet stands apart from every
other sheet of the epic, where a tap marks and the main action in the footer writes.

The owner's word, 27 November 2026: «кнопки действия типа "Сохранить" или "Применить" показывать в
футере на всю ширину (если была доп инфа в футере […] показываем на прежнем месте […]) а кнопки
доп действий показывать в шапке в стиле кнопки крестика закрытия». The thread list filters were
split from task RT-3748 by «Нет, отдельной задачей», 28 November 2026. The answers of the grill:
«Ввести «Применить»», «сбрасывает а применить пишет», «Снять пункт» about the filters behind «⋮»,
«Как отборы страницы» about a close after the reset, «Одно касание в выборе» about the state
select, «У всех по умолчанию» about the consumers, and the indicator «по состоянию но опционально
по умолчанию включен».

## Terminology

| Term                | What it is                                                                       |
| ------------------- | -------------------------------------------------------------------------------- |
| the filters sheet   | the bottom sheet the filter button of a thread list opens on a phone             |
| the applied filters | the filters the list is read by: what the last «Применить» or a wide panel wrote |
| a mark              | a filter value in the open filters sheet that differs from the starting point    |
| the starting point  | the field values at the opening, after a reset, after an outside apply           |
| the indicator       | the dot on the filter button that says the list is narrowed                      |
| the consumer        | the application that puts its filter fields into the list                        |

«A mark», the place of the main action and an icon button of the header mean what they mean in
the subdomains `sheet-fields` and `sheet-header-cards`.

### What it is called in the interface

| In the spec     | On the screen (the showcase and the admin, Russian)                   |
| --------------- | --------------------------------------------------------------------- |
| the main action | «Применить»                                                           |
| the reset       | a round icon button of the header, icon `ico-reset`, named «Сбросить» |
| the title       | «Фильтры», the kit's title of the filter button                       |
| the question    | the title, the message and the three answers of the question          |

## Rules

### The places

- **The filters sheet puts «Применить» in the place of the main action, at the full width of the
  footer.** The header holds the close button on the left, the title in its centre and the reset on
  the right as a round icon button `ico-reset` named «Сбросить», in the look of the close button.
- **The filters sheet has no «⋮» and no second screen.** The thread list has no second-screen
  filters: the item was taken off by the owner's answer «Снять пункт».
- **The filters sheet has no info line.** The owner's request keeps an info line in its old place
  only where the footer had one, and this sheet had no footer at all.

### The mark and the main action

- **A change in the filters sheet only marks.** The list, the indicator and the applied filters stay
  as they were, and the sheet stays open.
- **The kit learns of a mark the way the page filters do.** It compares the values of the fields
  inside the sheet with the starting point, kit fields and browser fields alike; a change that does
  not show in those fields the consumer reports by an input, the same as the input `filtersChanged`
  of the page filters. A value changed and returned to the starting point is no mark.
- **The state select inside the filters sheet writes by one tap.** It is given the input of a tap
  that applies of the subdomain `sheet-fields`: a tap writes the state into the select and closes
  the select's own sheet, which has no «Применить» and asks no question. The filters sheet stays
  open with the state as a mark; the only «Применить» is the one at the bottom of the filters sheet.
  Escape on the select's own sheet closes that sheet only.
- **«Применить» reports the apply and closes the sheet, with a mark or without one.** With a mark
  the list is read by the new filters and the indicator follows them. With no mark the report goes
  as well, the same as the apply of the page filters, and the filters written are the applied ones,
  so the list stays narrowed as before. The focus returns to the filter button.
- **A repeated press of «Применить» while the sheet slides out writes nothing more.**
- **The reset takes the marks off and does not write.** The kit reports the reset, the consumer sets
  its fields to the values that narrow nothing; the sheet stays open and the list stays as it was.
  The cleared values become the starting point, the technique of the page filters, so the sheet
  holds no mark after it; «Применить» then writes the cleared filters.
- **The reset is on while the applied filters narrow the list or the sheet holds a mark.** Whether
  the applied filters narrow the consumer says by the input the indicator reads. The reset that is
  off carries `disabled`; when the reset turns itself off by its own press, the focus goes to
  «Применить».
- **Applied filters changed from outside while the sheet is open replace the marks.** The fields
  show the new applied filters, they become the starting point, and the sheet holds no mark.

### Closing

- **The filters sheet asks before it closes with a mark.** The close button, the backdrop, a swipe
  and Escape all ask, with the three answers of the question of the subdomain `sheet-header-cards`:
  «apply» writes the marks and closes, «do not apply» closes and leaves the applied filters,
  «cancel» keeps the sheet open. With no mark the sheet closes at once.
- **A reset, then a close without «Применить», closes without the question.** The cleared values are
  the starting point, so nothing is a mark; both filter sheets of the kit, this one and the page
  filters, behave alike. The list stays narrowed by the applied filters.
- **A close without «Применить» drops every mark and every reset.** «Do not apply», a close after a
  reset and a close the consumer asks for all report the drop, and the consumer returns the applied
  filters to its fields; the next opening shows the applied filters.

### The indicator

- **The indicator follows the applied filters, not the marks.** It is shown while the consumer says
  the applied filters narrow the list; a mark, a reset and a close leave it as it was.
- **An input of the list switches the indicator off; it is on by default.** With it off the dot is
  never drawn, and the reset still reads whether the applied filters narrow.

### Where the panel opened

- **The behaviour follows where the filters panel opened, not the width of the screen.** Wider than
  480 points, and on a phone with the sheet switched off — by the input `sheet` of the list or by
  the setting `RT_POPOVER_SHEET` of the application — the panel opens next to the filter button as
  before: a change writes at once, and there is no «Применить», no reset and no question. The place
  is taken at the opening.

### Every consumer

- **The new layout is the default for every consumer of the thread list filters.** There is no
  input that returns the old sheet. A consumer whose filter fields write at once still writes at
  once in the sheet: the list re-reads on the tap, the changed field counts as a mark, a close asks
  the question, and «do not apply» reports a drop that consumer does not hear. The release of the
  kit names the change and what such a consumer moves: the write goes to the apply report, the
  return of the fields to the drop report.

### The admin

- **In the chat section of the admin on a phone the state narrows the list only by «Применить».**
  A state picked in the filters sheet leaves the list and the indicator as they were until
  «Применить»; the labels of the sheet and of the question read in Russian. Wider than 480 the state
  writes at once as before.
- **The indicator of the admin lights while a state is chosen.** The admin's empty state means all
  talks and narrows nothing. The site, which stands in the search place of the list, does not light
  it.
- **A refused read after «Применить» leaves the filter applied.** The list shows the refusal with
  its retry, the retry reads with the same filter, and the filters sheet shows that filter when it
  opens again.

## What is out of scope

- The site filter of the admin, which stands in the search place of the list, not among its filters:
  it stays there on a phone too, by the approved frame 8816:2823 (`Q-1`).
- The filters of a toolbar behind a button: they moved into task RT-3749 by the owner's approval of
  its plan.
- The look of the list and its filters panel next to the button on a wide screen.
- The screen of the question before closing, the phone threshold of 480 points and the settings
  that switch the sheet off: the epic does not change them.
- The field sheets of the kit, among them the select's own sheet: the subdomain `sheet-fields`.

## Contract

Not applicable: no procedures. The surface of the list mirrors that of the page filters: it reports
the apply, the reset and the drop of the marks, and takes three words of the consumer — that the
applied filters narrow the list (`filtersActive`), that a mark stands which the fields do not show
(`filtersChanged`), and that the indicator is switched off (`filtersIndicator`). The reports are
`filtersApply`, `filtersReset` and `filtersDiscard`; a close from outside is `closeFilters()`.

### Refusal codes

Not applicable.

## Data

Not applicable: the applied filters belong to the consumer.

## Screens and states

| State of the filters sheet        | «Применить» | Reset | Closing by ×, backdrop, swipe, Escape |
| --------------------------------- | ----------- | ----- | ------------------------------------- |
| opened, nothing applied           | on          | off   | closes at once                        |
| opened, filters applied           | on          | on    | closes at once                        |
| a mark set                        | on          | on    | asks                                  |
| reset pressed, not applied        | on          | on¹   | closes at once                        |
| the select's own sheet open above | under it    | —     | Escape closes the upper sheet only    |

¹ Off, with the focus moved to «Применить», when the applied filters do not narrow the list.

The thread list wider than 480 points, or with the sheet switched off: the filters panel next to the
button, unchanged.

## Cross-cutting requirements

### Locales

No new key. «Применить», «Сбросить», «Фильтры» and the labels of the question are kit keys that
exist; the admin's Russian set already carries them, by the subdomain `sheet-fields`.

### SEO

Not applicable: the kit lives inside an application behind a sign-in.

### Mobile layout

The subject is a phone, width 375; the sizes of the footer, the header and an icon button are those
of the subdomain `sheet-header-cards`. The frame of the filters sheet is drawn on the page Bottom
Sheet of the kit's design file, section «Адаптив · Телефон 375», and approved by the owner before
the code; the showcase story of the sheet then matches the frame by numbers and is approved by a
second word.

The showcase story of the sheet puts a real kit state select with a tap that applies into the
filters slot and holds the applied filters in its host, so the mark, the reset, «Применить», the
question and the indicator can all be seen live in it.

### Several objects

Every thread list has its own filters sheet and its own marks; two lists on a page do not share
them.

## Decisions

- **A change in the filters sheet marks, «Применить» in the footer writes.** The owner's answer
  «Ввести «Применить»». Rejected: a change that writes at once — every other sheet of the epic marks.
- **The reset is an icon in the header that clears the marks, «Применить» writes.** The owner's
  answer «сбрасывает а применить пишет». Rejected: a reset that writes at once.
- **No «⋮».** The owner's answer «Снять пункт»: the thread list has no second-screen filters.
- **A reset, then a close, asks nothing: the cleared values are the starting point.** The owner's
  answer «Как отборы страницы»; the kit reuses the technique of the page filters. Rejected: the
  reset as a mark that asks — the two filter sheets of the kit would differ.
- **The state select writes by one tap.** The owner's answer «Одно касание в выборе». Rejected: the
  select's own «Применить» — two «Применить» in a row.
- **The layout is the default for every consumer.** The owner's answer «У всех по умолчанию»; the
  release of the kit names it. Rejected: an input that switches the layout on.
- **The indicator follows the applied filters, switchable off, on by default.** The owner's answer.
- **A refused read keeps the filter applied.** The executor's decision: the owner gave no answer to
  the question and said «продолжай работу»; the admin works so today. Rejected: a rollback of the
  filter — a second behaviour of the admin for one case.

## Open questions

- `Q-1` — closed by the owner's approval of frame 8816:2823, «Одобряю», 30 November 2026: the site
  filter of the admin stays in the search place of the list and does not move into the sheet; the
  reset and «Применить» touch only the fields inside the sheet.
- `Q-3` — closed by the owner's answer «Записанные отборы»: a close after a reset reports the drop,
  and the next opening shows the applied filters.
- `Q-4` — closed by the owner's answer «В этой задаче»: the admin's thread list gets the refusal
  with retry in this task, and the rule on a refused read stands as written.

## History of changes

- 30 November 2026 — the agreement written by the grill of task RT-3766 with scenarios 2032…2043.
- 30 November 2026 — the owner's answers on the close after a reset, the state select, the default
  for consumers and the indicator; the review findings; scenarios 2044…2055; `Q-2` closed by task
  RT-3749.
- 30 November 2026 — the review of the plan: scenarios 2056…2059 for a close the consumer asks for,
  the place taken at the opening, two lists on a page and a refused first read on a wide screen.
- 30 November 2026 — merged into the second kit's spec as the subdomain `thread-list/sheet-actions`;
  the showcase approved by the owner, the story matching frame 8816:2823 by 29 numbers of 29.
