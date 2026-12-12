# Scenarios — the support chat of the entry screens

The identifier goes at the start of the test title, followed by a dash. While a scenario is not
covered, it carries the mark "Not covered" with a reason.

### SC-AUTH-145 — a page without the settings of the chat carries no chat

Given a sign-in page whose theme properties hold no service address or no key for its realm, or
another page of the theme with both of them
When the page is drawn
Then it holds no chat and no headset icon, and no request leaves for a support service

### SC-AUTH-146 — each realm takes its own address and key, and a malformed address counts as absent

Given theme properties with entries of several realms, one of them with an address that is not a web
address
When the settings of each realm are read
Then a realm gets its own address and key, and a realm without a key or without a proper address gets
no chat

### SC-AUTH-147 — on a wide screen the chat opens from the round button in the corner

Given the sign-in or the registration page with the chat on a window 1440 pixels wide
When the person presses the round headset button
Then the window of the chat opens above the button in the bottom right corner, and the card holds no
headset icon

### SC-AUTH-148 — on a narrow screen the chat opens from the headset icon in the card

Given the sign-in or the registration page with the chat on a window 768 or 375 pixels wide
When the person presses the headset icon in the first row of the card
Then the window of the chat covers the whole screen, and the corner holds no round button

### SC-AUTH-149 — an unread reply marks the button, and opening the window clears the mark

Given a conversation with a reply written after the person last read it
When the page is drawn and then the person opens the window
Then the button that opens the chat carries a mark until the window opens, the service is told that
the conversation is read, and a reply that comes into the open window leaves no mark

### SC-AUTH-150 — the first letter opens a conversation

Given a page with the chat and a browser without a conversation
When the person fills in the name, the address and the question and sends the letter
Then the service gets the letter with the language of the page, and the window shows the conversation

### SC-AUTH-151 — a failed robot check keeps the letter and says so

Given a filled first letter
When the service refuses it for a failed robot check
Then the form keeps what was typed, shows the text about the check and asks for a new one

### SC-AUTH-152 — a first letter refused for any other reason keeps the form

Given a filled first letter
When the service refuses it or does not answer
Then the form keeps what was typed, shows that the letter did not go out and takes a new robot check
for the next attempt

### SC-AUTH-153 — a letter from a browser that already has a conversation shows that conversation

Given a page opened before a conversation started in another tab
When the person sends the first letter and the service answers that a conversation exists
Then the window shows that conversation

### SC-AUTH-154 — a returning person sees their conversation

Given a browser that holds a conversation
When the page is drawn and the window is opened
Then the window shows the messages of the person and of the support in the order of their time, and
no form

### SC-AUTH-155 — a reply appears by itself, also after the feed broke

Given an open conversation whose feed broke once
When the support writes a reply
Then the reply appears in the window without a reload, once

### SC-AUTH-156 — a message that did not go out is sent again

Given a conversation
When the person sends a message, the service does not take it, and the person presses «send again»
Then the message stays in the conversation as not sent and then as delivered, once, and one the
service took while its answer was lost does not go out a second time; an earlier message with the same
text does not stand for it

### SC-AUTH-157 — a conversation the service no longer gives returns the form

Given an open conversation
When the feed or a message is refused because the conversation is no longer this browser's
Then the window shows the form of the first letter

### SC-AUTH-158 — the window does not call to sign in

Given the sign-in or the registration page with the chat
When the window is opened in a browser without a conversation
Then the form of the first letter stands with no plate about the sign-in

### SC-AUTH-159 — an unconfirmed address shows the plate and does not stop the conversation

Given a conversation whose address is not confirmed
When the window is opened
Then the plate names the address above the messages, and the field of a message works

### SC-AUTH-160 — a conversation that did not load is loaded again on request

Given a page with the chat whose service does not answer
When the window is opened and the person presses «try again»
Then the refusal gives way to the conversation, and the entry form stays usable the whole time

### SC-AUTH-161 — the chat speaks the language of the page

Given a page in one of the six languages of the theme texts, or in another one
When the form of the first letter and a conversation with a message that did not go out are drawn
Then every text of the window stands in that language with the time of a message written its way, and
in English for another one

### SC-AUTH-162 — the robot check appears with the window, and a lost one is named

Given a page with the chat
When the window is opened, and the script of the check loads or does not
Then nothing of the check loads before the opening, the letter cannot be sent until the check is
passed, and a check that did not load is named beside the form

### SC-AUTH-163 — Webvisor does not record the chat

Given a page with the chat and a Metrika number
When the chat is drawn
Then its node carries `ym-hide-content`, and its fields carry `ym-disable-keys`

### SC-AUTH-164 — a browser the service says has no conversation gets the form

Given a browser without a conversation
When the service answers the call for the conversation without `conversation`, or refuses it as
`unauthenticated` or `not_found`, on opening the window or after a break of the feed
Then the window shows the form of the first letter, not a refusal with «try again»
