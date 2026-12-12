# The shared types of the kit

**Status:** in force · **Revision:** 1 December 2026 · **Scenario prefix:** `SC-UKV`
**Depends on:** the settings of the kit and the tables of the first kit — they read the types named here
**Laws:** `code-structure`, `verifiability`
**Procedures:** none

## Why

The shared module of the kit is taken by every component and every application. While it took its
types from the folders of the components, an edit of a column of a table changed the entry everybody
imports, and the settings of the kit could not be read without the table.

## Terminology

A shared type is a type the settings of the kit or several components read: of the button, of the input,
of the rounding, of the icon, of the tooltip, of the case of a label. The model of the table is the
declaration of a column and what stands next to it; only the table and the list of the first kit read it.

### What it is called in the interface

Nothing: a person at a screen does not see where a type is declared.

## Rules

- **The shared module takes nothing from the components but the old names of the table.** The settings,
  the running environment, the shared types and the model of the table import no component of the kit; the
  entry `core` alone gives out the model of the table, and only until the old names are taken off.
- **A name an application takes today stays where it takes it from.** The root of the package and the entry
  `core` give every name they gave; so do the table, the tooltip and the field of choice of records.
- **The model of the table is one object for every entry.** An enumeration and the mark of the preset come
  the same from its own entry, from the table, from `core` and from the root. A second mark would make a
  table in a list put on the preset itself.
- **The settings name the look of a table by a type of their own.** It takes the same values as the look the
  model declares, in both directions.
- **The line of the table in `core` is marked as outdated.** The mark stands over the line in the source
  and names where to take the names from; an application reads the same in the README.

## What is out of scope

- The taking off of the old names: it goes after a release of the kit with the mark, task RT-3836.
- A struck-through name in the editor of an application: a mark on a line that gives out an entry does
  not reach its names, so the README and the journal carry it.

## Contract

Not applicable: the surface is the names of the entries, the domain serves no procedures.

### Refusal codes

Not applicable.

## Data

Not applicable: nothing is kept.

## Screens and states

Not applicable: no screen changes.

## Cross-cutting requirements

### Locales

Not applicable.

### SEO

Not applicable.

### Mobile layout

Not applicable.

### Several objects

Not applicable.

## Decisions

- **The model of the table lies in an entry below both `core` and the table.** The table stands on `core`,
  so `core` cannot take the names from it, and a copy would split the mark of the preset in two.

## Open questions

- `Q-SHM-1` — whether the model of the table stays an entry of its own once `core` gives its names no more.

## History of changes

- 1 December 2026 — written with the move of the shared types out of the components; task RT-2883.
