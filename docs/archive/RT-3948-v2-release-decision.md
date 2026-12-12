# RT-3948 — В черновике v2 — решение о выпуске отдельным пакетом и команда переключения

Задача RT-3948, запись от 2026-12-05. Прежний адрес: `docs/tasks/RT-3948-v2-release-decision/`.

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

## Questions and answers

**Да, внести решение о выпуске v2 в черновик?**
Да, внести (Recommended)

**Кто вносит?**
Попросить сессию RT-3924 (Recommended)

## Решения разбора

- **The section stands in the draft before «Order of work» and is named «Release of v2».** — the
  order of work refers to it. Rejected: a note in «Open questions» — the owner has decided.
- **The switch command is an item of the order of work, before step 1.** — every later step is
  measured on a trial release of v2 laid out in this tree, and that needs the switch. Rejected: the
  switch at the end — the first step would have nothing to be measured on.

## What is left unclear

- The frozen line: the decision names 0.44.x, while 0.45.0 and 0.45.1 came out after it. Asked of
  the starting session.

## Решения по ходу

- **Замораживается линия, которая стоит к началу работы над v2, сейчас 0.45.x; 0.45.0 и 0.45.1 не откатываются.** — слово владельца в меню запустившей сессии: «Линия к началу v2 (Recommended)». Решение о 4 декабря называло 0.44.x, но после него вышли 0.45.0 и 0.45.1. Affected stage of the plan: 1.
- **Первый круг ревью: исправлены 9 находок, одна списана.** qa-engineer: переключение описано в обе стороны явно; «before the first fix lands» → «before step 2 lands»; повтор о замере шагов в разделе убран. goal-critic: база названа «Baseline, step 0», снятой 10.11–03.12 до замороженной линии, а не замером замороженного пакета (подтверждено по `projects/agent-kit/CHANGELOG.md`: 0.44.0 и 0.45.0 вышли 04.12); «keeps its texts» → «changes by critical fixes alone»; шапка черновика называет раздел решением владельца; «0.45.x as of 5 December»; фраза о том, что исправления v2 в замороженную линию не переносятся, кроме критических; v2 начинается копией замороженной линии, чтобы первое переключение не сняло проверки — решение исполнителя, владельцем не названо, отменяется одной фразой. Списана: устаревший пункт «What is left unclear» в grill.md — разбор после коммита плана не правится, ответ записан здесь. Affected stage of the plan: 1, 2.
- **Цена:** два чтения плана qa-engineer до одобрения (4 блокера в проверках, коммит плана пересобран до одобрения) и один круг правок текста после ревью; правок вне черновика и папки задачи нет.
- **Отменено:** заморозка на 0.44.x из решения 4 декабря — заменена линией к началу v2, 0.45.x, словом владельца «Линия к началу v2 (Recommended)»; пункт разбора «команда переключения перед шагом 1» выполнен как новый пункт 1 после замера базы со сдвигом остальных.

## Цитаты из разбора и хода работы

- The draft `docs/plans/agent-kit-v2-design.md`: D1–D7, «Order of work» steps 0–5, «Deferred»,
  «Open questions for the owner». It says nothing about how v2 ships.

## Одобрение плана

«Одобряю план RT-3948»

## Чем подтверждено

- `node tools/task-flow-script.mjs plan-run docs/tasks/RT-3948-v2-release-decision/plan.md`: 8 из 8 шагов зелёные.
- Путь ревью лёгкий, один круг: `qa-engineer` (план прочитан дважды до одобрения: 4 блокера в проверках, затем ok; по диффу — 1 средняя и 3 низкие находки) и `goal-critic` (1 высокая, 3 средние, 3 низкие). Всего 11 находок: по ним сделано 9 правок (находку «first fix» назвали обе роли), одна списана — устаревший пункт разбора: разбор после коммита плана не правится. Чтение тела PR `goal-critic`: 3 низкие находки, исправлены в этом тексте.
- Набор перед push: зелёный.

## Оставшийся шаг

Ничего.
