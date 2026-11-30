# Scenarios — the filters sheet of a thread list

The numbers continue the numbering of the second kit and stay when the agreement merges. Every
scenario is on a phone, width 375, unless it says otherwise.

## The places

### SC-UKV-2032 — the filters sheet: «Применить» in the footer, the reset in the header, no «⋮»

Given a thread list with filters, on a phone
When the filter button is pressed
Then the bottom sheet shows the close button on the left of its header, «Фильтры» in its centre and
the round reset icon `ico-reset` named «Сбросить» on its right; «Применить» stands at the full width
of the footer; the sheet has no «⋮», no second screen and no info line

Not covered: the code is not written yet; the test that covers it is named at the merge.

## The mark and the main action

### SC-UKV-2033 — one tap in the state select marks the filters sheet

Given the filters sheet of a thread list with no filter applied
When the state select of the sheet is opened and a state is tapped in its own sheet
Then the select's sheet closes on the tap without «Применить» of its own and without the question,
the select holds the state, the filters sheet is still open with «Применить» at its bottom, and the
list and the indicator are as before the opening

Not covered: the code is not written yet; the test that covers it is named at the merge.

### SC-UKV-2034 — «Применить» writes the marks and closes the sheet

Given the filters sheet with a state marked and not applied
When «Применить» is pressed
Then the sheet closes, the list is read by that state, and the indicator on the filter button is
shown

Not covered: the code is not written yet; the test that covers it is named at the merge.

### SC-UKV-2035 — the reset clears the marks and «Применить» writes them

Given a thread list narrowed by a state, its filters sheet open
When the reset is pressed, and then «Применить» is pressed
Then after the reset the sheet stays open, the fields narrow nothing, and the list and the
indicator stay narrowed; after «Применить» the sheet closes, the list shows every state and the
indicator is gone

Not covered: the code is not written yet; the test that covers it is named at the merge.

### SC-UKV-2036 — the reset is off when there is nothing to reset

Given a thread list with no filter applied, its filters sheet open with no mark
When the sheet is shown, and then a state is marked
Then first the reset is off; after the mark it is on

Not covered: the code is not written yet; the test that covers it is named at the merge.

### SC-UKV-2044 — a mark the consumer reports counts as a mark

Given the filters sheet whose fields hold their starting values, and a consumer that reports a mark
by its input
When the consumer reports the mark, and the close button is pressed
Then the question before closing is shown

Not covered: the code is not written yet; the test that covers it is named at the merge.

### SC-UKV-2045 — «Применить» with no mark reports the apply and closes

Given a thread list narrowed by a state, its filters sheet open with no mark
When «Применить» is pressed
Then the apply is reported once, the sheet closes, and the list and the indicator stay narrowed by
that state

Not covered: the code is not written yet; the test that covers it is named at the merge.

### SC-UKV-2046 — a repeated «Применить» while the sheet slides out writes nothing more

Given the filters sheet with a state marked and not applied
When «Применить» is pressed twice before the sheet is gone
Then the apply is reported once and the list is read once

Not covered: the code is not written yet; the test that covers it is named at the merge.

### SC-UKV-2047 — after «Применить» the focus returns to the filter button

Given the filters sheet with a state marked, the focus on «Применить»
When «Применить» is pressed by the keyboard
Then the sheet closes and the focus stands on the filter button of the list

Not covered: the code is not written yet; the test that covers it is named at the merge.

### SC-UKV-2048 — the reset that turns itself off gives the focus to «Применить»

Given a thread list with no filter applied, its filters sheet open with a state marked, the focus on
the reset
When the reset is pressed by the keyboard
Then the mark is gone, the reset carries `disabled`, and the focus stands on «Применить»

Not covered: the code is not written yet; the test that covers it is named at the merge.

### SC-UKV-2049 — applied filters changed from outside replace the marks

Given the filters sheet with a state marked and not applied
When the consumer applies another state from outside while the sheet is open, and the close button
is pressed
Then the select shows the state applied from outside, and the sheet closes at once, without the
question

Not covered: the code is not written yet; the test that covers it is named at the merge.

### SC-UKV-2050 — Escape on the select's own sheet closes that sheet only

Given the filters sheet with a state marked, and the state select's own sheet open above it
When Escape is pressed
Then the select's sheet closes, the filters sheet stays open with the mark, and no question is shown

Not covered: the code is not written yet; the test that covers it is named at the merge.

## Closing

### SC-UKV-2037 — a close with a mark not applied asks

Given the filters sheet with a state marked and not applied
When the close button is pressed, and after «cancel» the same is tried by the backdrop, a swipe and
Escape
Then each time the question before closing is shown with «apply», «do not apply» and «cancel», and
«cancel» keeps the sheet open with the mark

Not covered: the code is not written yet; the test that covers it is named at the merge.

### SC-UKV-2038 — «do not apply» drops the marks

Given the question before closing shown over the filters sheet with a state marked
When «do not apply» is pressed, and then the filter button is pressed again
Then the sheet closes and the list stays as it was; the sheet opens again with the applied filters,
not the dropped mark

Not covered: the code is not written yet; the test that covers it is named at the merge.

