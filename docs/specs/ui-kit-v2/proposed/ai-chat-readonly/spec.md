# The read-only assistant chat

**Status:** in force · **Revision:** 2026-12-01 · **Scenario prefix:** `SC-UKV`
**Depends on:** the assistant chat (its header, feed, composer, empty screen and list of
conversations), the interrupted answer of the assistant chat, the thread list of the kit
**Laws:** `frontend-application`, `reuse-first`, `verifiability`
**Procedures:** none

The product agreement of task RT-3800: one input of `rt-ai-chat` that takes away everything that
sends into a conversation or changes it.

## Why

An application shows conversations with the assistant to a person who may read them and may not
write: it cannot remove the composer, the new conversation, the rating, «Ask again» of an
interrupted answer or the removal of a conversation. The person sees controls whose press the
application has to refuse.

## Terminology

- **The read-only chat** — `rt-ai-chat` with the input `readonly` on.
- **A writing control** — a control whose press sends a question or changes a conversation.
- **The row actions** — what stands over a row of the list of conversations.

Terms of the chat — the question, the answer, the run, the run error, the rating, the conversation —
are declared by `docs/specs/ui-kit-v2/ai-chat/`; the interrupted answer and its action — by
`docs/specs/ui-kit-v2/ai-chat-interrupted/`.

### What it is called in the interface

| In the agreement            | On the screen                                                    |
| --------------------------- | ---------------------------------------------------------------- |
| The empty screen, read-only | the title «No messages yet.», with no second line                |
| The row actions, read-only  | «More actions» with «Copy ID» alone, or nothing without the menu |

## Rules

### The input

- **The chat has the boolean input `readonly`, off by default; a bare attribute turns it on.** A chat that does not set it draws and behaves as before.

- **The input may change on a drawn panel: the controls leave and come back, and the draft of the composer is kept.** The draft belongs to the application.

### What leaves

- **A read-only chat draws no composer.** With it leave «Send», «Stop», the buttons of the model, the effort and the mode, and the usage ring.

- **A read-only chat draws no «New conversation», neither in the header nor over the column of conversations.**

- **The header and the column head of a read-only chat are no lower than with a button in them, unless the application sets `--rt-ai-chat-header-height`.** With the close button off and no list, the header would otherwise shrink and part from the column head; a set token stays the whole height.

- **A read-only chat draws no rating under a written answer.** A rating already given is not drawn either.

- **A read-only chat draws no «Ask again» of an interrupted answer.** The label «Answer interrupted» stays.

- **An answer of a read-only chat whose row of actions holds nothing draws no row.**

- **A read-only chat draws no suggestion cards on its empty screen.**

- **A read-only chat offers no removal of a conversation: its row menu holds «Copy ID» alone, and without the menu the row has no actions at all.** The time of such a row stays visible under the pointer.

### The empty screen

- **The empty screen of a read-only chat reads «No messages yet.» with no second line, unless the application gives its own title or text.** The usual texts invite a question that cannot be asked.

### What stays

- **The header, the feed, the run line with its steps, the copy of a question and of an answer, the link cards, the sources, the loading and the line under the composer work in a read-only chat as before.**

- **Without the composer the line under it stands at the bottom of the panel with its inset below, wherever `disclaimerPosition` puts it.** The inset of the line above the composer is zero below, and the line would stick to the edge.

- **A run error keeps «Ask again» when the answer can be asked again, and its press emits `retry`.** The owner keeps the retry.

- **The list of conversations opens, searches, loads more and chooses a conversation as before.**

### Focus

- **Where the chat would put the focus into the composer, a read-only narrow panel puts it on «Conversations», and a chat without that button leaves the focus where it is.**

- **`focusComposer()` of a read-only chat does nothing.**

## What is out of scope

- Who may read and who may write: the application decides and sets the input.
- What the application draws itself — the attachments template and its block renderers: the chat
  does not hide their controls.
- The outputs of the chat: none is removed or renamed.
- `rt-chat` and `rt-ai-prompt-input`.

## Contract

None: the part is a layout component and serves no procedure.

### Refusal codes

Not applicable.

## Data

Nothing is stored. The input `readonly` is a `boolean` read through `booleanAttribute`.

## Screens and states

| state                   | what is drawn                                                   |
| ----------------------- | --------------------------------------------------------------- |
| empty                   | the empty screen with «No messages yet.», no cards, no composer |
| loading                 | the spinner, no composer                                        |
| conversation            | questions and answers with «Copy», no rating, no composer       |
| interrupted             | the label under the answer, no «Ask again»                      |
| running                 | the answer as it is written, no «Stop»                          |
| error                   | the run error with «Ask again», no composer                     |
| list of conversations   | the rows with «Copy ID» in the menu or with no actions          |
| column of conversations | the column head without «New conversation»                      |

The drawn values are the ones of the approved mockup.

## Cross-cutting requirements

### Locales

The title is the existing kit label of an empty thread, `chatEmptyThread`: «No messages yet.» in
the kit set, «Сообщений пока нет.» in the showcase set, any other from the application. No label is
added.

### SEO

Not applicable: the kit is not indexed.

### Mobile layout

The narrow panel draws the same parts; without the composer the feed takes its room.

### Several objects

Each chat on a page reads its own input.

## Decisions

- **The mode is one input, not a switch per control** — the owner asked for a mode; separate switches
  would let a reader keep a writing control by omission.
- **The removal of a conversation, «Ask again» of an interrupted answer and the suggestion cards
  leave too** — the owner's choice «Убрать все три (Recommended)».
- **The empty screen reads «No messages yet.»** — the owner's choice «No messages yet» (Recommended).
- **The label of an empty thread is taken, not a new one** — the kit already says these words; a
  second label with the same text would need its own translation.
- **The retry of the run error stays** — the owner's words.
- **The line under the composer stays** — it warns the reader of the same answers; the owner sees it
  on the mockup.

## Open questions

None.

## History of changes

- 2026-12-01 — the agreement written for RT-3800 from the grill.
