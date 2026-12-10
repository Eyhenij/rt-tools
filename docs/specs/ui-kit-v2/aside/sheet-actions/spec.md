# The buttons of a side panel in its phone sheet

**Status:** in force · **Revision:** 30 November 2026 · **Scenario prefix:** `SC-UKV`
**Depends on:** the side panel as a full-height sheet on a phone (subdomain `aside/phone-sheet`), the
places of a sheet (subdomain `sheet-header-cards`), the more of a sheet behind «⋮» (subdomain
`sheet-more`), the filters of the toolbar (subdomain `toolbar-filters`)
**Laws:** `frontend-application`, `verifiability`, `reuse-first`, `mockups`
**Procedures:** none

The places of the buttons of a panel sheet, by task RT-3749, the third task of epic RT-3746, point
D. It replaced the place of the main action and of the footer buttons in the panel sheet: the rules
of `aside/phone-sheet` named under «Decisions» no longer hold there. It stands as a subdomain of its
own next to `aside/phone-sheet`, with its numbers unchanged: the scenarios file of that subdomain
holds 459 lines, and these scenarios would cross the limit of 500.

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
| an assigned place     | the place in the sheet an application gives a footer action by the attribute `asideSheetPlace`: `header`, `more` or `footer`                       |
| the more template     | the application's «Ещё» template given to the panel by the input `sheetMoreTemplate` of `rt-aside`                                                 |
| the second screen     | the same sheet showing the more, opened by «⋮» of the panel header, subdomain `sheet-more`                                                         |
| the phone             | a window of 480 points or narrower, the one threshold of the kit's sheets                                                                         |

### What it is called in the interface

The person sees «Сохранить» at the full width of the bottom of the panel. On the right of the
header stand round buttons with icons and no words, in the look of «×»: «⋮», the panel's own icons,
then the icons of the former footer buttons, with «Удалить» the last on the right. «⋮» opens the
second screen titled «Ещё»: the panel's own content of «Ещё», if it has one, and under it the buttons
that have no icon, each at the full width with its own label. A button the application placed in the
footer stands outlined at the full width above «Сохранить».

## Rules

- **On a phone the main action stands at the full width of the footer of the panel sheet.** It
  takes the place of the main action of a sheet, the last line of the footer, in its look; a main
  action of the theme `danger` stands there too and stays red. A press on it does what the footer
  button does from 481 points. The right of the header holds no main action. A panel without the
  header of the kit puts its main action there too. The owner's word «кнопки действия типа
  "Сохранить" или "Применить" показывать в футере на всю ширину», which does not depend on the
  header, and the approved frame 8736:1944; the dangerous main action in the footer — the owner's
  answer of 28 November 2026 «Оба — в подвале (Рекомендую)».
- **With several buttons in the primary slot, the last one is the main action.** The others are
  footer actions and follow the rules below.
- **An application may assign a footer action its place in the sheet by the attribute
  `asideSheetPlace` on the button: `header`, `more` or `footer`.** An assigned place wins over the
  place the kit would pick, the place of the dangerous action included. A footer action without the
  attribute takes the place the kit picks by the rules below: by its icon, with the limit of three
  and «Удалить» on the right. The main action, a close-only button and the buttons of a panel without
  the kit header ignore the attribute. The owner's answer of 29 November 2026: «кнопки могут быть как
  в шапке иконками или за ":", так и в подвале на всю ширину, но по дефолту все как я одобрил».
- **A button assigned `header` stands in the header as a moved icon; one with no icon of its own
  goes behind «⋮».** An icon cannot be drawn without one, and the kit gives none.
- **A button assigned `more` stands behind «⋮», even with an icon.**
- **A button assigned `footer` stays in the footer of the sheet at the full width, outlined, above
  the main action with 8 px between them.** Several such buttons stand in the order of the footer,
  8 px apart, and a dangerous one stays red. Frame 8811:460, approved by the owner.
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
- **A footer action without an icon stands behind «⋮» on the second screen, with its label.** A
  dangerous action without an icon goes there too, and its label stays red. The owner's word, 27
  November 2026: «по дефолту ложим доп кнопки в три точки (вертикальные) слева от сброса при нажатии
  открывается второй экран ботомшита, но нужно давать возможность ложить и в шапку и в футер», and
  the owner's answer «Сам, по значку кнопки (Рекомендую)».
