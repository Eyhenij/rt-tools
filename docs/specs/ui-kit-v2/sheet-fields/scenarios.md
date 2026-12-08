# Scenarios — the field sheets of the kit

The numbers continue the numbering of the second kit and were kept when the agreement merged into
this subdomain. Every scenario is on a phone, width 375, unless it says otherwise.

## The places

### SC-UKV-1943 — the period sheet: «Применить» in the footer, the period above it, the reset in the header

Given a field of a period with both ends chosen in its sheet
When the sheet is shown
Then «Применить» stands at the full width of the footer, the chosen period stands above it in its
centre, the reset is an icon button of the header named «Сбросить», and the footer of the panel
holds neither the period nor a reset button

Covered: `projects/ui-kit-v2/src/lib/components/date-range/rt-date-range-sheet-footer.spec.ts`.

### SC-UKV-1944 — a date with time and a time put their button in the footer

Given a field of a date with time and a field of a time, each open in its sheet
When the sheets are shown
Then the date with time has «Применить» at the full width of the footer with the chosen date and
time above it, the time has «Готово» there with its time above it, and neither has a filled button
on the right of its header

Covered: `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet-footer.spec.ts`.

### SC-UKV-1945 — the date without time keeps one height with no day and with a day

Given a field of a date without time and without a value, open in its sheet
When the sheet is shown, and then a day is tapped
Then first the info line reads «Дата не выбрана» and «Применить» is off; after the tap the line
shows that day, «Применить» is on, the sheet stays open, the field keeps no value, and the height of
the sheet is the same as before the tap

Coverage: partial — `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet-footer.spec.ts`
keeps the info line one node before and after the tap; the height is measured in the showcase.

### SC-UKV-1947 — the choice of several values: «Готово» in the footer, «Выбрано: N» above it

Given a multiselect in the list look with two values chosen, open in its sheet
When the sheet is shown
Then «Готово» stands at the full width of the footer, «Выбрано: 2» stands above it in its centre,
the reset is an icon button of the header, and the panel has no footer of its own

Covered: `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect-sheet-review.spec.ts`.

### SC-UKV-1948 — the dynamic selector of several values: «Применить» in the footer, «Выбрано: N» above it

Given a dynamic selector picking several values, open in its sheet with nothing marked
When two rows are marked, and then the list starts loading
Then before the marks the rows carry checkboxes and «Применить» at the full width of the footer is
off; after the marks it is on and «Выбрано: 2» stands above it in its centre; once the loading
starts it is off

Covered: `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector-sheet.spec.ts`.

### SC-UKV-1962 — «Сегодня» and «Сейчас» stay in the panel above the footer

Given a field of a date without time and a field of a time, each open in its sheet
When the sheets are shown
Then «Сегодня» and «Сейчас» stand in the panel above the footer, not in the header and not behind
«⋮», and the footer holds only the info line, where the field has one, and the main action

Covered: `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet-footer.spec.ts`.

### SC-UKV-1963 — the toggles look of several values keeps only «Готово»

Given a multiselect in the toggles look with two values switched on, open in its sheet
When the sheet is shown
Then the rows are switches, «Готово» stands at the full width of the footer, and the sheet has
neither an info line nor a reset in its header

Covered: `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect-sheet-review.spec.ts`.

### SC-UKV-1964 — the dynamic selector of one value marks a row with a radio button

Given a dynamic selector picking one value, open in its sheet
When a row is tapped
Then the rows carry radio buttons, the tapped one is marked, «Применить» is on, and the sheet has no
info line

Covered: `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector-sheet.spec.ts`.

### SC-UKV-1982 — the dynamic selector counts its marks, says the application's label and keeps its link

Given a dynamic selector picking several values that holds three records, with the apply label
«Добавить» and a navigation link given by the application, open in its sheet
When one row is marked
Then the info line reads «Выбрано: 1», the main action reads «Добавить», and the navigation link
stands in the panel, not in the footer or the header

Covered: `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector-sheet.spec.ts`.

### SC-UKV-1985 — «Выбрано: 0» stands and the change is announced politely

Given a multiselect in the list look with no value, open in its sheet
When the sheet is shown, and then one option is tapped
Then the info line reads «Выбрано: 0» first and «Выбрано: 1» after the tap, the line is a polite
live region, and the height of the sheet does not change

