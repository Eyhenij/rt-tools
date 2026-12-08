# What it is carried out by — one icon input

The first column is the rule of the spec next to it verbatim. The second is where it is carried out
in the tree; the scenario it is checked by is named there too, and what exactly every scenario is
covered by is said in `scenarios.md`.

A rule without a line and a line without a rule is a divergence: the spec promises what is not in the
tree, or the tree holds what the spec is silent about.

- **Every icon place of a component takes a glyph by an input of type `string` named from `glyph`.** — `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.logic.ts:rtIconPlace` — one decision of a place for every component, given the old input and the new one; scenarios `SC-UKV-2205`, `SC-UKV-2220`
- **A glyph from the new input draws by the strategy of the icon.** — `projects/ui-kit-v2/src/lib/components/icon/rt-icon-glyph.logic.ts:resolveIconGlyph` — the place hands its glyph to the icon, and the icon resolves it by its strategy; scenarios `SC-UKV-2202`, `SC-UKV-2203`, `SC-UKV-2212`
- **An old input draws exactly as before until task RT-3836 removes it.** — `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.logic.ts:rtIconPlace` — the old input reaches the icon as a kit name, and the kit name wins in the resolver; scenario `SC-UKV-2204`
- **A new input added by this work wins over the old input of its place.** — `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.logic.ts:rtIconPlace` — the glyph is looked at before the old input; scenarios `SC-UKV-2206`, `SC-UKV-2214`, `SC-UKV-2217`
- **Without the new input a component draws what it drew before, its own default included.** — `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.logic.ts:rtIconPlace` — without a glyph the old input with its default is returned; scenario `SC-UKV-2207`
- **An empty string on a new input means no icon where the old input takes `null`.** — `projects/ui-kit-v2/src/lib/components/icon/rt-icon-place.logic.ts:rtIconPlace` — the parameter `emptyHides` is `false` at the controls. The preview rows read the list in `projects/ui-kit-v2/src/lib/components/thread-list/rt-thread-list.component.ts:emptyPreviewRows`; scenarios `SC-UKV-2214`, `SC-UKV-2216`
- **The menu item keeps its glyph drawing until RT-3836.** — `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item.logic.ts:menuItemIconName` — the item turns a glyph into a kit name or no icon; scenario `SC-UKV-2215`
- **Every old input carries the deprecation mark that names its new input and task RT-3836.** — `projects/ui-kit-v2/src/lib/components/icon-button/rt-icon-button.component.ts:icon` — one of the marked declarations; the test reads the mark at every old input of the contract table; scenario `SC-UKV-2208`
- **A new input on the dynamic selector and input beats the kit settings.** — `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector-icons.base.ts:RtDynamicSelectorIconsBase` — the settings stand as the default of the old input, behind the glyph; scenario `SC-UKV-2209`
- **The size and the colour of the start icon of the select, the multiselect, the autocomplete and the number input are set by the properties `--rt-field-icon-size` and `--rt-field-icon-color`.** — `projects/ui-kit-v2/src/lib/components/select/rt-select.component.scss:rt-field-icon-size` — the start icon of each of the four fields reads both properties in its stylesheet, and the defaults stand in the semantic layer; scenarios `SC-UKV-2210`, `SC-UKV-2211`
- **A field with a start icon from the new input lays out as a field with the old one.** — `projects/ui-kit-v2/src/lib/components/select/rt-select.component.ts:startPlace` — the mark of a field with a start icon follows the place; scenario `SC-UKV-2219`
- **A kit name without a Material pair draws its drawing where the font has no sign for it.** — `projects/ui-kit-v2/src/lib/components/icon/rt-icon-glyph.logic.ts:RT_ICON_NO_FONT_SIGN` — the 32 names the font cannot draw; scenarios `SC-UKV-2213`, `SC-UKV-2218`
- **The place look of a button hides the new input too.** — `projects/ui-kit-v2/src/lib/components/button/rt-button.directive.ts:placeLook` — the place look is read before either input
- **The speed menu draws `close` while open, whatever input names its icon.** — `projects/ui-kit-v2/src/lib/components/speed-menu/rt-speed-menu.component.ts:triggerGlyph` — the trigger draws `close` while open and the glyph of the place otherwise
- **The kit change journal carries the table "old input → new input" of this work.** — `projects/ui-kit-v2/CHANGELOG.md:startGlyph` — the table of the unreleased section
