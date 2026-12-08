# One icon input — a glyph

**Status:** in force · **Revision:** 2 December 2026 · **Scenario prefix:** `SC-UKV`
**Depends on:** the names and the sets of icons — the strategy and the resolver of a glyph; the kit
settings — the defaults of the dynamic selector
**Laws:** `frontend-application`, `verifiability`, `reuse-first`
**Procedures:** none

A subdomain of the second kit's spec, next to the names and the sets of icons in
`docs/specs/ui-kit-v2/icon-material-names/`, written before the code by task RT-3084 of the epic
RT-2863. It stands apart from that subdomain because the two scenario lists together pass the
length limit of a document.

## Why

An application names an icon of the kit in two ways: by a kit name through an input typed
`IRtIcon.Name`, or by a glyph through an input typed `string`. The two ways draw differently under
the strategy `font`: a kit name draws its drawing, a glyph equal to it draws the font. So a prefix
of a select and an icon button with the same name can look different on one screen, and the
application cannot tell which input to use without reading the kit.

The inputs are also named in a dozen ways — `name`, `icon`, `iconLeft`, `prevIcon`, `emptyIcon`,
`chooseIcon` and others — and four untyped `string` inputs take a glyph under a name that reads as
a kit name.

After the work every icon place of every component takes one thing, a glyph, under a name built
from `glyph`. A kit name stays a way to draw a glyph, not a separate input. The old inputs stay,
marked deprecated, so an application that updates the kit sees no change until it moves.

## Terminology

The terms of the icon subdomain — a kit name, a glyph, the ligature, the strategy, a set — are
declared in `docs/specs/ui-kit-v2/icon-material-names/spec.md` and are not redeclared here.

| Term                 | What it is                                                                                                         |
| -------------------- | ------------------------------------------------------------------------------------------------------------------ |
| an icon place        | one icon a component draws: the main icon, a field's start or end icon, the icon of an empty state, a close button |
| the new input        | the input of an icon place typed `string` and named from `glyph`                                                   |
| the old input        | the input of an icon place before this work: typed `IRtIcon.Name`, or an untyped `string` named as a kit name      |
| a start or end icon  | the icon a field draws before or after its value; the input names them by writing direction, not by left and right |
| an unpaired kit name | a kit name no Material name leads to in the rename table `projects/ui-kit-v2/migrations/icon-names.json`           |

### What it is called in the interface

A person sees an icon; which input named it and how it is drawn is invisible to them.

## Rules

- **Every icon place of a component takes a glyph by an input of type `string` named from
  `glyph`.** The main icon of a component is `glyph`; any other place is `<place>Glyph`, and a list
  of icons is `<place>Glyphs`. The full list is the table of the contract section. A second naming
  scheme would bring back the question this work closes: which input names an icon here.
- **A glyph from the new input draws by the strategy of the icon.** By `map-first` a glyph that is
  a kit name draws its drawing; by `font` it draws the ligature, unless the font cannot draw it — a
  kit name with a hyphen or a capital letter, like `calendar-2` or `docBox`, or one of the 32 names
  without a sign named below, draws its drawing.
  This is the rule of `glyph` on the icon, applied to every place but the menu item: a select prefix
  and an icon button given the same glyph draw the same thing under either strategy.
- **An old input draws exactly as before until task RT-3836 removes it.** A kit name from an input
  typed `IRtIcon.Name` draws its drawing under any strategy; the untyped inputs of the button, the
  image upload and the speed menu keep drawing by the strategy, as they do now. So does
  `invitationButtonIcon` of the dynamic selector and input: it hands its name to the button's
  `icon`, and the button draws that by the strategy. Changing the old
  input's drawing would change the look of an application under `font` without its edit.
