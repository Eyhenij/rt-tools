# Grill

Работа начата не с груза приёмника. Её источник — разбор закрытых задач RT-3850 и RT-3835: три
раздела с адресом «дерево» в файле предложений этой копии от 2 декабря.

## The owner request

> сделай правки дерева из разбора

## What the tree already has

- `.claude/skills/task-delivery-loop-run/SKILL.md`, шаг 13: PR в `main` открывается черновиком, PR
  в ветку эпика — без черновика. Ветка цепочки там не названа, хотя начало образца называет её
  возможной базой.
- Тот же образец: черновик в `main` снимается по зелёному запуску вершины, а как следить за
  запуском, не сказано.
- `.claude/skills/rt-tools-storybook-story/SKILL.md`, пункт «Overlay components»: называет только
  `fullPage`.
- Правило `ui-component-tests` уже говорит об `overlay` у панели, которая открывается наведением.

## What the rules already say

- `git-guard-delivery-pipeline.sh:rt_delivery_pull_draft` отказывает черновику на базу, для
  которой CI не запускается.
- Правило `task-delivery-loop`: «A PR into `main` is a draft, into an epic branch ready.»

**Tasks of the grill:** 1

## Questions and answers

Вопросов не было: текст каждой правки готов в разделах разбора.

## Decisions

- **Три статьи вносятся в образцы дерева словами разбора** — тексты уже сверены с кодом при
  разборе. Rejected: новая проверка дерева на `event: 'mouseenter'` без `overlay:` — это код, а
  просьба была о правке текстов.

## What is left unclear

- Нет.
