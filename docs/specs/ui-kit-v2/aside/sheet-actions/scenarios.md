# Scenarios — the buttons of a side panel in its phone sheet

The prefix `SC-UKV` is shared across the domain together with its subdomains. The numbers continue
the numbering of the second kit and do not change after the merge: the titles of the tests refer to
them. Until a scenario has its test it carries the mark «Not covered» with the reason.

### SC-UKV-1995 — the main action stands at the full width of the footer

Given a window 375 points wide and a record panel with «Закрыть» in the dismiss slot and «Сохранить»
in the primary slot of its footer
When the panel opens
Then «Сохранить» stands at the full width of the footer of the sheet, and the right of the header
holds no «Сохранить»

### SC-UKV-1996 — with several primary buttons the last one takes the footer

Given a window 375 points wide and a panel whose primary slot holds «Дублировать» with an icon and
«Сохранить»
When the panel opens
Then «Сохранить» stands at the full width of the footer and «Дублировать» stands as a round icon on
the right of the header

### SC-UKV-1997 — a moved icon is named by the button's accessible name, else by its label

Given a window 375 points wide and a panel whose primary slot holds «Дублировать» with an icon and
no accessible name of its own, «Архив» with an icon and the accessible name «Перенести в архив», and
«Сохранить»
When the panel opens
Then the header shows both as round icon buttons with no visible label, and a screen reader names
them «Дублировать» and «Перенести в архив»

### SC-UKV-1998 — a press on a moved icon does what the footer button does

Given a panel sheet with «Дублировать» of the primary slot moved to the header as an icon
When the person presses the icon
Then the handler of «Дублировать» runs once, as a press on it in the footer from 481 points does

### SC-UKV-1999 — a footer button switched off is switched off in the header

Given a window 375 points wide and a panel whose primary slot holds «Дублировать» with an icon,
switched off by the application, and «Сохранить»
When the person presses its icon in the header
Then the icon is shown switched off and the handler of «Дублировать» does not run

### SC-UKV-2000 — «Удалить» is the last on the right wherever the footer draws it

Given a window 375 points wide and a panel whose dismiss slot holds «Удалить» of the theme `danger`
with an icon, and whose primary slot holds «Дублировать» with an icon and «Сохранить»
When the panel opens
Then the icon of «Удалить» is the rightmost button of the header, and «Дублировать» stands to its
left

### SC-UKV-2001 — footer buttons without an icon stand behind «⋮» with their labels

Given a window 375 points wide and a panel whose primary slot holds «Архивировать» without an icon
and «Сохранить»
When the person presses «⋮» on the right of the header
Then the second screen of the same sheet opens with «Архивировать» at its full width under its own
label, and the footer of the first screen holds «Сохранить» alone

### SC-UKV-2002 — a press on a button of the second screen does its action and returns

Given a panel sheet with its second screen open and «Архивировать» of the primary slot on it
When the person presses «Архивировать»
Then the handler of «Архивировать» runs once and the sheet shows its first screen again

### SC-UKV-2003 — the order of the header buttons

Given a window 375 points wide and a panel whose header holds the panel's own icon of a menu, whose
dismiss slot holds «Удалить» of the theme `danger` with an icon, and whose primary slot holds
«Архивировать» without an icon, «Дублировать» with an icon and «Сохранить»
When the panel opens
Then the right of the header holds, from left to right and 8 points apart, the kit's «⋮» for
«Архивировать», the menu icon of the panel as its own button, «Дублировать» and «Удалить»

### SC-UKV-2004 — a panel with every footer action iconed has no «⋮» of the kit

Given a window 375 points wide and a panel whose header holds the panel's own menu icon in
`[asideActions]`, and whose primary slot holds «Дублировать» with an icon and «Сохранить»
When the panel opens
Then the header holds the panel's own menu icon and «Дублировать», and draws no «⋮» of the kit

