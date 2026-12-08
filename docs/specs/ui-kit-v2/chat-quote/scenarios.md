# Scenarios — the quote of a chat reply and the height of the conversation header

The prefix `SC-UKV` is shared across the domain together with the subdomains. The numbers go through:
the titles of the tests refer to them.

### SC-UKV-2170 — the quote stands above the text of a reply

Given an incoming reply and a reply of one's own carry a quote
When the thread is drawn
Then each bubble holds the author and the text of its quote before the text of the reply

### SC-UKV-2171 — a reply without a quote has no quote node

Given a reply carries no quote, or `null` in its place
When the thread is drawn
Then the bubble holds no quote

### SC-UKV-2172 — a recalled quote is marked

Given a reply carries a recalled quote
When the thread is drawn and the styles are read
Then the quote carries the muted modifier, and its text is muted and italic

### SC-UKV-2173 — a removed reply shows no quote

Given a removed reply carries a quote
When the thread is drawn
Then the bubble holds the removed mark and no quote

### SC-UKV-2174 — a long quote is cut after two lines

Given the styles of the quote
When they are read
Then the text of the quote is clamped to two lines

### SC-UKV-2175 — next to the list both headers end on one line

Given a workspace with the list and a messenger conversation side by side
When the styles of both headers are read
Then the inset above and the height of the two headers are the same