- **A panel takes its own «Ещё» template by the input `sheetMoreTemplate` of `rt-aside`.** The
  owner's word of 27 November 2026: «нужно давать возможность ложить и в шапку и в футер и как ты
  предложил в первом варианте (через директиву темплейта наверное)», and point D of the epic plan.
  From 481 points the template is not drawn.
- **«⋮» of the panel header stands while the panel has a more template or a button behind «⋮»,
  switched off or not; it opens one second screen of the same sheet.** The second screen holds the
  more template first and the buttons behind «⋮» under it. The kit's «⋮» appears only when something
  stands behind it: a panel with neither has no «⋮» of the kit. A menu icon the panel puts into
  `[asideActions]` stays the panel's own icon beside the kit's «⋮» and is never merged with it. Frame
  8736:1944 shows one «⋮»: it is the panel's own menu, and nothing stands behind the kit's «⋮».
- **The buttons of the second screen stand at the full width with their labels, in the order of the
  footer.** A dangerous button there stays red, a switched-off one is switched off. A press on a
  button does its action and returns the sheet to its first screen. A press beside the buttons or on
  a switched-off button keeps the second screen. A button that opens a popup — its question or any
  other — keeps the second screen while the popup is open: the popup stays beside its button; a
  question answered «yes» returns the sheet to its first screen. The layout is the approved frame
  8805:584.
- **The chevron, a swipe and Escape on the second screen return to the first screen.** It holds for a
  panel opened by the service and for a route panel alike, and the sheet stays open. The return is
  not a closing: a panel with unsaved edits does not ask about them.
- **The right of the panel sheet header holds, from left to right: «⋮», the icon buttons the panel
  puts into its header, the moved icons, the dangerous action.** The moved icons keep the order of
  the footer. The icon buttons stand 8 points apart. The order of «⋮» left of the icons is the rule
  of task RT-3747.
- **An icon button the panel puts into its header has the look of «×» in the sheet, whatever its own
  look.** 40 by 40, round, the background and the dark icon of «×», for any variant and size the
  panel gave it; a button with an icon in the same slot becomes an icon, as a moved one; a button
  without an icon keeps its label; the kit's menu `rt-menu` in the slot gives the look to its own
  button. Only a node standing right in the slot takes the look: an icon in
  another slot of the header or inside an own component of the application keeps its own. Out of the
  sheet the icons keep the look the panel gave them. The owner's word of 27 November 2026: «кнопки
  доп действий показывать в шапке в стиле кнопки крестика закрытия», and the answer of 1 December
  2026 «Да, отдельной задачей»; frames 8736:1944, 8636:3160 and 8893:3533.
- **A dangerous action with an icon is always the last on the right of the header.** It stands there
  wherever the footer draws it, with its own icon, and wherever the panel puts it into `[asideActions]`.
  Several such actions stand at the right end: those of the footer in its order, then those of the
  header slot in theirs. The kit tells it by a button of the theme `danger` or an icon button of the
  variant `danger`. Out of the sheet the slot keeps the order of the panel. The owner's word: «иконка
  удалить (если она есть в конкретном случае) всегда справа в шапке»; frame 8893:3533.
- **The moved icons, the dangerous action among them, are at most three; the further ones stand
  behind «⋮» in the order of the footer.** «⋮» and the icon buttons the panel puts into its header
  are not counted and never go behind «⋮». A button assigned `header` counts toward the three. The places are
  filled in this order: the dangerous action, then the buttons assigned `header`, then the others in
  the order of the footer; what does not fit goes behind «⋮» in the order of the footer, so the
  unassigned icons leave first. In the header the icons keep the order of the header rule. The owner's word «по дефолту ложим доп кнопки в три точки … второй экран
  ботомшита», and the limit of three by frame 8805:617, approved on 28 November 2026 («Одобряю»).
- **The kit's filters of the toolbar show their «Сбросить» in the sheet as a moved icon with the
  kit's `ico-reset`.** The icon is given in the sheet only; the accessible name stays «Сбросить».
  The rule of task RT-3748 «Сбросить — значком в шапке»: without an icon the reset would go behind
  «⋮» until task RT-3766. The frame 8636:3060 of the toolbar filters already shows the reset icon in
  the header; the owner approved it on 27 November 2026 («Одобряю макеты») with the redraw of task
  RT-3747. The owner approved moving the point from E of the epic plan to D on 29 November 2026
  («Одобряю план»).
