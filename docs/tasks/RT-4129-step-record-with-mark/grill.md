# Grill

## The owner request

Задание пришло от сессии, которую ведёт владелец, по-английски; здесь дословно:

> Fix the task-flow engine trap in `tools/flow-step.mjs:progressOfStep` (and its source in the rules package, `projects/agent-kit/`, wherever the laid-out copy comes from). On a taken-apart task folder the engine puts the folder back from history and re-measures a done step against the progress version *before* the commit that marked the step `[x]` (`versions[first - 1]`). A step whose check reads a progress line written in the same commit as its mark (a measured baseline, a recorded result) therefore goes red before the PR, although it matched when measured. Reproduce with a scratch repo or a spec scenario, decide the right version to restore (e.g. the version of the mark commit with only the mark line reverted to `[ ]`), fix it in the package source, lay it out with `pnpm run agent-kit:sync`, add a scenario to the engine's spec and test suite, and go through the task flow of this tree (`task-flow`, `task-delivery-loop` rules: card, branch, folder, plan, review, PR). Done: a step whose check reads a line committed with its mark matches on `node tools/task-flow-script.mjs step --done --pr` after the folder is taken apart, and a test holds it.

## What the tree already has

- **Место.** `projects/agent-kit/assets/checks/flow-step.mjs:progressOfStep` — источник, `tools/flow-step.mjs` —
  раскладка. Функцию зовут двое: `measureStep` (шаг на разобранной папке) и `runBeforePull` (перемер перед PR).
- **Сейчас.** Берётся прогресс до коммита, который первым отметил шаг `[x]`, и в него переносятся строки
  замены проверки из последней версии — `withReplacements`. Перенос появился по такой же потере: замена,
  записанная вместе с отметкой, пропадала (SC-AK-1794).
- **Зачем брали версию до отметки.** SC-AK-1739: проверка считает неначатые шаги в прогрессе, а в последней
  версии все шаги сделаны.
- **Случай RT-4115, по истории её ветки.** Шаг 1.3 читает строку «База входа», её внёс коммит отметки
  `3d6afb8de`. Шаг 2.6 сверяет строку «Вход после урезания» с живым замером, допуск 200 знаков: коммит отметки
  `3d92b91c0` записал 7228, после ревью коммит `64cde2f5f` переписал строку на 7438 вместе с кодом.
- **Сверка вариантов на этом случае.** Версия коммита отметки со снятой отметкой чинит 1.3 и оставляет
  красным 2.6: записано 7228, замер 7438, разница 210. Последний прогресс с прежними отметками шагов
  чинит оба.
- **Опрос планов.** 285 планов с 10.11, 63 проверки читают прогресс — все читают записанные строки, ни одна
  не читает отметки или строку состояния.

## What the rules already say

- Спека `docs/specs/agent-kit/turn-guards/flow-script/step-mark/spec.md`, «The final rerun»: проверка видит
  прогресс до коммита отметки, строки замены приходят из последнего. Оба правила меняются.
- Правило `agent-kit-source`: правится источник пакета, потом сборка и раскладка.
- Правило `task-flow-start`: разбор дал одну задачу, у копии открыт эпик RT-4054 — задача идёт в него.

**Причина:** перемер шага на разобранной папке берёт весь прогресс до коммита отметки, хотя от той минуты проверке нужны только отметки шагов — `docs/specs/agent-kit/turn-guards/flow-script/step-mark/spec.md`

**Tasks of the grill:** 1

## Questions and answers

**Меняет ли задача поведение приложения**
Закрыт допущением: нет, меняется движок процесса; приложений правка не касается.

**Нужна ли правка закона или правила**
Закрыт допущением: законы и правила не меняются, меняются два правила спеки движка.

**Одна задача или несколько**
Одна: функция, её спека и набор.

**Что в задачу не входит**
Закрыт допущением: выбор первого коммита отметки, когда шаг переделан, и чтение плана на перемере.

**Что покажет, что задача закрыта**
Из задания: шаг, чья проверка читает строку из коммита своей отметки, совпадает на `step --done --pr` после разбора папки, и это держит тест.

**Есть ли образец**
Набор `projects/agent-kit/tests/task-flow-script-recheck.test.sh`, случаи SC-AK-1739 и SC-AK-1794.

## Decisions

- **Перемер читает последний прогресс, в котором отметки шагов стоят как до первого коммита отметки шага.**
  Проверка меряет код вершины, и записанные строки ей нужны тоже с вершины. Отклонено: версия коммита
  отметки со снятой отметкой — шаг 2.6 RT-4115 на ней красный, строку переписали позже вместе с кодом.
- **`withReplacements` убирается.** Последний прогресс уже несёт нужные строки замены, перенос лишний.

## What is left unclear

- Ничего.
