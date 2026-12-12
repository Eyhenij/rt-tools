# Scenarios — the card of a person in the workspace details

The prefix `SC-UKV` is shared across the domain together with the subdomains. The numbers go through:
the titles of the tests refer to them.

### SC-UKV-2253 — a row with a tag draws its value as a tag

Given a row «Почта» with the value «Подтверждена» and the tag `success`
When the details are drawn
Then the value stands in a green tag, and a row without a tag stays plain text

Covered: `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details-person.spec.ts`.

### SC-UKV-2254 — the notice stands between the top of the card and the rows

Given the details of a person with rows and a notice of the colour `warning`
When they are drawn
Then the notice stands under the contact and above the rows, and a screen reader reads it in a pause

Covered: `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details-person.spec.ts`.

### SC-UKV-2255 — without the tag and the notice the details stay as before

Given the details of a person without a notice and rows without a tag
When they are drawn
Then there is neither a tag nor a plate in them

Covered: `projects/ui-kit-v2/src/lib/components/workspace-details/rt-workspace-details-person.spec.ts`.
