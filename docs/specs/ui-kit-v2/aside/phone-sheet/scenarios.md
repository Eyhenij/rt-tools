# Scenarios — the side panel as a full-height sheet on a phone

The prefix `SC-UKV` is shared across the domain together with the subdomains. The numbers are
those of the agreement the subdomain was written from: the titles of the tests refer to them. Every
scenario is covered by a test whose title starts with its number; most of them live next to the
panel, the rest next to the frame, the toolbar, the workspace, the table and the data list.

### SC-UKV-1802 — on a phone a panel opened by the service rises as a full-height sheet

Given a window 375 points wide
When an application opens a side panel through the kit's service
Then the panel slides up as wide as the window and as high as it less the 12 px strip on top

### SC-UKV-1922 — a component without the kit panel opens at the side on a phone

Given a window 375 points wide
When an application opens through the kit's service a component that draws no `<rt-aside>`
Then the panel slides in at the side with the dimming of the page, as before the sheet, and Escape
closes it. A `<rt-aside>` the component draws later turns the panel into the sheet, and one it
removes later puts the panel back at the side; a panel that is already closing keeps its view

### SC-UKV-1803 — at 481 points the panel stays at the side

Given a window 481 points wide
When an application opens a side panel through the kit's service
Then the panel slides in from its edge across the whole width, as before

### SC-UKV-1804 — the route panel of the frame over the page rises as a sheet on a phone

Given a window 375 points wide and a frame whose right panel stands over the page
When the address opens a record in the right panel
Then the record panel rises from the bottom as a full-height sheet

### SC-UKV-1805 — the route panel beside the content rises as a sheet on a phone

Given a window 375 points wide and a frame whose right panel stands beside the content
When the address opens a record in the right panel
Then the record panel rises from the bottom as a full-height sheet

### SC-UKV-1806 — the toolbar filters open as a sheet on a phone

Given a window 375 points wide and a toolbar with filters
When the person presses the filter button
Then the filters rise as a full-height sheet with «Применить» at the full width of the footer and
«Сбросить» as the reset icon on the right of the header

### SC-UKV-1807 — the details of the workspace open as a sheet on a phone

Given a phone and a workspace with a details template and its `singleColumnBreakpoint` set
When the details open
Then they rise as a full-height sheet titled by the title of the workspace

### SC-UKV-1808 — the table column settings open as a sheet on a phone

Given a window 375 points wide and a table with column settings
When the settings open
Then they rise as a full-height sheet with «Сохранить» at the full width of the footer

### SC-UKV-1809 — the data list settings open as a sheet on a phone

Given a window 375 points wide and a data list with settings
When the settings open
Then they rise as a full-height sheet with the save button at the full width of the footer

### SC-UKV-1810 — a panel with short content takes the full height

Given a window 375 points wide and a panel with one line of content
When the panel opens
Then the sheet stands at the full height, and its footer stands at the bottom of the screen; a panel
with no main action and no button assigned `footer` has no footer

### SC-UKV-1811 — the header of the panel sheet

Given a window 375 points wide and a panel whose header has a title and a back arrow
When the panel opens
Then its header shows the handle, «×» on the left and the title in the centre, and no back arrow

### SC-UKV-1812 — the main action stays in the footer at the full width

Given a window 375 points wide and a panel with «Сохранить» in the primary slot of its footer
When the panel opens
Then «Сохранить» stands at the full width of the footer of the sheet, and the header holds no
«Сохранить»

### SC-UKV-1813 — a panel without footer buttons keeps the title in the centre

Given a window 375 points wide and a panel with no button in its footer
When the panel opens
Then the right side of the header holds only the icons the panel puts there, and the title stands in
its centre

### SC-UKV-1814 — a swipe down past the threshold closes a clean panel

Given an open panel sheet with no unsaved edits
When the person drags the handle down past the threshold of a sheet and lets go
Then the sheet slides down and the panel reports that it closed

### SC-UKV-1815 — a short swipe returns the sheet

