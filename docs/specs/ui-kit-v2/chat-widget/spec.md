# The chat widget

**Status:** in force · **Revision:** 2026-12-04 · **Scenario prefix:** `SC-UKV`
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

| Term             | What it is                                                                           |
| ---------------- | ------------------------------------------------------------------------------------ |
| The launcher     | the round button in the corner that opens and closes the panel                       |
| The panel        | the window over the launcher: header, body and footer                                |
| The view         | what the body shows: the first-letter form, the conversation, or the load failure    |
| The intake       | the first-letter form: name, e-mail, message, quick questions, the robot check, send |
| A quick question | a ready question the person sends with one press instead of typing it                |
| The robot check  | the consumer's own check that the person is not a robot, put into the form by a slot |

### What it is called in the interface

| In the spec  | On the screen                                     |
| ------------ | ------------------------------------------------- |
| The launcher | the round button with the speech-bubble sign      |
| The intake   | the form «Имя», «Почта», «Сообщение», «Отправить» |

## Rules

- **The widget knows no server.** Every datum comes by an input and every action leaves by an output:
  the thread, the counter, the view, the sending flag; sending the intake, a reply, a quick question,
  a retry. The robot check is the consumer's template in a slot.
- **The launcher opens and closes the panel, and the open state is two-way.** The consumer may open
  the panel itself, for example by a link from a letter.
- **The counter shows unread replies on a closed panel only.** Zero hides it; an open panel hides it.
- **The view is chosen by the consumer.** The form before a correspondence exists, the conversation
  after, the failure while the correspondence cannot be loaded.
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
- **The failure view offers «Try again».** The button only raises the output; the consumer reloads.
- **Texts are not built in.** The title and the response-time line come from the consumer; the field
  labels, the button labels and the accessible names have kit label keys with an English default, and
  every one of them can be replaced by an input. The time under a reply is the consumer's too: a
  reply without `dateLabel` shows the date and the time, as in every plain chat of the kit.
- **A failed robot check is said by the consumer's text above the send button.** An empty text shows
  nothing; the widget does not know why the check failed.
- **Below 640 pixels the open panel takes the whole screen without rounding, and the launcher hides
  while the panel is open.** A closed widget keeps its launcher on every width. On wider screens the
  panel floats in the corner over the launcher.
- **Closing returns the focus to the launcher.** The keyboard does not start from the top of the page.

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
| Load failed                 | a danger message and «Try again»                                         |

## Cross-cutting requirements

### Locales

The kit gives the label keys with an English default; the consumer translates them, as for every kit
label. The title, the status line and the robot-check text come translated from the consumer.

### SEO

Not applicable: the widget is not part of the page content.

### Mobile layout

Below 640 pixels the open panel takes the whole screen without rounding and the launcher is hidden
while it is open; the closed widget shows the launcher.

### Several objects

Not applicable.

## Decisions

- **The widget lives in the `rich-editor` entry, beside the correspondence.** The argument: the main
  entry would pull the editor into the start set of the kit. The price: a consumer imports the widget
  from the second entry.
- **The quick-question chain of the form is the widget's own.** The argument: putting the text into
  the message field is the same in every consumer. The price: the consumer cannot place it elsewhere.

## Open questions

- None.

## History of changes

- 2026-12-03 — proposed by the work about the chat widget.
- 2026-12-04 — in force: the code, the showcase and the mixed look of the conversation are merged.

## Scenarios

The scenarios are in `scenarios.md`, what carries the rules out is in `implementation.md`.