- **A new input added by this work wins over the old input of its place.** The application that set
  it chose to move; with the old one winning, its effect would show only at RT-3836. The glyph
  inputs that stood before this work — `glyph` of the icon, the icon button, the empty state, the
  tab and the menu item, `invitationGlyph` of the dynamic selector and input — keep the rule "the
  kit name wins when both are given": an application that binds both today as a fallback keeps its
  look.
- **Without the new input a component draws what it drew before, its own default included.** The
  new input has no default; a default icon of a place — `ellipsis-h` of the menu, `inbox` of an
  empty table, `chevron-left` of the pagination, the value of the kit settings on the dynamic
  selector — stays on the old input until RT-3836.
- **An empty string on a new input means no icon where the old input takes `null`.** These places
  are the empty states but the chat's, the tag, the message, the field icons, the toggle switch, the
  image upload button, the main and the loading icon of the button, the invitation and its button of
  the dynamic selector and input. Where the old input takes no `null`, an empty string counts as not
  given and the old input draws. These places are the pagination arrows, the close button of the
  action bar, the clear button, the menu trigger, the inline edit, the bell and the empty state of
  the chat. The speed menu counts it as not given too, though its old input takes `null`: a control
  without an icon cannot be seen. An empty list on
  `emptyPreviewGlyphs` draws no preview rows; an empty item of the list draws a row without an icon.
- **The menu item keeps its glyph drawing until RT-3836.** Its `glyph` draws kit names only and a
  kit name draws the kit drawing under `font` too; menus of applications pass glyphs as data, and
  moving the menu item to the strategy now would change their look without their edit.
- **Every old input carries the deprecation mark that names its new input and task RT-3836.** It is
  removed no earlier than the next minor version of the kit after the one that marks it; a patch
  version does not count. The kit's own templates may bind the old inputs until RT-3836: the
  default of a place lives there.
- **A new input on the dynamic selector and input beats the kit settings.** The settings reach the
  component through the default of its old input, so the order is: the input glyph, the old input,
  then the settings value the old input carries by default. An explicit `null` on the old input
  hides the icon, as today.
- **The size and the colour of the start icon of the select, the multiselect, the autocomplete and
  the number input are set by the properties `--rt-field-icon-size` and `--rt-field-icon-color`.**
  The first takes a length, the second a colour. They are kit tokens: their defaults stand in the
  semantic layer as the step `sm` of the icon and the colour `muted`, what the template writes today,
  so a field without them looks as before under every preset. The label of these fields keeps its
  offset as today. The input keeps its own `--rt-input-icon-size` and `--rt-input-icon-color` for
  its start and end icons: under the material preset they already give it another size.
- **A field with a start icon from the new input lays out as a field with the old one.** The marks
  of a field with a start icon follow the icon the field draws, whichever input named it, so the
  label does not run over the icon.
- **A kit name without a Material pair draws its drawing where the font has no sign for it.** 303 of
  the 365 kit names have no pair. 240 of them hold a hyphen or a capital letter, and the font draws
  none of them: they draw the kit drawing under both strategies, as today. Of the 63 names of
  lowercase letters only, the font has a sign for 31: `bolt`, `book`, `box`, `camera`, `cloud`,
  `code`, `database`, `directions`, `filter`, `globe`, `help`, `image`, `inbox`, `info`, `link`,
  `list`, `lock`, `map`, `mobile`, `pause`, `phone`, `print`, `replay`, `reply`, `send`, `shield`,
  `stop`, `tablet`, `wallet`, `warning`, `wifi`. Under `font` these draw the ligature, as today.
  The other 32 have no sign, `enter` of the key sign among them; the kit changelog lists them in its note on the look under `font`, the
  code keeps them in one set. Under `font` these draw the kit
  drawing. Today a glyph of such a name under `font` draws its letters as text in place of an icon.
  The signs were read from the codepoints list of the font Material Symbols Outlined.
- **The place look of a button hides the new input too.** A place that removes the icon of the
  button removes it whichever input named it.
