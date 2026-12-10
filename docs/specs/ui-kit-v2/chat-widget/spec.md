# The chat widget

**Status:** in force · **Revision:** 2026-12-10 · **Scenario prefix:** `SC-UKV`
**Depends on:** the correspondence `rt-chat` — the widget shows its thread and reply field
**Laws:** `frontend-application`, `reuse-first`, `mockups`
**Procedures:** none

The subdomain names the support chat widget of the kit: the launcher in the corner and the panel over
it with the first-letter form, the conversation or the load failure.

## Why

A site that wants a support chat in the corner of its pages builds it itself from the kit parts: a
round button, a panel over it, a first-letter form and the correspondence. Each such build places the
panel, the counter and the full screen of a phone its own way, and a mockup of such a page cannot be
drawn from the kit at all: the kit has no widget. One widget in the kit gives every consumer the same
look and the same states, and the mockups of the consumer are drawn from it.

## Terminology

| Term               | What it is                                                                                |
| ------------------ | ----------------------------------------------------------------------------------------- |
| The launcher       | the round button in the corner that opens and closes the panel                            |
| The panel          | the window over the launcher: header, body and footer                                     |
| The view           | what the body shows: the first-letter form, the conversation, or the load failure         |
| The intake         | the first-letter form: name, e-mail, message, quick questions, the robot check, send      |
| A quick question   | a ready question the person sends with one press instead of typing it                     |
| The robot check    | the consumer's own check that the person is not a robot, put into the form by a slot      |
| The column         | the body of a full-screen panel: no wider than 560 and centred, under a full-width header |
| The error look     | the kit placeholder with a danger sign on a danger plate, for a load that failed          |
| A signed-in person | a person the consumer already knows: the widget asks them neither name nor e-mail         |
| The sign-in plate  | the blue plate over the form that offers to sign in                                       |
| The e-mail plate   | the blue plate over the conversation that asks to confirm the e-mail                      |

### What it is called in the interface

| In the spec  | On the screen                                                             |
| ------------ | ------------------------------------------------------------------------- |
| The launcher | the round button with the speech bubble, or with the sign of the consumer |
| The intake   | the form «Имя», «Почта», «Сообщение», «Отправить»                         |

## Rules

- **The widget knows no server.** Every datum comes by an input and every action leaves by an output:
  the thread, the counter, the view, the sending flag; sending the intake, a reply, a quick question,
  a retry. The robot check is the consumer's template in a slot.
- **The launcher opens and closes the panel, and the open state is two-way.** The consumer may open
  the panel itself, for example by a link from a letter. With `launcher` off there is no round button:
  the panel stands at the bottom edge of the corner, and a button of the consumer's page opens it.
- **The counter shows unread replies on a closed panel only.** Zero hides it; an open panel hides it.
  Without the launcher there is no counter: the consumer shows the number on its own button.
- **The view is chosen by the consumer.** The form before a correspondence exists, the conversation
  after, the failure while the correspondence cannot be loaded.
- **A signed-in person has no form.** With `signedIn` the form view shows the conversation at once,
  empty or not: the first letter leaves by `send`, a quick question by `ask`. The failure view stays
  as it is for everyone.
- **The form can offer to sign in.** With `signInPrompt` the sign-in plate stands first in the form
  and scrolls with it; its button raises `signIn` and sends no letter. A signed-in person does not
  see it.
- **A plate over the conversation asks to confirm the e-mail.** The text of `confirmEmail`, the
  address included, is the consumer's; an empty one shows nothing. The plate stays while the thread
  scrolls under it, and writing is allowed; a panel too low for both scrolls them together.
- **The intake sends only a filled form.** Name, a valid e-mail and a message are required; while the
  consumer says it is sending, or keeps the send closed (the robot check is not passed yet), the button
  does not send.
- **A quick question in the form goes into the message field; in the conversation it is sent.** In
  the form the person sees what will be sent; in the conversation the question is a reply of its own.
- **The conversation is the kit correspondence.** Loading by skeletons, the empty thread, a failed
  reply with its retry and the reply field are those of `rt-chat`, not drawn again.
- **The conversation mixes two looks of `rt-chat`.** The plain bubbles (the author name, the grey own
  bubble) with the messenger reply field (a large field, a paperclip, a round send button) by its
  input `promptComposer`; the kit had no such pair, and the mockup draws it.
- **A bubble of the widget is no wider than 320.** A share of the narrow panel would tear a reply into
  extra lines, and on a tablet the bubble would stretch over the column
  (`--rt-chat-widget-bubble-max-width`).
- **The sign of the header and of the launcher is the consumer's.** `glyph` names it; an empty one
  leaves the speech bubble. The launcher of an open panel keeps the cross.
- **The failure view offers «Try again».** The button only raises the output; the consumer reloads.
  The view is the kit placeholder in its error look: «The conversation did not load», a hint to check
  the connection and the button with the refresh sign, centred in the body.
- **A first letter that did not leave is said under the fields.** The consumer passes `intakeFailed`;
  a danger message «The message was not sent…» stands under the fields, the typed text stays, and while
  the form is sending the message is not shown.
- **The robot check takes the whole width of the form body.** The slot is a grid cell of its own, so a
  consumer's check of any width does not stretch past the fields.
