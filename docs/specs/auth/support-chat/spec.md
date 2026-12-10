# The support chat of the entry screens

**Status:** in force · **Revision:** 2026-12-10 · **Scenario prefix:** `SC-AUTH`
**Depends on:** `theme`, `counters`
**Laws:** `reuse-first`, `verifiability`
**Procedures:** none

A subdomain of the entry module: the chat with the support of a product on the pages of the Keycloak
theme `rt`. The window is the chat widget of the second kit; the theme calls the support service of
the product and shows the conversation.

## Why

A person who cannot sign in has no way to reach the support: the support of a product lives behind
the very entry they cannot pass. The chat stands on the entry page itself and asks for no account.

## Terminology

| Term                | What it is                                                                     |
| ------------------- | ------------------------------------------------------------------------------ |
| The support service | The service of a product that keeps the conversations; the theme only calls it |
| A conversation      | The messages of one person and the support, opened by the first letter         |
| The first letter    | The name, the address and the question of a person without a conversation      |
| The feed            | The stream of new messages of a conversation                                   |
| The robot check     | The Cloudflare Turnstile widget of the first letter                            |

### What it is called in the interface

| Concept           | On the screen                                         |
| ----------------- | ----------------------------------------------------- |
| The chat          | «Поддержка», «Support» and their like in six languages |
| The sign-in plate | «Уже писали нам?» with the button «Войти»             |

## Rules

- **A page whose realm has no service address or no key of the robot check shows no chat and sends no request.**
  The entry goes the way it went before the chat. The service refuses every first letter without a
  passed check, so an address alone would open a form that sends nothing.
- **Each realm names its own support service and its own key of the robot check.** One Keycloak
  serves every product. An address that is neither `https` nor local counts as absent.
- **The sign-in page and the registration page carry the chat, and no other page does.**
- **The chat arrives as a piece of the build of its own, and only where it is set.** The entry page of
  a product without the chat gets no heavier.
- **On a wide screen the chat stands in the bottom right corner of the window under a round button with a headset.**
  The wide screen starts at the wide threshold of the kit.
- **On a narrow screen a headset icon in the first row of the card opens the chat over the whole screen.**
  It stands beside the language list and the theme switch, and the corner holds no button.
- **An unread reply puts a mark on the button that opens the chat.** Opening the window marks the
  conversation read, and a reply that comes into the open window is read at once.
- **The first letter opens a conversation, and the window shows it.**
- **A first letter that did not go out stays in the form, with the reason beside it.** A failed robot
  check and any other refusal have each a text of its own.
- **A browser that already holds a conversation shows it in place of the form.**
- **A reply appears without a reload, and a broken feed comes back by itself.** After a break the
  conversation is read whole, so nothing written meanwhile is lost. The pause between the attempts
  grows to half a minute, and a feed silent for a minute counts as broken.
- **A message that did not go out stays in the conversation, and the person sends it again.** Before
  the repeat the conversation is read anew: the service may have taken the message and only its
  answer was lost. The service holds no key of a repeat, so a message of the person with the same text
  that was not in the conversation before the sending is taken for the same one.
- **A conversation the service no longer gives to the browser returns the form.** The service moves a
  conversation to an account or joins it with another.
- **The plate above the form calls the person who wrote before to sign in.** On the sign-in page it
  closes the window and puts the cursor into the form; on the registration page it leads to the
  sign-in.
- **A person with an unconfirmed address sees the plate about it above the conversation and writes on.**
- **A conversation that did not load shows a refusal with «try again», and the entry works on.** A
  service that does not answer in a quarter of a minute counts as not answering.
- **The chat speaks the language of the page.** A language without texts of its own gets English.
- **The robot check is drawn when the window opens for the first time.** Its script would otherwise
  load for everyone who came to sign in.
- **A robot check serves one letter, and one that did not load or pass says so beside the form.**
  Whatever the service answered, the next letter takes a new check; without the words a person would
  see a button that cannot be pressed and no reason.
- **The security policy of the realm lets the frame of the robot check in.** The realm `rt` lists
  `https://challenges.cloudflare.com` in `frame-src`; a realm of a product does the same in its own
  file.
- **Webvisor does not record the chat.** It holds the name, the address and the words of a person.

## What is out of scope

- The support service itself, its letters and the screen of the operator.
- The conversation of a signed-in person: the entry pages know no signed-in person.
- The return link of a letter: it leads to the pages of the product.
- Attachments: the service takes text.
- The other pages of the theme and the pages in the standard layout.

## Contract

Not applicable: the theme serves no procedures. It calls five of the support service by the Connect
protocol: a `POST` of JSON to the address of the service with the name of the call at its end, with
the cookie of the base domain. The service lets the entry host in by its origin, allows credentials
and leaves an empty value out of an answer.

- `StartSupportConversation` takes `name`, `email`, `message`, `locale` and `captchaToken`, and
  answers with `conversation`: `email`, `emailConfirmed`, `visitorReadAt` and `messages`, each with
  `id`, `fromSupport`, `text` and `createdAt`.
- `GetSupportConversation` takes nothing and answers with the same `conversation`.
- `SendSupportMessage` takes `text` and `locale` and answers with `message`.
- `MarkSupportRead` takes and answers nothing.
- `StreamSupportConversation` is the feed: its content type is the `connect+json` one, and a frame is a
  byte of flags, four bytes of the length and JSON with `messages` and `visitorReadAt`. An empty one
  comes every 25 seconds; the last one carries the flag 2 and may hold `error` with a `code`.

### Refusal codes

Not applicable: the theme throws none. Of the codes of the service `unauthenticated` and `not_found`
mean that the browser has no conversation, `permission_denied` — that the robot check failed, and
`already_exists` — that a conversation is there already; any other code is a failure with a repeat.

## Data

The theme keeps nothing in the browser: the right to a conversation lies in a cookie the service
sets, hidden from the page. Two theme properties come from the environment of the Keycloak
container, each with entries `realm=value` separated by commas:

- `SUPPORT_API_BY_REALM` — the address of the support service;
- `SUPPORT_CAPTCHA_BY_REALM` — the site key of the robot check.

## Screens and states

| State                        | What the person sees                                              |
| ---------------------------- | ----------------------------------------------------------------- |
| no settings for the realm    | the entry page without a chat                                     |
| no conversation              | the sign-in plate, the quick questions and the first letter       |
| a conversation               | the messages and the field of a message                           |
| the address is not confirmed | the plate about the letter above the messages                     |
| an unread reply              | a mark on the button that opens the chat                          |
| the first letter refused     | the filled form with the reason                                   |
| the conversation not loaded  | a refusal with «try again»                                        |

## Cross-cutting requirements

### Locales

The texts of the chat stand in the six languages of the theme texts: English, Russian, German, Thai
and both Chinese scripts. The service gets the language of the page with each letter and message.

### SEO

Not applicable: the pages are not indexed.

### Mobile layout

Below the wide threshold of 1080 pixels the window covers the whole screen.

### Several objects

An address and a key per realm, that is per product. The quick questions are those of the one
product that uses the chat.

## Decisions

- **The theme speaks Connect by `fetch`, without its client.** Five addresses do not pay for a new
  dependency of the entry page.
- **The texts of the chat lie outside the Keycloak messages.** The messages of the theme also go into
  the bundle of the server, and the server sends none of these texts.

## Open questions

None.

## History of changes

- 2026-12-10 — the support chat of the entry screens, task RT-4139.
