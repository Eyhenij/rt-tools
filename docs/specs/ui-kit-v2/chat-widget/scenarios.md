# Scenarios — the chat widget

The prefix `SC-UKV` is shared across the domain together with the subdomains. The numbers go through:
the titles of the tests refer to them.

### SC-UKV-2131 — the launcher opens and closes the panel

Given a closed widget
When the person presses the launcher, and then the close button of the header or Escape
Then the panel opens with the focus on its close button, the open output says so, a full-screen panel
is modal, and after closing the focus is on the launcher

Covered: `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts`.

### SC-UKV-2132 — the counter shows on a closed panel only

Given three unread replies
When the panel is closed, then opened, then the counter becomes zero
Then the counter shows 3, hides on the open panel, and stays hidden at zero

Covered: `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts`.

### SC-UKV-2133 — the intake sends only a filled form

Given the intake view
When the e-mail is not valid, or the consumer keeps the send closed, or it is sending
Then the send button does not send; with every field filled and nothing closing it, it sends the
name, the e-mail and the message once

Covered: `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.logic.spec.ts`,
`projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts`.

### SC-UKV-2134 — a quick question goes into the field in the form and is sent in the conversation

Given quick questions
When the person presses one in the intake, and one in the conversation
Then the first lands in the message field after the typed text; the second leaves by the output

Covered: `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.logic.spec.ts`,
`projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts`.

### SC-UKV-2135 — the failure view asks for a retry

Given the load failed view
When the person presses «Try again»
Then the retry output fires and the panel stays open

Covered: `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts`.

### SC-UKV-2136 — kit labels stand until an input replaces them

Given no label inputs
When the widget renders the intake
Then the field and button labels are the kit labels, and a passed input replaces its label

Covered: `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts`.

### SC-UKV-2138 — a failed robot check shows the consumer's text

Given the intake view
When the consumer passes the robot-check text, and then an empty one
Then a danger message with the text stands above the send button, and then it is gone

Covered: `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts`.

### SC-UKV-2139 — the conversation takes the messenger reply field with the plain bubbles

Given a chat with `promptComposer` and without `messenger`
When the chat renders and a draft is set
Then the reply field is the messenger one (a large field, a paperclip and a round send button inside
its frame), the bubbles keep the author name and the grey own bubble, and the draft is read back

Covered: `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat-reply-field.component.spec.ts`.

### SC-UKV-2167 — the placeholder in its error look colours the sign danger

Given `rt-empty-state` with a sign
When it renders without `danger`, and then with it
Then the plain one stays grey; with `danger` the host carries the error class and the sign is coloured
`--rt-color-state-danger`

Covered: `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.spec.ts`.

### SC-UKV-2168 — a first letter that did not leave is said under the fields

Given the intake view
When the consumer passes `intakeFailed`, and then sends again
Then a danger message «The message was not sent…» stands under the fields, and it is hidden while the
form is sending

Covered: `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts`.

### SC-UKV-2169 — the workspace takes a white background by its input

Given a workspace with cards
When it renders without `background`, with `page`, and with `surface`
Then only `surface` gives the white background class; the other two keep the page underlay

Covered: `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.spec.ts`.

### SC-UKV-2177 — the rail burger carries the unread dot of the folded menu

Given the vertical header on a phone
When a section is unread, none is, and only an item of a section panel is
Then the burger shows the dot in the first and the third case and none in the second

Covered: `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.spec.ts`.

### SC-UKV-2178 — the empty thread is the kit placeholder

Given `rt-chat` with no messages
When it renders the thread
Then the kit placeholder stands there with the comments sign, «No messages yet» and its hint

Covered: `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.spec.ts`.

### SC-UKV-2179 — a list that did not load is said in the error look

Given `rt-thread-list` with an empty `error`
When it renders
Then the placeholder is in its error look, titled «The list did not load», with «Try again» and the
refresh sign, and the button raises `retry`

Covered: `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.states.spec.ts`.

### SC-UKV-2180 — the header burger carries the unread dot of the folded menu

Given the horizontal header on a narrow screen
When a section is unread, none is, and only an item of a section panel is
Then the burger shows the dot in the first and the third case and none in the second

Covered: `projects/ui-kit-v2/src/lib/components/page-header/rt-page-header.component.spec.ts`.

### SC-UKV-2181 — the failure view is the error placeholder with «Try again»

Given the load failed view
When the widget renders it
Then the body shows the placeholder in its error look, «The conversation did not load», the hint and
the button with the refresh sign

Covered: `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts`.

### SC-UKV-2182 — narrower than 1080 the open panel takes the screen and the launcher hides

Given a screen narrower than 1080 pixels
When the widget is closed, and then opened
Then the closed widget shows the launcher; the open panel takes the screen without rounding, the
launcher is hidden, and the widget asks the media query `(max-width: 1079.98px)`

Covered: `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts`.

### SC-UKV-2176 — a conversation that did not load is said in the error look

Given `rt-chat` with an `error` and no text of its own
When it renders
Then the placeholder is in its error look, titled «The conversation did not load», with «Try again»
and the refresh sign

Covered: `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.spec.ts`.

### SC-UKV-2243 — the form offers to sign in

Given the open widget with the form view and `signInPrompt`
When the person presses the button of the plate
Then the plate stands first in the form, the widget raises `signIn` and sends no letter; the
conversation view and a signed-in person show no plate

Covered: `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts`.

### SC-UKV-2244 — a signed-in person writes at once

Given the open widget with the form view and `signedIn`
When the person writes the first letter or presses a quick question
Then the conversation stands in place of the form, the letter leaves by `send` and the question by
`ask`, and what was typed in the form before signing in is untouched; the failure view stays

Covered: `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts`.

### SC-UKV-2245 — the plate asks to confirm the e-mail

Given the conversation view and a text in `confirmEmail`
When the widget renders it
Then the plate with the text stands over the thread and the reply field is open; an empty text, the
form and the failure view show no plate

Covered: `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts`.

### SC-UKV-2246 — the widget without the launcher

Given the widget with `launcher` off and unread replies
When the consumer's button opens the panel and the person closes it
Then there is neither the launcher nor the counter, and the focus returns to the consumer's button;
a button that is gone from the page does not break the closing, and a person already in a field of
the page stays there when the consumer closes the panel

Covered: `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts`.

### SC-UKV-2247 — the sign of the header and of the launcher is the consumer's

Given the widget with `glyph`
When it is closed, and then opened
Then the header and the closed launcher draw that sign, the open launcher draws the cross, and an
empty `glyph` leaves the speech bubble

Covered: `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.spec.ts`.

### SC-UKV-2248 — outside the widget a reply keeps its own width

Given a plain conversation of `rt-chat` outside the widget in a thread wider than 600 pixels, and a
messenger one on a phone
When a person reads a reply longer than one line
Then the plain reply is 480 pixels wide, and the messenger one takes 85% of the thread, as before the
widget got its own limit

Covered: `apps/message-bus-admin-e2e/src/chat-section.spec.ts`, `apps/auth-example-e2e/src/layout.spec.ts`.