Given an open panel sheet
When the person drags the handle down less than the threshold and lets go
Then the sheet returns to its place and stays open

### SC-UKV-1816 — «×» closes the panel the way the back arrow did

Given an open panel sheet with no unsaved edits
When the person presses «×»
Then the panel closes and its opener hears the same result the back arrow gave

### SC-UKV-1817 — a tap on the strip above closes the panel

Given an open panel sheet with no unsaved edits
When the person taps the strip above the sheet
Then the panel closes

### SC-UKV-1818 — a gesture switched off leaves the sheet open and reports the request

Given an open panel sheet opened with the tap on the dim switched off
When the person taps the strip above the sheet
Then the sheet stays open and the panel reports a close request

### SC-UKV-1819 — a panel held from closing refuses the swipe

Given an open panel sheet held from closing by its application
When the person swipes it down past the threshold
Then the sheet returns to its place and the panel reports a close request of the kind `backdrop`

### SC-UKV-1820 — a swipe of a panel with unsaved edits asks first

Given a window 375 points wide and a record panel with an edits guard and a changed form
When the person swipes the sheet down past the threshold
Then the question «Несохранённые правки» stands at the bottom of the screen, and the sheet stays
open under it

### SC-UKV-1821 — «Сохранить и закрыть» saves the record

Given the question about the unsaved edits at the bottom of a phone screen
When the person presses «Сохранить и закрыть»
Then the panel writes the record and closes after the write

### SC-UKV-1822 — «Закрыть без сохранения» drops the edits

Given the question about the unsaved edits at the bottom of a phone screen
When the person presses «Закрыть без сохранения»
Then the panel closes and the edits are not written

### SC-UKV-1823 — «Остаться» after a swipe gives the focus to the sheet

Given the question about the unsaved edits shown after a swipe
When the person presses «Остаться»
Then the question goes, the sheet stays open with the form as it was, and the focus stands on the
sheet, not on the page under it

### SC-UKV-1824 — from 481 points the question stays in the centre

Given a window 481 points wide and a record panel with an edits guard and a changed form
When the person presses the back arrow
Then the window about the unsaved edits opens in the centre of the screen

### SC-UKV-1825 — a close during a write is ignored

Given an open record panel sheet whose write goes right now
When the person swipes it down past the threshold
Then the sheet returns to its place, and no question is shown

### SC-UKV-1826 — Escape with the focus outside the sheet closes the panel sheet

Given an open panel sheet with no unsaved edits and the focus on the page under it
When the person presses Escape
Then the panel sheet closes

### SC-UKV-1827 — Escape on the second screen brings back the first one

Given an open panel sheet and the list of its select open in the same sheet
When the person presses Escape
Then the list leaves, the panel's own content and title come back, and the sheet stays open

### SC-UKV-1828 — the opened panel sheet puts the focus on «×»

Given a window 375 points wide
When a panel opens by a button of the page
Then the focus stands on «×» of the panel sheet

### SC-UKV-1829 — the closed panel sheet returns the focus to its opener

Given a panel sheet opened by a button of the page
When the panel closes by «×»
Then the focus returns to that button

### SC-UKV-1830 — a select in the panel sheet keeps the form

Given an open panel sheet with a text typed into one of its fields and a select
When the list of the select opens in the same sheet and the person picks a value
Then the panel's content is seen again with the typed text and the picked value

### SC-UKV-1831 — a date field opens in the same sheet with a back chevron

Given an open panel sheet with a date field
When the date field opens its sheet
Then the date picker takes the place of the panel's content in the same sheet, not lower than it,
the title names the field, the left of the header holds a back chevron instead of «×», and the
chevron brings the panel's content back

### SC-UKV-1832 — the tabs of a panel in the sheet

Given a window 375 points wide and a panel in the tabs layout
When the panel opens
Then the strip of tabs stands right under the header of the sheet and the content of a tab scrolls
under it; a strip wider than the sheet scrolls sideways in the order of its tabs with faded edges,
and a strip that fits keeps the order of its tabs with no fade

