# What it is carried out by — a drag hint of the second kit's empty state

The rule of the subdomain is on the left, the place where it is carried out is on the right. The
paths are given from the root of the tree.

- **An empty state without the mark shows its title as before, with a mouse and on a touch device.** — `RtEmptyStateComponent`, its input — `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.ts:dragHint`; scenario `SC-UKV-2273`
- **An empty state marked as a drag hint shows its title with a fine pointer.** — `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.scss:coarse`; scenario `SC-UKV-2274`
- **On a touch device an empty state marked as a drag hint does not show its title.** — `projects/ui-kit-v2/src/lib/components/empty-state/rt-empty-state.component.scss:drag-hint`; scenario `SC-UKV-2274`
- **The kit's image upload marks the title of its drop zone as a drag hint.** — `RtImageUploadComponent`, its template — `projects/ui-kit-v2/src/lib/components/image-upload/rt-image-upload.component.html:dragHint`; scenario `SC-UKV-2275`

The scenarios of the subdomain are bound to the tests by the number in the title of a test, not by a
table here: the bond is checked both ways by the checking of the specs.
