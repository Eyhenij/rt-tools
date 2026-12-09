# Scenarios — the side menu

The numbers continue the numbering of the second kit and do not change after the merge.

### SC-UKV-430 — the search goes down into folders

Given the submenu holds the folder «Отчёты» with the item «Выручка»
When the person types «выр»
Then the result holds the folder «Отчёты» with the one item «Выручка»

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu.logic.spec.ts`.

### SC-UKV-431 — a folder matched by its name stands without children

Given the submenu holds the folder «Отчёты» with the item «Выручка»
When the person types «отч»
Then the result holds the folder «Отчёты» with no items inside

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu.logic.spec.ts`.

### SC-UKV-432 — the arrows walk the visible rows

Given the submenu holds a closed folder and an item under it
When the person presses the down arrow in the search field twice
Then the highlight passes the folder and lands on the item under it, skipping the folder's rows

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu.logic.spec.ts`.

### SC-UKV-433 — the mode and the width survive a reload

Given the person pinned the submenu and dragged it to 300 pixels
When the page reloads
Then the submenu stands pinned, 300 pixels wide

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-settings.service.spec.ts`.

### SC-UKV-434 — a broken storage record does not erase its neighbour

Given the record of a menu holds a non-numeric width and the pinned mode
When the menu reads its settings
Then the mode is pinned, and the design sets the width

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-settings.logic.spec.ts`.

### SC-UKV-435 — the keyboard width steps and keeps the limits

Given the width handle is in focus, the submenu 470 pixels wide
When the person presses the right arrow
Then the width becomes 480, not 486

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu.logic.spec.ts`.

### SC-UKV-526 — a broken favourites record reads without foreign values

Given the storage record of a menu holds a favourites list with a null, an object and a repeat
When the menu reads its settings
Then the list keeps only strings and numbers, each once, in the former order, and 1 and "1" stay two ids

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-favorites.logic.spec.ts`.

### SC-UKV-527 — a dragged favourite takes its new place and hidden ids keep theirs

Given the list holds an id whose item the menu does not show
When the person drags a row of the block to another place
Then the visible ids swap places among themselves, and the hidden id stays in its cell of the list

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-favorites.logic.spec.ts`.

### SC-UKV-528 — the block shows the favourites of the open section in the order of the list

Given the list holds ids of two sections, one of them lying in a folder, and an id the menu lacks
When the person opens one section
Then the block shows only that section's items, folders included, in the order of the list, without the missing id

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-favorites.logic.spec.ts`.

### SC-UKV-529 — a star stands on items with an address only

Given a section holds items with an address, a folder and an item marked `favoriteDisabled`
When the submenu of the section is shown
Then only the items with an address and without the mark carry a star

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-favorites.logic.spec.ts`.

### SC-UKV-530 — favourites stand only in a section that turned them on

Given one rail item carries the `favorites` flag and its neighbour does not
When the submenu of either is shown, including after the application passed the menu anew as new objects
Then the block and the stars stand only in the section with the flag

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-favorites.logic.spec.ts`.

### SC-UKV-531 — a kit name is drawn, and any other name gives no kit icon

Given items carry a kit name and a name outside the kit.
When the menu draws their icons.
Then the kit name stands as is, and the other gets no kit icon.

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-icon.logic.spec.ts`, `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-icon.component.spec.ts`.

### SC-UKV-532 — a name the kit does not draw takes the own icon template

Given the menu carries a `rtSideMenuIcon` template and items with and without a kit icon
When the menu is drawn
Then only the item without a kit icon shows the template, which receives that item

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-icon.component.spec.ts`.

### SC-UKV-2054 — the settings of the first kit stand in the menu

Given the storage holds the settings of the first kit, the separate mode and width among them, and no
record of the second kit
When the application on the second kit starts, and then the person changes one menu
Then the menus show those settings, `default` stands under `main` too, the start writes nothing, and the
change is written together with them

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-storage.spec.ts`.

### SC-UKV-2055 — the record of the second kit is not added to

Given the menu has a record of the second kit next to the settings of the first one
When the application starts, deletes a menu or removes the record itself
Then nothing of the first kit is added and nothing deleted comes back

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-storage.spec.ts`.

### SC-UKV-2056 — an own key keeps its settings and reads no shared record

Given the application kept the menu of the first kit under a key of its own
When it starts on the second kit with the same key
Then its `default` stands under `main` too, and the shared record is not read

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-storage.spec.ts`.

### SC-UKV-533 — a name left without an icon is named in a warning

Given items and row buttons carry names the kit does not draw
When the menu is drawn in development, with and without its own template
Then the warning names each such name once; the template silences the items and the buttons alike

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-icon.logic.spec.ts`, `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-icon.component.spec.ts`.

### SC-UKV-2095 — the header of the favourites block keeps its collapse

Given the submenu shows the favourites block of a section
When the person presses its header, and then presses it during a search
Then the first press is written under the former key, and the press during the search is not written

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/favorites/rt-side-menu-favorites.component.spec.ts`.

### SC-UKV-2096 — the number of the favourites stands by the input of the menu

Given the block holds two rows
When the menu asks for the number always, at the collapsed block, or never
Then the header shows it always, only while collapsed, or not at all

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/favorites/rt-side-menu-favorites.component.spec.ts`.

### SC-UKV-2097 — the block is absent where it is not asked for

Given the section has favourites
When the application set up no menu settings, or the person searches with the favourites turned off in the search
Then the submenu shows its rows and no block

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/favorites/rt-side-menu-favorites.component.spec.ts`.

### SC-UKV-2098 — a removed favourite passes the focus on

Given the block holds rows and the focus stands on a remove button
When the person removes a middle row, the last row, and the only row
Then the row leaves the block and the record, the focus goes to the next row, to the previous one, and the block itself leaves

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/sub-item/rt-side-menu-sub-item.component.spec.ts`.

### SC-UKV-2099 — the star only switches the favourite

Given a section with favourites
When the person presses the star of a row twice
Then the row joins the record and leaves it, and neither a navigation nor a press of the row happens

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/sub-item/rt-side-menu-sub-item.component.spec.ts`.

### SC-UKV-2100 — a dragged favourite holds the submenu

Given a submenu opened by hover and a favourite in the hand
When the pointer leaves the panel, the row is dropped inside or outside it, or the block is destroyed
Then the submenu stays during the drag, closes at once after a drop outside, and is released after any end

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/favorites/rt-side-menu-favorites.component.spec.ts`.

### SC-UKV-2101 — the order of the favourites is written in place

Given the record holds an identifier without an item between two shown ones
When the person drops a row inside the block, presses an arrow on the handle, presses it at the edge, or drops outside the block
Then the drop and the arrow write the new order with that identifier in its place, and the edge and the drop outside write nothing

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/favorites/rt-side-menu-favorites.component.spec.ts`.

### SC-UKV-2102 — a refused navigation reaches the application

Given the router refuses the address of a row
When the person presses the row
Then the error handler of the application receives the refusal

Covered: `projects/ui-kit-v2/src/lib/components/side-menu/sub-item/rt-side-menu-sub-item.component.spec.ts`.
