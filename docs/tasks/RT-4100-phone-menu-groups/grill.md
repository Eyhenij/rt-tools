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

**Как выделить заголовки групп телефонного меню?** Recommended: as in the mobile menu of the
horizontal header — the group icon on the left, the label in the group colour, the row as high as an
item.
«Как в мобильном меню (Рекомендуется)»

**Как должно открываться меню, когда человек стоит в разделе с подменю?** First asked as «само на
текущем разделе / только по входу»; the owner answered «Поясни». Asked again with the example
«Склад → Остатки».
«Подменю «Склад» (Рекомендуется)» — the menu opens on the items of the current section, the current
item marked, «Назад» on top; the kit does it itself, the application sets nothing.

**Mockup remarks of the owner, 11.12, on the frame of the opened section:** «почему меню не на всю
высоту на макете?» and «цвет раздела темнее и крупнее чем позиции пока сливается» — the column goes to
the full height, the group title takes the primary text colour, 16 semibold, the icon 16.

**Кадр 12 — так телефонное меню устроено сейчас: раздел с подменю открывается вместо списка разделов,
и чтобы их увидеть, нужно нажать «Назад». Как должно быть?** Asked after the owner's «почему нет
разделов» on frame 12. Recommended: the sections stay visible, the current one expanded under its name,
as the mobile menu of the horizontal header.
«Разделы видны всегда (Рекомендуется)» — this replaces the in-place opening with «Назад» of the answer
above: the menu shows the list of sections, the current section with a panel is expanded under its row
with its groups and items, the others are collapsed; there is no «Назад».

**The owner's later words on the same mockup, 11.12:** on frame 12 «не выделены разделы», then
«везде разделы должны быть отличимы», «сейчас речь про вертиальное меню», on frame 11a «11а это
опцианальная вьюха? ее верни как было тогда». So «разделы» in the owner's words are the group titles,
and the answer «Разделы видны всегда» above stands withdrawn: the menu opens on the current section in
place with «Назад» on top, as before. The group titles are marked out in the whole vertical menu — the
phone menu and the section panel of the rail on a wide screen — with the primary text colour, 16
semibold and the group icon 16; the horizontal header and the profile menu stay as they are.

## Agreement

**Spec:** `docs/specs/ui-kit-v2/page-header-vertical/spec.md` — the new rules (the group title of the
phone menu with the group icon in the look of the mobile menu; the menu opens on the section whose
panel holds the active item) stand in the section «The phone» of the vertical header spec and its
scenarios by this same branch.

## Decisions

- **The group title takes the look of the mobile menu of the horizontal header** — one look of the kit
  for one thing; the owner chose it. Rejected: a line between groups — no other place of the kit has it.
- **The menu opens on the section whose panel holds the active item, with no new input** — the owner's
  choice; `activeIds` already names the section. Rejected: an input switched off by default — the
  application would have to know to switch it on.

## What is left unclear

- Nothing blocks the work: the look goes to a Figma frame for the owner's approval before the code.
