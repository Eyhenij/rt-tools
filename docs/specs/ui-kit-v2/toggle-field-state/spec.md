# The state of a form at a checkbox, a switch, a counter and a radio button

**Status:** in force · **Revision:** 1 December 2026 · **Scenario prefix:** `SC-UKV`
**Depends on:** a field of the set and a signal form — the state and its two sources are the same
**Laws:** `frontend-application`, `verifiability`, `reuse-first`
**Procedures:** none

The agreement names what `rt-field` shows for the four controls that are chosen, not typed in.

## Why

A form rejects an unticked consent, and the person sees nothing under it: the four controls do not tell
`rt-field` what the form thinks. The same fault at an input is red and named in words.

## Terminology

| Term             | What it is                                                                         |
| ---------------- | ---------------------------------------------------------------------------------- |
| A choice control | `rt-checkbox`, `rt-toggle-switch`, `rt-counter` or `rt-radio-button`               |
| The state        | the unfitness, the errors and the obligatoriness of the control bound to a form    |
| The sign         | the input `choiceState` of `rt-field`; without it the field says nothing of choice |
| The red look     | the colour of an error on the control itself                                       |

### What it is called in the interface

| In the agreement   | On the screen                                            |
| ------------------ | -------------------------------------------------------- |
| The unfitness      | the text under the field and the red look of the control |
| The obligatoriness | an asterisk at the label of the field                    |

## Rules

- **The field shows the state of a choice control only under its sign.** Without `choiceState` the text,
  the asterisk, the red look and the signs for the assistive means stay as they were: an application may
  draw the error itself. The sign of unfitness an application set on a group of radio
  buttons stays, and under `choiceState` it comes back when the error goes.
- **Under the sign the field shows the text and the asterisk as for an input.** Of several choice
  controls it shows the first unfit one; the asterisk stands when any of them is obligatory. A field
  without a label has no asterisk, as with an input.
- **The state is what the form holds when the control appears, and every change after.** A control drawn
  after the form marked everything touched shows its error at once. An exception met at an event of the
  control does not end the following, at an input of the kit either. Outside a field nothing is followed.
- **The unfitness is shown after a touch or an edit, not at once.** The touch is what it was: a press,
  and at the counter a press that changed the number. Leaving by focus does not touch the control.
- **A checkbox and a switch are obligatory by `Validators.requiredTrue`.** `Validators.required` accepts
  an unticked one and gives no asterisk; it refuses only `null`. A counter and a radio button are
  obligatory by `Validators.required`, and all of them by `required` of a signal form. The attribute
  `required` of a template form gives a choice control no asterisk, and it refuses only `null`.
- **The sign `required` of the field gives a choice control the asterisk only.** It makes no error: an
  unticked control is a lawful answer, and a counter always shows a number.
- **An unfit choice control under the sign takes the red look.** The colour of an input goes to the rim
  of the box and of the circle, to the track of the switch, to the number of the counter and to the frame
  of the card look. It stands over the chosen and the mixed state too.
- **The counter is silent while it shows another number than the form holds.** It raises a number to its
  bound without telling the form, and the person cannot mend an error of a number they do not see.
  An empty value, be it `null` or an empty string, is not a number: the counter speaks of it, and a press
  that changes the number mends the emptiness.
- **The assistive means hear the unfitness where the role allows it.** The checkbox, the switch and the
  group of radio buttons say it; a radio button alone and the counter do not.
- **The error of an input of the kit in the same field goes first.** Without it the field shows the error
  of a choice control under the sign; the red look stands at whoever is unfit.
- **A choice control answers to the nearest field.** An outer field says nothing of a control in an inner
  one, and a control drawn by a component of the application answers too.
- **One base holds what the four choice controls share.** The switching off by the form, the passing of a
  value and of a touch, and the state stand in it once. The value goes to the form the same road, and the
  event `change` and the order of the calls stay.
- **Opening a form changes nothing in it.** Neither a saved value, be it `null` or out of the bounds, nor
  the sign makes a control write, become dirty or become touched.
- **A field with a choice control keeps everything else.** The label does not press it, the reading mode,
  the loading and `hideRequiredMark` work as they did.

## What is out of scope

- The touch by leaving the control.
- A choice control moved on the page without being made anew: the first unfit one is found anew with the
  next change of a state, not with the move.
- The page drawn by the server: a validator set by a directive is heard after the first drawing in the
  browser.
- A radio button bound by the signal binding: it is refused by Angular, see the signal forms.
- The text of the error tied to the control for the assistive means: an input does not have it either.

## Contract

Not applicable: the surface is the state of components of the kit, the domain serves no procedures.

### Refusal codes

Not applicable.

## Data

Not applicable: the state is read from the form.

## Screens and states

| State                   | What is visible                                                   |
| ----------------------- | ----------------------------------------------------------------- |
| no sign                 | as before the task                                                |
| obligatory, not touched | an asterisk at the label, the usual look                          |
| unfit, touched          | the text of the error, the red look                               |
| unfit and unavailable   | by the input alone: the form never calls a switched-off one unfit |
| fit                     | the hint of the field, the usual look                             |

## Cross-cutting requirements

### Locales

The text of the error is the one `rt-field` already has.

### SEO

Not applicable.

### Mobile layout

Nothing of its own.

### Several objects

Radio buttons of one control are red all together.

## Decisions

- **The state reaches the field by a class of its own, taken under the sign.** A field written before the
  sign therefore does not change at all.

## Open questions

- `Q-TFS-1` — the touch by leaving the control, as an input has.
- `Q-TFS-2` — the counter shows a number raised to its bound and does not tell the form. Empty and with
  equal bounds it has no press that mends it.
- `Q-TFS-3` — the text of the error tied to the control for the assistive means.

## History of changes

- 1 December 2026 — the agreement was written by the grilling of the owner's request; task RT-2880.
- 1 December 2026 — the state is shown under a sign of the field, by the owner's word.
