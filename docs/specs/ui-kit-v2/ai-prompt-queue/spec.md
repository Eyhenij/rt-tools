# The question queue of the assistant input

**Status:** in force · **Revision:** 2026-12-03 · **Scenario prefix:** `SC-UKV`
**Depends on:** the assistant input `rt-ai-prompt-input`, the assistant chat `rt-ai-chat`, the
multi-line field `rt-textarea`, the kit labels
**Laws:** `frontend-application`, `reuse-first`, `verifiability`
**Procedures:** none

Four parts of one approved mockup set, written by task RT-3894: the queue strip of the assistant
input, the failure line under a question of the chat, the one-line subtitle of the chat header and
the content growth of the multi-line field. The mockup is approved by the owner.

## Why

A question asked while an answer is still being written has nowhere to wait: the application either
drops it or sends it over the running answer. The person cannot see what waits, cannot fix a typo
in it and cannot take it back. A queued question that never reached an answer leaves no trace under
itself. The kit gets a strip of waiting questions inside the input frame, an edit of a question in
its place, and a failure line under a question of the chat. The kit keeps no queue and sends
nothing: the application gives the list and handles the events.

## Terminology

- **The queue** — the list of questions the application gives the input, each with an id and a text.
- **The queue strip** — the block at the top of the input frame that draws the queue.
- **The queue row** — one question of the strip.
- **The row edit** — a queue row turned into a field with «Cancel» and «Save».
- **The question failure** — the reason a question got no answer, given on a user message.
- **The failure line** — the line under the bubble of a question that has a failure.
- **The content growth** — the mode of `rt-textarea` whose height follows its text.

### What it is called in the interface

| In the domain    | On the screen                                                    |
| ---------------- | ---------------------------------------------------------------- |
| The queue strip  | the muted block over the text with a clock and «Queued · 3»      |
| The queue row    | the question in one line, the pencil and the bin on hover        |
| The row edit     | the field in the place of the row, «Cancel» and «Save» with key signs |
| The failure line | the red cross, the reason and «Ask again» under the bubble       |

## Rules

### The queue strip

- **An empty queue draws no strip; a queue of one question or more draws the strip at the top of the input frame, over the text field.**
- **The strip header is the clock icon and the label; the label is the input `queueLabel`, and an empty one is the kit label «Queued · {{count}}» with the number of questions.**
- **A queue row draws the question in one line and cuts a longer one with an ellipsis; its text starts where the text of the field starts.**
- **A queue row shows the pencil and the bin on hover and on focus inside it; on a device without hover both are always shown.**
- **A press on the bin emits `queueRemove` with the id of the row; the kit does not remove the row itself.**
- **The text field and the send button under the strip stay as they are without a queue: the queue does not lock the input.**
- **A disabled input disables the pencil, the bin, the field and the buttons of the row edit too.**
- **While a stoppable answer runs, Enter with a text that is not blank emits `submitted` and clears the draft; «Stop» stays on the button.** The application puts the question into the queue. A blank text emits nothing. The event carries the attached files too: a queue row holds the text alone, and the application keeps the files of a queued question.

### The row edit

- **A press on the pencil turns that row into the row edit with its text, and the field takes the focus.** One row is edited at a time: a press on another pencil moves the edit there.
- **The field of the row edit is `rt-textarea` with `grow="content"`; under it at the right edge stand two filled buttons of size `sm` with a gap of 8.** «Cancel» is secondary with the key sign «Esc», «Save» is primary with the key sign of the icon `enter`; the sign stands right of the label with the same gap of 8.
- **On a device with a coarse pointer the buttons of the row edit draw no key signs.** The buttons stay with their labels.
- **Enter in the field saves, Shift+Enter makes a new line, Esc cancels.**
- **A save emits `queueEdit` with the id and the trimmed text and closes the edit.**
- **A text of spaces alone is not saved: «Save» is disabled and Enter does nothing.**
- **A cancel closes the edit and emits nothing.**
- **A save and a cancel give the focus back to the pencil of the same row.**
- **A question that leaves the queue closes its edit and the focus moves to the first pencil; a question that comes back with the same id stands as a plain row.**
- **The focus ring of every control of the strip — the pencil, the bin, the field and the buttons of the edit — is drawn whole: neither the strip nor the input frame clips it.**
- **The labels of the strip and the edit are kit labels: «Edit», «Remove from queue», «Cancel» and «Save».**

### The chat passes the queue

- **`rt-ai-chat` passes its inputs `queue` and `queueLabel` to its input and re-emits `queueRemove` and `queueEdit` of it.**
- **A question sent while an answer runs does not scroll the feed to the bottom: it goes into the queue, not into the feed.**

