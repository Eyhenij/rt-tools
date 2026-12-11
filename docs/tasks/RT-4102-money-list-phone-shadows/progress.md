# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `эпик-заведён`
- **Stage:** 0 of 0 — the plan is not written yet
- **Done:** the source of the remark found (remark 20 of the reviewer's thread, the table «По каналам»);
  the cause measured in Safari on the iPhone simulator: the application takes the kit's
  `.cdk-header-cell:after` for its sticky header line, and the kit's pinned shadow in the header is
  gone; the owner chose the best fix — the kit gets a sticky header of its own; the card is retitled.
- **Next step:** write the plan (full path): a sticky header input of `rt-table` with the top edge
  it stays under, the header bottom line drawn without `::after`, the pinned shadow kept in the
  header; the port of the application's scroll-driven shift; the scenario renumbering repair of the
  merge (SC-UKV-2249…2254 → 2259…2264 in five spec files of the kit, the docs already edited).
- **PR:** not open yet

## Decisions along the way

- **Цена:** —
- **Отменено:** нет

## Sessions

### 2026-12-11

- The card's «money list» was a wrong retelling; the reviewer's screenshot shows the table header.
- Safari snapshot of the story: the header shadow pixels equal the first row's; with the
  application's rule added the header loses the shadow and the line, as on the reviewer's screen.