### SC-UKV-2005 — the close-only button stays hidden

Given a window 375 points wide and a panel whose dismiss slot holds «Закрыть» with the kit's short
label and whose primary slot holds «Сохранить»
When the panel opens
Then «Закрыть» is drawn neither in the footer, nor in the header, nor on a second screen, and the
header holds no «⋮»

### SC-UKV-2006 — a panel without a main action has no footer

Given a window 375 points wide and a panel whose dismiss slot holds «Закрыть» with the kit's short
label and «Удалить» of the theme `danger` with an icon, and whose primary slot is empty
When the panel opens
Then «Удалить» stands as the rightmost icon of the header, and the sheet draws no footer and keeps
no room for it

### SC-UKV-2007 — a button added while the sheet is open takes its place

Given an open panel sheet with «Сохранить» alone in the primary slot of its footer
When the application adds «Дублировать» with an icon to the primary slot before «Сохранить»
Then «Дублировать» stands as a round icon on the right of the header, and the footer keeps
«Сохранить» alone

### SC-UKV-2008 — the title with four header buttons stands between «×» and «⋮»

Given a window 375 points wide and a panel sheet whose header holds «⋮», the panel's own icon,
«Дублировать» and «Удалить» on the right, and a title longer than the room left
When the panel opens
Then the title stands in one line in the room between «×» and «⋮», ends with an ellipsis, and no
button covers it

### SC-UKV-2009 — from 481 points the footer stays as it is

Given a window 481 points wide and a panel whose dismiss slot holds «Удалить» of the theme `danger`
with an icon, and whose primary slot holds «Архивировать» without an icon and «Сохранить»
When the panel opens
Then all three buttons stand in the footer of the panel with their labels, and its header shows no
«⋮» and no icon of theirs

### SC-UKV-2010 — the question about the unsaved edits stays as it is

Given a window 375 points wide and a record panel sheet with an edits guard, a changed form, «Удалить»
moved to its header and «Сохранить» at the full width of its footer
When the person swipes the sheet down past the threshold
Then the question «Несохранённые правки» stands at the bottom of the screen as before: the red
«Закрыть без сохранения» and «Сохранить и закрыть» in the first card, «Остаться» in a card of its own

### SC-UKV-2011 — «Удалить» without an icon stands behind «⋮» with a red label

Given a window 375 points wide and a panel whose dismiss slot holds «Удалить» of the theme `danger`
without an icon, and whose primary slot holds «Сохранить»
When the person presses «⋮» on the right of the header
Then the second screen shows «Удалить» at its full width with its red label, and the header of the
first screen holds no icon of «Удалить»

### SC-UKV-2012 — the filters' «Сбросить» stands as a reset icon in the sheet

Given a window 375 points wide and the kit's filters of the toolbar, whose dismiss slot holds
«Сбросить» with `phoneCloseLabel` switched off
When the person opens the filters
Then «Сбросить» stands as a round icon with `ico-reset` on the right of the header, a screen reader
names it «Сбросить», and «Применить» stands at the full width of the footer

### SC-UKV-2013 — a dangerous main action stays in the footer

Given a window 375 points wide and a panel whose primary slot holds «Удалить» of the theme `danger` as
its last button
When the panel opens
Then «Удалить» stands red at the full width of the footer, and the header holds no icon of it

### SC-UKV-2014 — five iconed footer actions keep three in the header

Given a window 375 points wide and a panel whose dismiss slot holds «Удалить» of the theme `danger`
with an icon, and whose primary slot holds «Дублировать», «Печать», «Поделиться» and «Архив», each
with an icon, and «Сохранить»
When the person opens the panel and presses «⋮»
Then the header holds «⋮», «Дублировать», «Печать» and «Удалить», and the second screen holds
«Поделиться» and «Архив» with their labels in this order

### SC-UKV-2015 — a moved icon has the look of «×»

