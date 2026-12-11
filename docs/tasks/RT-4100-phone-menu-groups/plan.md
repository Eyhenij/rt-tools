# Plan

**Task:** RT-4100 · **Branch:** RT-4100-phone-menu-groups
**Spec:** `docs/specs/ui-kit-v2/page-header-vertical/spec.md`
**Behaviour:** changes
**Путь:** полный · около 60 строк · смена вида кита: заголовок группы телефонного меню
**Cause:** the phone menu draws the group title as plain text without the icon the model gives, and
keeps the opened section only in a field that starts empty — the card #4100 and `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.ts`

## Points

- **A:** on a phone the group titles of an opened section are small grey text 32 high with no icon and
  read as one more row; the burger always opens the list of sections, and a person standing on
  «Брони → Календарь» presses «Брони» once more to see its items.
- **This task reaches:** a group title carries the group icon on the left and stands as the group
  title of the mobile menu of the horizontal header — the row height of an item, the group colour, the
  gap of the group; the burger opens the items of the section that holds the current page, the
  current item marked, «Назад» on top returns to the sections; with the current page outside every
  section with items the list of sections opens, as before.
- **Sign:** the Figma frame of the opened section of the phone menu approved by the owner; the stories
  «Molecules/Navigation/PageHeaderVertical» `PhoneMenu` and `PhoneMenuNested` at the width 375
  measured against the frame and approved by the owner; a recording in Safari on the iPhone simulator:
  the burger on the page «Все брони» opens the items of «Брони».
- **Milestone G of the epic:** RT-4089 — the kit components behave on a phone without the application
  overriding them; this task is its point E.