- **A close-only button stays hidden in the sheet.** «×» of the header takes its role, as the rule
  of `aside/phone-sheet` says; it is neither a moved icon nor a button behind «⋮».
- **A panel sheet with no main action and no button assigned `footer` has no footer.** Its footer
  actions stand in the header and behind «⋮», its close-only button is hidden, and the footer takes
  no room.
- **A panel without the header of the kit keeps its other buttons in the footer of the sheet, each
  outlined at the full width and stacked above the main action with 8 px between them.** It has no
  header to move them to: the close-only button and the footer actions stay in the footer with their
  labels, in the order of the footer, in the layout of a button assigned `footer` (frame 8811:460,
  approved). For the same reason such a panel ignores `asideSheetPlace`. The owner's answer
  of 28 November 2026 «Оба — в подвале (Рекомендую)» names the place of these buttons; their width is
  the owner's word of 29 November «… так и в подвале на всю ширину».
- **The places follow the buttons of the footer while the sheet is open.** A button added, removed,
  replaced, given an icon or given another `asideSheetPlace` by the application stands in the place
  its kind names at once, as the
  replaced main action does by scenario SC-UKV-1866. When the second screen is open and the last
  thing on it — a button or the more template — leaves or a button gets an icon, the sheet returns to
  the first screen and «⋮» leaves.
- **The title of the header follows the rule of the panel sheet with any number of icons.** It
  stands in the centre when it fits there, else in the room between «×» and the leftmost icon in one
  line cut by an ellipsis; no icon covers it.
- **A panel opened from a sheet lays out its buttons by the same rules.** Its «⋮» opens a second
  screen of its own, and the chevron back of that screen returns to the panel, not to the screen
  before it.
- **From 481 points the panel and its footer stay as they are.** The buttons stand in the footer
  with their labels and in their slots, nothing moves to the header, the attribute `asideSheetPlace`
  changes nothing, and the filters' «Сбросить» has no icon. The form is chosen at each opening, so a panel opened as a sheet keeps this layout
  until it closes.
- **The question about the unsaved edits stays as it is.** Its words, its three answers and its
  place at the bottom of the screen do not change with the new places of the buttons.

## What is out of scope

- The look of a panel from 481 points and the threshold of 480 points.
- The question about the unsaved edits and when a panel asks: subdomains `aside` and
  `aside/phone-sheet`.
- The info line of a sheet footer: a side panel has none, and the agreement gives it none.
- The filters of a list of threads laid out the new way: task RT-3766. The toolbar filters are
  a panel of this agreement and take the whole layout here: «Применить» in the footer at the full
  width, «Сбросить» as the reset icon.
- The look of «⋮», of the second screen and of its return: subdomain `sheet-more`.
- The content of a panel: the application's templates.

## Contract

Not applicable: no procedures. The surface of the kit grows by two things:

- the input `sheetMoreTemplate` of `rt-aside`, the panel's «Ещё» template for the second screen of
  its sheet;
- the attribute `asideSheetPlace` on a button of a footer slot, or on its slot wrapper, with the
  values `header`, `more` and `footer`; any other value or none leaves the place to the kit.

The footer and the header of a panel get no new input: for the rest the kit reads the slot, the
icon, the label, the accessible name and the theme each button already has.

```html
<rt-aside-footer>
    <button rtButton asidePrimary asideSheetPlace="footer" label="Дублировать"></button>
    <button rtButton asidePrimary asideSheetPlace="more" icon="ico-copy" label="Копия"></button>
    <button rtButton asidePrimary label="Сохранить"></button>
</rt-aside-footer>
```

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
| a button assigned `footer`            | the button outlined at the full width above the main action, 8 px between them   |
| a more template                       | «⋮» first on the right; the second screen: the template, the buttons under it    |
| a footer action pending               | its icon replaced by the button's spinner                                        |
| no main action, nothing in the footer | the header with its icons and «⋮», no footer                                     |
| no header of the kit                  | all buttons at the full width in the footer, the others outlined above the main  |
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
2026. The frames of the second screen of «⋮», of the overfilled header with its limit of three and
of «⋮» of a panel — 8805:584, 8805:617 and 8805:657 — were approved on 28 November 2026. The frame
8636:3060 of the toolbar filters with the reset icon in the header was approved on 27 November 2026
(«Одобряю макеты») with the redraw of task RT-3747. Frame 8811:460 of a button assigned `footer`
was approved on 29 November 2026, before the code («Одобряю кадр и план»). The showcase stories of
the panel at width 375 match the frames by 147 numbers of 147, and the owner approved the showcase
on 30 November 2026.

