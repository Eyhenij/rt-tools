# Grill

## The owner request

> веди эпик кита в него включи все что касается правок кита, то что нужно в приложении править дай
> мне текстом я разберусь

The task is item 6 of the epic RT-4089. Its source is remark 20 of the reviewer's thread «ревью
мобильной вёрстки» of 9 December 2026: «тени и бордеры в таблице», with a phone screenshot of the
table «По каналам» on the screen «Каналы продаж». The epic retold it wrongly as «the money list»; the
card was written from that retelling.

The owner's words in this task, 11 December 2026, on the question which block the remark meant:

> что требуется в запросе?

and, after the reviewer's screenshot was shown:

> не хватает бордера и тени у ячейки в хедере! ну очевидно же!

## What the tree already has

- `projects/ui-kit-v2/src/lib/components/table/rt-table.component.scss`: a pinned column gets a
  12 px shadow at its edge (`.cdk-table-sticky-border-elem-left:after`, `…-right:after`) while
  scrolled content lies under it (`--hidden-start`, `--hidden-end`). The rule is written for every
  cell with the CDK edge class, the header cell included.
- The story `organisms-table-table--pinned-column` draws six frames of the pinned column. In desktop
  Chrome the header cell has the shadow: `content: ""` on its `::after` in the scrolled frame.
- The reviewer's screenshot (iPhone, Safari) shows the shadow on the body cells and the total, and
  none on the header cell «Канал»: the strip breaks off at the header.
- The money list (`money-list/`) has no shadow; only the total row has a 1 px top border. It is not
  the subject of the remark.

## What the rules already say

- Rule `kit-approval`: a visible kit edit goes through a Figma frame, the owner's approval, the code,
  a measured showcase and a second approval.
- The owner's standing word: kit edits are checked live in Safari on the iPhone simulator, not only
  in Chrome.

**Cause:** the header cell of a pinned column of the kit table draws no edge shadow and border on a phone, while the body cells do — the owner's word «не хватает бордера и тени у ячейки в хедере! ну очевидно же!» on remark 20 of the reviewer's thread

**Tasks of the grill:** 1

## Questions and answers

**Which block did the remark «тени и бордеры в таблице» mean?**
«что требуется в запросе?» — the reviewer's screenshot was then found: the table «По каналам».

**What to do with the shadow of the pinned column?**
«не хватает бордера и тени у ячейки в хедере! ну очевидно же!»

**The cause lies in the application's rule over the kit; how to fix it?**
«правь и проверяй, нужно лучшее решение проблемы»

## What the measurement found

- Safari on the iPhone simulator draws the kit's header shadow: in a snapshot of the story the
  pixels of the header strip equal those of the first row (255 252 248 … 216 in both).
- The application keeps its table header under the page header while the page scrolls. For that it
  takes the kit's `.cdk-header-cell:after` of every header cell (`inset: auto 0 0`, a bottom line)
  and drops the cell's own bottom border. The pseudo of the pinned header cell becomes 0 px high, and
  the kit's edge shadow is gone. The same rule added to the kit story gives the reviewer's picture.
- The application's directive says of itself: «Снимается, когда липкая шапка появится в самом ките».
  A header that stays under the page header while the page scrolls is what the kit lacks.

## Decisions

- **The kit table gets a sticky header of its own: the header row stays under a given top edge while
  the page scrolls, and its bottom line is drawn by the kit without the pseudo element the pinned
  shadow uses.** — the best fix by the owner's word: the application drops its rule and its directive,
  and the kit's pinned shadow and border stay whole in the header. Rejected: a text for the
  application alone (moving its line to `::before`) — the application would still override the kit;
  moving the kit's shadow to another pseudo — the same override stays.
- **The header cell of a pinned column keeps the same edge shadow and border as the body cells, in
  both looks of the kit, the sticky header included.** — the owner's word.
- **The card RT-4102 is retitled to the table header.** — the money list is not the subject.

## What is left unclear

- None blocks the work: the offset under the page header is an input of the kit table; the
  application passes its own page strip.