- **Metric:** нет: the titles had no icon and the menu did not open on the current section.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.ts:RtPagePhoneMenuComponent` — the opened section starts on the first section with a panel whose id stands in `activeIds` and follows a change of `activeIds`; «Назад» and a press on a section set it as before; inputs and outputs stay, вызовы не меняются; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.html` — the group title draws the group icon `rtElem="group-icon"` and the label `rtElem="group-label"`; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.scss` — `__group-title` takes the height, padding and gap of the group title of `rt-page-header-mobile.scss`, `__group-label` truncates |
| Dependencies | the menu imports nothing new: `RtIconComponent` and the view model are imported already; the spec, the stories and the story data import nothing new |
| Coupling | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.ts` outgoing 4 → 4; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.spec.ts` outgoing 3 → 3; `projects/ui-kit-v2/src/lib/components/page-header/stories/page-header-vertical.stories.ts` outgoing 3 → 3; `projects/ui-kit-v2/src/lib/components/page-header/stories/component/test-page-header-vertical.data.ts` outgoing 3 → 3; cycles none; imports past the entry none |
| Patterns | no pattern: an opened section that starts from the active one is one linked signal, and the icon is one more node in the title; nothing is wrapped or chosen by a table |
| Terms | none new: «раздел с панелью», «группа», «Назад» stand in the spec of the vertical header |
| Input | from the header: `activeIds` naming a section with a panel — the menu opens on it; naming a section without a panel or nothing — the list of sections; two sections with a panel named — the first in order; `activeIds` changing while the menu is open — it follows the new section; a group with an icon and a label, with a label and no icon — the label alone, with no label — no title, as before. new: SC-UKV-2255…SC-UKV-2256; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.spec.ts` |
| Bounds | inputs and outputs of `rt-page-phone-menu` and `rt-page-rail` stay; the rail and the section panel wider than a phone do not change; the rows of items and of sections keep their look; the mobile menu of the horizontal header is not edited |
| Priority | simplicity: the kit opens the current section itself, the application sets nothing |
| Budget | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.ts` up to 95 lines; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.html` plus 6; `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.scss` up to 145 lines; new code files: 0; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/ui-kit-v2/page-header-vertical/spec.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/page-header-vertical/scenarios.md` |
| Specs (правится) | `docs/specs/ui-kit-v2/page-header-vertical/implementation.md` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.html` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.scss` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.spec.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/stories/page-header-vertical.stories.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/stories/component/test-page-header-vertical.data.ts` |
| Code (правится) | `projects/ui-kit-v2/src/lib/components/page-header/CONTEXT.md` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu--w768.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu-disabled.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu-disabled--w768.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu-nested.png` |
| Snapshots (правится) | `projects/ui-kit-v2/.storybook/__snapshots__/molecules-navigation-pageheadervertical--phone-menu-nested--w768.png` |
| Plans (правится) | `docs/plans/phone-review-fixes-findings.md` |
| Approvals (правится) | `docs/tasks/RT-4100-phone-menu-groups/approvals.md` |
| Rules | `.claude/skills/kit-approval/`, `.claude/skills/rt-tools-storybook/` |

## What counts as done

- A group title of the phone menu carries the group icon and stands as the group title of the mobile
  menu of the horizontal header.
- The burger opens the items of the section that holds the current page; with the current page outside
  every section with items it opens the list of sections.
- The Figma frame and the showcase are approved by the owner, the match is measured.

## Stages

### 1. The mockup

- **Steps:**
    1. Draw the opened section of the phone menu at the width 375 with group titles carrying the icon in the Figma file of the second kit, measure it and record the owner's approval with the frame link in the approvals of the task
       Check: `grep -cE "^- \*\*Макет:\*\* «.+» — https://www.figma.com/" docs/tasks/RT-4100-phone-menu-groups/approvals.md` → = 1
- **Readiness sign:** the approvals of the task hold the mockup line.
- **Verified by:** `grep -cE "^- \*\*Макет:\*\*" docs/tasks/RT-4100-phone-menu-groups/approvals.md` — 1.

### 2. The menu

- **Steps:**
    1. Write the specs SC-UKV-2255 and SC-UKV-2256: a group title draws the group icon and the label, a group without an icon draws the label alone; the menu opens on the first active section with a panel, «Назад» returns to the sections, with no active section with a panel the sections open, and a change of `activeIds` moves the opened section
       Check: `grep -cE "SC-UKV-225[56]" projects/ui-kit-v2/src/lib/components/page-header/rail/rt-page-phone-menu.component.spec.ts` → >= 5
    2. Let `RtPagePhoneMenuComponent` start the opened section from `activeIds` and draw the group icon in the title with the look of the mobile menu, matching the frame
       Check: `set -o pipefail; pnpm exec nx test @rt-tools/ui-kit-v2 --testFile=src/lib/components/page-header/rail/rt-page-phone-menu.component.spec.ts --maxWorkers=2 --skip-nx-cache --output-style=static 2>&1 | grep -o '[0-9]* passed' | tail -1 | grep -o '[0-9]*'` → >= 10
- **Readiness sign:** the phone menu spec is green with SC-UKV-2255 and SC-UKV-2256.
- **Verified by:** the same test command — 10 or more passed.

### 3. The texts, the showcase and the live check

- **Steps:**
    1. Write SC-UKV-2255 and SC-UKV-2256 and the rules into the spec of the vertical header
       Check: `grep -cE "^### SC-UKV-225[56]" docs/specs/ui-kit-v2/page-header-vertical/scenarios.md` → = 2
    2. Give the groups of the story data icons, let `PhoneMenu` and `PhoneMenuDisabled` show the sections through «Назад» and `PhoneMenuNested` the section opened by the current page, measure them at the width 375 against the frame, show them to the owner and record the match and the showcase approval
       Check: `grep -cE "^- \*\*(Совпадение|Витрина):\*\*" docs/tasks/RT-4100-phone-menu-groups/approvals.md` → = 2
    3. Record the burger on the page «Все брони» in Safari on the iPhone simulator and write a line «кадры меню: …» with the times into the progress
       Check: `grep -cE "кадры меню: .*[0-9]" docs/tasks/RT-4100-phone-menu-groups/progress.md` → >= 1
- **Readiness sign:** the spec, the approvals and the recording stand.
- **Verified by:** `node tools/check-specs.mjs` — exit 0.

## What this work does not do

- The rail and the section panel wider than a phone: their group titles are not part of the card.
- An input to switch the opening on the current section off: the owner chose the kit to do it itself.
