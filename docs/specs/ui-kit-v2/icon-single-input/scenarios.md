# Scenarios — one icon input

The prefix `SC-UKV` is shared across the domain together with the subdomains. The numbers were issued
as the next free ones in the domain by `pnpm run spec:next-id SC-UKV` and do not change after the
merge into the spec: the titles of the tests refer to them.

Scenarios `SC-UKV-540` and `SC-UKV-545` of the live icon spec keep their promise: the inputs that
stood before this work keep "the kit name wins".

### SC-UKV-2202 — a select prefix and an icon button with `history` draw one drawing by `map-first`

Given the application draws glyphs by the strategy `map-first`
When a select gets `startGlyph="history"` and an icon button gets `glyph="history"`
Then both icons refer to the symbol `history` of the same set
### SC-UKV-2203 — a select prefix and an icon button with `history` draw one ligature by `font`

Given the application draws glyphs by the strategy `font`
When a select gets `startGlyph="history"` and an icon button gets `glyph="history"`
Then both icons draw the ligature `history`
### SC-UKV-2204 — an old input draws the kit drawing under `font`

Given the application draws glyphs by the strategy `font`
When a select gets `iconLeft="search"` and no new input
Then its start icon refers to the kit symbol `search`, and no ligature stands in it
### SC-UKV-2205 — the new input of every icon place draws by the strategy

Given the application draws glyphs by the strategy `map-first`
When each component of the contract table but the menu item gets the glyph `pets` on its new input,
in the state that shows that place
Then the icon of that place draws the ligature `pets`
### SC-UKV-2206 — the new input wins over the old one

Given a component whose new input is added by this work, in the state that shows that place
When it gets `close` on its old input and `pets` on its new input of the same place
Then the icon of that place draws the ligature `pets`
### SC-UKV-2207 — a default icon without the new input stays the kit drawing

Given the application draws glyphs by the strategy `font`
When an empty table is drawn with neither `emptyIcon` nor `emptyGlyph`
Then its empty state refers to the kit symbol `inbox`, and no ligature stands in it
### SC-UKV-2208 — every old input is marked deprecated

Given the old inputs of the contract table
When their declarations are read
Then each carries the deprecation mark that names its new input and task RT-3836
### SC-UKV-2209 — an input of the dynamic selector beats the kit settings

Given the kit settings give the dynamic selector `clearIcon: 'trash'`
When a dynamic selector gets `clearGlyph="pets"`
Then its clear button draws the ligature `pets`
### SC-UKV-2210 — the application sets the size and the colour of a field's start icon

Given the application sets the size property of the field icon to 24 pixels and its colour
property to a colour of its own above a select, a multiselect, an autocomplete and a number input
When each draws a start glyph
Then the start icon is 24 pixels and of that colour

Not covered: the size and the colour are computed styles, measured in the browser on the showcase
story of one glyph in the icon section under both presets.

### SC-UKV-2211 — a field's start icon without the properties looks as before

Given no property of the field icon is set above a select, a multiselect, an autocomplete and a
number input
When each draws a start glyph
Then the start icon is of the step `sm` and of the colour `muted`

Not covered: the size and the colour are computed styles, measured in the browser on the showcase
story of one glyph in the icon section under both presets.

### SC-UKV-2212 — an unpaired kit name with a hyphen stays a drawing under `font`

Given the application draws glyphs by the strategy `font`
When an input gets `startGlyph="calendar-2"`
Then its start icon refers to the kit symbol `calendar-2`, and no ligature stands in it
### SC-UKV-2213 — an unpaired kit name of lowercase letters draws the ligature under `font`

Given the application draws glyphs by the strategy `font`
When an icon button gets `glyph="info"`
Then its icon draws the ligature `info`, as before this work
### SC-UKV-2214 — an empty new input removes the default icon of a place

Given an empty table with no old input given
When it gets `emptyGlyph=""`
Then its empty state draws no icon
### SC-UKV-2216 — an empty new input of a control counts as not given

Given a pagination with no old input given
When it gets `prevGlyph=""`
Then its previous button refers to the kit symbol `chevron-left`
### SC-UKV-2217 — an existing glyph input keeps the kit name winning

Given an icon button
When it gets `icon="search"` and `glyph="pets"`
Then its icon refers to the kit symbol `search`, as before this work
### SC-UKV-2215 — the menu item draws a kit name by its drawing under `font`

Given the application draws glyphs by the strategy `font`
When a menu item gets `glyph="search"`
Then its icon refers to the kit symbol `search`, as before this work
### SC-UKV-2218 — a kit name without a sign in the font draws the kit drawing under `font`

Given the application draws glyphs by the strategy `font`
When an icon button gets `glyph="users"`
Then its icon refers to the kit symbol `users`, and no text stands in it
### SC-UKV-2219 — a select with only a start glyph lays out its label as with the old input

Given a select with a label
When it gets `startGlyph="history"` and no `iconLeft`
Then its host carries the mark of a field with a start icon, as with `iconLeft="history"`
### SC-UKV-2220 — the key sign takes its icon by `glyph`

Given the application draws glyphs by the strategy `map-first`, and a key sign with a key name and `icon="enter"`
When it gets `glyph="pets"`
Then it draws the ligature `pets` in place of the key name and of the kit drawing `enter`