- **The speed menu draws `close` while open, whatever input names its icon.**
- **The kit change journal carries the table "old input → new input" of this work.** An
  application moves by that table, and the deprecation mark points to the same names. The rename
  script of the icon subdomain does not rewrite inputs.

### Icon fields of data and of the kit settings

Task RT-3872 carries the same move to the icon fields of data an application passes to a component,
and to the icon fields of the kit settings.

- **Every icon field of data and of the kit settings has a string field named from `glyph` next to
  it.** The pairs are the second table of the contract section. A field the kit fills itself, and a
  field that names no icon, has no pair: the test of the icon fields lists them as exceptions.
- **A glyph field wins over the old field of its item and draws by the strategy of the icon.** An
  item without it draws its old field exactly as before, so data saved by an application draws the
  same after the update. A menu item keeps its own rule until RT-3836: the narrow menu of the page bar
  and the nested list of the action bar draw a glyph field only when it names a kit icon.
- **An empty glyph field hides the icon of its item.** On a toast and a notification `icon: null`
  without a glyph hides it too, and with neither field given the icon of the severity draws.
- **An item whose old icon field was required is given by either field.** Its type is the union of
  "the old field, the glyph optional" and "the glyph, the old field optional"; the old field keeps its
  type, so an item of the speed menu with `icon: 'manage_search'` builds and draws as before.
- **The action bar and the toggle button group draw `glyph` when both fields are given.** Their glyph
  field stood before this work and lost to the kit name; the owner chose one rule for every icon field
  of data. Only an item with both fields changes its look, and the kit change journal names it.
- **The side menu hands a glyph to its own icon template as it hands a kit name.** The warning about an
  icon outside the set reads the same field the drawing reads: `glyph` first, then `icon`.
- **The favourite buttons of the side menu take glyphs by the setting `glyphs` next to `icons`.** A
  glyph beats the kit name of the same button; a button named by neither takes the kit's own.
- **The severity glyphs of a toast are set by the token `RT_TOAST_SEVERITY_GLYPHS`.** It has no
  default and is read as optional. Given, it beats the token of severity kit names; without it the
  token of names draws, replaced or not, as before.
- **A link block and a sources block of the assistant chat take `glyph` from the answer.** A value that
  is not a string, or a string of spaces only, counts as not given, and the old field with its
  default draws: a model that writes an empty field does not mean to hide the icon. A glyph that is
  neither a kit name nor shaped as a Material ligature counts as not given too: the font would print
  an invented name as letters.
- **The dynamic selector and input read their icons in one order.** The input glyph, the old input,
  the settings glyph `invitationButtonGlyph` or `clearGlyph`, then the settings kit name. The settings
  glyph comes in only while the application leaves the old input unbound: a name bound there, even
  one equal to the default, and a bound `null` both beat the settings.
- **Every old icon field carries the deprecation mark that names its glyph field and task RT-3872.**
  It is removed no earlier than the next minor version after the release that carries RT-3872.

## What is out of scope

- Removing the old inputs and moving the defaults of the places to the new inputs — task RT-3836.
  Its card carries the card sign "no component has an input of type `IRtIcon.Name`". After it a
  default of lowercase letters only, like `inbox` or `close`, draws the ligature under `font`; that
  change belongs to RT-3836.
- Icons the kit computes itself: the arrows of a metric tile, the operator icons of the table filter,
  the preview rows of the thread list. The table icon `IRtDataTable.Icon` already takes a glyph.
- The other inputs around an icon name no icon and keep their names. These are `iconColor`,
  `iconFill`, `iconSize`, `iconSpin`, `iconPos` and the `iconLeft…` and `iconRight…` inputs of an
  action, a tooltip and a disabled state. The same holds for `hideIcon` of the message,
  `downloadIconSize` of the image upload and the outputs `iconLeftClick` and `iconRightClick`.
- Moving the field icon styles from left and right to start and end. The names of the inputs say
  start and end; the layout keeps its physical sides.
