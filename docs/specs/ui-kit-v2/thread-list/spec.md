# The thread list

**Status:** in force · **Revision:** 30 November 2026 · **Scenario prefix:** `SC-UKV`
**Depends on:** the panel of choice in the bottom sheet (`../popover-sheet/spec.md`)
**Laws:** `frontend-application`, `verifiability`
**Procedures:** none

The list of correspondences of the kit, `rt-thread-list`: a search, filters behind a button and an
endless list whose row the consumer draws. Its everyday surface is described next to the code; the
spec holds the parts the owner agreed on, each as a subdomain.

| Subdomain                                                   | About what                                                           |
| ----------------------------------------------------------- | -------------------------------------------------------------------- |
| [The filters sheet of a thread list](sheet-actions/spec.md) | a tap marks, «Применить» in the footer writes, the reset icon clears |

## Why

The thread list stood in the kit without a spec: its inputs were described only next to the code.
Task RT-3766 gave it the first agreed behaviour, the filters sheet on a phone, and the domain opens
here so that the subdomain has a home.

## Terminology

| Term        | What it is                                                       |
| ----------- | ---------------------------------------------------------------- |
| the list    | `rt-thread-list`, the list of correspondences of the kit         |
| the row     | one correspondence of the list, drawn by the consumer's template |
| the filters | the consumer's fields the filter button of the list opens        |

### What it is called in the interface

| In the spec | On the screen                       |
| ----------- | ----------------------------------- |
| the filters | «Фильтры», the title of their sheet |

## Rules

- **The filter button is drawn only while the consumer declares a filters template.** A list without
  filters has no button, no panel and no sheet; the rules of the filters sheet live in the subdomain
  `sheet-actions`.

## What is out of scope

- The look of a row: the consumer draws it.
- The everyday inputs of the list — rows, search, loading, the error and the empty state: they are
  described next to the code of the list.

## Contract

Not applicable: no procedures.

### Refusal codes

Not applicable.

## Data

Not applicable: the rows and the filters belong to the consumer.

## Screens and states

The states of the filters sheet are in the subdomain `sheet-actions`.

## Cross-cutting requirements

### Locales

No key of its own here: the keys are named by the subdomains.

### SEO

Not applicable: the kit lives inside an application behind a sign-in.

### Mobile layout

On a phone the filters open as a bottom sheet: the subdomain `sheet-actions`.

### Several objects

Every list keeps its own search and its own filters.

## Decisions

- **The domain opens with its first agreed subdomain.** Rejected: a subdomain at the top of the kit
  spec — the thread list will gather more agreed parts, and they belong together.

## Open questions

None.

## History of changes

- 30 November 2026 — the domain opened by task RT-3766 with the subdomain `sheet-actions`.