Given a window 375 points wide and a panel whose dismiss slot holds «Удалить» of the theme `danger`
with an icon, and whose primary slot holds «Дублировать» with an icon and «Сохранить»
When the panel opens
Then both icons are round, 40 by 40, with the background and the icon colour of «×», and «Удалить» is
not red

### SC-UKV-2016 — a pending footer action shows its spinner in the header

Given a panel sheet with «Дублировать» of the primary slot moved to the header as an icon
When the application puts «Дублировать» into its pending state and the person presses it
Then the icon is replaced by the button's spinner in its place, and the handler of «Дублировать»
does not run

### SC-UKV-2017 — the second screen returns when its last button leaves

Given a panel sheet with its second screen open and «Архивировать» of the primary slot alone on it
When the application removes «Архивировать» from the footer
Then the sheet shows its first screen again, and the header draws no «⋮»

### SC-UKV-2018 — a switched-off button stays behind «⋮» switched off

Given a window 375 points wide and a panel whose primary slot holds «Архивировать» without an icon,
switched off by the application, and «Сохранить»
When the person presses «⋮»
Then «⋮» stands in the header, and the second screen shows «Архивировать» switched off

### SC-UKV-2019 — a panel opened from a sheet has its own second screen

Given a window 375 points wide and a panel opened from a panel sheet, whose primary slot holds
«Архивировать» without an icon and «Сохранить»
When the person presses «⋮» of that panel and then the chevron back
Then the second screen shows «Архивировать», and the chevron returns to that panel, not to the first
panel

### SC-UKV-2020 — the panel's own «Ещё» template alone opens «⋮»

Given a window 375 points wide and a panel given a template by `sheetMoreTemplate`, whose primary
slot holds «Сохранить» alone
When the person presses «⋮» on the right of the header
Then the second screen of the same sheet opens with the content of the template; from 481 points
the same panel shows no «⋮» and no template

### SC-UKV-2021 — the template and the buttons without an icon share one second screen

Given a window 375 points wide and a panel given a template by `sheetMoreTemplate`, whose primary
slot holds «Архивировать» without an icon and «Сохранить»
When the person presses «⋮»
Then one second screen opens with the content of the template first and «Архивировать» at the full
width under it, and the header holds one «⋮»

### SC-UKV-2022 — Escape on the second screen of a panel returns to the first screen

Given a window 375 points wide and a panel sheet with its second screen open, the panel opened by
the service through its overlay or as the route panel of the frame
When the person presses Escape
Then the second screen leaves, the panel's first screen is seen again, and the sheet stays open

### SC-UKV-2024 — a swipe on the second screen returns without the question about edits

Given a window 375 points wide and a record panel sheet with an edits guard, a changed form and its
second screen open
When the person swipes the sheet down past the threshold
Then the panel's first screen is seen again with the form as it was, the sheet stays open, and the
question «Несохранённые правки» is not shown

### SC-UKV-2025 — a button assigned `footer` stays at the full width above «Сохранить»

Given a window 375 points wide and a panel whose primary slot holds «Дублировать» with an icon and
`asideSheetPlace="footer"`, and «Сохранить»
When the panel opens
Then «Дублировать» stands outlined at the full width of the footer with its label, 8 px above
«Сохранить» at the full width, and the header holds neither its icon nor «⋮» of the kit

### SC-UKV-2026 — a button assigned `more` goes behind «⋮» with its icon

Given a window 375 points wide and a panel whose primary slot holds «Дублировать» with an icon and
`asideSheetPlace="more"`, and «Сохранить»
When the person presses «⋮» of the kit on the right of the header
Then the second screen shows «Дублировать» at its full width with its label, and the first screen's
header holds no icon of «Дублировать»

### SC-UKV-2027 — a button assigned `header` without an icon goes behind «⋮»

