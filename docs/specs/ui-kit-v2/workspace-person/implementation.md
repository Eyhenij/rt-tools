# What it is carried out by — the card of a person in the workspace details

The first column is the rule of the spec next to it verbatim. The second is where it is carried out
in the tree; the scenario it is checked by is named there too, and what exactly every scenario is
covered by is said in `scenarios.md`.

A rule without a line and a line without a rule is a divergence: the spec promises what is not in the
tree, or the tree holds what the spec is silent about.

- **A row with a tag draws its value as a tag of the given colour.** — `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details.model.ts:Row` and `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details.component.html:workspace-details-row`; scenario `SC-UKV-2253`
- **The notice stands between the top of the card and the rows.** — `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details.component.ts:notice` and `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details.component.html:workspace-details-notice`; scenario `SC-UKV-2254`
- **A screen reader reads the notice in a pause.** — `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details.component.html:workspace-details-notice`; scenario `SC-UKV-2254`
- **Without the tag and the notice the details are drawn as before.** — `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details.component.html:workspace-details-row`; scenario `SC-UKV-2255`
