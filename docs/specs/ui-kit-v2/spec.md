# The second kit

**Status:** in force · **Revision:** 2026-11-03 · **Scenario prefix:** `SC-UKV`
**Depends on:** named in the subdomains — each names its own
**Laws:** `verifiability`, `delivery`, `frontend-application`
**Procedures:** none

The subjects of the domain are listed by the table of the subdomains below, and each of them lives
as a subdomain of its own. There is no count of them here on purpose: it ages with every new
subdomain and has diverged once already.

## Why

The second kit is a package of components of its own: its own selectors, its own set of tokens, its
own showcase. It does not replace the first one and shares no code with it, so one application has
the right to hold both.

Everything else follows from that: there is nothing to check its look against the first showcase by,
nothing to paint it by the first set of tokens, and its promises are its own. The domain names those
promises and the place where each of them is obliged to refuse instead of going green.

## Terminology

The terms of the subjects live in the subdomains. What is shared by the domain is that the kit
stands on `ViewEncapsulation.None`: its rules are global, and everything that is changed from
outside is changed by tokens.

### What it is called in the interface

The domain has no interface of its own: a person sees the output of the commands of the run and of
the checks, and of what is shown on the screen only the window "unsaved edits". What exactly is
visible at each subject is named by its subdomain.

## Rules

The rules of the subjects live in the subdomains — the domain outgrew the length limit, and reading
it whole for the sake of one detail became dearer than finding it. Some of the subdomains repeat the
boundaries of the agreements the domain was put together from; some were created by merging an
agreement about their own subject and describe the surface of a component, not a check of the look.

- **The scenario prefix belongs to the domain together with the subdomains.** A domain is split when
  its spec has outgrown the length limit, and the scenarios move as they were: the number ties a
  scenario to the title of its test, and a numbering of its own at every subdomain would mean
  recounting all the numbers at once.

