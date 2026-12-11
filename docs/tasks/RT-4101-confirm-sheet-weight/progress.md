# Progress

## Where we stand

Rewritten by every session, not appended to.

- **State:** `замысел-записан`
- **Stage:** 1 of 3 — The mockup
- **Done:** the plan approved («Одобряю план RT-4101»)
- **Next step:** the Figma frame of the confirm sheet at 375 and the owner's approval
- **PR:** not open yet

## Steps

- `[x]` done · `[>]` going on right now · `[ ]` not begun

- [>] 1.1 Draw the confirm sheet at the width 375 with the three answer rows regular and the title semibold in the Figma file of the second kit, measure it and record the owner's approval with the frame link in the approvals of the task
- [ ] 2.1 Write the stylesheet spec SC-UKV-2258 in the styles suite of the phone sheet: the answer row rule sets the regular weight, and no rule of the row — the «Остаться» modifier, `:last-child`, `:only-child` — sets a weight of its own
- [ ] 2.2 Remove the semibold modifier of «Остаться» from the stylesheet and the template of `RtBottomSheetConfirmComponent` and drop it from the comment above the row
- [ ] 2.3 Add to the admin app's narrow filter sheet test that the computed `font-weight` of «Отмена» equals that of «Применить» and «Не применять»
- [ ] 3.1 Write SC-UKV-2258 and the rule into the spec of the sheet header cards and bind it in its implementation table
- [ ] 3.2 Measure `UnsavedQuestion` at the width 375 against the frame, the computed weight of the three rows included, retake its snapshot, show the story to the owner and record the match and the showcase approval
- [ ] 3.3 Record `UnsavedQuestion` in Safari on the iPhone simulator and write a line «кадры шторки: …» naming «Остаться», the file of the recording and its times into the progress

## Decisions along the way

- **The minor findings of the plan reading are kept in the work, not in the plan** — the styles test
  counts every `font-weight` of the compiled confirm stylesheet and expects two, the title and the row
  (qa); the end-to-end test also asserts `toHaveCSS('font-weight', '400')` (qa); the end-to-end suite
  runs only in the push set (critic). Affected stage: 2.
