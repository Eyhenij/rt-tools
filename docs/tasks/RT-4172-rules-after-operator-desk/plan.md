# План

**Task:** RT-4172 · **Branch:** RT-4172-rules-after-operator-desk
**Путь:** полный · правятся тексты правил и карта правил
**Behaviour:** unchanged — владелец велел правку правил после RT-4140 («Да»), правятся только тексты правил, планов и карта правил, код приложений не трогается
**Cause:** правила не велят проверять адреса после чистки архива и эталоны новых историй до набора, а живые планы ссылаются на записи архива по пути — RT-4172

## Точки

- **A:** чистка архива делает набор перед пушем красным из-за ссылок из планов; новые истории витрины доходят до набора без эталонов — в RT-4140 это стоило двух красных запусков набора.
- **Эта задача доводит до:** после чистки архива исполнитель сразу запускает проверку адресов и заменяет ссылку словами в коммите чистки; в планах нет путей к записям архива; шаг новой истории проверяет её эталоны, этап витрины кончается сверкой затронутых историй; план с историями загружает правило витрины.
- **Признак:** `grep -rqE 'docs/archive/RT-(3959|3962|3964|3977|4096)' docs/plans` ничего не находит; `node tools/check-doc-paths.mjs` зелёная; проверки шагов ниже зелёные.
- **Milestone G of the epic:** эпика нет: работа вне эпика по слову владельца.
- **Metric:** красные запуски набора перед пушем из-за снятой записи архива или отсутствующего эталона: в RT-4140 — 2 (записано в «Цене» записи архива RT-4140), цель — 0. Меряется строкой «Цена» записи архива следующей задачи `ui-kit-v2`.

## Решение

No decision: правятся тексты правил, планов и одна ветка карты правил, новых модулей и символов нет.

## След задачи

| Что | Где |
| --- | --- |
| Rules (правится) | `.claude/skills/task-delivery-loop-ship/SKILL.md` |
| Rules (правится) | `.claude/skills/task-delivery-loop/pitfalls.md` |
| Rules (правится) | `.claude/skills/archive-record/SKILL.md` |
| Rules (правится) | `.claude/skills/rt-tools-storybook/SKILL.md` |
| Rules (правится) | `.claude/skills/rt-tools-storybook/implementation.md` |
| Rules (правится) | `.claude/skills/rt-tools-storybook/pitfalls.md` |
| Code (правится) | `.claude/rt-kit/gate-map.sh` |
| Tests (правится) | `tools/tests/gate-map-loop.test.sh` |
| Plan (правится) | `docs/plans/plan-approval-from-main.md` |
| Plan (правится) | `docs/plans/plan-approval-finish.md` |
| Plan (правится) | `docs/plans/plan-approval-once.md` |
| Plan (правится) | `docs/plans/post-049-fixes.md` |
| Plan (правится) | `docs/plans/support-chat-three-parts.md` |
| Laws | `docs/constitution/project-documentation.md` |
| Laws | `docs/constitution/verifiability.md` |
| Laws | `docs/constitution/work-conduct.md` |

## Что считается готовым

- В `docs/plans/` нет путей к записям архива RT-3959, RT-3962, RT-3964, RT-3977, RT-4096.
- Строка RT-4140 в плане трёх частей говорит «влита» (попутно: ветка первой трогает `docs/plans/` после слияния RT-4140).
- Шаблон сдачи, шаг 9 цикла и навык записи архива ставят `check-doc-paths` после `archive-prune --apply` и велят заменить ссылку словами в коммите чистки.
- Правило витрины, его привязка и холодная часть называют проверку эталонов шага, признак по `affected-stories` и сверку затронутых историй в конце этапа.
- План, который называет `.stories.ts`, загружает правило `rt-tools-storybook`.

## Этапы

### 1. Планы

- **Steps:**
    1. Ссылки планов на записи архива заменены словами
       Check: `grep -rqE 'docs/archive/RT-(3959|3962|3964|3977|4096)' docs/plans` → exit 1
    2. Строка RT-4140 в плане трёх частей говорит «влита»
       Check: `grep -cE '^\| 4 +\| RT-4140 .*\| влита +\|$' docs/plans/support-chat-three-parts.md` → = 1
- **Readiness sign:** проверка адресов зелёная.
- **Verified by:** `node tools/check-doc-paths.mjs` — «no divergences».

### 2. Правила

- **Steps:**
    1. Шаблон сдачи ставит проверку адресов после чистки архива
       Check: `awk '/archive-prune.mjs --apply/{a=NR} /node tools\/check-doc-paths.mjs   # after the pruning/{if(a&&NR>a){print "after";exit}}' .claude/skills/task-delivery-loop-ship/SKILL.md` → `after`
    2. Шаблон сдачи и шаг 9 цикла велят заменить ссылку словами в коммите чистки
       Check: `set -o pipefail; grep -l "in the pruning's own commit" .claude/skills/task-delivery-loop-ship/SKILL.md .claude/skills/task-delivery-loop/pitfalls.md .claude/skills/archive-record/SKILL.md | wc -l | tr -d ' '` → = 3
    3. Навык записи архива ставит проверку адресов после чистки
       Check: `grep -c 'node tools/check-doc-paths.mjs          # after --apply' .claude/skills/archive-record/SKILL.md` → = 1
    4. Правило витрины, привязка и холодная часть называют эталоны шага
       Check: `set -o pipefail; grep -l 'A story step checks its references' .claude/skills/rt-tools-storybook/SKILL.md .claude/skills/rt-tools-storybook/implementation.md .claude/skills/rt-tools-storybook/pitfalls.md | wc -l | tr -d ' '` → = 3
    5. Правило витрины называет признак по `affected-stories` и сверку этапа
       Check: `grep -q 'affected-stories.mjs --base' .claude/skills/rt-tools-storybook/SKILL.md && grep -c 'visual-gate.mjs ui-kit-v2 --affected' .claude/skills/rt-tools-storybook/SKILL.md` → = 1
    6. План с историями загружает правило витрины
       Check: `grep -cF "grep -qF '.stories.ts'" .claude/rt-kit/gate-map.sh` → = 1
    7. Сценарии карты правил проверяют ветку историй по тексту правки, по плану на диске и отказ для хода работы
       Check: `set -o pipefail; bash tools/tests/gate-map-loop.test.sh 2>&1 | tail -1` → `gate-map-loop: 178 ok, 0 failures`
- **Readiness sign:** проверки текстов и хуков зелёные.
- **Verified by:** `node tools/check-specs.mjs && node tools/check-file-size.mjs && node tools/check-doc-paths.mjs && bash tools/tests/gate-map-loop.test.sh` — код 0.

## Чего эта работа не делает

- Пакет правил и отказ бинарника: `projects/agent-kit/src/lib/commands.ts:889` уже печатает «кладёт его `agent-kit:sync`» при любом отказе бинарника, несовпадение версий включительно.
- Проверку пакета, которая краснеет на ссылку в архив, пока запись жива (`checks/check-doc-paths.mjs` или `checks/archive-prune.mjs`, предложение 4 в `docs/plans/tree-profile-findings.md`): правка пакета и его выпуск — отдельная задача, заводится в этой работе.
- Первый эталон новой истории и команды `visual-gate` в холодных частях — задача RT-3929; эта ветка сливается первой, RT-3929 берёт её текст.
- Строка назначения копии и выпуск темы страниц входа — отдельные шаги.