Covered: `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect-sheet-review.spec.ts`.

### SC-UKV-1984 — «Сегодня» marks today, «Применить» writes it

Given a field of a date without time and without a value, open in its sheet
When «Сегодня» is pressed, and then «Применить»
Then after «Сегодня» today is marked, the info line shows it and the field has no value; after
«Применить» the field holds today and the sheet is closed

Covered: `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet-footer.spec.ts`.

### SC-UKV-1989 — with the keyboard shown the footer stands above it

Given a select with a search open in its sheet on a touch screen
When the search takes the focus and the screen keyboard is shown
Then the sheet rises almost to the full height, and the footer with «Применить» stands right above
the keyboard

Covered: `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet-keyboard.spec.ts`.

### SC-UKV-1991 — the page filters show the application's info line above «Применить»

Given the page filters open in their sheet on a phone
When the application gives the sheet the line «Найдено: 12»
Then the line stands in the centre above «Применить»; without a line from the application the
sheet has no info line

Covered: `projects/ui-kit-v2/src/lib/components/page-header/bar/rt-page-bar-sheet-more.spec.ts`.

## The mark

### SC-UKV-1949 — a tap in the select only marks, «Применить» writes

Given a select with the value «A», open in its sheet
When the card «B» is tapped, and then «Применить» is pressed
Then at the opening «A» is marked and «Применить» is on; after the tap the sheet stays open, «B» is
marked and the form still holds «A»; after «Применить» the form holds «B» and the sheet is closed

Covered: `projects/ui-kit-v2/src/lib/components/select/rt-select-sheet-pick.spec.ts`.

### SC-UKV-1950 — the select with a mark not applied asks before it closes

Given a select with the value «A» whose sheet has «B» marked
When the backdrop is tapped and the answer is «не применять»
Then the question is shown first, and after the answer the sheet is closed and the form still holds
«A»

Covered: `projects/ui-kit-v2/src/lib/components/select/rt-select-sheet-pick.spec.ts`.

### SC-UKV-1966 — the select with nothing marked but its value closes at once

Given a select with the value «A», open in its sheet, nothing tapped
When the close button is pressed
Then the sheet closes without the question and the form holds «A»

Covered: `projects/ui-kit-v2/src/lib/components/select/rt-select-sheet-pick.spec.ts`.

### SC-UKV-1946 — the date without time asks before closing and writes its day by «Применить»

Given the sheet of a date without time with a day tapped and not applied
When the close button is pressed and the answer is «не применять»; then the sheet is opened again,
a day is tapped and «Применить» is pressed
Then first the sheet closes and the field keeps its former value; the reopened sheet marks that
former value, and after «Применить» the field takes the new day and the sheet closes

Covered: `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet-footer.spec.ts`.

### SC-UKV-1951 — a hint of the autocomplete tapped in the sheet only marks

Given the autocomplete open in its sheet with hints under its search
When a hint is tapped, and then «Применить» is pressed
Then after the tap the hint carries the mark, the sheet stays open and nothing is reported; after
«Применить» the autocomplete reports the hint and the sheet is closed

Covered: `projects/ui-kit-v2/src/lib/components/autocomplete/rt-autocomplete-sheet-pick.spec.ts`.

### SC-UKV-1952 — a comparison kind of a column filter tapped in the sheet only marks

Given a table column filter whose comparison kinds are open in the sheet
When another kind is tapped, and then «Применить» is pressed
Then the kinds carry radio buttons and «Применить» is on from the opening; after the tap the kind is
marked, the sheet stays open and the filter keeps its kind; after «Применить» the filter takes the
new kind and the sheet is closed

Covered: `projects/ui-kit-v2/src/lib/components/table/filter-header/rt-table-filter-header-sheet-pick.spec.ts`.

### SC-UKV-1953 — the colour picker in the sheet: «Применить» in the footer and the question

Given a colour palette whose custom colour picker is open in the sheet
When a colour is picked and Escape is pressed
Then the sheet has no «Отмена», «Применить» stood at the full width of the footer, off until the
change and on after it, and Escape shows the question instead of closing; the answer «не применять»
closes the sheet and leaves the colour of the field

Covered: `projects/ui-kit-v2/src/lib/components/color-palette/rt-color-palette-sheet-pick.spec.ts`.

