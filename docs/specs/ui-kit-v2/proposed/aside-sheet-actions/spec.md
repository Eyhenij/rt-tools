# The buttons of a side panel in its phone sheet

**Status:** proposed · **Revision:** 28 November 2026 · **Scenario prefix:** `SC-UKV`
**Depends on:** the side panel as a full-height sheet on a phone (subdomain `aside/phone-sheet`), the
places of a sheet (subdomain `sheet-header-cards`), the more of a sheet behind «⋮» (subdomain
`sheet-more`), the filters of the toolbar (subdomain `toolbar-filters`)
**Laws:** `frontend-application`, `verifiability`, `reuse-first`, `mockups`
**Procedures:** none

The product agreement of task RT-3749, the fourth point (D) of epic RT-3746, written before the code.
It replaces the place of the main action and of the footer buttons in the panel sheet: the rules of
`aside/phone-sheet` named under «Decisions» stop holding when it merges. The agreement merges as a
subdomain of its own next to `aside/phone-sheet`, with its numbers unchanged: the scenarios file of
that subdomain holds 459 lines, and the scenarios of this agreement would cross the limit of 500.

## Why

The panel sheet stands apart from every other sheet of the kit. Since tasks RT-3747 and RT-3748 a
sheet holds its main action at the full width of its footer and its further actions as round icon
buttons in its header, in the look of «×». The panel sheet still moves «Сохранить» to the right of
its header and keeps «Удалить» and «Дублировать» as text buttons in its footer, so one phone shows
two layouts. The owner's words, 27 November 2026: «кнопки действия типа "Сохранить" или "Применить"
показывать в футере на всю ширину … а кнопки доп действий показывать в шапке в стиле кнопки крестика
закрытия», «иконка удалить (если она есть в конкретном случае) всегда справа в шапке».

## Terminology

| Term                  | What it is                                                                                                                                         |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| the main action       | the last button of the primary slot `[asidePrimary]` of the panel footer, of any theme: «Сохранить», «Отправить»                                   |
| a close-only button   | a button of the dismiss slot `[asideDismiss]` of a footer that does not switch `phoneCloseLabel` off, and not of the theme `danger`                |
| a footer action       | any other button of the footer: the other buttons of the primary slot, and a button of the dismiss slot that is not close-only                      |
| the dangerous action  | a footer action of the theme `danger`: «Удалить»                                                                                                    |
| a moved icon          | a footer action drawn in the header of the sheet as a round icon button: the same button, moved                                                    |
| the order of a footer | the order in which the footer draws its buttons: the dismiss slot first, then the primary slot, each in the order of its buttons                   |
| the second screen     | the same sheet showing the more, opened by «⋮» of the panel header, subdomain `sheet-more`                                                         |
| the phone             | a window of 480 points or narrower, the one threshold of the kit's sheets                                                                         |

### What it is called in the interface

The person sees «Сохранить» at the full width of the bottom of the panel. On the right of the
header stand round buttons with icons and no words, in the look of «×»: «⋮», the panel's own icons,
then the icons of the former footer buttons, with «Удалить» the last on the right. «⋮» opens the
second screen titled «Ещё», with the buttons that have no icon, each at the full width with its own
label.

## Rules

- **On a phone the main action stands at the full width of the footer of the panel sheet.** It
  takes the place of the main action of a sheet, the last line of the footer, in its look; a main
  action of the theme `danger` stands there too and stays red. A press on it does what the footer
  button does from 481 points. The right of the header holds no main action. The owner's word and the
  approved frame 8736:1944.
- **With several buttons in the primary slot, the last one is the main action.** The others are
  footer actions and follow the rules below.
- **A footer action with an icon stands in the header of the sheet as a round icon button.** It is
  the same button moved into the header, as the main action is moved today: its handler, its
  tooltip and its confirm go with it, and a button switched off is switched off in the header too.
  It shows its icon and no label. It is named for a screen reader by the accessible name the
  application set on the button, else by its label. The kit picks such buttons by their icon: an
  application rewrites nothing. The owner's answer, 28 November 2026: «Сам, по значку кнопки
  (Рекомендую)».
- **A moved icon has the look of «×»: 40 by 40, round, the background and the dark icon of «×».** The
  dangerous action takes the same look and is not red in the header.
- **A moved icon of a button in its pending state shows the button's own spinner in its place.**
  Presses stay blocked as the button blocks them in the footer.
