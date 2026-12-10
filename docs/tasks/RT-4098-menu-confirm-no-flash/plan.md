# Plan

**Task:** RT-4098 · **Branch:** RT-4098-menu-confirm-no-flash
**Spec:** `docs/specs/ui-kit-v2/popover-sheet/spec.md`
**Behaviour:** changes
**Путь:** полный · около 100 строк · новый экспорт помощника шторки и правка стилей меню
**Cause:** an item with a confirmation in the phone sheet of `rt-menu` leaves the menu open on a tap
and shows nothing while the code of the confirmation window comes over the network, so the sheet
stands open until the code arrives and the window rises over it later; measured on 09.12 in Safari on
the iPhone simulator, story «MenuSheet / Sheet», code delayed 1.5 s by a proxy: after the tap the sheet
stood unchanged about 1.5 s with the item highlighted — the card #4098,
`projects/ui-kit-v2/src/lib/components/menu/rt-menu-item.component.ts` (`onActivate` keeps the menu
open), and the owner's word in the grill «Шторка уезжает сразу (Recommended)».

## Points

- **A:** on a phone a tap on «Удалить» in the actions sheet leaves the sheet standing as if nothing
  happened until the code of the window arrives; then the window rises over the dimmed sheet.
- **This task reaches:** the code of the window is asked when the menu opens, so a tap opens the window
  at once, and the sheet slides down while the window rises; the window then stands on the page without
  the sheet under it. «Отмена» closes the window, and the menu stays closed.
- **What stays, named:** a tap that comes before the code came — on a slow network, in the first part of
  a second after the menu opened — keeps the sheet with the item highlighted until the code is there,
  then the sheet leaves as the window rises. That moment is not «сразу», and there is never a blank page.
  The plan takes this as the default and puts it to the owner in the approval window: the other choices
  are a blank page until the window, or a busy mark on the item, which is a new look and a mockup.
- **Sign:** screen recordings of the tap in the story «MenuSheet / Sheet» in Safari on the iPhone
  simulator (it stands in for the width 375 of the epic sign), frames read one by one, written into the
  progress as lines «кадры нажатия: …» with the frame numbers of the tap, of the first frame of the
  window and of the first frame without the sheet: without a delay; with the code delayed 1.5 s and the
  tap right after the sheet opened. Frames where the sheet is still sliding out while the window rises
  are the slide itself; no frame shows the sheet standing in place under a risen window, a blank page
  between them or an empty window.
- **Milestone G of the epic:** RT-4089 — the kit components behave on a phone without the
  application overriding them; this task is its point C.
- **Metric:** нет: the sheet stood open while the window loaded.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item.component.ts:RtMenuItemComponent` вызовы не меняются — the item tells the menu it waits for its window when the window opens, after the code came, not on the tap, and a destroyed item says it stopped waiting only if it said it waited; an item with a question and not disabled asks for the code when it is drawn, and a failed early load is dropped quietly, the tap reports its own; `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.ts:onConfirm` вызовы не меняются — the waiting of an item in the open sheet is added first and closes the menu after it; `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.ts:#closeOrHoldSheet` — holds the waiting sheet by sliding it down through the helper instead of the class that hid it at once; `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.ts:#showHeldSheet` — slides a held sheet back when the menu opens again before the answer; `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet.helper.ts:rtHoldPopoverSheet` — slides an open sheet out or back without removing it: out, it is inert, its backdrop is gone and it takes no press; `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.scss` — the rule of the class `rt-menu__sheet--held` leaves with the class |
| Dependencies | the menu imports the sheet helper through `@rt-tools/ui-kit-v2/popover` as now; the helper imports nothing new and knows nothing of the menu; the item imports nothing new; the window and the dialog service are not edited |
| Coupling | `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.ts` outgoing 8 → 8; `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item.component.ts` outgoing 11 → 11; `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet.helper.ts` outgoing 4 → 4; `projects/ui-kit-v2/src/lib/components/menu/rt-menu-sheet.spec.ts` outgoing 8 → 8; `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item-confirm-lazy.spec.ts` outgoing 4 → 4; cycles none; imports past an entry none |
| Patterns | Facade — `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet.helper.ts:rtHoldPopoverSheet`, the menu holds the sheet through the same helper that opens and closes it, without the internals of the bottom sheet; dropped: setting the input `open` of the sheet component from the menu, which would tie the menu to the component behind the helper |
| Terms | no new words: sheet, item with a confirmation and the waiting of the menu stand in the spec of the popover sheet and of the template slots |
| Input | a tap on an item with a question in the sheet with the code come and not yet come, on one without a question, on a disabled one; the answers «Подтвердить», «Отмена» and a closed window, after each the focus on the menu button; the menu opened again before the answer; the early load of the code failing — refused quietly, the tap reports the error once; a closed menu draws no items (SC-UKV-1724) and asks for nothing. SC-UKV-1747, `projects/ui-kit-v2/src/lib/components/menu/rt-menu-sheet.spec.ts`; new: SC-UKV-2243, `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item-confirm-lazy.spec.ts` |
| Bounds | the inputs of `rt-menu` and `rt-menu-item` stay; a confirmed choice emits `selected` once, a cancelled one nothing; `openedChange(false)` of a menu in the sheet now comes when the window opens instead of after the answer, which is the owner's choice — the kit table drops the highlight of the row of an open menu at that moment; the panel by the button on a wide screen keeps the menu under the window; the new function is public API of `@rt-tools/ui-kit-v2/popover` through its `export *`; the start weight of the kit is written anew by `pnpm run check:kit-weight -- --write` in this branch; the look of the kit does not change — the sheet leaves by the same slide it uses after any choice, and no frame is drawn; the kit files the approval check counts are `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.ts`, `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.scss`, `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item.component.ts` and `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet.helper.ts` |
| Priority | reliability over saving a request: the confirmed choice must reach the consumer after the sheet left, and the code of the window is asked when the menu opens, not at the start of the application; a drawn item shares the one load of `confirmDialogCodeState` |
| Budget | `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.ts` up to 510 lines; `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item.component.ts` up to 400 lines; `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet.helper.ts` up to 345 lines; `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.scss` up to 48 lines; new code files: 0; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/popover-sheet/spec.md`, `docs/specs/ui-kit-v2/popover-sheet/scenarios.md` |
| Specs | `docs/specs/ui-kit-v2/template-slots/spec.md` |
| Laws | `docs/constitution/verifiability.md` |
| Rules | `.claude/skills/ui-component-tests/SKILL.md` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.ts`, `projects/ui-kit-v2/src/lib/components/menu/rt-menu.component.scss`, `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item.component.ts`, `projects/ui-kit-v2/src/lib/components/popover/rt-popover-sheet.helper.ts`, `projects/ui-kit-v2/src/lib/components/menu/rt-menu-sheet.spec.ts`, `projects/ui-kit-v2/src/lib/components/menu/rt-menu-item-confirm-lazy.spec.ts` |
| Code | `projects/ui-kit-v2/src/lib/components/bottom-sheet/rt-bottom-sheet.component.ts`, `projects/ui-kit-v2/src/lib/components/dialog/rt-dialog.service.ts`, `projects/ui-kit-v2/src/lib/components/data-table/rt-data-table.component.html` |

