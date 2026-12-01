# Scenarios — the state of a form at a choice control

### SC-UKV-2060 — an unticked consent shows the error of the field

Given a field with the sign and a checkbox whose control demands a tick
When the page is drawn and then the form marks everything touched
Then the asterisk stands at the label from the start, and the text of the error after the touch

Not covered: the code is not written yet.

### SC-UKV-2061 — an untouched control is not red

Given a field with the sign and a choice control whose form is unfit, neither pressed nor touched
When the page is drawn
Then there is no text of the error and no red look

Not covered: the code is not written yet.

### SC-UKV-2062 — the red look follows the state

Given a switch, a counter, a checkbox and radio buttons of one control in fields with the sign, unfit and touched
When each becomes fit and unfit again
Then the red look goes and comes back at each of them, and at all the radio buttons together

Not covered: the code is not written yet.

### SC-UKV-2063 — the error of an input goes before the one of a checkbox

Given a field with the sign that holds an unfit checkbox and an unfit input of the kit, both touched
When the input becomes fit
Then the text of the error changes from the one of the input to the one of the checkbox

Not covered: the code is not written yet.

### SC-UKV-2064 — without the sign nothing changes

Given a field without the sign and each of the four choice controls, obligatory, unfit and touched
When the page is drawn
Then there is no error, no asterisk, no red look and no sign of unfitness

Not covered: the code is not written yet.

### SC-UKV-2065 — of several choice controls the first unfit one is shown

Given a field with the sign and two checkboxes, both unfit and touched, with different errors
When the page is drawn and then the first becomes fit
Then the error of the first stands under the field, and then the error of the second

Not covered: the code is not written yet.

### SC-UKV-2066 — a press and a form write a value as before

Given a choice control bound by `formControl`, `formControlName` or `ngModel`, and a checkbox, a switch and a counter bound by `[formField]`
When the person presses it and the form writes a value back
Then the value goes both ways and the control is touched by the press

Not covered: the code is not written yet.

### SC-UKV-2067 — the label of the field does not press a choice control

Given a field with the sign and a labelled checkbox
When the person presses the label
Then the checkbox stays as it was

Not covered: the code is not written yet.

### SC-UKV-2068 — leaving a choice control does not touch it

Given a field with the sign and an unfit checkbox not pressed
When the focus leaves it
Then there is no error

Not covered: the code is not written yet.

### SC-UKV-2069 — a choice control outside a field is not red

Given an unfit touched checkbox bound to a form outside a field
When the page is drawn
Then its look is the usual one and no sign of unfitness is set

Not covered: the code is not written yet.

### SC-UKV-2070 — the sign of obligatoriness gives the asterisk and no error

Given a field with the signs `choiceState` and `required` and an unticked touched checkbox whose form is fit
When the page is drawn
Then the asterisk stands and there is no error

Not covered: the code is not written yet.

### SC-UKV-2071 — a validator that accepts an unticked checkbox gives no asterisk

Given a field with the sign and a checkbox whose control holds `Validators.required`
When the page is drawn
Then there is no asterisk

Not covered: the code is not written yet.

### SC-UKV-2072 — the sign of unfitness stands by the role

Given a checkbox, a switch and a group of radio buttons unfit in fields with the sign
When the assistive means read them
Then each says it is unfit, and a radio button alone does not

Not covered: the code is not written yet.

### SC-UKV-2073 — a control that went away or was swapped leaves nothing behind

Given a choice control whose form control is replaced, and then the choice control destroyed
When the old control changes
Then the field shows the state of the new one and nothing throws

Not covered: the code is not written yet.

### SC-UKV-2074 — the state of a signal form reaches the field

Given a checkbox bound by `[formField]` in a field with the sign, whose schema demands a tick
When the form marks it touched
Then the asterisk stands from the start, and the text of the error and the red look after the touch

Not covered: the code is not written yet.

### SC-UKV-2075 — the sign is turned on and off while the page is open

Given a field with an unfit touched checkbox
When the application sets the sign and takes it off
Then the error and the red look come and go

Not covered: the code is not written yet.

### SC-UKV-2076 — opening a saved value changes nothing in the form

Given each choice control bound to a saved value: usual, `null`, a number out of the bounds
When the page is drawn and the sign is turned on and off
Then the value in the form is the same, and the form is neither dirty nor touched

Not covered: the code is not written yet.

### SC-UKV-2077 — the event of a change and the order of the calls stay

Given each choice control bound to a form, with the calls written down
When the person presses it
Then the value, the event `change`, the touch and `checkedChange` come in the order they had, and the counter sends no event

Not covered: the code is not written yet.

### SC-UKV-2078 — a control drawn late shows its state at once

Given a field with the sign and an obligatory control already touched
When the checkbox appears on the page
Then the error stands at once

Not covered: the code is not written yet.

### SC-UKV-2079 — a control answers to the nearest field

Given a field with the sign that holds a field without it with an unfit checkbox, and a checkbox in a component of the application
When both are touched
Then the checkbox of the inner field is silent, and the one of the component shows its error

Not covered: the code is not written yet.

### SC-UKV-2080 — a counter and a radio button are obligatory by the usual validator

Given a field with the sign and a counter, then a radio button, whose controls hold `Validators.required`
When the page is drawn
Then the asterisk stands, also when only the second of two controls is obligatory

Not covered: the code is not written yet.

### SC-UKV-2081 — the counter is silent about a number the person does not see

Given a counter with the lower bound 1 in a field with the sign, whose form holds 0 and is unfit and touched
When the page is drawn and then the person presses plus
Then there is no error before the press, and after it the state is the one of the new number

Not covered: the code is not written yet.

### SC-UKV-2082 — an input that appears and goes leaves the right error

Given a field with the sign and an unfit touched checkbox
When an unfit touched input of the kit appears and goes away
Then its error stands while it is there, and the one of the checkbox before and after

Not covered: the code is not written yet.

### SC-UKV-2083 — the reading mode, the loading and the hidden mark work as they did

Given a field with the sign and an obligatory checkbox
When the reading mode, the loading and `hideRequiredMark` are on in turn
Then the checkbox stays in the reading mode, hides under the loading, and the asterisk goes with the hidden mark

Not covered: the code is not written yet.

### SC-UKV-2084 — the red look stands over the chosen, the mixed and the card look

Given the styles of the four choice controls
When an unfit one is chosen, mixed or a card
Then the rule of the red look is the one that applies

Not covered: the code is not written yet.
