# Scenarios: the vertical menu and the tabs «More» mode

### SC-UKV-1183 — tabs that do not fit leave for the menu

Given a strip in the «More» mode is narrower than its tabs
When the strip is measured
Then the row holds the tabs that fit and the rest stand in the menu in their order

### SC-UKV-1184 — no «More» when everything fits

Given a strip in the «More» mode is wider than its tabs
When the strip is measured
Then the trigger is not drawn

### SC-UKV-1185 — the selected tab chosen in the menu stands last in the row

Given the selected tab stood in the menu
When the row is fitted
Then that tab stands last in the row and its neighbour stands in the menu

### SC-UKV-1186 — a pinned tab never leaves the row

Given a pinned tab and a width that fits only one tab
When the row is fitted
Then the pinned tab stands first in the row

### SC-UKV-1208 — the row holds no more tabs than its limit

Given a strip in the «More» mode with room for every tab and a limit lower than their count
When the row is fitted
Then the row holds as many tabs as the limit, and a tab picked in the menu takes the last place

### SC-UKV-1209 — a menu row shows its cross only under the pointer

Given the «More» menu is open and its tabs are closable
When the pointer rests on one row
Then only that row shows its close cross

Покрытие: частичное — тест читает правило в собранных стилях, а крестик под указателем виден только
в браузере: тестовая среда наведения не рисует.

### SC-UKV-1210 — the scroll arrows are compact buttons

Given a strip in the scroll mode is narrower than its tabs
And the strip chose the compact arrow look
When the arrows are drawn over the tabs or beside them
Then each arrow is a 24 button whose rounding and colours the application may set

### SC-UKV-1217 — the base tabs keep the square arrow

Given a strip in the scroll mode is narrower than its tabs
And the strip chose no arrow look
When the arrows are drawn
Then each arrow is a square as high as the strip, as before the vertical header

### SC-UKV-1218 — a touch screen shows the cross of every menu row

Given the «More» menu is open on a screen without hover
When its rows are drawn
Then each closable row shows its cross

### SC-UKV-1219 — a disabled action stays disabled in the phone menu

Given a phone width and a disabled page action
When the actions menu opens
Then the action looks disabled and its press reports nothing

### SC-UKV-1220 — a long title alone keeps one row

Given a bar without search and filters
When its title is longer than the room
Then the bar keeps one row and the title truncates

### SC-UKV-1221 — a title changed in the narrow view is measured again

Given the title changed while the bar was narrow
When the bar is wide again
Then its rows are fitted by the width of the new text, not of the stretched narrow title

### SC-UKV-1222 — the filters sheet does not open by itself

Given the filters sheet was open in the narrow view
When the bar becomes wide and narrow again
Then the sheet stays closed

### SC-UKV-1223 — the tab menus work from the keyboard

Given the «More» menu or the tab menu is opened from the keyboard
When the arrows, Home and End are pressed and an item is chosen
Then focus moves over the items and comes back where the menu was opened from

### SC-UKV-1224 — pinned tabs that fill the limit still let the selected tab show

Given as many pinned tabs as the row limit and a selected tab that is not pinned
When the row is fitted
Then the pinned tabs and the selected one stand in the row

### SC-UKV-1225 — the «More» menu shows title templates and closes when emptied

Given a tab with a title template and no label lies in the «More» menu
When the menu opens and then its last tab leaves it
Then the row shows the template, and the emptied menu closes

### SC-UKV-1226 — the phone menu is a dialog

Given a phone width
When the burger is pressed, then the backdrop, or the screen widens
Then the column takes focus as a dialog, and closed it returns focus to the burger

### SC-UKV-1227 — a section without an icon shows its first letter

Given a rail section declares no icon
When the rail is drawn
Then its item shows the first letter of the section name

### SC-UKV-1211 — a stretched tab comes back from the menu on a wider strip

Given a stretched strip in the «More» mode with a tab in the menu
When the strip grows wide enough for every tab
Then the tab returns to the row, because each tab is measured by its content

### SC-UKV-1212 — a focused tab that left for the menu gives up the tab order

Given the manual activation and the focus moved by the arrows to a tab
When that tab leaves for the menu
Then the selected tab takes the tab order back

### SC-UKV-1213 — Delete closes only a tab whose cross is shown

Given the close cross is shown only on the selected tab
When Delete is pressed on an unselected closable tab
Then no request to close it is sent

### SC-UKV-1214 — a disabled menu row neither picks nor closes the menu

Given the «More» menu holds a disabled tab
When that row is pressed
Then the selection stays and the menu stays open

### SC-UKV-1215 — a second touch on a rail section closes its panel

Given a rail section opened its panel by a touch or a key
When the same section is pressed again the same way
Then the panel closes, and a mouse press after hover keeps it open

### SC-UKV-1216 — the header shrinks after it turns horizontal at runtime

Given a sticky header was drawn as the rail and turned horizontal later
When the page scrolls past its top
Then the header shrinks into the compact strip

### SC-UKV-1187 — a strip without a mode still scrolls

Given a strip names no overflow mode
When it is narrower than its tabs
Then the scroll arrows show and no «More» trigger exists

Покрытие: частичное — тестовая среда не считает размеров: тест видит стрелку и отсутствие «Ещё», а
что стрелка видна на переполненной полосе, показывает кадр `scroll-arrows`.