### SC-UKV-2039 — a value changed and returned is no mark

Given the filters sheet opened with no mark
When another state is tapped in the state select, then the state of the opening is tapped in it
again, each by one tap, and the close button is pressed
Then the sheet closes at once, without the question

Not covered: the code is not written yet; the test that covers it is named at the merge.

### SC-UKV-2040 — a reset, then a close, asks nothing, as the page filters do

Given a thread list narrowed by a state, its filters sheet open
When the reset is pressed, and then the close button is pressed
Then the sheet closes at once, without the question; the list and the indicator stay narrowed by
that state, and the sheet opens again with that state

Not covered: the code is not written yet; the test that covers it is named at the merge.

### SC-UKV-2056 — a close the consumer asks for reports the drop

Given the filters sheet with a state marked and not applied
When the consumer closes the sheet from outside
Then the sheet closes without the question, the drop is reported, and the list stays narrowed by the
applied filters

Not covered: the code is not written yet; the test that covers it is named at the merge.

## The indicator

### SC-UKV-2051 — the indicator switched off by the input is never drawn

Given a thread list narrowed by a state, with the indicator switched off by its input
When the list is shown, and then its filters sheet is opened
Then the filter button shows no dot, and the reset in the sheet is on

Not covered: the code is not written yet; the test that covers it is named at the merge.

## Where the panel opened

### SC-UKV-2041 — wider than a phone the filters are unchanged

Given a thread list with filters on a screen wider than 480
When the filter button is pressed and a state is picked
Then the filters panel opens next to the button, the list is read by that state at once, and the
panel has no «Применить» and no reset

Not covered: the code is not written yet; the test that covers it is named at the merge.

### SC-UKV-2042 — the sheet switched off keeps the panel next to the button

Given a thread list with its sheet switched off, on a phone
When the filter button is pressed and a state is picked
Then the panel opens next to the button, no bottom sheet is open, and the list is read by that
state at once

Not covered: the code is not written yet; the test that covers it is named at the merge.

### SC-UKV-2052 — the setting of the application keeps the panel next to the button

Given an application that provides `RT_POPOVER_SHEET` as false, a thread list with filters, on a
phone
When the filter button is pressed and a state is picked
Then the panel opens next to the button, no bottom sheet is open, and the list is read by that
state at once

Not covered: the code is not written yet; the test that covers it is named at the merge.

### SC-UKV-2057 — the place is taken at the opening

Given the filters sheet open on a phone with a state marked
When the screen grows wider than 480 while the sheet is open, and «Применить» is pressed
Then the sheet stays a bottom sheet until it closes, the mark is not written before «Применить», and
«Применить» writes it

Not covered: the code is not written yet; the test that covers it is named at the merge.

## Several objects

### SC-UKV-2058 — two lists on a page keep their own marks

Given two thread lists with filters on one page, on a phone
When a state is marked in the filters sheet of the first list, the sheet is applied, and the filters
sheet of the second list is opened and closed
Then only the first list reports the apply, the second list reports no apply, and its sheet closes
at once, without the question

Not covered: the code is not written yet; the test that covers it is named at the merge.

## Every consumer

### SC-UKV-2053 — a consumer whose fields write at once sees the question after the write

Given a thread list whose consumer writes a filter field into the list at once, on a phone
When the filter button is pressed, a value is changed in the sheet, and the close button is pressed
Then the list is read by the new value at the change, the question before closing is shown, and
after «do not apply» the list stays read by the new value

Not covered: the code is not written yet; the test that covers it is named at the merge.

## The admin

### SC-UKV-2043 — the admin's chat section narrows by state only by «Применить»

Given the chat section of the admin with the Russian labels, on a phone
When the filter button of the list is pressed, a state is picked in the sheet, and then «Применить»
is pressed
Then before «Применить» the list of talks and the indicator are unchanged and the footer reads
«Применить», the reset reads «Сбросить»; after it the sheet closes and the list holds only the
talks of that state

Not covered: the code is not written yet; the test that covers it is named at the merge.

### SC-UKV-2054 — the admin's indicator lights by the state, not by the site

Given the chat section of the admin on a phone, with all talks shown
When a site is chosen in the search place of the list; then a state is picked in the filters sheet
and «Применить» is pressed
Then after the site the filter button shows no dot; after «Применить» it shows the dot

Not covered: the code is not written yet; the test that covers it is named at the merge.

### SC-UKV-2055 — a refused read after «Применить» keeps the filter applied

Given the chat section of the admin on a phone, the filters sheet with a state marked, and a read
of the talks that is refused
When «Применить» is pressed, then the retry of the list is pressed, and then the filter button
Then the list shows the refusal with its retry, the retry reads with the same state, the indicator
stays shown, and the sheet opens with that state

Not covered: the code is not written yet; the test that covers it is named at the merge.

### SC-UKV-2059 — a refused first read shows its retry on a wide screen

Given the chat section of the admin wider than 480, and the first read of the talks refused
When the section opens, and then the retry of the list is pressed with the service answering
Then the list shows the refusal with its retry in place of the rows, and after the retry the talks
are shown

Not covered: the code is not written yet; the test that covers it is named at the merge.
