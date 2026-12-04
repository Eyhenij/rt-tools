# What it is carried out by — the filters sheet of a thread list

The first column is the rule of the spec next to it verbatim. The second is where it is carried out
in the tree; the paths are given from the root of the tree. The scenarios are bound to the tests by
the number in the title of a test, not by a table here: the bond is checked both ways by the
checking of the specs.

The mark is decided by one class,
`projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list-filters-sheet.ts:RtThreadListFiltersSheet`,
which knows neither the popover nor the sheet; the list feeds it the fields of its panel and reads
`marked`.

- **The filters sheet puts «Применить» in the place of the main action, at the full width of the footer.** — `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.html:applyTpl`, given by `rtPopoverSheetPrimary`; the reset by `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.html:resetTpl`, given by `rtPopoverSheetAction`
- **The filters sheet has no «⋮» and no second screen.** — the list gives no more template: `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.html:rtPopoverSheetAction` is its only header action
- **The filters sheet has no info line.** — the list gives no info: `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.html:rtPopoverSheetPrimary` is its only footer part
- **A change in the filters sheet only marks.** — `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts:onPanelEdit`, which in the sheet calls `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list-filters-sheet.ts:edit` and reports nothing
- **The kit learns of a mark the way the page filters do.** — `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list-filters-sheet.ts:edit` compares `rtFieldValues` of the panel with the starting point; the consumer's word — `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts:filtersChanged`, read by `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list-filters-sheet.ts:marked`
- **The state select inside the filters sheet writes by one tap.** — `libs/message-bus-admin/chat/ui/src/lib/state-filter/admin-chat-state-filter.component.html:sheetTapApplies`
- **«Применить» reports the apply and closes the sheet, with a mark or without one.** — `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts:onApply`, the report `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts:filtersApply`
- **A repeated press of «Применить» while the sheet slides out writes nothing more.** — `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list-filters-sheet.ts:take`, true once per opening
- **The reset takes the marks off and does not write.** — `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts:onReset`, the report `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts:filtersReset`, the new starting point `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list-filters-sheet.ts:rebase`
- **The reset is on while the applied filters narrow the list or the sheet holds a mark.** — `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts:canReset`; the focus to «Применить» — `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts:onReset`
- **Applied filters changed from outside while the sheet is open replace the marks.** — `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list-filters-sheet.ts:sync`, fed by the `afterRenderEffect` of `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts:filtersPanelBox`
- **The filters sheet asks before it closes with a mark.** — `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.html:rtPopoverSheetUnsaved`, bound to `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list-filters-sheet.ts:marked`
- **A reset, then a close without «Применить», closes without the question.** — `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list-filters-sheet.ts:rebase` clears the mark
- **A close without «Применить» drops every mark and every reset.** — `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts:onFiltersClosed`, the report `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts:filtersDiscard`, decided by `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list-filters-sheet.ts:close`; a close the consumer asks for — `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts:closeFilters`
- **The indicator follows the applied filters, not the marks.** — `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.html:indicator`, read from `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts:filtersActive`
- **An input of the list switches the indicator off; it is on by default.** — `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts:filtersIndicator`
- **The behaviour follows where the filters panel opened, not the width of the screen.** — `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts:onPanelEdit`, which asks `shownInSheet` of `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts:filtersPopover`; next to the button the report waits for the render
- **The new layout is the default for every consumer of the thread list filters.** — no input of `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts:RtThreadListComponent` returns the old sheet
- **In the chat section of the admin on a phone the state narrows the list only by «Применить».** — `libs/message-bus-admin/chat/feature/panel/src/lib/admin-chat-panel.component.ts:stateDraft`, written into the state by `libs/message-bus-admin/chat/feature/panel/src/lib/admin-chat-panel.component.ts:applyFilters`
- **The indicator of the admin lights while a state is chosen.** — `libs/message-bus-admin/chat/feature/panel/src/lib/admin-chat-panel.component.ts:filtersActive`
- **A refused read after «Применить» leaves the filter applied.** — `libs/message-bus-admin/chat/feature/panel/src/lib/admin-chat-panel.component.ts:talksFault`, the retry `libs/message-bus-admin/chat/feature/panel/src/lib/admin-chat-panel.component.ts:retryTalks`
