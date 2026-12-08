# What it is carried out by — the chat widget

The first column is the rule of the spec next to it verbatim. The second is where it is carried out
in the tree; the scenario it is checked by is named there too, and what exactly every scenario is
covered by is said in `scenarios.md`.

A rule without a line and a line without a rule is a divergence: the spec promises what is not in the
tree, or the tree holds what the spec is silent about.

- **The widget knows no server.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:RtChatWidgetComponent`; scenario `SC-UKV-2133`
- **The launcher opens and closes the panel, and the open state is two-way.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:open`; scenario `SC-UKV-2131`
- **The counter shows unread replies on a closed panel only.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:launcherLabel`; scenario `SC-UKV-2132`
- **The view is chosen by the consumer.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:view`; scenario `SC-UKV-2135`
- **The intake sends only a filled form.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.logic.ts:canSendIntake`; scenario `SC-UKV-2133`
- **A quick question in the form goes into the message field; in the conversation it is sent.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.logic.ts:withQuickQuestion`; scenario `SC-UKV-2134`
- **The conversation is the kit correspondence.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:RtChatComponent`; scenario `SC-UKV-2135`
- **The conversation mixes two looks of `rt-chat`.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.ts:promptComposer`; scenario `SC-UKV-2139`
- **The failure view offers «Try again».** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:retry`; scenario `SC-UKV-2135`
- **Texts are not built in.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:text`; scenario `SC-UKV-2136`
- **A failed robot check is said by the consumer's text above the send button.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:captchaError`; scenario `SC-UKV-2138`
- **Below 640 pixels the open panel takes the whole screen without rounding, and the launcher hides while the panel is open.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:FULLSCREEN_QUERY`; scenario `SC-UKV-2137`
- **Closing returns the focus to the launcher.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:launcher`; scenario `SC-UKV-2131`
