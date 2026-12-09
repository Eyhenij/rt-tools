# Grill

## The owner request

> веди эпик кита в него включи все что касается правок кита, то что нужно в приложении править дай мне текстом я разберусь

The remark of the review it comes from, verbatim (09.12.2026, a review of an application on a phone):

> на бронял табы мельтешат бесконечно

The card: RT-4097 «Кит: табы асайда в шторке на телефоне не мельтешат», task 1 of the epic RT-4089,
plan `docs/plans/phone-review-fixes.md`.

**Cause:** both carousels of the panel sheet write `scrollLeft` or the order of the tabs inside their own
scroll handler, so Safari on iOS carries the coast on from the written place and the row spins and
blanks out; the tab carousel also moves tabs by `style.order`, which the selection line does not follow
— the owner's word on 09.12 «если смахнуть чипы в сторону они начинают крутися и исчезают потом
появляются, табы не работают не выбираются», the card RT-4097.

## What the tree already has

- Below 480 points `rt-aside` opens as a full-height sheet (epic RT-3530), and its tab row becomes a
  carousel: `projects/ui-kit-v2/src/lib/components/aside/rt-aside-sheet-tabs.ts:RtAsideSheetTabs`.
  It centres the selected tab on attach, on a change of `aria-selected` (a `MutationObserver`), on a
  resize of the row (a `ResizeObserver`) and after the fonts load; on every `scroll` event it moves
  the edge tab to the other edge (`#wrap`) and shifts `scrollLeft` by its width.
- The same row is driven by `rt-tabs` itself: `tabs/rt-tabs.follow.ts:RtTabsFollow` watches the row and
  every tab with a `ResizeObserver` and asks the strip to come back to the selected tab;
  `tabs/rt-tabs.scroll.ts:RtTabsScroller` scrolls there smoothly, setting `scrollLeft` every animation
  frame. `rtTabsIntoViewTarget` computes the target from `offsetLeft`, which the carousel changes by
  reordering (`style.order`).
- The application's booking aside uses `rt-tabs` inside `rt-aside` with `contentLayout="tabs"`; its
  tabs carry counters that arrive after the data loads, so the tab widths change after opening.

Working hypothesis, not yet reproduced: the two controllers answer each other's scrolling. Every
frame of the `rt-tabs` animation fires `scroll`, the carousel reorders at an edge and moves
`scrollLeft`, the strip's next frame moves it back toward a target computed for the old order.

## What the rules already say

- `kit-approval`: a visible kit edit needs a mockup and the owner's approval. This edit removes a
  defect of motion and changes no look: the row stands where it stood before the flicker began.
- `ui-component-tests`: a layout edit is confirmed by a spec next to the component and by a story.
- `browser-verification`: the defect is reproduced and measured live before the fix.

**Tasks of the grill:** 1

**Spec:** `docs/specs/ui-kit-v2/aside/phone-sheet/spec.md` — the rule «The tabs of a panel sheet are
one row that scrolls round» and the scenario SC-UKV-1832 already declare the behaviour: the selected
tab stands in the centre and the row moves only when it reaches an edge. The fix brings the code to
the declared behaviour; the spec gains the sentence that a change of tab widths re-centres the row
once and does not start it moving.

## Questions and answers

No question goes to the owner: the card and the reviewer's remark name what is broken, and the
behaviour to reach is the one the carousel already declares — the selected tab stands in the middle,
the row moves only by the person's hand.

## Decisions

- **The fix keeps one driver of the row's scroll in the sheet** — two drivers of one `scrollLeft`
  have no stable point. Rejected: a delay or a debounce between them, which only slows the loop down.

## What is left unclear

- Whether the loop needs the counters to arrive or starts on its own on a narrow screen: the
  reproduction in the showcase answers it, and it does not change the fix.