### Several objects

Two panels open at once are two screens of one sheet, by the rule of `aside/phone-sheet`: each
screen lays out the buttons of its own panel.

## Decisions

These rules of `aside/phone-sheet` are replaced when the agreement merges:

- «The panel sheet has the header of a sheet: the handle, «×» on the left, the title in the centre,
  the main action on the right.» loses its last part: the right of the header holds icons only.
- «The main action moves from the footer to the right of the header as a filled button.» is
  replaced by the rule of the main action at the full width of the footer. Its part about a panel
  without the kit header is replaced too: such a panel keeps its other buttons in the footer, and its
  main action takes the full width.
- «The icon buttons of the panel header stand to the left of the main action.» is replaced by the
  rule of the order of the header.
- «A close-only button is not drawn in the sheet, and the other buttons of the footer stay in its
  footer.» keeps its first part; the buttons that stayed in the footer at 32 px — a button with a
  meaning of its own, a dangerous one — become moved icons or buttons behind «⋮», except the buttons
  of a panel without the kit header, which stay in the footer at the full width.

The scenarios whose promise changes, edited in their own files by the commit that changes their
tests: SC-UKV-1806, SC-UKV-1808 and SC-UKV-1809 (the action at the full width of the footer, not in
the header), SC-UKV-1810 (a panel without a main action has no footer), SC-UKV-1812 (the main action
stays in the footer), SC-UKV-1813 (the right of the header holds the icons, not an empty side),
SC-UKV-1836 (the reset icon without «Сохранить» on its right), SC-UKV-1837 (the last primary button
in the footer, the other by its icon), SC-UKV-1861 (the right of the header without «Сохранить», the
numbers measured anew), SC-UKV-1863 and SC-UKV-1865 (a dangerous button leaves the footer of the
sheet), SC-UKV-1866 (the replaced main action stands in the footer), and SC-UKV-1092 of
`toolbar-filters` (on a phone «Сбросить» shows no label, its accessible name stays «Сбросить»), and
SC-UKV-1872 (a panel without the kit header: «Сохранить» at the full width of the footer and
«Закрыть» outlined at the full width 8 px above it, where it promised no place for a main action). SC-UKV-1839 stays as it is: it
promises only that such a panel keeps its buttons in the footer and that «×» refuses under
`disableClose`, and both stay true.

- **The kit turns a footer button into an icon by the icon of the button.** The owner's answer of
  28 November 2026. Rejected: the application puts the icons into the header itself, which would
  make every panel with «Удалить» rewrite its template.
- **A dangerous button without an icon goes behind «⋮» like any button without an icon, and its
  label stays red there; a dangerous button with an icon stands the last on the right of the
  header.** The owner's answer «Сам, по значку кнопки (Рекомендую)», and his word «иконка удалить
  (если она есть в конкретном случае)». Rejected: a trash icon for every dangerous button, which
  would turn a red «Отменить заказ» into a trash icon. The showcase stories give «Удалить» the icon
  `ico-trash` and «Дублировать» the icon `ico-copy`, so the header icons match frame 8736:1990; a
  dangerous button without an icon still goes behind «⋮».
- **A button stays in the footer of the sheet only by `asideSheetPlace="footer"`, as the main action,
  or in a panel without the kit header; by default a footer action goes to the header or behind
  «⋮».** The owner's answer of 29 November 2026, asked to approve the plan: «кнопки могут быть как в
  шапке иконками или за ":", так и в подвале на всю ширину, но по дефолту все как я одобрил». His
  answer of the same day about frame 8809:615, «Дублировать в шапке справа иконкой», names the
  default place of «Дублировать», not a ban on the footer. A kept button stands at the full width
  above the main action, frame 8811:460, approved. Rejected: a button kept at 32 px beside
  the main action, the look of the rejected frame.
- **A place assigned by the application wins over the kit's choice, and an assigned `header` counts
  toward the limit of three before the unassigned icons.** The application assigned the place on
  purpose; the kit's choice is the default the owner approved. Rejected: the assigned icons leaving
  first, which would let the default move what the application placed.
- **A panel without the kit header puts its main action at the full width of the footer too.** The
  owner's word «"Сохранить" … показывать в футере на всю ширину» does not depend on the header; the
  answer «Оба — в подвале» named only the place of the other buttons.
