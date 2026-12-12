# What it is carried out by — the chat widget

The first column is the rule of the spec next to it verbatim. The second is where it is carried out
in the tree; the scenario it is checked by is named there too, and what exactly every scenario is
covered by is said in `scenarios.md`.

A rule without a line and a line without a rule is a divergence: the spec promises what is not in the
tree, or the tree holds what the spec is silent about.

- **The widget knows no server.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:RtChatWidgetComponent`; scenario `SC-UKV-2133`
- **The launcher opens and closes the panel, and the open state is two-way.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:open`, `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:launcher`; scenarios `SC-UKV-2131`, `SC-UKV-2246`
- **The counter shows unread replies on a closed panel only.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:launcherLabel`; scenarios `SC-UKV-2132`, `SC-UKV-2246`
- **The view is chosen by the consumer.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:view`; scenario `SC-UKV-2135`
- **A signed-in person has no form.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:shown`; scenario `SC-UKV-2244`
- **The form can offer to sign in.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:signInPrompt`; scenario `SC-UKV-2243`
- **A plate over the conversation asks to confirm the e-mail.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:confirmEmail`; scenario `SC-UKV-2245`
- **The intake sends only a filled form.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.logic.ts:canSendIntake`; scenario `SC-UKV-2133`
- **A quick question in the form goes into the message field; in the conversation it is sent.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.logic.ts:withQuickQuestion`; scenario `SC-UKV-2134`
- **The conversation is the kit correspondence.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:RtChatComponent`; scenario `SC-UKV-2135`
- **The conversation mixes two looks of `rt-chat`.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.ts:promptComposer`; scenario `SC-UKV-2139`
- **A bubble of the widget is no wider than 320.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.scss:bubble-max-width`; scenario `SC-UKV-2248` for a conversation outside the widget, the width in the widget is measured in the showcase against the approved frame
- **The sign of the header and of the launcher is the consumer's.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:glyph`; scenario `SC-UKV-2247`
- **The failure view offers «Try again».** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:retry`; scenario `SC-UKV-2135`
- **Texts are not built in.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:text`; scenario `SC-UKV-2136`
- **A failed robot check is said by the consumer's text above the send button.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:captchaError`; scenario `SC-UKV-2138`
- **A first letter that did not leave is said under the fields.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:intakeFailed`; scenario `SC-UKV-2168`
- **The robot check takes the whole width of the form body.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.html:captcha`; scenario `SC-UKV-2138`
- **Narrower than 1080 pixels the open panel takes the whole screen without rounding, and the launcher hides while the panel is open.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:FULLSCREEN_QUERY`; scenario `SC-UKV-2182`
- **A full-screen panel keeps its body in a column.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.scss:content-max-width`; no scenario: the column width is measured in the showcase against the approved frame
- **The placeholder has an error look.** — `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.ts:danger`; scenario `SC-UKV-2167`
- **The empty thread of `rt-chat` is the kit placeholder.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.html:chatEmptyThread`; scenario `SC-UKV-2178`
- **A conversation that did not load is said in the error look.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.ts:loadError`; scenario `SC-UKV-2176`
- **A list that did not load is said in the error look.** — `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts:errorTitle`; scenario `SC-UKV-2179`
- **The workspace has a background of its own.** — `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts:background`; scenario `SC-UKV-2169`
- **The phone menu button shows unread.** — `projects/ui-kit-v2/src/lib/components/page-header/rt-page-header.component.ts:menuUnread`, `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-rail.component.ts:menuUnread`; scenarios `SC-UKV-2180`, `SC-UKV-2177`
- **Closing returns the focus to the launcher.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat-widget/rt-chat-widget.component.ts:launcherButton`; scenarios `SC-UKV-2131`, `SC-UKV-2246`
