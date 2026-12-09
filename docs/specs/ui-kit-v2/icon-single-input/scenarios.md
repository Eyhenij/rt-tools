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

## Icon fields of data and of the kit settings — task RT-3872

### SC-UKV-2221 — a section nav item is given by a glyph alone

Given the application draws glyphs by the strategy `font`
When a section nav item gets `glyph: 'pets'` and no `icon`
Then the item draws the ligature `pets`
### SC-UKV-2222 — a glyph field wins over the old field of its item

Given a page bar action with `icon: 'search'`
When it also gets `glyph: 'pets'`
Then the action draws the ligature `pets`, not the kit symbol `search`
### SC-UKV-2223 — a glyph field draws a kit name by the strategy of the icon

Given the application draws glyphs by the strategy `font`
When a page header item gets `glyph: 'search'`
Then the item draws the ligature `search`, as the input `glyph` of an icon button does
### SC-UKV-2224 — an item without a glyph field draws its old field as before

Given the application draws glyphs by the strategy `font`
When a page header item gets `icon: 'search'` and no `glyph`
Then the item refers to the kit symbol `search`, as before this work
### SC-UKV-2225 — an empty glyph field hides the icon of its item

Given a badge of the aside header with `icon: 'search'`
When it also gets `glyph: ''`
Then the badge draws no icon
### SC-UKV-2226 — an action bar action with both fields draws the glyph

Given an action bar action with `icon: 'search'`
When it also gets `glyph: 'pets'`
Then the action draws the ligature `pets`
### SC-UKV-2227 — a toggle button group option with both fields draws the glyph

Given a toggle button group option with `icon: 'search'`
When it also gets `glyph: 'pets'`
Then the option draws the ligature `pets`
### SC-UKV-2228 — a side menu item hands its glyph to its icon template

Given a side menu with its own icon template
When an item gets `glyph: 'rocket_launch'` and `icon: 'search'`
Then the template gets `rocket_launch` as the icon of the item
### SC-UKV-2229 — the side menu warning reads the glyph field first

Given a side menu without its own icon template
When an item gets `glyph: 'cog'` and `icon: 'no-such-icon'`
Then no warning about `no-such-icon` is written, and the item refers to the kit symbol `cog`
### SC-UKV-2230 — a favourite button glyph of the side menu beats its kit name

Given the side menu settings with `icons: { remove: 'trash' }`
When they also get `glyphs: { remove: 'delete' }`
Then the remove button of a favourite takes the glyph `delete` in place of the kit name `trash`
### SC-UKV-2231 — a toast with `icon: null` and no glyph draws no icon

Given a toast of the severity `danger`
When it gets `icon: null` and no `glyph`
Then the toast draws no icon
### SC-UKV-2232 — the severity glyph token beats the token of severity kit names

Given the token `RT_TOAST_SEVERITY_ICONS` replaced with `danger: 'bell'`
When the token `RT_TOAST_SEVERITY_GLYPHS` gives `danger: 'pets'`
Then a toast of the severity `danger` draws the ligature `pets`
### SC-UKV-2233 — without the severity glyph token the replaced token of names draws

Given the token `RT_TOAST_SEVERITY_ICONS` replaced with `danger: 'bell'`
When a toast of the severity `danger` is shown and no glyph token is given
Then the toast refers to the kit symbol `bell`, as before this work
### SC-UKV-2234 — a speed menu action with a Material name in `icon` draws as before

Given a speed menu action with `icon: 'manage_search'` and no `glyph`
When the speed menu opens
Then the action draws the ligature `manage_search`, as before this work
### SC-UKV-2235 — a chat message date takes its glyph by `dateGlyph`

Given a chat message with `dateIcon: 'clock'`
When it also gets `dateGlyph: 'schedule'`
Then its date icon takes the glyph `schedule` in place of the kit name `clock`
### SC-UKV-2236 — a link block of the assistant chat takes `glyph` from the answer

Given an answer of the assistant with a link block `{ icon: 'link', glyph: 'pets' }`
When the block is read
Then the block hands `pets` to its icon
### SC-UKV-2237 — a glyph of a source that is not a string counts as not given

Given an answer of the assistant with a source `{ icon: 'book', glyph: 7 }`
When the sources block is read
Then the source hands the kit name `book` to its icon
### SC-UKV-2238 — an input glyph of the dynamic selector beats the settings glyph

Given the kit settings of the dynamic selector with `clearIcon: 'close'` and `clearGlyph: 'backspace'`
When a dynamic selector gets `clearGlyph="cancel"`
Then its clear button takes the glyph `cancel`, and without the input it takes `backspace`
### SC-UKV-2239 — a glyph sent by a short method of the notification bus reaches the toast

Given a toaster on the page
When an application calls `info('Готово', 'info', { glyph: 'ico-copy' })` on the notification bus
Then the toast draws `ico-copy`, not the icon of its severity
