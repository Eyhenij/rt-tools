# What it is carried out by — the code of the bottom sheet arrives at the first opening

The rule of the subdomain is on the left, the place where it is carried out is on the right. The
paths are given from the root of the tree.

- **The code of the sheet is loaded lazily, at the first opening on a phone, not at the start of the application.** — `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet.helper.ts:loadSheetCode`
- **The code of the confirmation window of a menu item is asked when the item is drawn.** — the effect in the constructor of `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item.component.ts:RtMenuItemComponent`, which calls `loadConfirmDialog`

The scenarios of the subdomain are bound to the tests by the number in the title of a test, not by a
table here: the bond is checked both ways by the checking of the specs.