- Translating names: a first-kit name passed as a glyph draws the ligature, as before.

## Contract

The surface is inputs of kit components and two style properties of fields. No input changes its
type and no input is removed: every row adds the new input next to the old one, and the old one
gets the deprecation mark.

| Component (selector)                                                     | Old input               | New input                  |
| ------------------------------------------------------------------------ | ----------------------- | -------------------------- |
| rt-icon                                                                  | `name`                  | `glyph` (exists)           |
| rt-icon-button, rt-empty-state, rt-tab, rt-menu-item                     | `icon`                  | `glyph` (exists)           |
| rt-menu, rt-tag, rt-message, rt-notifications-bell, rt-kbd               | `icon`                  | `glyph`                    |
| rtButton                                                                 | `icon` (untyped)        | `glyph`                    |
| rtButton                                                                 | `loadingIcon` (untyped) | `loadingGlyph`             |
| rt-speed-menu                                                            | `icon` (untyped)        | `glyph`                    |
| rt-image-upload                                                          | `chooseIcon` (untyped)  | `chooseGlyph`              |
| rt-tag                                                                   | `iconEnd`               | `endGlyph`                 |
| rt-input, rt-select, rt-multiselect, rt-autocomplete, rt-input-number    | `iconLeft`              | `startGlyph`               |
| rt-input                                                                 | `iconRight`             | `endGlyph`                 |
| rt-pagination                                                            | `prevIcon`, `nextIcon`  | `prevGlyph`, `nextGlyph`   |
| rt-toggle-switch                                                         | `iconOn`, `iconOff`     | `onGlyph`, `offGlyph`      |
| rt-inline-edit                                                           | `fieldIcon`             | `fieldGlyph`               |
| rt-tab, rt-table, rt-tree, rt-draggable-tree, rt-tree-selector, rt-aside | `emptyIcon`             | `emptyGlyph`               |
| rt-action-bar, rt-action-bar-holder                                      | `closeIcon`             | `closeGlyph`               |
| rt-dynamic-selector, rt-dynamic-input                                    | `invitationIcon`        | `invitationGlyph` (exists) |
| rt-dynamic-selector, rt-dynamic-input                                    | `invitationButtonIcon`  | `invitationButtonGlyph`    |
| rt-dynamic-selector, rt-dynamic-input                                    | `clearIcon`             | `clearGlyph`               |
| rt-thread-list, rt-ai-chat                                               | `emptyPreviewIcons`     | `emptyPreviewGlyphs`       |
| rt-chat                                                                  | `emptyIcon`             | `emptyGlyph`               |

The properties `--rt-field-icon-size` (a length) and `--rt-field-icon-color` (a colour) are read by
the select, the multiselect, the autocomplete and the number input. `rt-icon` keeps `glyphStrategy`. The field `glyph` of a toggle button group segment and of an action
bar action belongs to data passed to the component, not to an input, and stays outside this table.

The icon fields of data and of the kit settings, task RT-3872. Every row adds the glyph field next to
the old one and marks the old one deprecated; a row marked "required" gives its item by either field.

