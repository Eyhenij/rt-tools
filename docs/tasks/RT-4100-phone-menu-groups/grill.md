# Grill

## The owner request

> В телефонном меню заголовки групп сливаются с пунктами и идут без иконки группы, хотя модель её даёт; меню всегда открывается на первом уровне, входа открыть текущий раздел нет (`page-header/rail/rt-page-phone-menu.component.*`).

The card #4100 of the epic RT-4089; the epic plan, point E: «заголовки групп телефонного меню выделены
и несут иконку группы, меню умеет открыться на текущем разделе. Признак: история телефонного меню,
макет и витрина одобрены».

## What the tree already has

- `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.html` — the
  group title `rtElem="group-title"` draws `group.label` alone; the group icon is not drawn.
- `projects/ui-kit-v2/src/lib/components/page-header/rt-page-header.logic.ts` — `IRtPageHeaderView.Group`
  carries `icon`: the model gives the icon, the phone menu drops it.
- `rail/rt-page-phone-menu.component.scss` `&__group-title` — height 32, colour, size and weight from
  `--rt-nav-panel-group-*`, inline padding `--rt-space-4`; no separation from the rows.
- A sample stands next to it: the mobile menu of the horizontal header,
  `mobile/rt-page-header-mobile.component.html`, draws the group icon in the title
  (`rtElem="group-icon"`, size `xs`), with the gap `--rt-nav-panel-group-content-gap` and the item
  height `--rt-nav-panel-item-height` (`rt-page-header-mobile.scss` `&__group-title`).
- `rt-page-phone-menu.component.ts:#openId` starts `null`: the menu always opens on the first level.
  There is no input to open the current section; `activeIds` already comes in and marks the section.
- Spec `docs/specs/ui-kit-v2/page-header-vertical/spec.md`, «The phone»: a section with a panel opens
  its items in place, «Back» returns to the sections; the opened section is painted as the section
  panel.

## What the rules already say

- `kit-approval`: a visible kit edit starts with a Figma frame approved by the owner, then the
  showcase matched by numbers and approved.
- The owner's standing word: a port gets the kit's look; a consumer's request is done the way that
  does not break the kit.

**Cause:** the phone menu draws the group title as plain text without the icon the model gives, and
keeps the opened section only in a field that starts empty —
`projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.ts`, card #4100.

**Tasks of the grill:** 1

## Questions and answers

## Decisions

## What is left unclear
