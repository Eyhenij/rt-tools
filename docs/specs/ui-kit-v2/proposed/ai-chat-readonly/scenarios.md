# Scenarios — the read-only assistant chat

The numbers continue the numbering of the kit, from SC-UKV-2040.

### SC-UKV-2040 — a read-only chat draws no composer and no new conversation

Given a chat with `readonly`, a list of conversations and a model given to the composer
When it is drawn in a narrow panel and on full screen
Then neither the composer nor «New conversation» stands in the header or over the column

Not covered: the code is not written yet.

### SC-UKV-2041 — a written answer keeps «Copy» and loses the rating

Given a read-only chat with a written answer that was rated «liked»
When it is drawn
Then its row of actions holds «Copy» alone

Not covered: the code is not written yet.

### SC-UKV-2042 — an interrupted answer keeps its label and loses «Ask again»

Given a read-only chat with a partial and an empty interrupted answer
When they are drawn
Then both draw «Answer interrupted», neither draws «Ask again», and the empty one draws no row of actions

Not covered: the code is not written yet.

### SC-UKV-2043 — the empty screen invites no question

Given a read-only chat with suggestions and no messages
When it is drawn
Then it reads «No messages yet» with no second line and no suggestion cards, and a title and a text given by the application stand in their place

Not covered: the code is not written yet.

### SC-UKV-2044 — a conversation of a read-only chat cannot be removed

Given a read-only chat with a list of conversations, once with `threadMenu` and once without
When the row actions are read
Then the menu holds «Copy ID» alone, and without the menu the row has no actions

Not covered: the code is not written yet.

### SC-UKV-2045 — the retry of a run error stays

Given a read-only chat with a run error that can be asked again
When «Ask again» is pressed
Then the chat emits `retry`

Not covered: the code is not written yet.

### SC-UKV-2046 — the focus goes to «Conversations» instead of the composer

Given a read-only narrow chat with the list of conversations open
When a conversation is chosen or the person returns to the feed
Then the focus stands on «Conversations», and `focusComposer()` moves nothing

Not covered: the code is not written yet.

### SC-UKV-2047 — turning the mode on and off keeps the draft

Given a drawn chat with a draft in the composer
When `readonly` is turned on and then off
Then the writing controls leave and come back, and the composer holds the same draft

Not covered: the code is not written yet.