| Subdomain                                                                        | About what                                                                                                                                                   |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [The snapshots of the showcase](snapshots/spec.md)                               | what is shot, what a frame is held between runs by, where the run is obliged to refuse                                                                       |
| [The leaving of a route panel](aside/spec.md)                                    | whom the guard asks about the edits, the permission to leave, a cancel instead of a loss                                                                     |
| [The side panel as a sheet on a phone](aside/phone-sheet/spec.md)                | up to 480 points every side panel opens as a full-height bottom sheet: its header, closing, question and focus                                               |
| [The buttons of a side panel in its phone sheet](aside/sheet-actions/spec.md)    | the main action at the full width of the footer, icons in the header, the rest behind «⋮», `asideSheetPlace` and `sheetMoreTemplate`                         |
| [The filters sheet of a thread list](thread-list/sheet-actions/spec.md)          | a tap marks, «Применить» in the footer writes, the reset icon in the header clears, a close with a mark asks                                                 |
| [The design of the kit](tokens/spec.md)                                          | the brand and the palettes, the graph of the tokens, the completeness of the dark theme, the contrast, the layer of the cascade                              |
| [The field of input](input/spec.md)                                              | what the field declares the kind of the value to the browser by and where the promise of the kit ends                                                        |
| [The actions at a reply](chat-actions/spec.md)                                   | what a consumer declares its own action at a reply of a correspondence by and where the boundary is                                                          |
| [The sign of typing](chat-typing/spec.md)                                        | how a correspondence tells that the person types and shows that the other side types                                                                         |
| [The field and a signal form](signal-forms/spec.md)                              | where a field of the set takes the state of the form from and what happens to both bindings                                                                  |
| [The state of a form at a choice control](toggle-field-state/spec.md)            | the error, the asterisk and the red look of a checkbox, a switch, a counter and a radio button in a field                                                    |
| [The form dictionary of a panel](form-dictionary/spec.md)                        | the hierarchy of the form of a panel, where the gap comes from, what the consumer does not write                                                             |
| [The digits of a number field](number-grouping/spec.md)                          | what a field separates the digits of a number by and where a consumer says a number is solid                                                                 |
| [The step arrows of a number field](input-number-stepper/spec.md)                | the step, the two arrows and the Up and Down keys; the arrow at a range edge is disabled, the small field has smaller arrows                                 |
| [The stepper bar](stepper/spec.md)                                               | any step at any width, the label held inside the bar, the colours as consumer handles                                                                        |
| [A boolean input and the bare attribute](boolean-input-attribute/spec.md)        | what a boolean input of the kit accepts, and which input is boolean by declared type alone                                                                   |
| [The settings of the kit and the theme](kit-settings-theme/spec.md)              | what an application sets the look of the kit at the start by, the three states of the theme, a node with a theme of its own                                  |
| [The shared types of the kit](shared-models/spec.md)                             | where the types read by the settings and by several components lie, and what the old names of the table are                                                  |
| [One rounding input](radius-scale/spec.md)                                       | the scale of steps, the default of the mockup, the step on the host and the components without the input                                                     |
| [The accordion](accordion/spec.md)                                               | a list of headed items whose texts open on a press, independently of one another                                                                             |
| [The expansion panel](expansion-panel/spec.md)                                   | a header button over a body that opens with motion                                                                                                           |
| [The tooltip of a cut text](tooltip-when-truncated/spec.md)                      | the mode where the tooltip shows only over a text that did not fit its node                                                                                  |
| [A short panel of the popover](popover-short-panel/spec.md)                      | the height of a short panel in the fit-viewport mode: its content, not the fit threshold                                                                     |
| [The backdrop of the popover](popover-backdrop/spec.md)                          | the input that puts a dimming backdrop under a popover panel, and the mobile menu of the header standing on it                                               |
| [A hover popover under a touch](popover-touch/spec.md)                           | a tap opens a hover popover once, and the profile menu fits a low screen and scrolls                                                                         |
| [A panel of choice in the bottom sheet on a phone](popover-sheet/spec.md)        | on a narrow screen the panels of choice open in the bottom sheet, and one input switches it off                                                              |
| [The toggle choice](toggle-choice/spec.md)                                       | a toggle group that folds into a field of choice, and a field of several values that shows toggles                                                           |
| [The sheet opened from a sheet](sheet-stack/spec.md)                             | a sheet opened from a sheet replaces it, and closing it shows the previous one                                                                               |
| [The header of a sheet and the cards of choice](sheet-header-cards/spec.md)      | the header of a sheet, cards of choice, the height of a sheet and the question before it closes                                                              |
| [The more of a sheet behind «⋮»](sheet-more/spec.md)                             | what is neither the main action nor the info line of a sheet, behind «⋮» and on the second screen of the same sheet                                          |
| [The field sheets of the kit](sheet-fields/spec.md)                              | the sheet a field of the kit opens on a phone: the main action in the footer, the info line, the reset in the header, a tap that marks                       |
| [The tooltip that stays on a click](tooltip-keep-on-click/spec.md)               | the input that keeps an open tooltip on a click of a toggle, and a new text shown in place                                                                   |
| [The assistant chat](ai-chat/spec.md)                                            | the panel of an AI assistant as one component: the feed, the run line, the rating, the error, the conversations                                              |
| [The chart block of the assistant chat](ai-chat-chart/spec.md)                   | a chart in an answer, drawn from the spec a model gives: ten kinds, the title row, full screen, the PNG, the copy as text                                    |
| [The data table of the chart block](ai-chat-chart-data/spec.md)                  | the switch under a chart that shows the table of its data: a row per category, bin, sector, series, point or path                                            |
| [The table block of the assistant chat](ai-chat-table/spec.md)                   | a table in an answer: typed columns, values in the kit locale, the total row, «Copy CSV», the shared look of the chat tables                                 |
| [The link block of the assistant chat](ai-chat-link/spec.md)                     | a card of a page of the application in an answer: title, section, status of the opening and two buttons; the kit emits an event and does not navigate        |
| [The sources block of the assistant chat](ai-chat-sources/spec.md)               | a collapsed list of the sources of an answer: title, detail and icon of each; a source with an address is a button, and the kit emits an event               |
| [The look handles of the assistant chat](ai-chat-theme-tokens/spec.md)           | the look of the chat set by properties on its element and by the input `questionAuthor`: type, header, suggestions, backgrounds, primary colour, row actions |
| [The interrupted answer of the assistant chat](ai-chat-interrupted/spec.md)      | an answer the application marks as broken off: a quiet label under it and «Ask again» in its row of actions; the kit emits the id of the answer              |
| [The question queue of the assistant input](ai-prompt-queue/spec.md)             | the waiting questions over the input with an edit in place, the failure line under a question, the growth of the multi-line field                            |
| [The read-only assistant chat](ai-chat-readonly/spec.md)                         | the input that takes away everything that sends into a conversation or changes it, the tag and the notice that name the mode                                 |
| [The KPI block of the assistant chat](ai-chat-kpi/spec.md)                       | key figures in an answer: a grid of compact stat tiles, values in the kit locale and short from a million, a coloured delta with its base                    |
| [The section block of the assistant chat](ai-chat-section/spec.md)               | a composed answer: a title and a grid of nested blocks, two columns from 600 of its own width, the span of a block, the joined schema                        |
| [The prompt suggestion](prompt-suggestion/spec.md)                               | a card with a ready question on the empty screen of an assistant: the text, the arrow at the edge, the press                                                 |
| [The request error of a side panel](aside-error-box/spec.md)                     | where a failed request is shown in a panel and what its copy button puts into the clipboard                                                                  |
| [The empty content of a side panel](aside-empty/spec.md)                         | what an empty panel and an empty tab show in their body, and how an application replaces it                                                                  |
| [The dynamic selectors](dynamic-selectors/spec.md)                               | a form field with the chosen list, a pop-up choice with search, a field of typed rows                                                                        |
| [The side menu](side-menu/spec.md)                                               | a rail of sections with the submenu of a section beside it: hover or pinning, search, folders, width                                                         |
| [A tree of options](option-tree/spec.md)                                         | options with children in the select and the multiselect: levels, arrows, what a click, a key and the filter do                                               |
| [A tree of choice](tree/spec.md)                                                 | a tree of nodes on the page itself: checkboxes with a cascade, a radio or none, search, select all, keys                                                     |
| [A tree ordered by dragging](draggable-tree/spec.md)                             | a tree whose nodes a person reorders: dragging before, after or inside a row, the Alt keys, what the application forbids                                     |
| [A choice by a tree with search](tree-selector/spec.md)                          | a search field, controls and a tree; the choice written at once or applied by «Apply»                                                                        |
| [A hybrid choice by a tree](hybrid-tree-selector/spec.md)                        | a tree where some groups keep one leaf, and the choice by it with search                                                                                     |
| [The panel of the date field](date-panel/spec.md)                                | the kit's own panel of a date, a time and a date with time: month, columns, bounds, keys, narrow screen                                                      |
| [The date range field](date-range/spec.md)                                       | a form field of a period: two months, presets, the hover preview, the summary, bounds, keys, narrow screen                                                   |
| [The message field](message-composer/spec.md)                                    | the capsule a chat message is typed in: round buttons, growth, send states, focus, files, the hint                                                           |
| [The run status of the assistant](ai-run-status/spec.md)                         | the line of an AI answer at work: the mark of the state, the running label, the meta, the steps that open under it                                           |
| [The long title of a dense toolbar](toolbar-dense/spec.md)                       | what a dense toolbar does with a title wider than the place left to it                                                                                       |
| [The filters of a toolbar behind a button](toolbar-filters/spec.md)              | on a narrow screen the list filters leave the toolbar for a button with a dot, and the button opens a filters panel                                          |
| [The value with a copy button](copy-value/spec.md)                               | a short value with a copy button: the label, the plate, «Copied» for two seconds, a long value cut                                                           |
| [The logo of a service](service-logo/spec.md)                                    | marks of outside services in light round plates: three sizes, overlap by a step, a kit icon for a mark without an image                                      |
| [The block of a service](service-block/spec.md)                                  | the first block of a connection panel: the logo of the service, its name and description, a line under them                                                  |
| [The media of a card](card-media/spec.md)                                        | the place above the title of a card: a mark, a picture or an icon in the slot `[rtCardMedia]`                                                                |
| [The match rule of a search](search-match/spec.md)                               | one rule for every search of the kit: every word of the query in any order, case and «ё» aside, the highlight by the same rule                               |
| [The keys of an option list](option-list/spec.md)                                | the keyboard of the select, the multiselect, the autocomplete, the dynamic selector popup and the tree: open, move, Home and End, choose, close              |
| [The breadcrumbs](breadcrumbs/spec.md)                                           | the path to the open page: ancestors as links, the back button, the heading look, the fold on a narrow screen                                                |
| [The inline edit](inline-edit/spec.md)                                           | a short value changed where it is shown: the field on a press, save and cancel by keys and buttons, the saving wait                                          |
| [The quick menu](speed-menu/spec.md)                                             | a round button that opens round action buttons beside it: the four sides, the choice, the keys, the closing                                                  |
| [The profile menu](profile-menu/spec.md)                                         | the content of the header's profile popup: the person, the organization, the actions, the language and the theme                                             |
| [The header's «More» item](page-header-more/spec.md)                             | the sections that did not fit the header's row: the fit by importance, the panel, the highlight                                                              |
| [The vertical menu and the tabs «More» mode](page-header-vertical/spec.md)       | the rail with the section panel, the compact page header, the phone header and menu, the tabs that did not fit going into a menu                             |
| [The width of the page place](place-width/spec.md)                               | the width the thresholds count from: the page place, the root, the overlays                                                                                  |
| [The hint of a cut value in the copy cell](copy-cell-first-hover/spec.md)        | the hint with the whole value of a cut copy cell, from the first hover                                                                                       |
| [A pinned column of the table](table-pinned-column/spec.md)                      | the pinned cell of `rt-table` keeps its row colour and casts a shadow while content scrolls under it                                                         |
| [A sticky header of the table](table-sticky-header/spec.md)                      | the header of `rt-table` stays under a page strip while the page scrolls, with its lines and the pinned column's shadow                                      |
| [The copy cell in the frame of a field](copy-cell-framed/spec.md)                | the input `framed`: the cell in the frame of a field with its button always visible                                                                          |
| [The delta of the stat tile](stat-tile/spec.md)                                  | the unit of a delta row and the «growth is worse» sign; the delta by the kit locale, the compact size and the visible base caption                           |
| [The label on the border and actionable icons](field-label-icon-actions/spec.md) | the option template of the select, the label on the border, actionable icons, the cross in the Tab order, the length limit                                   |
| [The look of a field under the material preset](field-material-look/spec.md)     | the label inside, the filled field, the colours, the insets, the cross and the line under a field, as in Material                                            |
| [What the tabs give from Material](tab-additions/spec.md)                        | the closable tab and its cross, the tooltip, the strip without panels, manual activation, scroll arrows, motion, preserved bodies                            |
| [The tab strip scrolled to the selected tab](tabs-scroll-active/spec.md)         | the strip of `rt-tabs` scrolls to the tab chosen by `activeId` after the first render and on an outside change                                               |
| [What other parts give from Material](component-additions/spec.md)               | the toggle group with a form and chips, panels in a group, toasts, the drawer, the stepper, the focus ring, the tooltip delay                                |

## What is out of scope

The boundaries of the subjects are named in the subdomains. What is shared by the domain:

- **The first kit.** Neither its tokens, nor its showcase, nor its checks are touched. The nine names
  both kits declare are accepted by a list: a new coincidence is refused by the check.
- **A check of accessibility.** A work of its own with a run of its own: there is not a trace of it in
  the tree, the number of the violations is unknown, and a red run of accessibility must not hold
  green snapshots.
- **The debt on the specs of the components.** The folders where there is less spec than there are
  components; it is merged independently. The field of input left the debt — it has a subdomain of
  its own.

## Contract

The domain has no contract of the network: it serves no procedures. There are three surfaces — the
commands of the run of the snapshots, the three things the kit gives outward for the leaving of a
panel, and the file of the tokens together with the checks of the design. What each of them gives is
named by its subdomain.

### Refusal codes

Not applicable: both the run and the checks answer with a code of return and a list of the places,
not with named codes.

## Data

The domain has no storage of its own. The references and the lists of what is accepted are ordinary
files of the repository, the count of the panels lives in the memory of the application, the tokens
are the text of the files of styles. What lies where is named by the subdomain that puts it there.

## Screens and states

The domain has no screens of its own: at the leaving of a panel the window about the edits is shown,
at the snapshots and the design nothing is shown. The tables of the states are in the subdomains.

## Cross-cutting requirements

### Locales

The kit carries labels in eight languages. A frame of the showcase is shot in one, and that is
declared a debt, not given out as coverage; the window about the unsaved edits takes its labels from
the dictionary of the kit.

### SEO

Not applicable.

### Mobile layout

The width is named by the components themselves — by media queries in their own styles or by the
service of the thresholds. A frame of a threshold is taken at everyone who names it.

### Several objects

The tree holds two kits at once, and they share neither selectors, nor tokens, nor showcases. The
harness of the snapshots is set apart the same way: its own setting, its own catalogue of the
references, its own port, its own commands. There is no shared file between the kits.

## Decisions

The decisions of the subjects live in the subdomains. What is shared by the domain:

- **The domain is split into subdomains by the agreements it was put together from.** The boundaries
  taken are the ones the subheadings of the sections had already drawn; the scenario prefix stayed one
  for the domain, and the numbers were not recounted at the move.

## Open questions

- **`Q-4` — the boundaries of the work on the leaving of a panel, apart from the window about the
  edits, the owner did not confirm by a list.** An edit of the first kit and an edit of the
  application-consumer were taken out of the work by the work itself. It does not affect the code.

- **`Q-7` — what to do with the nine names of tokens shared by the two kits.** It was taken apart by
  the check of the graph: the first kit does not declare them — it uses them, without a spare value.
  They are declared only by the second one, in a scale of its own. That is, an application with the
  first kit alone draws its button without a rounding, and a renaming of a step in the second kit
  breaks the first one silently. The fix touches the released first kit and is created as a task of
  its own, RT-391; here today's state is accepted — nine names in the list of what is accepted, a new
  coincidence is refused by the check.

- **`Q-8` — what a step taken out of use is to be refused by.** The rule demanded a check, and there
  is no check: not a single list of what is accepted keeps a list of the steps taken out, and the use
  of a name that was taken out passes silently today. The rule is lifted until such a list is created
  — otherwise the spec promises what is not in the tree.

Closed by the revision of the 13th of August 2026: `Q-1`, `Q-2` and `Q-3` of the line of the leaving
of a panel — what the permission is lifted by, whether the leaving of a panel counts as a leaving when
the record was not found, and in which order two panels answer. The first two are closed by one point
of the issuing of the permission and by the lifting at the outcome of the navigation, the third is
lifted together with the rule: the count is marked by the route, and the order of the putting decides
nothing. `Q-5` — a check on the application-consumer — is taken outside the spec: the version is
published, the run is on the owner.

Closed by the past revision: `Q-2` of the line of the snapshots — the owner named a full pass in
**86 s** acceptable. That number is not about the machine but about a decision: the showcase at the
address is one, and on six threads the pass goes in 43 s, but diverges up to eight frames — twice the
time is bought by the frame being held between the runs.

Closed by past revisions: `Q-1` — the threshold of the divergence stays `0.0002` of the area of the
frame; `Q-3` — the language of the frame is one and is appointed by the setting of the showcase;
`Q-4` — a red frame holds the merge from the first day; `Q-5` — the references lie as ordinary files
of the repository; `Q-6` — the fix is not cut down, but an edit of a released component goes by a
change of its own.

## History of changes

- 2026-08-09 — the agreement about the snapshots of the showcase was created by the grilling of the
  owner's request.
- 2026-08-09 — `Q-2` was closed by the word of the owner: 86 s for a full pass are acceptable. The
  agreement was left with no open questions.
- 2026-08-09 — merged into the spec of the package after the references lay over the whole showcase.
  Three rules opened up by the shooting were added: an empty look does not become a reference, the
  number of the threads is set by the run, the readiness of an icon is checked by a drawn icon. The
  language of the frame was fixed to Russian — the showcase works in it, and the frames were shot in
  it too.
- 2026-08-09 — brought up to the decisions of the second pass of the grilling and to the findings of
  the adversarial grilling: the order of the works, the set by subtraction, the area of the frame, a
  frame of the threshold at every threshold, the environment of the shooting, an orphaned reference,
  the repeats, the reshooting, the language and the theme of the frame, a foreign showcase at the
  address. `Q-3`…`Q-6` were closed.
- 2026-08-13 — the agreement about the design was merged: the brand by a line, the graph of the
  tokens, the completeness of the dark theme and the contrast, the gate of the literals with the list
  of what is accepted, the layer of the cascade around the styles of the kit and the source the layers
  are put together from. The spec came to hold three agreements instead of two.
- 2026-08-13 — `--rt-color-bg-surface-subtle-2` got the answer of the dark theme: the same graphite as
  at the neighbouring step of the surface. There is no free step under a third surface in the
  graphite, and both steps coincide in the dark theme on purpose. The list of what is accepted by the
  check of the completeness became empty: not a single silent appointment was left.
- 2026-08-17 — the spec was split into three subdomains: the domain outgrew the length limit. The
  rules, the scenarios and the bindings moved as they were, the scenario numbers were not recounted.
- 2026-08-20 — the agreement about the type of the address at the field of input was merged: a fourth
  subdomain was created, the scenarios `SC-UKV-55` and `SC-UKV-56` arrived with their former numbers.
- 2026-08-30 — the agreement about a field of the set and a signal form was merged: a sixth subdomain
  was created, the scenarios `SC-UKV-77`…`SC-UKV-83` arrived with their former numbers.
- 2026-10-12 — the container gives a page header placed straight in its header zone the margin from
  the page edges. The margin used to live in the showcase layout only. Task RT-2779.
- 2026-10-12 — a field in the left bar of the toolbar takes its width from the block property
  `--rt-toolbar-field-width`, 400px by default. It used to shrink to its placeholder. Task RT-2786.
- 2026-10-12 — only the input in the left bar of the toolbar takes that width; a select there sizes
  by its content again. Each filter of a row had stretched to 400px and left a narrow screen. Task
  RT-2791.
- 2026-10-12 — only an input placed straight in the left bar takes that width; an input inside an
  application's own component stays sized by its content, and on a narrow screen the left bar is
  never wider than the window. Before, the wrapped filters of a list grew to 400px each and left the
  window edge on a narrow screen. Task RT-2789.
- 2026-11-03 — a pinned column of the table got a subdomain of its own. Its scenarios arrived with
  the numbers `SC-UKV-1122`…`SC-UKV-1124`. Task RT-2907.