### SC-UKV-1967 — the choice of several values marks until «Готово»

Given a multiselect in the list look with the value «A», open in its sheet
When «B» is tapped and the close button is pressed; the answer is «отмена», and then «Готово» is
pressed
Then after the tap the form still holds «A», the close shows the question, and after «Готово» the
form holds «A» and «B» and the sheet is closed

Covered: `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect-sheet-review.spec.ts`.

### SC-UKV-1968 — the reset of the choice of several values takes the marks off

Given a multiselect in the list look with the values «A» and «B», open in its sheet
When «Сбросить» in the header is pressed, and then «Готово»
Then after the reset no option is marked, the info line reads «Выбрано: 0», the form still holds
«A» and «B», and the sheet is open; after «Готово» the form holds an empty choice

Covered: `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect-sheet-review.spec.ts`.

### SC-UKV-1969 — the toggles look marks until «Готово» as well

Given a multiselect in the toggles look with nothing switched on, open in its sheet
When a switch is turned on, and then «Готово» is pressed
Then after the switch the form still holds an empty choice; after «Готово» it holds that value

Covered: `projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect-sheet-review.spec.ts`.

### SC-UKV-1972 — the reset of the period takes the marks off and «Применить» writes an empty period

Given a field of a period holding a period, open in its sheet
When «Сбросить» in the header is pressed, and then «Применить»
Then after the reset no day is marked, the field still holds the period and «Применить» is on;
after «Применить» the field holds an empty period and the sheet is closed

Covered: `projects/ui-kit-v2/src/lib/components/date-range/rt-date-range-sheet-footer.spec.ts`.

### SC-UKV-1970 — a select with a tap that applies writes on the tap

Given a select with the input of a tap that applies, open in its sheet
When an option is tapped
Then the value of the select is that option and the sheet is closed; the sheet had no main action

Covered: `projects/ui-kit-v2/src/lib/components/select/rt-select-sheet-pick.spec.ts`.

### SC-UKV-1971 — the language of the entry page changes by one tap

Given the entry page on a phone with its language choice open in the sheet
When another language is tapped
Then the page shows that language and the sheet is closed, with no «Применить» and no question

Covered: `apps/auth-example-e2e/src/locale-sheet.spec.ts`.

### SC-UKV-1973 — Enter and Space on a row mark like a tap

Given a select open in its sheet, the focus on the card «B»
When Enter is pressed, and then Space on the card «C»
Then «B» and then «C» is marked, the sheet stays open and the form keeps its value

Covered: `projects/ui-kit-v2/src/lib/components/select/rt-select-sheet-pick.spec.ts`.

### SC-UKV-1974 — Enter in the search of the sheet marks the highlighted hint

Given the autocomplete open in its sheet with hints
When the arrows move the highlight and Enter is pressed in the search of the sheet
Then the highlighted hint is marked, the sheet stays open and nothing is reported

Covered: `projects/ui-kit-v2/src/lib/components/autocomplete/rt-autocomplete-sheet-pick.spec.ts`.

### SC-UKV-1975 — a value written from outside replaces the mark

Given a select with the value «A» whose sheet has «B» marked
When the form writes «C» into the field
Then «C» is marked and the sheet stays open

Covered: `projects/ui-kit-v2/src/lib/components/select/rt-select-sheet-pick.spec.ts`.

### SC-UKV-1976 — a close the form asks for drops the mark without the question

Given a select whose sheet has a mark not applied
When the form disables the field
Then the sheet closes without the question, and the field keeps its value

Covered: `projects/ui-kit-v2/src/lib/components/select/rt-select-sheet-pick.spec.ts`.

### SC-UKV-1977 — the text of the autocomplete returns to its value after a close without applying

Given an autocomplete with a value, whose sheet search holds another text and a hint is marked
When the sheet closes by the answer «не применять»
Then the text of the field is the label of its value again

Covered: `projects/ui-kit-v2/src/lib/components/autocomplete/rt-autocomplete-sheet-pick.spec.ts`.

### SC-UKV-1978 — a mark survives a search, a mark whose option left is taken off

Given a select with a search whose sheet has «B» marked
When a query hides «B» and is cleared, and then the application takes «B» out of the options
Then after the query «B» is still marked; after «B» leaves the options nothing is marked. The
autocomplete takes a mark off when its hint leaves the list, and «Применить» goes off

