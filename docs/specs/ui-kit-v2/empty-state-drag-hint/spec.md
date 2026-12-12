# A drag hint of the second kit's empty state

**Status:** in force · **Revision:** 12 December 2026 · **Scenario prefix:** `SC-UKV`
**Depends on:** the second kit's empty state `rt-empty-state`; its file drop zone `rt-file-drop`; the image upload `rt-image-upload`
**Laws:** `frontend-application`, `verifiability`, `reuse-first`
**Procedures:** none

## Why

A file drop zone is drawn as a framed empty state inside `rt-file-drop`: an icon, a title «drag a file
here or» and a button that opens the file picker. On a touch device a file cannot be dragged into the
page, and the title asks for a move the person cannot make. The kit has no way to say that a title is
about dragging, so the hint stays on a phone. A reviewer of the application asked to remove it there.

## Terminology

- **Drag hint** — the title of an empty state that asks the person to drag a file into the zone.
- **Touch device** — a device whose main pointer is coarse: the media feature `pointer: coarse`.

### What it is called in the interface

The person sees no label of the mark: only the title present with a mouse and absent on a phone.

## Rules

- **An empty state without the mark shows its title as before, with a mouse and on a touch device.**
- **An empty state marked as a drag hint shows its title with a fine pointer.**
- **On a touch device an empty state marked as a drag hint does not show its title.** The icon, the
  description and the action stay.
- **The kit's image upload marks the title of its drop zone as a drag hint.**

## What is out of scope

- The application's own places: it marks its titles itself.
- A drop zone without an empty state: the application hides its own text.
- The overlay of `rt-file-drop` while a file is dragged: it is drawn only when a file is dragged.

## Contract

Not applicable: the surface is one boolean input of `rt-empty-state`, listed under «Screens and
states». The subdomain serves no procedures.

## Data

Not applicable: nothing is stored.

## Screens and states

| State | Fine pointer | Touch device |
| --- | --- | --- |
| no mark | icon, title, action | icon, title, action |
| marked as a drag hint | icon, title, action | icon, action |

The mark is the boolean input `dragHint` of `rt-empty-state`, `false` by default; with it the host
carries the class `rt-empty-state--drag-hint`. No output changes.

## Cross-cutting requirements

### Refusal codes

Not applicable: the edit refuses nothing.

### Locales

The kit adds no text.

### SEO

Not applicable: the title is part of an interactive control.

### Mobile layout

The case the task came from: a phone shows the drop zone with the icon and the choose button only.

### Several objects

Each empty state is marked on its own.

### Performance

One media rule; no script runs.

## Decisions

- **The mark is meant for a zone with an action.** On a touch device the title leaves the page and
  the accessibility tree; the action button names itself by its label. Rejected: hiding visually
  only — a screen reader would still read a move the person cannot make.
- **An iPad whose main pointer is coarse hides the hint too.** Files can be dragged there from
  another app, and the choose button still works: the owner's choice holds for every coarse pointer.
  The image upload's other sign `hover: none` is not used for the title.

- **The mark belongs to the empty state, not to the drop zone.** The title is printed by the empty
  state, and the drop zone cannot reach it. Rejected: hiding every empty state title inside
  `rt-file-drop` — a title such as «no file yet» is no drag hint.
- **A touch device is `pointer: coarse`, the kit's existing sign.** Rejected: a second sign of its own.
- **On a touch device the title is hidden, not replaced.** The owner chose «Скрыть подсказку».
  Rejected: a second text for touch devices — a second translation in every place for the same button.

## Open questions

None left.

## History of changes

- 12 December 2026 — proposed by task RT-4103.