| Data or setting                                    | Old field                    | Glyph field                         |
| -------------------------------------------------- | ---------------------------- | ----------------------------------- |
| section nav item (IRtSectionNav.Item)              | `icon`, required             | `glyph`                             |
| page bar action (IRtPageBar.Action)                | `icon`, required             | `glyph`                             |
| service logo icon (IRtServiceLogo.IconItem)        | `icon`, required             | `glyph`                             |
| speed menu action (IRtSpeedMenu.Action)            | `icon`, required             | `glyph`                             |
| workspace details action (IRtWorkspaceDetails.Action) | `icon`, required          | `glyph`                             |
| side menu item button (IRtSideMenu.Item)           | `iconButton.icon`, required  | `iconButton.glyph`                  |
| side menu item (IRtSideMenu.Item)                  | `icon`                       | `glyph`                             |
| split button item (IRtSplitButton.MenuItem)        | `icon`                       | `glyph`                             |
| page header item and group (IRtPageHeader)         | `icon`                       | `glyph`                             |
| action bar action (IRtActionBar.Action)            | `icon`                       | `glyph` (exists, now wins)          |
| toggle button group option (IRtToggleButtonGroup.Option) | `icon`                 | `glyph` (exists, now wins)          |
| filter option (IRtFilterControl.Option)            | `icon`                       | `glyph`                             |
| aside header badge (IRtAsideHeader.Badge)          | `icon`                       | `glyph`                             |
| toast (IRtToaster.Toast)                           | `icon`                       | `glyph`                             |
| notification (INotification.Payload)               | `icon`                       | `glyph`                             |
| chat message (IRtChat.Message)                     | `dateIcon`                   | `dateGlyph`                         |
| assistant chat link block and source               | `icon`                       | `glyph`                             |
| toast severity token                               | `RT_TOAST_SEVERITY_ICONS`    | `RT_TOAST_SEVERITY_GLYPHS`          |
| side menu settings                                 | `icons`                      | `glyphs`                            |
| kit settings of the dynamic selector               | `invitationButtonIcon`, `clearIcon` | `invitationButtonGlyph`, `clearGlyph` |

### Refusal codes

Not applicable.

## Data

Not applicable: the kit keeps nothing. No icon name is written to the settings records of a person,
and no storage key changes, so what people saved in an application reads the same after the update.

## Screens and states

| State of an icon place              | What is visible                                             |
| ----------------------------------- | ----------------------------------------------------------- |
| the new input given                 | the glyph by the strategy of the icon                       |
| the old input given                 | what the place drew before this work                        |
| both inputs given                   | the glyph of the new input by the strategy                  |
| neither given                       | the place's own default, or no icon where it had none       |
| a field with the size or colour set | the start and end icon at the application's size and colour |

## Cross-cutting requirements

### Locales

Not applicable: an icon carries no label.

### SEO

Not applicable: the kit lives inside an application behind a sign-in.

### Mobile layout

Not applicable: an icon place draws the same at any width.

### Several objects

Every component resolves its own inputs: a component on the old input and a component on the new
one stand side by side on one page.

## Decisions

- **The new input is named from `glyph`, not `icon`.** `icon` is taken by the old input on most
  components, and one name cannot carry both types while the old input lives. Six inputs named
  `glyph` or `invitationGlyph` already exist and keep their names.
- **A field names its icons `startGlyph` and `endGlyph`, not left and right.** The tag already
  names its second icon `iconEnd`, and one pair of words serves every component.

## Open questions

None.

## History of changes

- 8 December 2026 — task RT-3872 of the epic RT-2863 carried the agreement to the icon fields of data
  and of the kit settings: the section "Icon fields of data and of the kit settings", the table of
  pairs and scenarios `SC-UKV-2221`…`SC-UKV-2238`. The rule "an existing glyph input keeps the kit
  name winning" does not reach the fields of data: the action bar and the toggle button group now draw
  `glyph` when both fields are given, by the owner's answer to the grill.

- 2 December 2026 — the agreement was written from the grill of task RT-3084. At the merge the
  rules "an icon is named by a kit name or by a glyph, and the kit name wins when both are given"
  and "the icon button, the toggle button group, the split button and the empty state take a glyph
  next to their kit name" of the icon subdomain stay for the inputs that existed before this work.
  The new inputs get the rule "a new input wins over the old input of its place". Scenarios
  `SC-UKV-540` and `SC-UKV-545` keep their promise. The rule of `SC-UKV-774` "a kit name the font
  cannot draw draws the kit drawing" widens to the 31 lowercase names without a sign; the scenario
  keeps its promise.
- 2 December 2026 — the agreement came into force as a subdomain of its own rather than inside the
  icon subdomain: the scenario lists of both together pass the length limit of a document.
