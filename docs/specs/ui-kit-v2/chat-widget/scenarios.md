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

### SC-UKV-2137 — below 640 the open panel takes the screen and the launcher hides

Given a screen 375 pixels wide
When the widget is closed, and then opened
Then the closed widget shows the launcher; the open panel has no rounding and the launcher is hidden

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