- **Texts are not built in.** The title and the response-time line come from the consumer; the field
  labels, the button labels and the accessible names have kit label keys with an English default, and
  every one of them can be replaced by an input. The time under a reply is the consumer's too: a
  reply without `dateLabel` shows the date and the time, as in every plain chat of the kit.
- **A failed robot check is said by the consumer's text above the send button.** An empty text shows
  nothing; the widget does not know why the check failed.
- **Narrower than 1080 pixels the open panel takes the whole screen without rounding, and the
  launcher hides while the panel is open.** A closed widget keeps its launcher on every width,
  unless the consumer turned it off. From
  1080 the panel floats in the corner over the launcher.
- **A full-screen panel keeps its body in a column.** The header spans the screen; the form, the
  thread, the reply field and the failure view stand in a column no wider than 560
  (`--rt-chat-widget-content-max-width`), centred.
- **Closing returns the focus to the launcher.** The keyboard does not start from the top of the page.
  Without the launcher the focus goes back to where it stood before the opening; if that element is
  gone from the page, the browser decides, and a person already in a field of the page stays there.

### The kit parts the widget states share

The mockup of the widget redrew the parts it stands on, and every consumer of them gets the change:

- **The placeholder has an error look.** `rt-empty-state` with `danger` colours its sign
  `--rt-color-state-danger` on the plate `--rt-color-state-danger-bg`; without it the placeholder is
  grey, as before.
- **The empty thread of `rt-chat` is the kit placeholder.** The comments sign, «No messages yet» and
  the hint «Write the first message — the reply will come here.», instead of a line of text.
- **A conversation that did not load is said in the error look.** `rt-chat` with an `error` and no
  text of its own titles it «The conversation did not load» and offers «Try again» with the refresh
  sign.
- **A list that did not load is said in the error look.** `rt-thread-list` with an empty `error` titles
  it «The list did not load» and offers «Try again».
- **The workspace has a background of its own.** `rt-workspace` takes `background`: `page` keeps the
  page underlay, `surface` gives the white surface. Narrower than 768 its cards are flat on white,
  without frames or rounding; at 768 they stay cards.
- **The phone menu button shows unread.** The burger of `rt-page-header` and of its rail carries the
  unread dot while any section of the folded menu is unread, a panel item included.

## What is out of scope

- **The transport of the thread, the robot check itself, analytics.** The consumer's.
- **Attachments of the intake.** The first letter is text; files go in the conversation.

## Contract

Not applicable: the widget is the surface of a component, not an exchange with a server.

### Refusal codes

Not applicable.

## Data

Not applicable: the widget stores nothing.

## Screens and states

| State                       | What is visible                                                          |
| --------------------------- | ------------------------------------------------------------------------ |
| Collapsed                   | the launcher alone                                                       |
| Collapsed with unread       | the launcher with the counter                                            |
| Intake                      | the panel with the form, the send button closed until the form is filled |
| Intake sending              | the send button with its spinner                                         |
| Intake with the robot check | the slot of the consumer above the send button                           |
| Robot check failed          | a danger message above the send button                                   |
| Conversation loading        | the thread skeletons                                                     |
| Conversation empty          | the empty thread and the reply field                                     |
| Conversation                | the thread, quick questions in the footer, the reply field               |
| Reply failed                | the failed reply with its retry                                          |
| Intake failed               | a danger message under the fields, the typed text kept                   |
| Intake with the sign-in     | the sign-in plate over the form, scrolling with it                       |
| Signed in                   | the conversation in place of the form, the reply field at once           |
| E-mail not confirmed        | the e-mail plate over the thread, the reply field open                   |
| Without the launcher        | the panel at the bottom edge of the corner, no round button              |
| Load failed                 | the error placeholder and «Try again», centred                           |

## Cross-cutting requirements

### Locales

The kit gives the label keys with an English default; the consumer translates them, as for every kit
label. The title, the status line and the robot-check text come translated from the consumer.

### SEO

Not applicable: the widget is not part of the page content.

### Mobile layout

Narrower than 1080 pixels the open panel takes the whole screen without rounding and the launcher is
hidden while it is open; the closed widget shows the launcher. The body stands in a centred column
no wider than 560.

### Several objects

Not applicable.

## Decisions

- **The widget lives in the `rich-editor` entry, beside the correspondence.** The argument: the main
  entry would pull the editor into the start set of the kit. The price: a consumer imports the widget
  from the second entry.
- **Signed in is an input, not a fourth view.** The argument: the consumer keeps choosing between the
  form, the conversation and the failure as before, and the widget decides what stands in place of
  the form. The price: a consumer that already passes the conversation view gains nothing from it.
- **The quick-question chain of the form is the widget's own.** The argument: putting the text into
  the message field is the same in every consumer. The price: the consumer cannot place it elsewhere.

## Open questions

- None.

## History of changes

- 2026-12-03 — proposed by the work about the chat widget.
- 2026-12-04 — in force: the code, the showcase and the mixed look of the conversation are merged.
- 2026-12-05 — the full screen moves from 640 to 1080 with a centred column of 560; the first letter
  that did not leave, the error look of the placeholder, the chat and the list; the workspace
  background; the unread dot on the phone menu button.
- 2026-12-10 — the signed-in person, the sign-in plate and the e-mail plate; the launcher can be turned
  off; the sign is the consumer's; a bubble is no wider than 320.

## Scenarios

The scenarios are in `scenarios.md`, what carries the rules out is in `implementation.md`.