### SC-UKV-2240 — the selection line follows the selected tab when the tabs are reordered

Given a strip of tabs whose items change their order by a style, as the «More» mode of the strip does
When the order changes and the selected tab moves
Then the selection line stands under the selected tab at once, without sliding through the row;
when a tab is chosen and the order changes with it, the line slides to it as before

Covered: `projects/ui-kit-v2/src/lib/components/tabs/rt-tabs-motion.spec.ts`.

### SC-UKV-2241 — a row of the sheet is not moved while a finger drives it or it coasts

Given a phone and a scrolling row of the sheet: the tabs of a panel or the presets of the period sheet
When a finger flicks the row and lifts, and the row coasts
Then the row coasts and stops by itself, every item stays drawn, and nothing writes its scroll or its
order meanwhile; the presets then move round to the same view, a finger held on the row puts that
move off until it lifts, and the tabs stay where the row stopped

Covered: `projects/ui-kit-v2/src/lib/util/scroll-rest.spec.ts`,
`projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-tabs.spec.ts` and
`projects/ui-kit-v2/src/lib/components/date-range/panel/rt-chip-carousel.directive.spec.ts`.

### SC-UKV-2242 — the tab row of the sheet scrolls like a native iOS row

Given a window 375 points wide and a panel in the tabs layout whose strip is wider than the sheet
When the panel opens, or a tab is chosen
Then the tabs keep the order of their markup, the selected tab comes to the middle of the row as far
as the row allows, the last tab stands at the end of the row, and a flick to an edge bounces and stops
there; a strip that fits is neither scrolled nor faded

Covered: `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-tabs.spec.ts`.

### SC-UKV-1833 — with reduced motion the panel sheet appears without sliding

Given a window 375 points wide and reduced motion asked by the system
When a panel opens
Then the panel sheet appears at its place without sliding

### SC-UKV-1834 — a panel sheet keeps its form when the window widens

Given a panel sheet open in a window 375 points wide
When the window becomes 667 points wide
Then the panel stays a full-height sheet until it closes

### SC-UKV-1835 — a close-only button is not drawn in the sheet

Given a window 375 points wide and the details of the workspace with «Закрыть» in the footer
When the details open
Then the sheet draws no «Закрыть» in its footer, and «×» closes the details

### SC-UKV-1836 — the header icon buttons stand left of the icons from the footer

Given a window 375 points wide and the table column settings with the reset icon in the header
When the settings open
Then the reset icon stands on the right side of the header, the header holds no «Сохранить», and
the icons a panel puts into its header stand to the left of the icons moved from the footer

### SC-UKV-1837 — with several primary buttons the last one is the main action

Given a window 375 points wide and a panel with «Архивировать» without an icon and «Сохранить» in
the primary slot
When the panel opens
Then «Сохранить» stands at the full width of the footer and «Архивировать» stands behind «⋮»

### SC-UKV-1838 — the panel's own first-focus node wins over «×»

Given a phone and a panel that keeps Tab inside and marks a field for the first focus
When the panel opens
Then the focus stands on the marked field

### SC-UKV-1839 — a header without the arrow still draws «×» in the sheet

Given a window 375 points wide and a panel whose header switched the back arrow off, opened with the
tap on the dim switched off
When the panel opens
Then the header of the sheet shows «×», and «×» closes the panel; it closes a panel under
`disableClose` too, as the arrow does on a wide screen, while the swipe and the dim stay refused. A
panel without the kit header keeps its buttons in the footer, and the «×» of the sheet refuses it
under `disableClose`

### SC-UKV-1840 — a service panel with the unsaved sign asks at the bottom

Given a window 375 points wide and a panel opened by the service whose handle carries the unsaved
sign
When the person swipes the sheet down past the threshold
Then the question «Несохранённые правки» stands at the bottom of the screen, and the sheet stays
open under it

