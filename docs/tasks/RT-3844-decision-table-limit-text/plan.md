# Plan

**Task:** RT-3844 · **Branch:** RT-3844-decision-table-limit-text
**Behaviour:** unchanged — меняется только текст отказа, ветки и их решения остаются прежними; слово владельца 02.12: «делай работу дальше».

After it is written this file is not edited. A stage revision goes to `progress.md` as a decision
along the way.

## Points

- **A:** `grep -c "lets the call through with no verdict" projects/agent-kit/assets/checks/decision-table.json` — 1.
- **This task reaches:** отказ при отправке не обещает пропуск по пределу, а говорит, что диспетчер запрещает такой вызов.
- **Sign:** тот же `grep -c` — 0, фраза «the dispatcher refuses the call cut by the limit» есть в пакете и в копии, `decision-table.test.sh`, `decide.test.sh` и `record-count.test.sh` с кодом 0; видит владелец в тексте отказа при отправке.
- **Milestone G of the epic:** выпуск 0.43.0 без текста, обещающего пропуск по пределу.
- **Metric:** нет: это правка текста, не правила, хука, проверки или роли.

## Decision

No decision: правка одной строки текста в таблице решений, новых символов нет.

## Task footprint

| What            | Where                                                  |
| --------------- | ------------------------------------------------------ |
| Specs           | `docs/specs/agent-kit/decision-table/`                 |
| Laws            | `docs/constitution/verifiability.md`                   |
| Code (правится) | `projects/agent-kit/assets/checks/decision-table.json` |

## What counts as done

- В тексте отказа ветки `push_ahead` нет слов о пропуске по пределу.
- Наборы таблицы решений проходят, разложенная копия `tools/decision-table.json` совпадает с пакетом.

## Stages

### 1. Текст отказа

- **Steps:**
    1. Заменить фразу о пропуске в тексте ветки `push_ahead` на фразу о запрете диспетчера; начало отказа «BLOCKED: the heavy steps of this tree run ahead» не менять — по нему `record-count.mjs:119` узнаёт отказ
       Check: `grep -q "lets the call through" projects/agent-kit/assets/checks/decision-table.json` → exit 1
    2. Разложить пакет в дерево: `pnpm run agent-kit:sync`, затем сверка
       Check: `pnpm run agent-kit:check && grep -q "the dispatcher refuses the call cut by the limit" tools/decision-table.json` → exit 0
- **Readiness sign:** в таблице и в её разложенной копии нет фразы о пропуске, есть фраза о запрете.
- **Verified by:** `grep -rq "lets the call through" projects/agent-kit/assets/checks tools/decision-table.json` — код 1.

### 2. Наборы

Каждая проверка гонит набор и затем ищет новую фразу: до правки её нет, и проверка красная.

- **Steps:**
    1. Прогнать набор таблицы решений
       Check: `bash projects/agent-kit/tests/decision-table.test.sh && grep -q "the dispatcher refuses the call cut by the limit" projects/agent-kit/assets/checks/decision-table.json` → exit 0
    2. Прогнать набор решателя
       Check: `bash projects/agent-kit/tests/decide.test.sh && grep -q "the dispatcher refuses the call cut by the limit" tools/decision-table.json` → exit 0
    3. Прогнать набор подсчёта отказов
       Check: `bash projects/agent-kit/tests/record-count.test.sh && grep -q "BLOCKED: the heavy steps of this tree run ahead, not inside the guard — inside it they hit the hook limit, and the dispatcher refuses" projects/agent-kit/assets/checks/decision-table.json` → exit 0
- **Readiness sign:** три набора зелёные, начало отказа прежнее, новая фраза на месте.
- **Verified by:** те же три команды с кодом 0.

## What this work does not do

- Места без предела (вызовы `git` диспетчером, git-хуки, хуки мимо диспетчера) план эпика уже вынес в «Чего эпик не делает».
- Раздел Why в `docs/specs/agent-kit/push-gate-ahead/spec.md:12` описывает старое поведение в прошедшем времени и пропуска не обещает; не правится.