Given a window 375 points wide and a panel whose primary slot holds «Архивировать» without an icon and
with `asideSheetPlace="header"`, and «Сохранить»
When the person presses «⋮» of the kit on the right of the header
Then the second screen shows «Архивировать» with its label, and the header holds no icon of it

### SC-UKV-2028 — a place changed while the sheet is open moves the button

Given an open panel sheet whose primary slot holds «Дублировать» with an icon, standing in the header,
and «Сохранить»
When the application sets `asideSheetPlace="footer"` on «Дублировать»
Then «Дублировать» stands outlined at the full width of the footer above «Сохранить», and the header
holds no icon of it

### SC-UKV-2029 — a button back from the header takes its place in the order of the footer

Given an open panel sheet whose dismiss slot holds «Удалить» marked dangerous with an icon, standing
on the right of the header, and whose primary slot holds «Дублировать» with an icon and «Сохранить»
When the application sets `asideSheetPlace="footer"` on «Удалить»
Then the footer holds «Удалить» above «Сохранить», in the order of the footer

### SC-UKV-2030 — the second screen stays under a press beside a button and under a question

Given an open second screen holding «Архивировать» and a button that asks its question before it acts
When the person presses beside the buttons, or presses the button with the question
Then the second screen stays open, and the question stands beside its button; when the person
answers the question «yes», the action runs and the sheet returns to its first screen

### SC-UKV-2031 — a button kept in the footer stays seen beside the hidden close button

Given a window 375 points wide and a panel whose dismiss slot holds «Закрыть» and «Удалить» marked
dangerous with `asideSheetPlace="footer"`, and whose primary slot holds «Сохранить»
When the panel opens
Then «Закрыть» is hidden, and «Удалить» stands at the full width of the footer above «Сохранить»

### SC-UKV-2091 — an icon the panel puts into its header takes the look of «×» in the sheet

Given a panel whose header slot `[asideActions]` holds a menu icon, an icon marked `danger` of size
`sm`, a button «Печать» with an icon and a button «Печать» without one, and whose row slot holds a
filter icon
When the panel opens as a sheet 375 points wide
Then the menu icon and the dangerous icon stand round, 40 by 40, in the look of «×»; the button with
an icon stands as an icon, the button without one keeps its label; the filter icon keeps its own look;
and when the sheet becomes a panel again, every icon of the slot returns to the look the panel gave it

### SC-UKV-2108 — the kit's menu in the panel header takes the look of «×» in the sheet

Given a panel whose header slot `[asideActions]` holds the kit's menu with a trigger of size `sm`
When the panel opens as a sheet 375 points wide
Then the menu button stands round, 40 by 40, in the look of «×»; and when the sheet becomes a panel
again, the button returns to its own look and size

### SC-UKV-2109 — a dangerous icon of the header slot stands last on the right of the sheet header

Given a panel whose header slot `[asideActions]` holds a dangerous icon first and a menu after it, and
whose footer holds «Дублировать» with an icon
When the panel opens as a sheet 375 points wide
Then the header holds, from left to right, the menu, «Дублировать» and the dangerous icon; a dangerous
button without an icon keeps its place; when the icons of the footer change, the dangerous icon stays
last; and when the sheet becomes a panel again, the slot stands in the order of the panel

### SC-UKV-2110 — the list of the footer buttons changes while the sheet is open

Given a panel open as a sheet whose footer buttons the application draws from a list, some of them
moved into the header and behind «⋮»
When the application inserts a button before a moved one, swaps a button of the header with one behind
«⋮», or takes a moved button away
Then nothing fails, every button stands in its place by its own sign, the taken one is gone, a focused
button of the header keeps the focus, and outside the sheet the footer has the order of the list

### SC-UKV-2118 — the list in the heading column changes while the sheet is open

Given a panel open as a sheet whose heading column the application fills from a list
When the application inserts, swaps or takes away an item
Then all the items stand under the header of the sheet in the order of the list; a focused item the
list did not move keeps the focus, and so does a new item that took it