- **The other buttons of a panel without the kit header stand at the full width, stacked above the
  main action.** The owner's word of 29 November 2026 «… так и в подвале на всю ширину» gives the
  width of a footer button; the answer «Оба — в подвале» of 28 November named only the place. Such a
  panel ignores `asideSheetPlace`: it has no header to move a button to. Rejected: the buttons at 32
  px in one row beside the main action, which is the footer of the panel from 481 points, not of a
  sheet.
- **The main action ignores `asideSheetPlace`.** The owner's word «кнопки действия типа "Сохранить"
  или "Применить" показывать в футере на всю ширину» names the place of the main action, and «по
  дефолту все как я одобрил» does not open it to assignment. Rejected: letting the main action move to
  the header or behind «⋮», which would leave the sheet without a main action in its footer.
- **The moved button is the same node, not a copy.** The handler, the switch, the tooltip, the
  confirm and the pending state go with it, as with the main action today. Rejected: a second button
  drawn by the header, which would have to repeat every input of the first.
- **The dangerous main action and the other buttons of a panel without the kit header stay in the
  footer.** The owner's answer of 28 November 2026: «Оба — в подвале (Рекомендую)».
- **Buttons without an icon and the icons past three go behind «⋮».** The owner's word «по дефолту
  ложим доп кнопки в три точки (вертикальные) слева от сброса при нажатии открывается второй экран
  ботомшита, но нужно давать возможность ложить и в шапку и в футер»; the limit of three — frame
  8805:617.
- **The panel has an «Ещё» template of its own by `sheetMoreTemplate`, and one second screen holds
  it and the buttons.** Point D of the epic plan and the owner's word «нужно давать возможность
  ложить и в шапку и в футер и как ты предложил в первом варианте (через директиву темплейта
  наверное)». Rejected: two second screens, one per source, which would give one «⋮» two meanings.
- **From 481 points `sheetMoreTemplate` is not drawn.** The panel has no «⋮» there, and the owner's
  word is about the sheet. Rejected: drawing the template in the footer of a wide panel, which
  changes the panel from 481 points that the task keeps as it is.
- **The filters' «Сбросить» gets its icon in this task.** The rule of task RT-3748 «Сбросить —
  значком в шапке»: without an icon the reset would pass through «⋮» until task RT-3766. Frame
  8636:3060, approved on 27 November 2026, already shows it. The owner approved moving the point from E
  of the epic plan to D on 29 November 2026 («Одобряю план»). Rejected: leaving the filters unchanged until
  then.
- **On a tablet and wider the panel does not change.** The owner's word is about the sheet.

## Open questions

None. The limit of the header and the second screen were approved by the owner on 28 November 2026
with frames 8805:584, 8805:617 and 8805:657: «Одобряю».

## History of changes

| Date       | What changed                                                                                       |
| ---------- | -------------------------------------------------------------------------------------------------- |
| 2026-11-28 | The agreement is written by task RT-3749, scenarios 1995…2010                                      |
| 2026-11-28 | The critic's findings: the dangerous action, the look, the pending state, the second screen, the   |
|            | header limit, the filters' reset, a nested panel; scenarios 2011…2019                              |
| 2026-11-28 | The owner's answers and frames: the panel's own «Ещё» by `sheetMoreTemplate`, Escape on the second |
|            | screen, the sources of the exceptions; scenarios 2020…2022                                         |
| 2026-11-28 | A button kept in the footer by a marker, the main action at the full width without the kit header, |
|            | a dangerous button without an icon behind «⋮», a swipe on the second screen asks nothing;         |
|            | scenario 2011 rewritten, scenarios 2023, 2024                                                      |
| 2026-11-29 | The owner rejected the button kept in the footer: the marker is removed, scenario 2023 is deleted  |
|            | and its number stays empty; the icons of the showcase stories named                                |
| 2026-11-29 | The place of a footer button assigned by `asideSheetPlace`: `header`, `more`, `footer`; scenarios  |
|            | 2025…2028                                                                                          |
| 2026-11-29 | The other buttons of a panel without the kit header at the full width above the main action; the   |
|            | main action ignores `asideSheetPlace`                                                              |
| 2026-11-30 | The agreement is merged as the subdomain `aside/sheet-actions` with its numbers; the own «Ещё»     |
|            | stands on the edge of 20, as the buttons under it                                                  |
