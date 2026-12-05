# Grill

## The owner request

> Да, внести (Recommended)

The answer to the question whether the owner's decision on how v2 of the rules package is released
goes into the draft `docs/plans/agent-kit-v2-design.md`. The decision itself, of 4 December, as the
starting session relayed it:

> v2 — отдельный пакет @rt-tools/agent-kit-v2 в projects/agent-kit-v2, по образцу ui-kit-v2, а не новый
> major того же пакета; текущий @rt-tools/agent-kit замораживается на 0.44.x и получает только
> критические исправления; зачем: сравнивать две логики рядом и дать деревьям-потребителям лёгкий
> откат сменой зависимости; оба пакета раскладываются по одним путям, поэтому в дереве стоит только
> один из них, и v2 нужна команда переключения в обе стороны, которая убирает раскладку другого;
> каждый шаг v2 замеряется в rt-tools на пробных релизах (owner:pr и «Baseline, step 0»),
> потребители переключаются целиком.

The second answer, on who does it:

> Попросить сессию RT-3924 (Recommended)

Done, as the starting session put it: the draft holds a section with the decision, its reasons and
the switch command as an item of the order of work; D1–D7 agree with it; the push set is green. Only
the draft and the task folder are edited.

## What the tree already has

- The draft `docs/plans/agent-kit-v2-design.md`: D1–D7, «Order of work» steps 0–5, «Deferred»,
  «Open questions for the owner». It says nothing about how v2 ships.
- The sample of a second package beside the first: `projects/ui-kit-v2` lived beside the first kit
  until the first was removed (RT-3304).
- The layout: `pnpm run agent-kit:sync` lays the package out by the paths of `.claude/rt-kit.json`
  (`docs/constitution`, `.claude/hooks`, `tools`, `.claude/agents`, `.claude/rt-kit/templates`,
  `.claude/skills`), and every laid-out file carries the header `rt-kit v… · <resource> · <digest>`.
- The package version: 0.45.1 now; 0.44.0 and 0.45.0 came out on 4 December, 0.45.1 on 5 December.
- The measure of step 0: `pnpm run owner:pr` (RT-3924) and «Baseline, step 0» of the draft.

## What the rules already say

- `agent-kit-source`: the package is edited at its source, built and laid out; a release is not
  started from a working session.
- `package-release`: a release names its metric.

**Tasks of the grill:** 1

## Questions and answers

**Да, внести решение о выпуске v2 в черновик?**
Да, внести (Recommended)

**Кто вносит?**
Попросить сессию RT-3924 (Recommended)

## Decisions

- **The section stands in the draft before «Order of work» and is named «Release of v2».** — the
  order of work refers to it. Rejected: a note in «Open questions» — the owner has decided.
- **The switch command is an item of the order of work, before step 1.** — every later step is
  measured on a trial release of v2 laid out in this tree, and that needs the switch. Rejected: the
  switch at the end — the first step would have nothing to be measured on.

## What is left unclear

- The frozen line: the decision names 0.44.x, while 0.45.0 and 0.45.1 came out after it. Asked of
  the starting session.
