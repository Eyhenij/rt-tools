# What it is carried out by — the buttons of a side panel in its phone sheet

There is no code yet, so this file holds no `file:symbol` binding: the agreement is written before
the code, and the place of each rule appears with it. Below are the foreseen places only, so that at
the merge it is seen where to look. The paths are given from the root of the tree.

Two public things are added: the input `sheetMoreTemplate` of `rt-aside`, foreseen in
`projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts` and passed to the sheet by its
input `moreTemplate`, and the attribute `asideSheetPlace` on a footer button or its slot wrapper,
read by `projects/ui-kit-v2/src/lib/components/aside/footer/rt-aside-footer.component.ts` when it
sorts the buttons into places. The internal look a place gives a button,
`projects/ui-kit-v2/src/lib/components/button/rt-button.directive.ts:placeLook`, grows an icon-only
mode: the button hides its label, keeps its accessible name and its spinner, and takes the look of
«×». The moved buttons are the same nodes moved into the header, as
`projects/ui-kit-v2/src/lib/components/aside/rt-aside-main-action.ts:RtAsideMainAction` moves the main
action today.

## Where it is foreseen

| Rule                                                   | Where it is foreseen                                                                                                                                                                                                  |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| the main action at the full width of the footer        | the move of the node in `projects/ui-kit-v2/src/lib/components/aside/rt-aside-main-action.ts`, into the place `[sheetPrimary]` of `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet.component.html` |
| the last primary button is the main action             | the pick of the main node in `projects/ui-kit-v2/src/lib/components/aside/footer/rt-aside-footer.component.ts`                                                                                                         |
| a footer action with an icon in the header             | the sorting of the footer buttons in `projects/ui-kit-v2/src/lib/components/aside/footer/rt-aside-footer.component.ts`, their place in `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header.component.html` |
| the look of «×» and the pending spinner                | the icon-only place look of `projects/ui-kit-v2/src/lib/components/button/rt-button.directive.ts`                                                                                                                     |
| a footer action without an icon behind «⋮»             | «⋮» of the panel header in `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header.component.html`, the second screen given to the sheet by `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.html` |
| the panel's own «Ещё» by `sheetMoreTemplate`           | the input in `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts`, given to `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet.component.ts:moreTemplate`                              |
| one second screen: the template, then the buttons      | the second screen of `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.html`                                                                                                                            |
| the second screen at the full width, return on a press | `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.html`, the return by the back request of the sheet's more                                                                                              |
| Escape on the second screen returns                    | `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet.component.ts:onEscape`, with the overlay of `projects/ui-kit-v2/src/lib/components/aside/rt-aside.service.ts`                                       |
| the order of the header and the dangerous action       | the actions row of `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header.component.html`, the theme read in `projects/ui-kit-v2/src/lib/components/aside/footer/rt-aside-footer.component.ts`            |
| the header limit                                       | the sorting in `projects/ui-kit-v2/src/lib/components/aside/footer/rt-aside-footer.component.ts`                                                                                                                      |
| the place assigned by `asideSheetPlace`                | the same sorting in `projects/ui-kit-v2/src/lib/components/aside/footer/rt-aside-footer.component.ts`; a `footer` button stands above `[sheetPrimary]` in the footer of `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet.component.html` |
| the filters' «Сбросить» with `ico-reset`               | `projects/ui-kit-v2/src/lib/components/toolbar/filters-panel/rt-toolbar-filters-panel.component.html`                                                                                                                 |
| a close-only button stays hidden                       | the hidden button of `projects/ui-kit-v2/src/lib/components/aside/footer/rt-aside-footer.component.ts`, unchanged                                                                                                     |
| a panel sheet with no main action has no footer        | the filled footer of `projects/ui-kit-v2/src/lib/components/aside/footer/rt-aside-footer.component.ts`, read by `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts`                                    |
| a panel without the kit header keeps its other buttons | the moving switch of `projects/ui-kit-v2/src/lib/components/aside/footer/rt-aside-footer.component.ts` over `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet.ts`; its main action goes to `[sheetPrimary]` all the same, the other buttons take the full-width stacked look of a `footer` button |
| a swipe on the second screen asks nothing              | the gestures of `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts:SHEET_GESTURES`: a swipe of the nested screen does not reach the close request                                                 |
| the places follow the buttons while the sheet is open  | the effect of the main action in `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts`, widened to every footer button                                                                                   |
| the title with any number of icons                     | `projects/ui-kit-v2/src/lib/components/aside/header/rt-aside-header-title.ts`, unchanged                                                                                                                              |
| a panel opened from a sheet                            | `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet.ts`, the screen it follows                                                                                                                                |
| from 481 points the panel and its footer stay          | the form of one opening in `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet.ts`, unchanged                                                                                                                 |
| the question about the unsaved edits stays             | `projects/ui-kit-v2/src/lib/components/aside/rt-aside.component.ts`, unchanged                                                                                                                                        |
