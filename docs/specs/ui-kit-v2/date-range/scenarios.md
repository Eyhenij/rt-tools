# Scenarios — the date range field of the kit

The prefix `SC-UKV` is shared across the domain together with the subdomains. What a scenario is
covered by is said under it.

### SC-UKV-468 — the value is a pair of days in order, or null

Given a range field
When the person picks 15 October and then 12 October, then clears the field
Then the value is `{ start: '2026-10-12', end: '2026-10-15' }`, and after the clearing `null`

Covered by the spec of the range logic module and the component spec of the field.

### SC-UKV-469 — the field shows and reads two dates in the order of the language

Given a range field under `ru` with the bounds of the year 2026
When the field holds a range, then the person types `01.08.2026 — 15.08.2026`, then text that is no
range, then a range past `max`
Then the text reads `12.10.2026 — 15.10.2026`, the typed range becomes the value; after the other
two the value stays and the field is invalid

Covered by the spec of the range logic module and the component spec of the field.

### SC-UKV-470 — the panel opens by the button, not by a click into the text

Given a closed range field
When the person clicks into the text, then presses the button at the end of the field
Then the panel stays closed after the first click and opens after the second; Escape closes it

Covered by the component spec of the field.

### SC-UKV-471 — two months side by side page together

Given a range field with the value in October 2026
When the panel opens and the person pages forward
Then October and November are shown first, and November and December after the paging

Covered by the component spec of the panel.

### SC-UKV-472 — the first click is the start, the hover previews, the second click is the end

Given an open panel with nothing picked
When the person clicks 12 October, holds the pointer over 19 October, then clicks 15 October
Then after the first click 12 is the start; under the pointer 13 to 19 are the future range; after
the second click 12 to 15 are the range

Covered by the spec of the range logic module and the component spec of the panel.

### SC-UKV-473 — a preset fills the draft and marks itself chosen

Given an open panel on 30 September 2026 with `min` of 1 September 2026
When the person picks «Последние 7 дней»
Then the draft runs from 24 to 30 September, the preset is chosen, and «Прошлый месяц» is switched
off

Covered by the spec of the range logic module and the component spec of the panel.

### SC-UKV-474 — the footer sums the range, resets and applies

Given an open panel
When the person picks the start, then the end, then presses «Применить»
Then with the start alone the summary asks for the end and «Применить» is off; with both it names
the dates and the days, «Применить» writes the value and closes; «Сбросить» empties the draft

Covered by the spec of the range logic module and the component spec of the panel.

### SC-UKV-475 — days outside the bounds are off, and paging stops at them

Given a panel with `min` and `max` inside one year
When the months of the bounds are shown
Then the days outside are switched off and ignore a click, and the paging button past the bound is
off

Covered by the component spec of the panel.

### SC-UKV-476 — the keys move the day, and Enter picks it

Given an open panel with the focus on a day
When the person presses the right arrow, then Enter twice with a move between
Then the focus moves to the next day, the first Enter picks the start and the second the end

Covered by the component spec of the panel.

### SC-UKV-477 — a narrow screen opens the bottom sheet with one month

Given a window up to 600px wide
When the person opens the field
Then the panel stands in the bottom sheet with the preset row on top and one month

Covered by the component spec of the field.

### SC-UKV-478 — the summary follows the locale and its plural rules

Given the range from 12 to 15 October 2026
When the summary is counted under `ru` and under `en`
Then it reads «12–15 октября» with the label for few days under `ru`, and «October 12 – 15» with the
label for other under `en`

Covered by the spec of the range logic module.

### SC-UKV-1151 — the month title of the period panel opens its month grid

Given the period panel shows October and November 2026
When the person presses the title «Октябрь 2026»
Then twelve months of 2026 are shown four in a row, with the year and arrows above

Covered by the component spec of the panel.

### SC-UKV-1152 — the period year grid shows four years in a row

Given the period month grid shows 2026
When the person presses the year in its header
Then twelve years 2024 – 2035 are shown four in a row

Covered by the component spec of the panel.

### SC-UKV-1153 — a picked month returns to its days

Given a month grid is open in the period panel
When the person picks March 2027
Then the panel shows the days of March 2027 as the first of its two months

Covered by the component spec of the panel.

### SC-UKV-1156 — in the bottom sheet the period panel keeps 20px at the sides

Given a narrow screen and a period field
When the panel opens in the bottom sheet
Then the title, the presets row, the arrows, the days and the footer stand 20px from the sides of
the sheet

Покрытие: частичное — the component spec of the panel checks the rule of the sheet in the panel
styles; the distance on the screen is shown by the frame of the story Sheet.

### SC-UKV-1665 — the panel of a date or period field lines up with the field edge

Given a date field or a period field wider than its panel
When the panel opens next to the field
Then its end edge stands on the end edge of the field, not of the calendar button inside it, and
its top stands 4px below the field

Covered: `projects/ui-kit-v2/src/lib/components/date-range/rt-date-range.component.spec.ts`,
`projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker.component.spec.ts` — the field
hands its root to the popover; `projects/ui-kit-v2/src/lib/components/popover/rt-popover.directive.spec.ts`
— the popover places the panel by that root and takes its width; the edge itself was measured live
in the showcase.

### SC-UKV-2103 — in a narrow window the popup panel shows one month and pages by one

Given a period panel with the input `single` and the value in October 2026
When the panel opens and the person pages forward
Then October alone is shown first and November alone after the paging, the presets stand in a
column at the side

Covered by the component spec of the panel.

### SC-UKV-2104 — in one month the arrow from the last day pages the month

Given a period panel with the input `single` showing October 2026
When the person presses the right arrow on 31 October
Then November is shown with the focus on its first day, and «forward» switches off by the shown
month at the upper bound

Covered by the component spec of the panel.

### SC-UKV-2105 — in one month a month picked in the grid returns to its days as one month

Given a period panel with the input `single` and its month grid open
When the person picks a month
Then the days of that month alone are shown

Covered by the component spec of the panel.

### SC-UKV-2106 — the popup panel stays in the window and holds the focus

Given a period field in a window 601 to 859px wide, or wider
When the person opens the panel by the button
Then the popover fits the window, the panel shows one month below 860px and two from 860px, the
focus stands on the day the arrows move from, and closing the panel returns the focus to the
button

Covered by the component spec of the field; the panel inside the window at eight widths, the
scrolling in a low window and the paging by the keys were measured live in the showcase.

### SC-UKV-2107 — the period field opens the bottom sheet in a window up to 600px

Given a period field in a window 600px wide
When the person opens the panel
Then it opens in the bottom sheet; in a window 601px wide it opens as the popup with one month

Covered by the component spec of the field.

### SC-UKV-2115 — «Применить» on the period the field holds reports no change

Given a period field with a value, open in its sheet, the same days picked again
When «Применить» is pressed
Then the sheet closes and neither the form nor `selectionChange` gets anything

Covered: `projects/ui-kit-v2/src/lib/components/date-range/rt-date-range-sheet-footer.spec.ts`.

### SC-UKV-2116 — the sheet of the period does not open by itself

Given the sheet of a period field open in a narrow window
When the window becomes wide and then narrow again
Then the sheet stays closed; the sheet of the date field does the same

Covered: `projects/ui-kit-v2/src/lib/components/date-range/rt-date-range-sheet-footer.spec.ts`,
`projects/ui-kit-v2/src/lib/components/date-picker/rt-date-picker-sheet-footer.spec.ts`.