- **A footer action without an icon stands behind «⋮» on the second screen, with its label.** One
  exception: the dangerous action never goes behind «⋮», by the rule of the dangerous action below.
  «⋮» of the panel header stands while at least one button stands behind it, switched off or not,
  and opens the second screen of the same sheet. A panel with no such button has no «⋮» of the kit.
  The panel has no «Ещё» template of its own in this task: «⋮» holds only these buttons and the
  overflow of the header.
- **The second screen holds its buttons at the full width with their labels, in the order of the
  footer.** A dangerous button there stays red, a switched-off one is switched off. A press on a
  button does its action and returns the sheet to its first screen. The layout is taken from a frame
  drawn and approved before the code.
- **The right of the panel sheet header holds, from left to right: «⋮», the icon buttons the panel
  puts into its header, the moved icons, the dangerous action.** The moved icons keep the order of
  the footer. The icon buttons stand 8 points apart. The order of «⋮» left of the icons is the rule
  of task RT-3747.
- **The dangerous action is always the last on the right of the header.** It stands there wherever
  the footer draws it, with its own icon, else with the kit's `ico-trash`. Several dangerous actions
  stand at the right end in the order of the footer. The kit tells it as before: a footer button of
  the theme `danger`. The owner's word: «иконка удалить … всегда справа в шапке». The cost: any
  dangerous action without an icon, whatever its label, shows the trash icon.
- **The moved icons, the dangerous action among them, are at most three; the further ones stand
  behind «⋮» in the order of the footer.** «⋮» and the icon buttons the panel puts into its header
  are not counted and never move. The dangerous action keeps its place in the header, and the icons
  before it leave first. To be approved by the owner with the frames.
- **The kit's filters of the toolbar show their «Сбросить» in the sheet as a moved icon with the
  kit's `ico-reset`.** The icon is given in the sheet only; the accessible name stays «Сбросить».
- **A close-only button stays hidden in the sheet.** «×» of the header takes its role, as the rule
  of `aside/phone-sheet` says; it is neither a moved icon nor a button behind «⋮».
- **A panel sheet with no main action has no footer.** Its footer actions stand in the header and
  behind «⋮», its close-only button is hidden, and the footer takes no room.
- **A panel without the header of the kit keeps its buttons in the footer of the sheet as before.**
  It has no header to move them to: the main action, the close-only button and the footer actions
  stay in the footer at 32 px.
- **The places follow the buttons of the footer while the sheet is open.** A button added, removed,
  replaced or given an icon by the application stands in the place its kind names at once, as the
  replaced main action does by scenario SC-UKV-1866. When the second screen is open and its last
  button leaves or gets an icon, the sheet returns to the first screen and «⋮» leaves.
- **The title of the header follows the rule of the panel sheet with any number of icons.** It
  stands in the centre when it fits there, else in the room between «×» and the leftmost icon in one
  line cut by an ellipsis; no icon covers it.
- **A panel opened from a sheet lays out its buttons by the same rules.** Its «⋮» opens a second
  screen of its own, and the chevron back of that screen returns to the panel, not to the screen
  before it.
- **From 481 points the panel and its footer stay as they are.** The buttons stand in the footer
  with their labels and in their slots, nothing moves to the header, and the filters' «Сбросить»
  has no icon. The form is chosen at each opening, so a panel opened as a sheet keeps this layout
  until it closes.
- **The question about the unsaved edits stays as it is.** Its words, its three answers and its
  place at the bottom of the screen do not change with the new places of the buttons.

## What is out of scope

- The look of a panel from 481 points and the threshold of 480 points.
- The question about the unsaved edits and when a panel asks: subdomains `aside` and
  `aside/phone-sheet`.
- The info line of a sheet footer: a side panel has none, and the agreement gives it none.
- The filters of a list of threads and of the toolbar laid out the new way, except the icon of
  «Сбросить» named above: task RT-3766.
- An «Ещё» template of the panel's own.
- The look of «⋮», of the second screen and of its return: subdomain `sheet-more`.
- The content of a panel: the application's templates.

## Contract

Not applicable: no procedures. The footer and the header of a panel get no new public input: the kit
reads the slot, the icon, the label, the accessible name and the theme each button already has.

### Refusal codes

Not applicable.

## Data

Not applicable: the panel sheet keeps nothing.

## Screens and states

| State                                 | What is visible                                                                  |
| ------------------------------------- | -------------------------------------------------------------------------------- |
| a main action and a close-only button | «×» and the title in the header, the main action at the full width of the footer |
| footer actions with icons             | up to three round icons on the right of the header, the dangerous one the last   |
| footer actions without icons          | «⋮» first on the right of the header; the second screen lists them with labels   |
| a footer action pending               | its icon replaced by the button's spinner                                        |
| no main action                        | the header with its icons and «⋮», no footer                                     |
| no header of the kit                  | all buttons in the footer of the sheet, as before                                |
| from 481 points                       | the panel as before, all buttons in its footer                                   |