## What counts as done

- In the phone sheet the window of an item with a question rises as the sheet slides down; the
  window stands without the sheet under it; «Подтвердить» runs the action once, «Отмена» runs nothing,
  no sheet stays in the page after the answer, and the focus is on the menu button.
- A tap before the code came keeps the sheet until the window opens; the page is never blank between
  them.
- An item with a question asks for the code when it is drawn; a failed early load reports nothing,
  and the tap after it reports its error once.
- The spec of the popover sheet says this under SC-UKV-1747 and SC-UKV-2243, and the old words about the
  sheet left with its items are gone.
- Both recordings in the progress carry the frame numbers and show no sheet standing under a risen
  window, no blank page and no empty window.

## Stages

### 1. The sheet leaves as the window rises

- **Steps:**
    1. Rewrite the SC-UKV-1747 specs of the sheet, each titled by «шторка уезжает» or its case: the sheet
       slides out as the window opens and stays while the code has not come, «Подтвердить» gives the
       choice once after the sheet left, «Отмена» gives nothing and leaves no sheet, the focus goes to
       the menu button after the answer, the menu opened again before the answer slides the sheet back
       Check: `grep -c "шторка уезжает" projects/ui-kit-v2/src/lib/components/menu/rt-menu-sheet.spec.ts` → >= 3
    2. Add `rtHoldPopoverSheet` to the sheet helper, let the item announce its waiting when the window
       opens and the menu close on it and hold the sheet by the helper; drop the class
       `rt-menu__sheet--held`
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/menu/rt-menu-sheet.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | grep -o '[0-9]*'` → >= 15
    3. Bring the order of the waiting in the lazy specs to the window opening: an item destroyed before
       its code came says nothing to the menu
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/menu/rt-menu-item-confirm-lazy.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | grep -o '[0-9]*'` → >= 9
- **Readiness sign:** the sheet specs pass 15 tests or more, the lazy specs stay green.
- **Verified by:** `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/menu/rt-menu-sheet.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | grep -o '[0-9]*'` — a number of 15 or more.

### 2. The code of the window comes with the menu

- **Steps:**
    1. Write the specs SC-UKV-2243: an item with a question asks for the code when drawn, a disabled one
       and one without a question do not; a failed early load reports nothing and the tap reports once
       Check: `grep -c "SC-UKV-2243" projects/ui-kit-v2/src/lib/components/menu/rt-menu-item-confirm-lazy.spec.ts` → >= 2
    2. Let `RtMenuItemComponent` ask for the code when it carries a question and is not disabled
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/menu/rt-menu-item-confirm-lazy.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | grep -o '[0-9]*'` → >= 11
- **Readiness sign:** the lazy specs pass 11 tests or more.
- **Verified by:** `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/menu/rt-menu-item-confirm-lazy.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | grep -o '[0-9]*'` — a number of 11 or more.

### 3. The spec and the live recording

- **Steps:**
    1. Write SC-UKV-1747 anew and SC-UKV-2243 into the scenarios of the popover sheet and the sentence
       about the leaving sheet into its spec
       Check: `grep -q "leaves the sheet with its items" docs/specs/ui-kit-v2/popover-sheet/scenarios.md` → exit 1
    2. Record the tap in the story «MenuSheet / Sheet» in Safari on the iPhone simulator, without a
       delay and with the code delayed 1.5 s and the tap right after the sheet opened, and write a line
       «кадры нажатия: …» with the frame numbers for each into the progress
       Check: `grep -cE "кадры нажатия: .*[0-9]+" docs/tasks/RT-4098-menu-confirm-no-flash/progress.md` → >= 2
- **Readiness sign:** the spec names the behaviour, and the recordings have no frame with the sheet
  standing under a risen window, a blank page or an empty window.
- **Verified by:** `grep -c "SC-UKV-2243" docs/specs/ui-kit-v2/popover-sheet/scenarios.md` — 1 or more.

## What this work does not do

- The panel by the button on a wide screen keeps the menu under the window, as now.
- A busy mark on the item for a tap before the code came: a new look, a task of its own with a mockup
  if the owner wants it.
- Nothing of the other tasks of the epic RT-4089; the weight of the lines of the confirmation sheet is
  RT-4101.