### SC-UKV-1841 — «Сохранить и закрыть» of a service panel reports a save request

Given the question about the unsaved edits of a service panel at the bottom of a phone screen
When the person presses «Сохранить и закрыть»
Then the handle reports a save request to the application, and the panel stays open until the
application closes it

### SC-UKV-1842 — a service panel without the sign closes without a question

Given a window 375 points wide and a panel opened by the service without the unsaved sign
When the person swipes the sheet down past the threshold
Then the panel closes and no question is shown

### SC-UKV-1843 — the toolbar filters with a change not applied ask

Given a window 375 points wide and the toolbar filters sheet with a value typed into a field or
picked in a select of the kit
When the person presses «×»
Then the question «Применить изменения?» stands at the bottom of the screen

### SC-UKV-1844 — «Не применять» of the filters reports the drop and closes

Given the question of the toolbar filters sheet
When the person presses «Не применять»
Then the toolbar reports the drop to the application and the sheet closes without `filtersApply`

### SC-UKV-1845 — untouched filters close at once

Given a window 375 points wide and the toolbar filters sheet with no input since it opened
When the person swipes it down past the threshold
Then the sheet closes and no question is shown

### SC-UKV-1846 — the route panel without a dim dims the page as a sheet

Given a window 375 points wide and a frame whose right panel has its dim switched off
When the address opens a record in the right panel
Then the panel sheet dims the page under it

### SC-UKV-1847 — «×» runs the road of the arrow, not the hidden button

Given a phone and a panel whose close-only footer button differs in handler from its header dismiss
When the person presses «×»
Then the header's dismiss runs, and the handler of the hidden button does not

### SC-UKV-1848 — a close by code ignores the unsaved sign

Given a panel sheet opened by the service whose handle carries the unsaved sign
When the application closes the panel through its handle
Then the panel closes and no question is shown

### SC-UKV-1849 — the back button under a record panel with edits asks at the bottom

Given a window 375 points wide and a record panel sheet with an edits guard and a changed form
When the person presses the back button of the browser
Then the question «Несохранённые правки» stands at the bottom, and the address stays

### SC-UKV-1850 — the swipe obeys the switch of the tap on the dim

Given a panel sheet opened with the tap on the dim switched off
When the person swipes it down past the threshold
Then the sheet returns to its place and the panel reports a close request of the kind `backdrop`

### SC-UKV-1851 — the answers of the question stand as an action sheet

Given a window 375 points wide and a record panel sheet with an edits guard and a changed form
When the person presses «×»
Then the first card holds the question, the red «Закрыть без сохранения» and «Сохранить и закрыть»
with the focus, and «Остаться» stands below in a card of its own

### SC-UKV-1852 — a filter typed and returned is no change

Given the toolbar filters sheet on a phone with a field whose value was changed and typed back, a
select of the kit whose value was picked and cleared back, or a radio button picked and then the
one picked before it again
When the person presses «×»
Then the sheet closes and no question is shown; a radio button picked with no return makes the
sheet ask

### SC-UKV-1853 — a move to another record keeps the form

Given a record panel sheet opened in a window 375 points wide that became 667 points wide
When the person follows a link to another record inside the panel
Then the panel stays a full-height sheet

### SC-UKV-1854 — a panel beside the content is judged at each opening

Given a frame panel beside the content, opened and closed at 667 points, and the window now 375
When the address opens a record in the right panel again
Then the record panel rises as a full-height sheet

### SC-UKV-1855 — a panel restored on a reload is judged anew

Given an address of a record panel and a window 375 points wide
When the page reloads
Then the record panel rises as a full-height sheet

### SC-UKV-1856 — the panel sheet stands above the screen keyboard

Given a panel sheet on a touch screen
When the person taps a text field and the screen keyboard shows
Then the sheet stands in the visible part above the keyboard, and «×» stays seen

### SC-UKV-1857 — a panel opened at the left edge rises from the bottom