Covered: `projects/ui-kit-v2/src/lib/components/select/rt-select-sheet-pick.spec.ts`,
`projects/ui-kit-v2/src/lib/components/autocomplete/rt-autocomplete-sheet-pick.spec.ts`.

### SC-UKV-1979 — with no options and no value the main action is not drawn

Given a select or an autocomplete with no options and no value, open in its sheet
When the sheet is shown
Then the footer holds no «Применить»

Covered: `projects/ui-kit-v2/src/lib/components/select/rt-select-sheet-pick.spec.ts`,
`projects/ui-kit-v2/src/lib/components/autocomplete/rt-autocomplete-sheet-pick.spec.ts`.

### SC-UKV-1992 — Escape in the search of the autocomplete sheet asks about a mark

Given the autocomplete open in its sheet with a hint marked and not applied
When Escape is pressed in the search of the sheet
Then the question is shown, the sheet stays open and the value does not change

Covered: `projects/ui-kit-v2/src/lib/components/autocomplete/rt-autocomplete-sheet-pick.spec.ts`.

### SC-UKV-1993 — «Применить» on the day the field holds closes without a change

Given a date without time with the value 10.09.2026, open in its sheet, nothing tapped; then a
date with time holding its value
When «Применить» is pressed
Then the sheet closes, the form gets no change and the field still shows 10.09.2026; the date with
time gets no change either

Covered: `projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet-footer.spec.ts`.

### SC-UKV-1994 — rows instead of cards show the mark by background and a check

Given a column filter and an autocomplete with `sheetCards` off, open in their sheets
When a row is tapped
Then the row gets the selected background, a semibold label and a check on the right; the row
marked before loses them; nothing is written until «Применить»

Covered: `projects/ui-kit-v2/src/lib/components/table/filter-header/rt-table-filter-header-sheet-pick.spec.ts`,
`projects/ui-kit-v2/src/lib/components/autocomplete/rt-autocomplete-sheet-pick.spec.ts`.

### SC-UKV-1980 — the main action of the autocomplete is off while hints load or fail

Given the autocomplete open in its sheet with a hint marked; then an empty autocomplete during its
first load
When its hints start loading, and then the loading ends with an error
Then «Применить» is off in both states; with no hints yet it stands off rather than leaving the
footer

Covered: `projects/ui-kit-v2/src/lib/components/autocomplete/rt-autocomplete-sheet-pick.spec.ts`.

### SC-UKV-1983 — a close makes the field touched, and only a written mark changes the value

Given a select with the value «A» in a form, open in its sheet
When the sheet closes with nothing changed, it opens again and «Применить» is pressed with «A»
marked
Then after the first close the field is touched and not dirty; after «Применить» the sheet is
closed and the form got no change of value

Covered: `projects/ui-kit-v2/src/lib/components/select/rt-select-sheet-pick.spec.ts`.

### SC-UKV-1990 — a repeated press of «Применить» while the sheet slides out writes once

Given a select whose sheet has «B» marked
When «Применить» is pressed twice, the second time while the sheet slides out
Then the field reports one change of value

Covered: `projects/ui-kit-v2/src/lib/components/select/rt-select-sheet-pick.spec.ts`.

### SC-UKV-1981 — the behaviour follows where the panel opened

Given a select on a phone with the sheet switched off, and a select opened in the sheet
When an option is tapped next to the first field, and the window of the second grows past the
threshold while its sheet is open, then an option is tapped there
Then the first writes and closes at once; the second only marks, as it was opened in the sheet

Covered: `projects/ui-kit-v2/src/lib/components/select/rt-select-sheet-pick.spec.ts`.

### SC-UKV-1954 — on a wide screen the fields keep their present behaviour

Given a select, a date without time, a multiselect and a colour palette on a screen wider than 480
When an option, a day, two options and a custom colour are picked next to their fields
Then the option and the day are written at once and their panels close, every press of the
multiselect writes, and the colour picker keeps «Отмена» and «Применить» under its area

Covered: `projects/ui-kit-v2/src/lib/components/select/rt-select-sheet-pick.spec.ts`.

## The panel of choice and the second screen

