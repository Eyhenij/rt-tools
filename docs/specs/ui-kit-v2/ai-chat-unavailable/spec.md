# The assistant chat without access

**Status:** in force · **Revision:** 2026-12-04 · **Scenario prefix:** `SC-UKV`
**Depends on:** the assistant chat (its header, feed, composer and list of conversations), the
read-only assistant chat, the question failure of the assistant chat
**Laws:** `frontend-application`, `reuse-first`, `verifiability`
**Procedures:** none

One input of `rt-ai-chat` that names why the person cannot write to the assistant now. It is
written by task RT-3918 and stands as a subdomain of its own next to `ai-chat` and
`ai-chat-readonly`. The mockup is approved by the owner.

## Why

An application queues a question while the assistant answers the previous one. If the person loses
the right to the assistant while the question waits, the server refuses it. The chat then keeps the
composer and «New conversation»: the person writes again and gets the same refusal, and nothing
says why.

## Terminology

- **The chat without access** — `rt-ai-chat` whose input `unavailableNotice` holds text.
- **The reason** — the text of `unavailableNotice`: what the application tells the person.
- **The notice of the reason** — the warning message in the place of the composer.

Terms of the chat — the question, the answer, the rating, the conversation, the line under the
composer — are declared by `docs/specs/ui-kit-v2/ai-chat/`; the read-only chat and its tag — by
`docs/specs/ui-kit-v2/ai-chat-readonly/`; the question failure — by
`docs/specs/ui-kit-v2/ai-prompt-queue/`.

### What it is called in the interface

| In the agreement          | On the screen                                                              |
| ------------------------- | -------------------------------------------------------------------------- |
| The notice of the reason  | a warning message with the text the application gives, e.g. «Нет доступа к ассистенту. Право на него выдаёт владелец организации.» |

## Rules

### The input

- **The chat has the text input `unavailableNotice`, empty by default; text that is not blank turns the state on.** A chat that does not set it, or sets only spaces, draws and behaves as before.

- **The input may change on a drawn panel: the composer leaves and comes back, and the draft of the composer is kept.** The draft belongs to the application.

### What leaves

- **A chat without access draws no composer and no «New conversation», neither in the header nor over the column of conversations.** With the composer leave the queue, «Send», «Stop» and the buttons of the model, the effort and the mode.

- **A chat without access draws no tag «Read-only».** The state is not the read-only mode: the person may have written before and may write again when the right comes back.

- **A chat without access draws no line under the composer.** The approved frame ends with the notice.

- **A chat without access draws no failure line under a question.** A retry gets the same refusal, and the notice already names the reason.

### The notice of the reason

- **A chat without access draws the notice of the reason in the place of the composer.** It is a warning message with the role of a status, and it keeps the insets of the read-only notice.

- **A chat that is read-only and without access draws as a chat without access: no tag, one notice, the notice of the reason.** The owner's words: no tag «Read-only» in this state.

### What stays

- **The header keeps «Full screen», «Conversations» and «Close», and the feed keeps the copy of a question and of an answer and the rating of an answer.**

- **Where the chat would put the focus into the composer, a chat without access puts it where a read-only chat puts it.** `focusComposer()` does nothing, as there is no composer.

## What is out of scope

- Who has access: the application decides and sets the input.
- The removal of a conversation in the list: the frame does not draw it, and it stays as in the
  usual chat.
- The empty screen and its suggestion cards: no frame draws them in this state, and they stay as in
  the usual chat.
- «Ask again» of an interrupted answer and the retry of a run error: the application keeps them or
  clears the error.
- The outputs of the chat: none is removed or renamed.

## Contract

None: the part is a layout component and serves no procedure.

### Refusal codes

Not applicable.

## Data

Nothing is stored. The input `unavailableNotice` is a `string`; the state is on when its trimmed
text is not empty.

## Screens and states

| state                 | what is drawn                                                                |
| --------------------- | ---------------------------------------------------------------------------- |
| conversation          | questions with «Copy», answers with «Copy» and the rating, the notice        |
| question failure      | the question without its failure line, the notice                            |
| narrow panel, 375     | the same parts; the text of the notice wraps                                 |
| dark theme            | the same parts with the tokens of the dark theme                             |

The drawn values are the ones of the approved mockup: Figma `8906:8780`, `8989:4083`, `8989:4473`
and the variant `State=no access` `8989:575`.

## Cross-cutting requirements

### Locales

The kit adds no label: the reason comes from the application in its language.

### SEO

Not applicable: the kit is not indexed.

### Mobile layout

The narrow panel draws the same parts; without the composer the feed takes its room.

### Several objects

Each chat on a page reads its own input.

## Decisions

- **The state is one text input, not a flag beside a text** — a flag would allow a state turned on
  with no reason to show.

## Open questions

None.

## History of changes

- 2026-12-04 — the agreement written for RT-3918 from the approved frames.
