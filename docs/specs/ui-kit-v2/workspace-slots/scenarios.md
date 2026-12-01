# Scenarios — the slots of the workspace and the panels that are not declared

The prefix `SC-UKV` is shared across the domain together with the subdomains. What a scenario is
covered by is said under it.

### SC-UKV-145 — a workspace with the centre alone draws one panel

Given a workspace inside which only the template of the centre is declared
When it is drawn
Then neither the list panel nor the details panel is in the markup, neither handle is in the markup,
and the centre takes the whole width of the host

Covered by the component spec of the workspace.

### SC-UKV-146 — an undeclared panel takes its handle away with it

Given a workspace inside which the templates of the list and of the centre are declared, and the one
of the details is not
When it is drawn
Then the list handle is in the markup and the details handle is not

Covered by the component spec of the workspace.

### SC-UKV-147 — a closed details panel stays drawn

Given a workspace with all three templates declared, and the details panel is closed
When it is drawn
Then the details panel and its handle are in the markup

Covered by the component spec of the workspace.

### SC-UKV-1065 — the columns stand as cards only by the cards input

Given a workspace with all three templates declared
When it is drawn without the `cards` input, and then with it
Then the cards modifier is absent at first and present after: each column has its own border and
radius, the gap between them is held by the handle

Covered by the component spec of the workspace.

### SC-UKV-2050 — the widths of an older version survive the update and the way back

Given an older version keeps the widths
When the workspace is drawn, and then again after the older version wrote another width
Then it stands at the last written width each time, and the drawing writes nothing

Covered: `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-storage.spec.ts`.

### SC-UKV-2051 — the widths stay where the application keeps them

Given the application put its own storage service, and the widths lie there
When the workspace is drawn and a handle is dragged
Then it stands at those widths, and the new width lies there too

Covered: `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-storage.spec.ts`.

### SC-UKV-2052 — a closed or full storage does not stop the workspace

Given the storage throws when it is taken or refuses a write
When the reader opens the workspace and drags a handle
Then the panel follows the pointer until it is released and no longer

Covered: `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-storage.spec.ts`.

### SC-UKV-2053 — without a storage the kit neither reads nor throws

Given there is no storage, as outside a browser
When a component reads, writes and resets its state
Then every call answers with a refusal and none throws

Covered: `projects/ui-kit-v2/src/lib/platform/rt-kit-storage.service.spec.ts`.

### SC-UKV-2057 — what is kept is not written over unseen

Given the storage refused a read or a write at the start
When the storage recovers and the person changes a setting
Then the state kept there stands, with the change where it could be joined to it

Covered: `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-storage.spec.ts`, `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-storage.spec.ts`.

### SC-UKV-2059 — the width the reader set stands after a reload

Given a screen with a workspace that has a key
When the reader moves the list handle and reloads the page
Then the list stands at the moved width, kept under the key of the registry

Covered: `apps/message-bus-admin-e2e/src/chat-section.spec.ts`.

### SC-UKV-2058 — the reset forgets the kept state for good

Given the workspace and the menu keep their state, records of the first kit and of a neighbour lie next
to it
When the application resets the kept state
Then its own records are gone, the open components stand at their defaults, the other records are
intact, and the first kit brings nothing back

Covered: `projects/ui-kit-v2/src/lib/platform/rt-kit-storage.service.spec.ts`, `projects/ui-kit-v2/src/lib/components/workspace/rt-workspace-storage.spec.ts`, `projects/ui-kit-v2/src/lib/components/side-menu/rt-side-menu-storage.spec.ts`.
