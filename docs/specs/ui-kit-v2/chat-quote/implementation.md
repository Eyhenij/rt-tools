# What it is carried out by — the quote of a chat reply and the height of the conversation header

The first column is the rule of the spec next to it verbatim. The second is where it is carried out
in the tree, and the scenario it is checked by.

- **The quote stands inside the bubble above the text of the reply.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.html:rt-chat-quote`; `projects/ui-kit-v2/src/rich-editor/lib/components/chat/quote/rt-chat-quote.component.html:chat-message-quote`; scenario `SC-UKV-2170`
- **A reply without a quote is drawn as before.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.model.ts:quote` — the field is optional; scenario `SC-UKV-2171`
- **The text of a quote takes two lines at most and is cut by the ellipsis.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat/quote/rt-chat-quote.scss:line-clamp`; scenario `SC-UKV-2174`
- **The text of a recalled quote is muted and italic.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat/quote/rt-chat-quote.scss:__body--muted`; scenario `SC-UKV-2172`
- **A removed reply shows no quote.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat.component.html:rt-chat-quote` stands in the branch of a reply that is not removed; scenario `SC-UKV-2173`
- **The quote takes no press.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat/quote/rt-chat-quote.component.html:blockquote` holds text and no button. No scenario names this rule.
- **Next to the list the header of the messenger conversation ends on the line of the list header.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat-messenger.scss:header-on-list-line`; scenario `SC-UKV-2175`
- **In one column the header of the conversation keeps its own height.** — `projects/ui-kit-v2/src/rich-editor/lib/components/chat/rt-chat-messenger.scss:rt-workspace--single` is left out of the rule of the header; scenario `SC-UKV-2175`