Given a window 375 points wide
When an application opens a panel through the service at the left edge
Then the panel rises from the bottom as a full-height sheet

### SC-UKV-1858 — the width handle of the frame panel is not drawn in the sheet

Given a window 375 points wide and a frame whose right panel has the width handle switched on
When the address opens a record in the right panel
Then the panel sheet has no width handle and is as wide as the window

### SC-UKV-1859 — Escape inside the panel sheet goes no further

Given a panel sheet with the focus in one of its fields and a page that listens to Escape
When the person presses Escape
Then the panel sheet closes and the page does not hear the key

### SC-UKV-1860 — a second close request does not ask again, Escape answers «Остаться»

Given the question about the unsaved edits shown at the bottom of a phone screen
When the person swipes the sheet again or taps the strip above it
Then one question stays on the screen and nothing closes; Escape answers the question as
«Остаться» does: the question leaves and the sheet stays open

### SC-UKV-1861 — the title stands in the centre if it fits, else between the buttons

Given a window 375 points wide and a panel sheet with «×» on the left and «⋮», «Дублировать» and
«Удалить» on the right
When the title fits between them symmetrically
Then it stands in the centre of the header, its middle at 187.5; when it does not fit, it takes
the whole room between «×» and «⋮», from 60 to 219, stands in the middle of that room at 139.5 in
one line and ends with an ellipsis when it is longer still

### SC-UKV-1862 — a panel without a name is announced by its title

Given a window 375 points wide and a panel with a title and no accessible name of its own
When the panel opens
Then the sheet is announced as a modal dialog named by the title

### SC-UKV-1863 — a dangerous footer button stays red

Given a window 375 points wide and a panel whose footer holds «Удалить» marked dangerous
When the panel opens
Then «Удалить», having no icon, stands behind «⋮» with a red border and red text, and from 481
points it stands in the footer of the panel red as well

### SC-UKV-1864 — Escape obeys its own switch

Given a panel sheet opened with Escape switched off
When the person presses Escape
Then the sheet stays open and the panel reports a close request of the kind `escape`; a panel
opened with the tap on the dim switched off still closes by Escape

### SC-UKV-1865 — a dangerous button of the dismiss slot stays in the sheet

Given a window 375 points wide and a panel whose dismiss slot holds «Удалить» marked dangerous
while its footer keeps the short label of a phone
When the panel opens
Then «Удалить», having no icon, stands behind «⋮» with its own label

### SC-UKV-1866 — a main action replaced by another stays in the footer too

Given a panel sheet with «Сохранить» at the full width of its footer
When the application replaces it with «Отправить» in the primary slot
Then «Отправить» stands at the full width of the footer, and «Сохранить» is gone

### SC-UKV-1868 — a frame panel sheet stays a sheet when the frame rebuilds its right panel

Given a record panel sheet open in the right panel of a frame in a window 375 points wide
When the application switches the dim of the right panel off or on
Then the panel stays a full-height sheet as wide as the window, with one dim — its own

### SC-UKV-1869 — a panel opened from a sheet shows a back chevron

Given a window 375 points wide and an open panel sheet or an open sheet of the kit
When the application opens a panel from it
Then the panel is the second screen of the same sheet, the left of its header holds a back chevron
instead of «×», and the chevron closes the panel and shows the first screen again; a panel opened
from no sheet keeps «×»

### SC-UKV-1872 — a panel without the kit header keeps its buttons in the footer

Given a window 375 points wide and a panel with no header of the kit, whose footer holds
«Закрыть» and «Сохранить»
When the panel opens
Then both buttons stand in the footer of the sheet: «Сохранить» at the full width, and «Закрыть»
outlined at the full width 8 px above it

### SC-UKV-1870 — a value written by code counts the same as an edit

Given the toolbar filters open in the sheet on a phone
When the application writes a value into a kit field by code, without an edit of the person
Then a value other than at the opening makes the sheet ask before it closes, and a value returned
to the one at the opening closes the sheet at once