## Cross-cutting requirements

### Locales

No new labels. A moved icon is named by the accessible name or the label the application gave its
button, «⋮» and the title of the second screen by the kit's `bottomSheetMore` in eight languages.

### SEO

Not applicable: the kit lives inside an application behind a sign-in.

### Mobile layout

The whole agreement is about the phone, drawn at width 375. The frames 8736:1944 and 8736:1990 of
the page Bottom Sheet, section «Адаптив · Телефон 375», were approved by the owner on 27 November
2026. The frame of the second screen of «⋮» of a panel and the frame of the header limit do not exist
yet: by the law `mockups` they are drawn and approved before the code. The showcase stories of the
panel at width 375 are compared with the frames by numbers and approved by the owner.

### Several objects

Two panels open at once are two screens of one sheet, by the rule of `aside/phone-sheet`: each
screen lays out the buttons of its own panel.

## Decisions

These rules of `aside/phone-sheet` are replaced when the agreement merges:

- «The panel sheet has the header of a sheet: the handle, «×» on the left, the title in the centre,
  the main action on the right.» loses its last part: the right of the header holds icons only.
- «The main action moves from the footer to the right of the header as a filled button.» is
  replaced by the rule of the main action at the full width of the footer. Its part about a panel
  without the kit header stays as the rule of such a panel above.
- «The icon buttons of the panel header stand to the left of the main action.» is replaced by the
  rule of the order of the header.
- «A close-only button is not drawn in the sheet, and the other buttons of the footer stay in its
  footer.» keeps its first part; the buttons that stayed in the footer at 32 px — a button with a
  meaning of its own, a dangerous one — become moved icons or buttons behind «⋮», except in a panel
  without the kit header.

The scenarios whose promise changes, edited in their own files by the commit that changes their
tests: SC-UKV-1806, SC-UKV-1808 and SC-UKV-1809 (the action at the full width of the footer, not in
the header), SC-UKV-1810 (a panel without a main action has no footer), SC-UKV-1812 (the main action
stays in the footer), SC-UKV-1813 (the right of the header holds the icons, not an empty side),
SC-UKV-1836 (the reset icon without «Сохранить» on its right), SC-UKV-1837 (the last primary button
in the footer, the other by its icon), SC-UKV-1861 (the right of the header without «Сохранить», the
numbers measured anew), SC-UKV-1863 and SC-UKV-1865 (a dangerous button leaves the footer of the
sheet), SC-UKV-1866 (the replaced main action stands in the footer), and SC-UKV-1092 of
`toolbar-filters` (on a phone «Сбросить» shows no label, its accessible name stays «Сбросить»).
SC-UKV-1839 and SC-UKV-1872 stay as they are: a panel without the kit header keeps its footer at
32 px.

- **The kit turns a footer button into an icon by the icon of the button.** The owner's answer of
  28 November 2026. Rejected: the application puts the icons into the header itself, which would
  make every panel with «Удалить» rewrite its template.
- **The dangerous action wins over the rule of the icon.** The owner's word puts «Удалить» in the
  header always; a dangerous button without an icon takes `ico-trash`. Rejected: sending it behind
  «⋮», which hides the action the owner named.
- **The moved button is the same node, not a copy.** The handler, the switch, the tooltip, the
  confirm and the pending state go with it, as with the main action today. Rejected: a second button
  drawn by the header, which would have to repeat every input of the first.
- **The filters' «Сбросить» gets its icon in this task.** Without it the reset would pass through
  «⋮» until task RT-3766. Rejected: leaving the filters unchanged until then.
- **On a tablet and wider the panel does not change.** The owner's word is about the sheet.

## Open questions

- **Q-1.** The limit of the header — at most three moved icons, the dangerous one among them, «⋮»
  and the panel's own icons not counted — is a proposal of the agreement. It goes to the owner with
  the frames, together with the frame of the second screen.

## History of changes

| Date       | What changed                                                                                       |
| ---------- | -------------------------------------------------------------------------------------------------- |
| 2026-11-28 | The agreement is written by task RT-3749, scenarios 1995…2010                                      |
| 2026-11-28 | The critic's findings: the dangerous action, the look, the pending state, the second screen, the   |
|            | header limit, the filters' reset, a nested panel; scenarios 2011…2019                              |
