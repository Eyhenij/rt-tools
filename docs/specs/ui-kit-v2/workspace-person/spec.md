# The card of a person in the workspace details

**Status:** in force · **Revision:** 2026-12-11 · **Scenario prefix:** `SC-UKV`
**Depends on:** the workspace details, the tag and the message of the kit
**Laws:** `frontend-application`, `reuse-first`, `verifiability`
**Procedures:** none

The subdomain names how the details of a conversation show who the person is: the state of their
e-mail in a row, and a notice above the rows.

## Why

An operator decides by the card of a person whether the e-mail is theirs and whether they wrote
before. The details draw a row as plain text and have no place for a notice, so an application that
needs either draws the whole card itself.

## Terminology

| Term             | What it is                                                                    |
| ---------------- | ----------------------------------------------------------------------------- |
| The tag of a row | the value of a row drawn as a coloured pill                                   |
| The notice       | a coloured plate with an icon and a text between the top of the card and rows |

### What it is called in the interface

| In the spec      | On the screen                                                      |
| ---------------- | ------------------------------------------------------------------ |
| The tag of a row | «Подтверждена» on green, «Не подтверждена» on yellow in «Почта»    |
| The notice       | the yellow plate that says the person looks like one already known |

## Rules

- **A row with a tag draws its value as a tag of the given colour.** A row without it is plain text, as before.
- **The notice stands between the top of the card and the rows.** A card without the top starts with it.
- **A screen reader reads the notice in a pause.** It does not interrupt what is being read.
- **Without the tag and the notice the details are drawn as before.**

## What is out of scope

- **The texts and the choice of the colour.** They are the application's.
- **Joining two conversations.** The button in the footer reports a press; the work is the application's.

## Contract

Not applicable: the subdomain describes the surface of a component, not an exchange with the server.

### Refusal codes

Not applicable.

## Data

Not applicable: nothing is stored.

## Screens and states

| State                           | What is visible                                                 |
| ------------------------------- | --------------------------------------------------------------- |
| The e-mail is confirmed         | the name, the contact, the rows, a green tag in the last row    |
| The e-mail is not confirmed     | the same with a yellow tag                                      |
| A visitor without an account    | the rows about the visit, a yellow tag                          |
| Looks like a person known before | the notice under the contact, the rows, a button in the footer |

## Cross-cutting requirements

### Locales

Not applicable: every text arrives from the application.

### SEO

Not applicable.

### Mobile layout

The card takes the width it is given; the notice wraps by words.

### Several objects

Not applicable.

## Decisions

- **The tag is a field of the row, not a template.** The argument: a card of ready rows stays data.
  The price: a row holds one tag and nothing beside it.

## Open questions

- None.

## History of changes

- 2026-12-11 — created by the task RT-4140.
