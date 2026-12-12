# Scenarios — the single-column threshold of the workspace

The prefix `SC-UKV` is shared across the domain together with the subdomains. The numbers go through:
the titles of the tests refer to them.

### SC-UKV-1241 — without the threshold input the styles keep the view

Given the workspace has no threshold input
When the details panel is opened at a place 768 wide
Then the workspace carries no class of the threshold, and the details are drawn in their own column

Covered: `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-breakpoint.spec.ts`.

### SC-UKV-1242 — a place not wider than the threshold is one column

Given the workspace has the threshold 600 and the place is 375 wide
When the details panel is opened
Then the workspace is one column, and the details open over the window as a side panel with its header, the button «Close» and a dimmed background

Covered: `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-breakpoint.spec.ts`.

### SC-UKV-1243 — wider than the threshold the details open over the window

Given the workspace has the threshold 600 and the place is 768 wide
When the details panel is opened
Then the list and the centre stay side by side, and the details are drawn in a side panel with a dimmed background

Covered: `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-breakpoint.spec.ts`.

### SC-UKV-1244 — the button «Close» closes the panel over the window

Given a window 481 points wide and the details open over the window
When a person presses the button «Close»
Then the workspace reports the panel as closed

Covered: `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-breakpoint.spec.ts`.

### SC-UKV-1245 — the dimmed background and the key Esc close the panel over the window

Given the details are open over the window
When a person presses the dimmed background or the key Esc
Then the workspace reports the panel as closed

Covered: `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-breakpoint.spec.ts`.

### SC-UKV-1246 — the width of the panel over the window comes from the input

Given the workspace has the panel width 420
When the details are opened over the window
Then the side panel is 420 wide and not wider than the window

Covered: `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-breakpoint.spec.ts`.

### SC-UKV-1247 — the threshold input switches the rules of the threshold 768 off

Given the styles of the workspace are read
When the workspace carries the class of the threshold input
Then the rules of the threshold 768 do not match it, and the panel over the window keeps its width on a narrow window

Covered: `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-breakpoint.spec.ts`.

### SC-UKV-1251 — the panel over the window has the header of a side panel

Given a window 481 points wide and the workspace with the title «№12 Анна Смирнова» and the content
layout of tabs
When the details are opened over the window
Then the header shows the label «Details» and the title, the panel is laid out as tabs, and a new title redraws the header

Covered: `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-breakpoint.spec.ts`.

### SC-UKV-1252 — without a title the header stays with the arrow and the label

Given a window 481 points wide and the workspace with no title of the panel
When the details are opened over the window
Then the header has the arrow back and the label, and no line of the title

Covered: `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-breakpoint.spec.ts`.

### SC-UKV-1253 — the arrow back closes the panel over the window

Given a window 481 points wide and the details open over the window
When a person presses the arrow back in the header
Then the workspace reports the panel as closed

Covered: `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-breakpoint.spec.ts`.

### SC-UKV-1664 — with the list beside the centre the details button moves into its header

Given a record is open, the content declares `detailsInHeader`, a details panel is declared and the
place is from 768 (or the threshold input) to 1080 wide
When the workspace lays out the list beside the centre
Then it draws no strip with the arrow back and the details button, and `asideButtonInHeader`
tells the content to put the details button into the centre's header; in one column, above 1080
and without `detailsInHeader` the strip stays as it was

Covered: `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-breakpoint.spec.ts`.

### SC-UKV-1254 — in the tabs layout the strip of tabs stands right under the header

Given the styles of the side panel are read
When the panel is laid out as tabs
Then its content zone has no inset above and below, and the strip of tabs keeps the inset at the sides

Covered: `projects/ui-kit-v2/src/lib/components/aside/rt-aside-tabs.styles.spec.ts`.

### SC-UKV-1320 — in one column the arrow and «Close» return to the record

Given a window 481 points wide, the workspace with the threshold 600, the place 375 wide and a
record open
When the details are opened over the window and closed by the arrow back, then opened again and closed by «Close»
Then the workspace reports the panel as closed each time, and the record stays open in the centre

Covered: `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-breakpoint.spec.ts`.

### SC-UKV-2249 — in the narrow view the conversation stands in the centre without the strip

Given a record is open, the narrow view is `center` and the place is 768 wide
When the workspace is drawn
Then the centre holds the conversation, there is neither the strip with the arrow back nor the details panel, and `asideButtonInHeader` is true

Covered: `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-narrow-view.spec.ts`.

### SC-UKV-2250 — the details take the centre and the conversation under them stays alive

Given a record is open at a place 768 wide, and a reply is typed into the conversation
When the narrow view becomes `aside` and then `center` again
Then the centre holds the details and after them the same conversation with the typed reply

Covered: `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-narrow-view.spec.ts`.

### SC-UKV-2251 — wider than 1080 the narrow view changes nothing

Given the narrow view is `aside` and the place is 1440 wide
When the workspace is drawn
Then the conversation stands in the centre and the details in their own column

Covered: `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-narrow-view.spec.ts`.

### SC-UKV-2252 — without a details template the narrow view changes nothing

Given the narrow view is `aside`, the place is 768 wide and no details template is declared
When the workspace is drawn
Then the centre holds the conversation and the strip with the arrow back

Covered: `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-narrow-view.spec.ts`.
