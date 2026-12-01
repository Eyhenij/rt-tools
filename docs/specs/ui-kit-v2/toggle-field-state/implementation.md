# What it is carried out by — the state of a form at a choice control

The first column is the rule of the spec next to it verbatim. The second is where it is carried out
in the tree; the scenario it is checked by is named there too.

- **The field shows the state of a choice control only under its sign.** — `projects/ui-kit-v2/src/lib/components/field/rt-field.component.ts:choiceState`; scenarios `SC-UKV-2064`, `SC-UKV-2069`, `SC-UKV-2075`, `SC-UKV-2085`
- **Under the sign the field shows the text and the asterisk as for an input.** — `projects/ui-kit-v2/src/lib/components/field/rt-field.component.ts:showError`, `projects/ui-kit-v2/src/lib/components/field/rt-field.component.ts:isRequired`; scenarios `SC-UKV-2060`, `SC-UKV-2065`, `SC-UKV-2074`
- **The state is what the form holds when the control appears, and every change after.** — `projects/ui-kit-v2/src/lib/components/form-control/rt-form-control.state.ts:follow`; scenarios `SC-UKV-2060`, `SC-UKV-2073`, `SC-UKV-2078`, `SC-UKV-2086`
- **The unfitness is shown after a touch or an edit, not at once.** — `projects/ui-kit-v2/src/lib/components/form-control/rt-form-control.state.ts:stateOf`; scenarios `SC-UKV-2061`, `SC-UKV-2068`
- **A checkbox and a switch are obligatory by `Validators.requiredTrue`.** — `projects/ui-kit-v2/src/lib/components/checkbox/rt-checkbox.component.ts:requiredValidator`, `projects/ui-kit-v2/src/lib/components/toggle-switch/rt-toggle-switch.component.ts:requiredValidator`; scenarios `SC-UKV-2060`, `SC-UKV-2071`, `SC-UKV-2074`, `SC-UKV-2080`
- **The sign `required` of the field gives a choice control the asterisk only.** — `projects/ui-kit-v2/src/lib/components/field/rt-field.component.ts:isRequired`; scenario `SC-UKV-2070`
- **An unfit choice control under the sign takes the red look.** — `projects/ui-kit-v2/src/lib/components/checkbox/rt-checkbox.component.scss:invalid`, `projects/ui-kit-v2/src/lib/components/toggle-switch/rt-toggle-switch.component.scss:invalid`, `projects/ui-kit-v2/src/lib/components/counter/rt-counter.component.scss:invalid`, `projects/ui-kit-v2/src/lib/components/radio-button/rt-radio-button.component.scss:invalid`; scenarios `SC-UKV-2062`, `SC-UKV-2084`
- **The counter is silent while it shows another number than the form holds.** — `projects/ui-kit-v2/src/lib/components/counter/rt-counter.component.ts:speaks`; scenarios `SC-UKV-2080`, `SC-UKV-2081`
- **The assistive means hear the unfitness where the role allows it.** — `projects/ui-kit-v2/src/lib/components/checkbox/rt-checkbox.component.html:aria-invalid`, `projects/ui-kit-v2/src/lib/components/toggle-switch/rt-toggle-switch.component.html:aria-invalid`, `projects/ui-kit-v2/src/lib/components/radio-button/rt-radio-group.component.ts:unfit`; scenario `SC-UKV-2072`
- **The error of an input of the kit in the same field goes first.** — `projects/ui-kit-v2/src/lib/components/field/rt-field.component.ts:errorText`; scenarios `SC-UKV-2063`, `SC-UKV-2082`
- **A choice control answers to the nearest field.** — `projects/ui-kit-v2/src/lib/components/form-control/rt-field-control.ts:RT_FIELD_CHOICE`; scenario `SC-UKV-2079`
- **One base holds what the four choice controls share.** — `projects/ui-kit-v2/src/lib/components/form-control/rt-field-control.ts:RtFieldControl`; scenarios `SC-UKV-2066`, `SC-UKV-2077`
- **Opening a form changes nothing in it.** — `projects/ui-kit-v2/src/lib/components/form-control/rt-field-control.ts:registerOnChange`; scenario `SC-UKV-2076`
- **A field with a choice control keeps everything else.** — `projects/ui-kit-v2/src/lib/components/field/rt-field.component.ts:projectedControl`; scenarios `SC-UKV-2067`, `SC-UKV-2083`