### SC-UKV-1959 — the panel of choice carries the places of the footer and the more template

Given a part that opens its panel through the panel of choice and gives a main action, an info line
and a more template from the application
When its sheet is shown
Then the main action stands at the full width of the footer, the info line above it, and «⋮» in the
header opens the second screen with the template; a part that gives no more template has no «⋮».
A field given `sheetMoreTemplate` passes it to its sheet the same way

Covered: `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet-places.spec.ts`,
`projects/ui-kit-v2/src/lib/components/select/rt-select-sheet-pick.spec.ts`.

### SC-UKV-1988 — the action input stays the place of the icon buttons of the header

Given a part that opens its panel through the panel of choice with an action template and a main
action
When its sheet is shown
Then the action template stands on the right of the header among the icon buttons, and the main
action stands in the footer

Covered: `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet-places.spec.ts`.

### SC-UKV-1987 — an own header gets the reset request, an own footer stands with the main action

Given a multiselect in the list look with its own header template and its own footer template
When its sheet is shown and the header calls the reset request
Then the marks are taken off; the footer template, the info line and «Готово» all stand in the
footer

Covered: `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet-templates.spec.ts`.

### SC-UKV-1958 — Escape on the second screen of a panel of choice returns to the first screen

Given a field opened through the panel of choice whose sheet shows the second screen of the more
When Escape is pressed
Then the first screen of the sheet is shown and the sheet stays open; Escape on the first screen
asks or closes as before

Covered: `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet-places.spec.ts`.

## The page filters

### SC-UKV-1955 — the page filters: «Применить» in the footer, «⋮» left of the reset in the header

Given the page filters with one second-screen filter declared, open in their sheet
When the sheet is shown
Then «Применить» stands at the full width of the footer, the reset is an icon button of the header
with «⋮» on its left, the second-screen filter is not on the first screen, and «⋮» opens the second
screen titled by the kit's title of the more, with that filter on it

Covered: `projects/ui-kit-v2/src/lib/components/page-header/bar/rt-page-bar-sheet-more.spec.ts`.

### SC-UKV-1956 — a field changed on the second screen of the filters counts as changed

Given the filters sheet whose second-screen filter was switched on its second screen
When the person returns to the first screen and presses the close button, answers «отмена» and
presses the reset
Then the question before closing is shown, and the reset is reported to the application

Covered: `projects/ui-kit-v2/src/lib/components/page-header/bar/rt-page-bar-sheet-more.spec.ts`.

### SC-UKV-1957 — page filters without a second-screen filter have no «⋮»

Given the page filters with no second-screen filter declared, open in their sheet
When the sheet is shown
Then the header has the reset and no «⋮»

Covered: `projects/ui-kit-v2/src/lib/components/page-header/bar/rt-page-bar-sheet-more.spec.ts`.

### SC-UKV-1965 — wider than a phone a second-screen filter is an ordinary filter

Given the page filters with one second-screen filter declared, on a screen wider than 480
When the filters are shown
Then the second-screen filter stands among the other filters, and there is no «⋮»

Covered: `projects/ui-kit-v2/src/lib/components/page-header/bar/rt-page-bar-sheet-more.spec.ts`.

### SC-UKV-1986 — a field inside the filters sheet applies into its filter, Escape closes the upper sheet

Given the filters sheet with a select filter whose own sheet is open over it, an option marked
When «Применить» of the select is pressed; then the select sheet is opened again and Escape is
pressed
Then the select holds the option and the filters sheet is still open with the filters not applied;
Escape closes the select sheet only

Covered: `projects/ui-kit-v2/src/lib/components/page-header/bar/rt-page-bar-sheet-more.spec.ts`.

## Menus and labels

### SC-UKV-1960 — a menu sheet keeps a tap that acts

Given the actions menu open in the sheet
When an item is tapped
Then the action is done and the sheet closes; the sheet has neither a main action nor an info line

Covered: `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet-places.spec.ts`.

### SC-UKV-1961 — the admin's state filter on a phone speaks Russian

Given the admin with the Russian labels, its state filter open in the sheet on a phone
When a state is tapped and the close button is pressed
Then the footer reads «Применить», and the question before closing shows its title, message and
answers in Russian

Covered: `apps/message-bus-admin-e2e/src/list-state-filter-sheet.narrow.spec.ts`.
