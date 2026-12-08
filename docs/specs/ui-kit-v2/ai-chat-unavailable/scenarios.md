# Scenarios — the assistant chat without access

The numbers continue the numbering of the kit, from SC-UKV-2162.

### SC-UKV-2162 — a chat without access draws the notice in the place of the composer

Given a chat with the reason «No access to the assistant.», a list of conversations and the line under the composer
When it is drawn in a narrow panel and on full screen
Then neither the composer, «New conversation», the tag «Read-only» nor the line under the composer stands, and a warning message with the reason stands in the place of the composer

### SC-UKV-2163 — the feed of a chat without access keeps copy and rating and loses the failure line

Given a chat without access with a written answer and a question with a failure
When it is drawn
Then the answer keeps «Copy» and the rating, the question keeps «Copy», and no failure line stands under the question

### SC-UKV-2164 — a blank reason turns nothing on, and the draft outlives the state

Given a chat with a draft in the composer and a reason of spaces
When the reason becomes a text and then empty again
Then with spaces the composer stands, with the text it leaves, and when it comes back it holds the same draft

### SC-UKV-2165 — a read-only chat without access draws no tag and one notice

Given a chat with `readonly`, a reason and a written answer
When it is drawn
Then no tag «Read-only» stands in the header, only the warning notice with the reason stands under the feed, and the answer keeps the rating

### SC-UKV-2166 — a chat without access puts the focus on «Conversations» after a conversation is chosen

Given a chat without access with a list of conversations
When the list is opened and a conversation is chosen
Then no composer stands and the focus stands on «Conversations»
