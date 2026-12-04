# Scenarios — the sheet opened from a sheet

The prefix `SC-UKV` is shared across the domain together with the subdomains. What a scenario is
covered by is said under it.

### SC-UKV-1631 — a sheet opened from a sheet replaces it

Given the filters sheet open on a phone
When the list of a select in it opens in a sheet of its own
Then the list stands as the second screen of the same sheet, not lower than it and with a back chevron
instead of «×», and the filters sheet is hidden, takes no taps and stays reachable to the focus of
its field

Covered: `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet-stack.spec.ts`.

### SC-UKV-1867 — the second screen grows past the first one with an animation

Given the filters sheet open on a phone and the list of a select taller than it
When the list opens as the second screen, and then the chevron brings the filters back
Then the list is not lower than the filters sheet and shows all its rows up to the limit of a
full-height sheet; the height passes from screen to screen and the content slides in, by the
duration of the sheet's slide, and with reduced motion the screens switch without motion; when the
window changes its size and the filters sheet becomes lower, the list follows its new height; when
the whole page goes away with both screens, the filters sheet switches nothing and nothing fails. The
owner's word: «рсти и переключение и рост с анимацией а не скачком».

Covered: `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet-stack.spec.ts`,
`projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet-screens.spec.ts`.

### SC-UKV-1632 — closing the top sheet shows the previous one

Given the list's sheet open in place of the filters sheet
When the list's sheet closes
Then the filters sheet is seen again and takes the keyboard

Covered: `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet-stack.spec.ts`.

### SC-UKV-1942 — a closed sheet inside an open one is not seen

Given an open sheet on a phone with a field that keeps its own sheet inside it
When the sheet of the field is not opened yet, or was opened and closed
Then the panel of the field's sheet stands below its place and its dim is transparent, while the outer
sheet keeps its own panel in place and its own dim

Covered: `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet-stack.spec.ts`.

### SC-UKV-2154 — Escape on the button of a field asks about a mark in its sheet

Given a select or a multiselect open in its sheet with a mark not applied and the focus on the field
When Escape is pressed
Then the question of the sheet is shown, the sheet stays open and the value does not change; with
nothing to apply the sheet closes; a panel around the field stays open

Covered: `projects/ui-kit-v2/src/lib/components/select/rt-select-sheet-pick.spec.ts`,
`projects/ui-kit-v2/src/lib/components/multiselect/rt-multiselect-sheet-review.spec.ts`,
`apps/auth-example-e2e/src/locale-sheet.spec.ts`.

### SC-UKV-2155 — a panel inside the content of a field keeps its own header

Given a field with its own templates of the sheet header and of «⋮», and a panel of the application
inside its content
When that panel opens in a sheet
Then the header and «⋮» of the field are not drawn in it, while the list of the field has them

Covered: `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet-options.directive.spec.ts`.

### SC-UKV-2156 — an icon of the sheet header switched off under the focus gives it to the sheet

Given an open sheet with the focus on «Сбросить» in its header
When the reset switches the icon off
Then the focus stands on the panel of the sheet, not on the page

Covered: `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet-focus.spec.ts`.

### SC-UKV-2157 — «back» from «⋮» returns the focus in the sheet of a field too

Given the sheet of a field open on its second screen «⋮»
When the chevron brings the first screen back
Then the focus stands on «⋮»

Covered: `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet-focus.spec.ts`.

### SC-UKV-2160 — a field switched off while its sheet is open writes nothing

Given a select, a multiselect, an autocomplete, a dynamic selector, a date, a period or a colour palette
open in its sheet
When the application switches the field off and the choice is applied
Then the form gets no change and the field shows its former value

Covered by the sheet specs of the seven fields.