### The question failure

- **A user message has the optional field `failure` with the reason text and the sign `retryable`; without it the question is drawn as before.**
- **The failure line stands right under the bubble, before «Copy», at the right edge: the cross icon, the reason and, with `retryable`, the button «Ask again».**
- **The failure line is at least 32 high; where the width is short the button moves to a second line at the right.**
- **A press on «Ask again» of a question emits `questionRetry` with the id of the question; it emits neither `retry` nor `askAgain`.**
- **While the chat input `sending` is `true`, the button «Ask again» of a question is disabled.**
- **In the read-only mode the failure line keeps the reason and draws no «Ask again».**

### The chat header

- **The subtitle of the chat header stands in one line and ends with an ellipsis instead of reaching the header buttons.**

### The content growth

- **`rt-textarea` takes the input `grow`: `fixed` keeps the field as before, `content` makes its height follow the text from one line to six, then the text scrolls.**
- **A field with `grow="content"` draws no resize corner and ignores `rows`.**
- **In the content growth a change of the field width recounts the height; a field that returns to `fixed` drops the height of the growth.**

### Layout

- **The drawn values are the ones of the approved mockup, and in the dark theme only the colours change.**
- **The strip has a padding of 6, the fill `bg/surface-subtle` and a bottom line `border/subtle`.** Its header has the clock 14 in `text/primary` and the label 12 in `text/muted`.
- **A queue row is 32 high with a radius of 8 and a left padding of 10.** So its text of 14 in `text/primary` stands in line with the text of the field.
- **The hover fill of a row is `bg/hover`.** The pencil and the bin are ghost icon buttons of size `xs` with the muted icons `pencil` and `trash`.
- **A key sign has a border of 1 with a radius of 4, paddings of 1 and 5, a least size of 18 and a text of 11 on 16; the border and the sign take the colour of the button label.**
- **The failure line holds the icon `times-circle` 16 in `state/danger` and the reason 13 in `state/error-text`.** The retry is a primary text button of size `sm` with the icon `sync`, the same as the retry of a live answer.

## What is out of scope

- Keeping the queue, its order and sending its questions: the application does it.
- Reordering the queue by drag.
- A failure of an assistant answer: the chat run error and the interrupted answer keep their rules.

## Contract

None: the parts are layout components and serve no procedure.

### Refusal codes

Not applicable.

## Data

- A queue item, `IRtAiPromptInput.QueueItem`: `id` — `string`, `text` — `string`.
- The edit event, `IRtAiPromptInput.QueueEdit`: `id` and the new `text`.
- A question failure, `IRtAiChat.QuestionFailure`: `message` — `string`, `retryable` — optional
  `boolean`.
- The content growth, `TRtTextareaGrow`: `'fixed' | 'content'`.

## Screens and states

| state                   | what is drawn                                                 |
| ----------------------- | ------------------------------------------------------------- |
| no queue                | the input as before                                           |
| queue, rest             | the strip with the header and the rows                        |
| queue, hover on a row   | the row with the hover fill, the pencil and the bin           |
| queue on a touch device | every row with the pencil and the bin                         |
| row edit                | the field in the place of the row, «Cancel», «Save» with key signs |
| failure with retry      | the reason and «Ask again» under the bubble                   |
| failure without retry   | the reason alone under the bubble                             |
| narrow, 375             | the button of the failure line on a second line at the right  |
| dark theme              | the same parts in the dark palette                            |

## Cross-cutting requirements

### Locales

New kit labels: «Queued · {{count}}», «Remove from queue». «Edit»,
«Cancel», «Save» and «Ask again» are the existing kit labels `uiEdit`, `uiCancel`, `uiSave` and
`aiRetry`. The showcase set gives the Russian ones; its `aiRetry` reads «Спросить ещё раз» for the
retry of a question and of a live answer alike. An application gives its own, as for every kit label.

### SEO

Not applicable: the kit is not indexed.

### Mobile layout

At 343 the queue rows keep the pencil and the bin shown and cut the question with an ellipsis; at
375 the button of the failure line moves to a second line at the right.

### Several objects

Several queued questions each have their own row; one row is edited at a time. Several questions
with a failure each draw their own line, and each press names its own question.

## Decisions

- **The failure retry is a new output `questionRetry`, not `askAgain`** — `askAgain` names an
  answer; one output for both would leave the application to guess what the id is.
- **The growth is measured by the field itself** — the CDK auto height counts the text without
  the paddings, while the kit field counts its height with them.

## Open questions

None.

## History of changes

- 2026-12-03 — the queue strip, the row edit, the question failure, the one-line subtitle and the
  content growth (RT-3894).
