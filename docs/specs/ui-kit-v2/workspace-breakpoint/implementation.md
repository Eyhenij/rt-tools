# What it is carried out by — the single-column threshold of the workspace

The first column is the rule of the spec next to it verbatim. The second is where it is carried out
in the tree; the scenario it is checked by is named there too, and what exactly every scenario is
covered by is said in `scenarios.md`.

A rule without a line and a line without a rule is a divergence: the spec promises what is not in the
tree, or the tree holds what the spec is silent about.

- **Without the threshold input the workspace keeps the threshold of the styles.** — `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts:singleColumnBreakpoint`; scenarios `SC-UKV-1241`, `SC-UKV-1247`
- **With the threshold input the workspace is one column only at a place not wider than the input.** — `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts:singleColumn`; scenario `SC-UKV-1242`
- **Wider than the threshold the list and the centre stand side by side.** — `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts:asideOverlay`; scenarios `SC-UKV-1243`, `SC-UKV-1247`
- **While the details panel has no column it opens over the window as a side panel of the given width.** — `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-aside-overlay.component.ts:RtWorkspaceAsideOverlayComponent`; scenarios `SC-UKV-1243`, `SC-UKV-1246`
- **The panel over the window is the ordinary side panel of the kit.** — `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-aside-overlay.component.ts:RtWorkspaceAsideOverlayComponent`; scenario `SC-UKV-1251`
- **The title of the panel comes from an input of the workspace.** — `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts:asideTitle`; scenarios `SC-UKV-1251`, `SC-UKV-1252`
- **A details template of tabs is laid out as tabs of a side panel.** — `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts:asideContentLayout`; scenarios `SC-UKV-1251`, `SC-UKV-1254`
- **The panel over the window closes by the arrow back, by the button «Close», by a press on the dimmed background and by the key Esc.** — `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-aside-overlay.component.ts:close`; scenarios `SC-UKV-1244`, `SC-UKV-1245`, `SC-UKV-1253`
- **At a place not wider than the threshold the details panel opens over the window as well.** — `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts:asideOverlay`; scenarios `SC-UKV-1242`, `SC-UKV-1320`
- **With the input of the narrow view the centre draws the centre or the details at a place not wider than 1080.** — `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts:narrowView`, `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts:narrowCenterMode`, `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts:asideButtonInHeader`; scenarios `SC-UKV-2249`, `SC-UKV-2250`
- **The centre hidden under the details stays alive.** — `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.html:workspace-center` and `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.scss:__view`; scenario `SC-UKV-2250`
- **Wider than 1080, or without a details template, the input of the narrow view changes nothing.** — `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts:narrowCenterMode`; scenarios `SC-UKV-2251`, `SC-UKV-2252`
- **Without the input of the narrow view the workspace is drawn as before.** — `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace.component.ts:narrowCenterMode`; scenarios `SC-UKV-1241`…`SC-UKV-1247`
