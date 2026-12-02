# План

**Task:** RT-3855 · **Branch:** RT-3855-tree-review-fixes
**Behaviour:** unchanged — правятся только тексты образцов, код и проверки не меняются

## Точки

- **A:** образец `task-delivery-loop-run` велит открывать без черновика только PR в ветку эпика и не
  говорит, как следить за CI; образец `rt-tools-storybook-story` для панели по наведению называет
  только `fullPage`.
- **Эта задача доводит до:** исполнитель открывает PR на ветку цепочки без черновика, следит за CI
  по списку запусков коммита, а история с панелью по наведению сразу получает `overlay`.
- **Признак:** проверки трёх шагов этапа 1 отвечают `= 3`, `= 1` и `= 2`; блок наблюдения за CI из
  образца на коммите `9e7703de0` отвечает `completed success`.
- **Milestone G of the epic:** нет: работа вне эпика по слову владельца.
- **Metric:** нет: правка текста, который расходился с проверкой поставки и с обвязкой снимков.

## След задачи

| Что | Где |
| --- | --- |
| Text (правится) | `.claude/skills/task-delivery-loop-run/SKILL.md` |
| Text (правится) | `.claude/skills/task-delivery-loop/SKILL.md` |
| Text (правится) | `.claude/skills/rt-tools-storybook-story/SKILL.md` |

## Решение

Решения нет: правка двух текстов, ни одного файла кода, набора или символа.

## Этапы

### 1. Три статьи в образцы

- **Steps:**
    1. Черновик и наблюдение за CI в `task-delivery-loop-run`
       Check: `grep -cE "previous branch of a chain|gh run watch|head_sha=" .claude/skills/task-delivery-loop-run/SKILL.md` → = 3
    2. Ветка цепочки в строке правила `task-delivery-loop` о черновике
       Check: `grep -c "previous branch of a chain ready" .claude/skills/task-delivery-loop/SKILL.md` → = 1
    3. `overlay` у панели по наведению в `rt-tools-storybook-story`
       Check: `grep -cE "snapshot.overlay|qa-dataid. of the panel" .claude/skills/rt-tools-storybook-story/SKILL.md` → = 2

Блок наблюдения в шаге 1 читает `actions/runs?head_sha=<sha>` под машинным токеном, не считает
запуски `skipped` и ждёт `status=completed`; на `9e7703de0` он отвечает `completed success`. Статья
шага 3 называет параметр `parameters.snapshot.overlay`: `.rt-popover-panel` у поповера, у другой
панели — её собственный `qa-dataid`.
