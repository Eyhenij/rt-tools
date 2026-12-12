# The quote of a chat reply and the height of the conversation header

**Status:** in force · **Revision:** 2026-12-04 · **Scenario prefix:** `SC-UKV`
**Depends on:** `thread-tabs-chat-subtitle` — the header of the conversation holds its title and subtitle
**Laws:** `frontend-application`, `verifiability`
**Procedures:** none

The subdomain names how a reply of the chat shows the message it answers, and on which line the
header of the conversation ends next to the list.

## Why

A guest of a messenger answers a particular message and sees the quote of it. The person who reads
the same thread in the application sees only the answer and guesses what it is about.

The header of the list has a constant height, and the header of the conversation is as high as its
content. Next to each other their lines part, and every application aligns them by its own numbers.

## Terminology

| Term               | What it is                                                                |
| ------------------ | ------------------------------------------------------------------------- |
| The quote          | a short copy of the message a reply answers, inside the bubble            |
| The recalled quote | the quote of a message that was taken back: its text is the application's |

### What it is called in the interface

| In the spec | On the screen                                                         |
| ----------- | --------------------------------------------------------------------- |
| The quote   | a bar at the left, the name of the author and the text under the name |

## Rules

- **The quote stands inside the bubble above the text of the reply.** It holds the name of the author and the text, for a reply of one's own and for an incoming one alike.
- **A reply without a quote is drawn as before.** The field is optional.
- **The text of a quote takes two lines at most and is cut by the ellipsis.** The name of the author takes one line.
- **The text of a recalled quote is muted and italic.** On the filled bubble of one's own it is only italic: a paler text would lose its contrast there.
- **A removed reply shows no quote.** The removed mark stands instead of the whole content.
- **The quote takes no press.** It is text, not a button.
- **Next to the list the header of the messenger conversation ends on the line of the list header.** The list is of the messenger look too. The content of the conversation header does not move that line, and the rows of both headers stand on one middle. A bar of buttons the workspace puts above the conversation moves it down; `detailsInHeader` removes that bar where the workspace has a details panel.
- **In one column the header of the conversation keeps its own height.** There is no header next to it.

## What is out of scope

- **A jump to the quoted message.** The quote takes no press.
- **Answering with a quote from the reply field.** The kit shows a quote and does not make one.

## Contract

Not applicable: the subdomain describes the surface of a component, not an exchange with the server.

### Refusal codes

Not applicable.

## Data

Not applicable: nothing is stored.

## Screens and states

| State                                  | What is visible                                        |
| -------------------------------------- | ------------------------------------------------------ |
| A reply with a quote                   | the bar, the author and up to two lines above the text |
| A reply with a recalled quote          | the same, the text is muted and italic                 |
| A reply without a quote                | as before                                              |
| The list and the conversation together | the lines under both headers are one line              |

## Cross-cutting requirements

### Locales

The author and the text of a quote are the application's; the kit translates neither.

### SEO

Not applicable.

### Mobile layout

The quote is the same. The header keeps its own height in one column.

### Several objects

Not applicable.

## Decisions

- **The quote is a field of a reply, not a template slot.** The argument: every application needs the same block in the same place. The price: one more field of a reply.
- **The header is aligned inside the workspace only.** The argument: a chat alone has nothing to align to. The price: the styles of the chat know the classes of the workspace.

## Open questions

- None.

## History of changes

- 2026-12-04 — created by the task RT-3916.
