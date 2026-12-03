# Scenarios — the question queue of the assistant input

The numbers continue the numbering of the kit, from SC-UKV-2108.

### SC-UKV-2108 — the strip stands in the frame over the field only with a queue

Given the assistant input with an empty queue
When the queue gets two questions
Then the strip stands first in the input frame, over the text field
And with the queue empty again the strip is gone

Covered by the component spec of the assistant input.

### SC-UKV-2109 — the header shows the label of the application and the rows the questions in order

Given a queue of two questions and the label «В очереди · 2»
When the strip is drawn
Then the header reads «В очереди · 2» and the rows read the two questions in the given order

Covered by the component spec of the queue strip.

### SC-UKV-2110 — without a label of the application the header takes the kit label with the count

Given a queue of three questions and an empty `queueLabel`
When the strip is drawn
Then the header reads «Queued · 3»

Covered by the component spec of the queue strip.

### SC-UKV-2111 — the bin emits the id of its row and leaves the row in place

Given a queue of two questions
When the person presses the bin of the second row
Then `queueRemove` carries the id of the second question
And both rows are still drawn until the application changes the queue

Covered by the component spec of the queue strip.

### SC-UKV-2112 — the pencil turns its row into the edit, one row at a time

Given a queue of two questions
When the person presses the pencil of the first row
Then a field with the text of the first question stands in the place of that row
And a press on the pencil of the second row moves the edit to the second row

Covered by the component spec of the queue strip.

### SC-UKV-2113 — Enter and «Save» save the trimmed text and close the edit

Given the edit of a row with the text « Сколько заездов в январе? »
When the person presses Enter, or «Save»
Then `queueEdit` carries the id of the row and «Сколько заездов в январе?»
And the edit is closed

Covered by the component spec of the queue strip.

### SC-UKV-2114 — Shift+Enter neither saves nor closes the edit

Given the edit of a row
When the person presses Shift+Enter
Then nothing is emitted and the edit stays open

Covered by the component spec of the queue strip.

### SC-UKV-2115 — Esc and «Cancel» close the edit and emit nothing

Given the edit of a row with a changed text
When the person presses Esc, or «Cancel»
Then the edit is closed, the row shows its old text and nothing is emitted

Covered by the component spec of the queue strip.

### SC-UKV-2116 — a text of spaces alone is not saved

Given the edit of a row whose text is cleared to spaces
When the person presses Enter
Then nothing is emitted and «Save» is disabled

Covered by the component spec of the queue strip.

### SC-UKV-2117 — during a stoppable answer Enter sends the text and «Stop» stays

Given the assistant input with `sending` and `stoppable` and the text «Покажи свободные даты»
When the person presses Enter
Then `submitted` carries the text, the field is empty and the button is still «Stop»
And without `stoppable` the same Enter emits nothing

Covered by the component spec of the assistant input.

### SC-UKV-2118 — the chat passes the queue to its input and re-emits its events

Given the chat with a queue of two questions and the label «В очереди · 2»
When the person removes the second question and saves an edit of the first
Then the strip of the chat input shows the label and both questions
And the chat emits `queueRemove` with the second id and `queueEdit` with the first id and the new text
And during a running answer Enter in the chat input emits `send`

Covered by the queue spec of the chat.

### SC-UKV-2119 — a failed question draws the reason and «Ask again» under its bubble

Given the chat with a question `q2` whose failure reads «Нет доступа к ассистенту.» and is retryable
When the chat is drawn
Then under the bubble of `q2`, before «Copy», stands the reason and «Ask again»
And a press on «Ask again» emits `questionRetry` with `q2`, and neither `retry` nor `askAgain`

Covered by the question failure spec of the chat.

### SC-UKV-2120 — a failure without retry draws the reason alone, a question without failure draws no line

Given the chat with a question whose failure is not retryable, and a question without a failure
When the chat is drawn
Then the first question has the reason without «Ask again»
And the second question has no failure line

Covered by the question failure spec of the chat.

### SC-UKV-2121 — the subtitle of the header ends with an ellipsis at 375

Given the chat 375 wide with the subtitle «Отвечает по данным организации»
When the chat is drawn
Then the subtitle stands in one line, cut with an ellipsis before the header buttons

Not covered: the cut comes from the styles alone, and Jest lays out nothing; the snapshot of the showcase story `Phone` of the question failure holds it.

### SC-UKV-2122 — the content growth starts from one line without a corner

Given `rt-textarea` with `grow="content"` and the text of three lines
When the field is drawn
Then it starts from one row, draws no resize corner and takes the height of its text with the lines of its frame

Covered by the component spec of the multi-line field.

### SC-UKV-2123 — by default the field stays as before

Given `rt-textarea` without `grow`
When the field is drawn
Then its rows and its corner follow its inputs and it writes no height of its own

Covered by the component spec of the multi-line field.

### SC-UKV-2124 — while a question is sent «Ask again» is disabled

Given the chat with `sending` and a retryable failed question
When the chat is drawn
Then «Ask again» of the question is disabled

Covered by the question failure spec of the chat.

### SC-UKV-2125 — a save and a cancel give the focus back to the pencil

Given the row edit of the second queue row is open
When Esc closes it
Then the focus stands on the pencil of the second row

Covered by the component spec of the queue strip.

### SC-UKV-2126 — a disabled strip takes no press

Given the queue strip with `disabled`
When it is drawn
Then every pencil and every bin is disabled

Covered by the component spec of the queue strip.

### SC-UKV-2127 — a question that left the queue closes its edit

Given the row edit of the first question is open
When the question leaves the queue and comes back with the same id
Then it stands as a plain row and no edit is open

Covered by the component spec of the queue strip.

### SC-UKV-2128 — a question sent during an answer does not scroll the feed

Given the chat with `sending`, a stoppable answer and the feed scrolled up
When Enter sends a question
Then `send` is emitted and the feed keeps its scroll position

Covered by the component spec of the chat.

### SC-UKV-2129 — the read-only chat draws no «Ask again» under a question

Given the chat with `readonly` and a retryable failed question
When the chat is drawn
Then the failure line shows the reason and no «Ask again»

Covered by the question failure spec of the chat.

### SC-UKV-2130 — the buttons of the row edit carry key signs

Given a row edit of the queue strip is open
When it is drawn
Then «Cancel» is a filled secondary button with the key sign «Esc», «Save» a filled primary button with the key sign of the icon `enter`, and each names its key to a screen reader

Covered by the component specs of the queue strip and of the key sign.