### SC-UKV-1188 — an error in the menu marks the trigger

Given a tab with an error stands in the menu
When the strip is drawn
Then the trigger carries the error dot

### SC-UKV-1189 — closing from the menu asks the owner of the tabs

Given a closable tab stands in the menu
When its cross is pressed
Then `tabClose` names that tab and the tab is not selected

### SC-UKV-1199 — a right click opens the menu the application declares

Given a tab declares its menu
When the tab gets a right click
Then the menu opens with the items of the application and the browser menu does not open

### SC-UKV-1190 — the header stays horizontal by default

Given a header names no layout
When it is drawn
Then the sections stand in a row and no rail exists

### SC-UKV-1191 — the rail takes the same sections

Given a header in the vertical layout with a list of sections
When it is drawn
Then every section stands in the rail in the order of the list

### SC-UKV-1192 — the section panel lies over the page

Given a header in the vertical layout
When a section with a panel opens
Then the panel stands beside the rail and the width of the page does not change

### SC-UKV-1193 — a rail without a foot

Given a page with a tab strip turns the rail foot off
When the header is drawn
Then the rail holds no assistant, notifications or profile item

### SC-UKV-1194 — the compact page header follows the page

Given the page narrows while the window keeps its width
When the bar is measured
Then the bar moves its filters by the width of the page

### SC-UKV-1195 — filters that do not fit go under a button

Given the second row of the bar cannot hold all filters
When the bar is measured
Then the extra filters stand under «More filters» with their count and no third row exists

### SC-UKV-1196 — the phone header stays on the screen

Given a window 375 wide and a long page title
When the header is drawn
Then every button stands inside the screen and the title truncates

Not covered: a test has no layout at all. The places of the buttons are seen by a frame of the
showcase at the phone width, by the story `PhonePage`.

### SC-UKV-1197 — phone filters open in a bottom sheet

Given a phone width
When the filters button is pressed
Then the bottom sheet opens with the filters

### SC-UKV-1200 — the apply button closes the bottom sheet

Given the phone bottom sheet with filters is open
When the apply button is pressed
Then the bar reports it and the sheet closes

### SC-UKV-1629 — wider than a phone the filters open in a panel by the button

Given the narrow view of the bar in a window of 768, wider than a phone
When the filters button is pressed
Then a panel opens by the button with search, all filters and «Apply», and no bottom sheet is open;
«Apply» reports it and closes the panel

### SC-UKV-1630 — the sheet switched off keeps the panel on a phone

Given the bar with the input `sheet` set to false on a phone
When the filters button is pressed
Then the filters open in the panel by the button, not in the bottom sheet

### SC-UKV-1638 — the application setting switches the filters sheet off as well

Given an application that provides `RT_POPOVER_SHEET` as false, on a phone
When the filters button of the bar is pressed
Then the filters open in the panel by the button, not in the bottom sheet

### SC-UKV-1201 — the close button only on the selected tab

Given tabs with `closeOn="selected"` and several closable tabs
When the strip is drawn
Then only the selected tab has a close button in the row, and menu rows keep theirs

### SC-UKV-1205 — a pinned tab draws the pin itself and may be closed

Given a pinned tab without an icon of its own that is also closable
When the strip is drawn
Then the tab shows the pin icon and its close button

### SC-UKV-1202 — the phone menu lists the sections without a logo

Given a header in the vertical layout at a phone width
When the burger is pressed
Then a column lists every section in order, marks the active one and holds no logo

### SC-UKV-1203 — a section with a panel opens in place

Given the phone menu is open
When a section with a panel is pressed
Then its items replace the list, and «Back» returns to the sections

### SC-UKV-1204 — choosing an item closes the phone menu

Given the phone menu is open
When an item is chosen
Then the choice is reported and the column closes, and a disabled item does neither

### SC-UKV-2270 — a group title of the phone menu carries the group icon

Given the phone menu shows an opened section with groups
When it is drawn
Then each group is its own node, its title shows the group icon and the label, and a group without
an icon shows the label alone

### SC-UKV-2271 — the phone menu opens on the current section

Given the current page is an item of a section with a panel
When the burger is pressed
Then that section is open with «Back» as the first row and the item marked, «Back» returns to the
sections with the focus on the row of the section it left, and with no such section the sections are
listed

### SC-UKV-2272 — a group title of the section panel carries the group icon

Given a section panel with groups
When it opens
Then each group title shows the group icon and the label, and a group without an icon shows the
label alone

### SC-UKV-1206 — the open «More» trigger shows its state

Given a strip in the «More» mode with tabs in the menu
When the trigger is pressed
Then the trigger carries its open look

### SC-UKV-1207 — a switched-on foot button shows it

Given a foot button whose item is marked active, such as the open assistant
When the rail or the tab row draws it
Then it carries the active look and says that it is pressed, and its neighbours do not

### SC-UKV-1198 — the assistant narrows the page

Given a window wider than 768
When the assistant opens
Then it stands to the right of the page and the page narrows by 420

Not covered: a test has no layout at all. The widths are seen by a frame of the showcase, by the
stories `Assistant` and `TabsAssistant`. That the bar follows the narrowed width is SC-UKV-1194.
