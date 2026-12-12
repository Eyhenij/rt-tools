# Scenarios — a drag hint of the second kit's empty state

The numbers continue the numbering of the second kit. Until a scenario is covered it carries a
`Not covered:` mark with the reason.

### SC-UKV-2273 — the empty state carries the mark only with the input

Given `rt-empty-state` with a title
When it renders with `dragHint` and without it
Then with the input the host carries `rt-empty-state--drag-hint` and the title is in the DOM; without
it the host carries no such class
Not covered: the test is written by the task.

### SC-UKV-2274 — the title of a drag hint is hidden on a touch device only

Given the stylesheet of the empty state
When its rules are read
Then the title of `rt-empty-state--drag-hint` is hidden under `pointer: coarse` and under no other
condition, and the title of an unmarked empty state is never hidden
Not covered: the test is written by the task.

### SC-UKV-2275 — the image upload marks its drop zone title

Given `rt-image-upload` with no image
When it renders
Then its empty state carries `rt-empty-state--drag-hint`
Not covered: the test is written by the task.
