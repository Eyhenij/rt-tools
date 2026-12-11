# Grill

## The owner request

> В шторке подтверждения заголовок и строка «остаться» полужирные, остальные строки обычные, и это выглядит чужим остальному киту (`bottom-sheet/confirm/rt-bottom-sheet-confirm.component.scss`).

The card #4101 of the epic RT-4089, plan `docs/plans/phone-review-fixes.md`: a remark of the layout
review of the application on a phone, the cause is in the kit.

## What the tree already has

- `projects/ui-kit-v2/src/lib/components/bottom-sheet/confirm/rt-bottom-sheet-confirm.component.scss`:
  `__confirm-title` is 16 semibold in the primary text colour; `__confirm-row` is 16 regular for
  «Не сохранять» (danger, red) and «Сохранить» (theme colour); the modifier `--stay` makes «Остаться»
  semibold. The comment above the row says: «отказ красный, «остаться» полужирный».
- The sheet copies the action sheet of a phone: two cards, the question with refusal and consent,
  then «Остаться» apart. Focus stands on consent.
- The kit's menu items take `--rt-menu-item-weight`; the menu confirm window titles take bold.
- The domain texts of the sheet: `docs/specs/ui-kit-v2/sheet-header-cards/`,
  `docs/specs/ui-kit-v2/sheet-stack/spec.md`.

## What the rules already say

- A visible kit edit starts in Figma and needs the owner's approval of the frame and of the
  showcase (rule `kit-approval`).

**Cause:** the confirm sheet gives one answer row, «Остаться», a semibold weight of its own while the
other answer rows are regular, so the rows of one sheet differ in weight — #4101

**Tasks of the grill:** 1

## Questions and answers

**RT-4101 — шторка подтверждения на телефоне. Сейчас заголовок и «Остаться» полужирные, остальные
строки обычные — выглядит чужим для кита. Как выровнять?** Recommended: all three answer rows regular,
«Остаться» included, like the menu items of the kit; the title stays semibold like the titles of other
sheets; then a Figma frame for approval. The owner asked first «какой запрос в задаче?»; the card text
was given back word for word.
«имеется ввиду что шрифты и размеры должны быть одинаковые у одинаковых типов элементов (кнопок
действий, иконок и тд)» — the three answer rows are one type, the action buttons of the sheet, so they
take one font, one size and one weight: regular, as two of them have now and as the kit's menu items.
The title is another type and keeps its semibold.

## Agreement

**Spec:** `docs/specs/ui-kit-v2/sheet-header-cards/spec.md` — the rule of the weight of the confirm
sheet's title and answer rows stands there, next to the rule «A sheet whose choice reaches the
application only by a button asks before it closes…», with its scenario, by this same branch. The
rule: the answer rows of the confirm sheet are one type and share font, size and weight.

## Decisions

- **The three answer rows are regular, «Остаться» included** — the owner's word: one type, one look;
  regular is what two rows and the kit's menu items already have. Rejected: all rows semibold — it
  would change two rows instead of one and differ from the menu items.
- **The title keeps semibold** — it is another type of element, the question, not an action.
- **The colour of «Не сохранять» stays red** — a colour of meaning, not of type; the owner named fonts
  and sizes.

## What is left unclear

- Nothing blocks the work: the look goes to a Figma frame for the owner's approval before the code.
