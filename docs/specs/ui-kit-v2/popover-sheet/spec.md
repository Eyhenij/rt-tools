# A panel of choice in the bottom sheet on a phone

**Status:** in force · **Revision:** 28 November 2026 · **Scenario prefix:** `SC-UKV`
**Depends on:** the popover of the second kit, the bottom sheet of the second kit, the field of the
second kit
**Laws:** `frontend-application`, `verifiability`, `reuse-first`
**Procedures:** none

A subdomain of the second kit's spec, written by task RT-3399.

## Why

On a phone a select, a multiselect and the other parts of the kit that open a list next to their
trigger draw it small and close to the field. A finger misses the rows, and a long list leaves the
screen. The date fields and the page filters of the kit already open in the bottom sheet there; the
rest did not. An application had to rebuild each panel in a sheet of its own.

## Terminology

- **A panel of choice** — the floating panel a part of the kit opens next to its trigger: the list
  of a select, the hints of an autocomplete, the menu of a button, the filters of a list.
- **The sheet mode** — the panel of choice is drawn inside the kit's bottom sheet instead of next
  to its trigger.

### What it is called in the interface

The person sees a panel that slides up from the bottom of the screen, with a handle, a close button
on the left of the header, a title in its centre and, where the sheet has an action, a button at
the full width of its footer. Lists of choice inside it are drawn as cards. The header, the cards, the
height of a sheet and the question before it closes are the subdomain `sheet-header-cards`.

## Rules

- **On a phone a panel of choice opens in the kit's bottom sheet, not next to its trigger.**
  The phone is the kit's phone threshold, 480 px; the date fields open their sheet by it too. A
  tablet and a narrow window keep the panel next to the trigger.
- **Every part of the kit that opens a panel of choice has the sheet switched on, and one input
  switches it off.** Switched off, the panel opens next to its trigger on a phone too.
- **An application switches the sheet off for every part under it by one setting.** The setting
  covers the parts that carry a select or a menu inside and have no input of their own.
- **Wider than a phone the panel opens next to its trigger, as before.**
- **The sheet is titled by the label of the field, then by the accessible name of the control.**
  With neither, the sheet has no title.
- **A choice of one value closes the sheet together with the panel once it is written.** In a
  field sheet a tap only marks and the main action writes the mark; a menu sheet and a select whose
  tap applies write on the tap. Changed by task RT-3748, subdomain `../sheet-fields/spec.md`.
- **A choice of several values keeps the sheet open until the person closes it.**
- **A choice of several values in the sheet shows the count above its done button and the reset
  in its header.** The count says how many values are marked, the reset takes the marks off and
  keeps the sheet open. The done button stands at the full width of the footer, writes the marks
  and closes the sheet. Changed by task RT-3748: the choice was written on every press, the count
  and the reset lay in the footer, and the done button on the right of the header only closed;
  subdomain `../sheet-fields/spec.md`.
- **A field that searches as it is typed opens the sheet on a tap, and the typing goes to a search at the top of the sheet.**
  The field under the sheet gives its focus away; a query shorter than the minimum keeps the sheet
  open, since the person types on in it. The main action closes the sheet after a choice.
- **A panel that opens on hover opens in the sheet only by a press, and the pointer leaving does
  not close the sheet.** The profile menu, the «more» panel and the submenu of the page header
  open on hover next to their button; in the sheet a mouse passing over the button opens nothing,
  since on its way to the sheet it would close it.
- **A sheet closed by its backdrop, by a drag or by Escape closes the panel the same way a press
  outside it does.** The part of the kit learns of the close as before.
- **The panel inside the sheet takes the full width of the sheet.** The width taken from the
  trigger does not apply there.
- **An item with a confirmation in a menu sheet sends the sheet down as its window rises, and the
  menu stays closed after the answer.** The code of the window is asked when the item is drawn, so a
  tap opens the window at once; a tap before the code came keeps the sheet until the window opens,
  and the page is never blank between them. Changed by task RT-4098: the sheet stood open under the
  window until the answer and came back after «Отмена».

## What is out of scope

- Tooltips, the help of a field, confirmations and dialogs do not open in the sheet. The help of a
  field is the kit tooltip, subdomain `field-label-icon-actions`. A side panel opens on a phone as
  a full-height sheet of its own, subdomain `aside/phone-sheet`.
- The rows of a list next to its trigger and the rows of an actions menu do not change.
- A focus trap inside the sheet.

## Contract

Not applicable: no procedures.

### Refusal codes

Not applicable.

## Data

Not applicable.

## Screens and states

| Screen               | Loading   | Empty     | Refusal   |
| -------------------- | --------- | --------- | --------- |
| A panel in the sheet | no change | no change | no change |

## Cross-cutting requirements

### Locales

The title is the label the application gives the field. The labels of the field with toggles are
in the subdomain `toggle-choice`.

### SEO

Not applicable.

### Mobile layout

The subject of the subdomain: at width 375 a panel of choice opens in the bottom sheet. The sizes
of the header and of a card are in the subdomain `sheet-header-cards`.

### Several objects

Not applicable.

## Decisions

- **The sheet lives in the popover directive, not in every part of the kit.** Almost every part
  opens its panel through it, so one mode gives the sheet to all of them, and a part only passes
  its input through.

## Open questions

None.

## History of changes

| Date       | What changed                                                                                                                                  |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-11-19 | The subdomain is written with scenarios 1382…1389 (RT-3399)                                                                                   |
| 2026-11-19 | The multiselect footer in the sheet, scenarios 1436…1438 (RT-3399)                                                                            |
| 2026-11-19 | The sheet in the rest of the set, scenarios 1439…1440 (RT-3399)                                                                               |
| 2026-11-19 | The autocomplete in the sheet, scenarios 1441…1443 (RT-3399)                                                                                  |
| 2026-11-19 | The page header menus in the sheet, scenarios 1444…1445 (RT-3399)                                                                             |
| 2026-11-19 | The actions menu `rt-menu` in the sheet, scenarios 1446…1449 (RT-3399)                                                                        |
| 2026-11-19 | The menu of a tab in the sheet, scenarios 1450…1451 (RT-3399)                                                                                 |
| 2026-11-19 | The folding toggle button group, scenarios 1452…1455 (RT-3399)                                                                                |
| 2026-11-19 | The multiselect with toggles, scenarios 1456…1460 (RT-3399)                                                                                   |
| 2026-11-19 | Tabs switch the sheet off for their menus, scenario 1461 (RT-3399)                                                                            |
| 2026-11-20 | The sheet opens on a phone, ≤480 px, by the owner's word «До 480 px» (RT-3399)                                                                |
| 2026-11-20 | Scenarios renumbered to 1554…1627 after main took 1385…1389 and 1436…1505; the toggle choice left for the subdomain `toggle-choice` (RT-3399) |
| 2026-11-23 | The multiselect done button moved to the sheet header; the header, cards and height of a sheet are subdomain `sheet-header-cards` (RT-3531)   |
| 2026-11-25 | A side panel on a phone is a sheet of its own, subdomain `aside/phone-sheet` (RT-3532)                                                        |
| 2026-11-25 | The code of the sheet is loaded at the first opening; its rules and scenarios 1782…1784 live in the subdomain `popover-sheet-lazy` (RT-3645)  |
| 2026-11-28 | A tap marks and the main action writes; the multiselect count above «Done», its reset in the header; scenarios follow their tests (RT-3748)   |
| 2026-12-10 | An item with a confirmation sends the menu sheet down as its window rises; scenario 1747 rewritten, 2249 added (RT-4098)                      |
