# What it is carried out by — the shared types of the kit

The first column is the rule of the spec next to it verbatim. The second is where it is carried out
in the tree; the scenario it is checked by is named there too.

- **The shared module takes nothing from the components but the old names of the table.** — `projects/ui-kit-v2/src/lib/config/rt-kit-config.model.ts:IRtKitConfig`, `projects/ui-kit-v2/src/lib/platform/notification.model.ts:IRtIcon`, `projects/ui-kit-v2/src/lib/core.ts:data-table-model`; scenario `SC-UKV-2093`
- **A name an application takes today stays where it takes it from.** — `projects/ui-kit-v2/src/lib/core.ts:models`, `projects/ui-kit-v2/src/public-api.ts:data-table`, `projects/ui-kit-v2/src/lib/components/tooltip/rt-tooltip.model.ts:IRtTooltip`, `projects/ui-kit-v2/src/lib/components/dynamic-selector/rt-dynamic-selector.model.ts:LabelCase`; scenario `SC-UKV-2091`
- **The model of the table is one object for every entry.** — `projects/ui-kit-v2/src/lib/components/data-table-model/rt-data-table.model.ts:RT_DATA_TABLE_PRESET_FROM_HOST`, `projects/ui-kit-v2/src/lib/components/data-table/index.ts:data-table-model`; scenario `SC-UKV-2092`
- **The settings name the look of a table by a type of their own.** — `projects/ui-kit-v2/src/lib/models/rt-preset.model.ts:TRtDataTableLook`; scenario `SC-UKV-2092`
- **The line of the table in `core` is marked as outdated.** — `projects/ui-kit-v2/src/lib/core.ts:deprecated`; scenario `SC-UKV-2094`
