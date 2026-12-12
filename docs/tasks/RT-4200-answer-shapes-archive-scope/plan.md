# Plan

**Task:** RT-4200 · **Branch:** RT-4200-answer-shapes-archive-scope
**Behaviour:** unchanged — правятся только тексты двух правил, код приложений и пакетов не трогается; слово владельца «внеси обе правки правил»
**Причина:** правила не требуют от автора плана перечислять формы полученного ответа и не называют область коммитов архива, поэтому формы находили читатели плана по кругу на каждую, а область угадывалась — слово владельца «внеси обе правки правил» по разбору RT-4195

## Points

- **A:** план RT-4195 читали три раза, формы ответа (`{}` против страницы прокси, второй читатель,
  массив, `null`) находили роли; коммит чистки архива с `rt:archive` отклонён проверкой коммитов.
- **This task reaches:** правило плана велит автору назвать все формы ответа и всех читателей до чтения
  ролями; правило записи архива называет область коммитов закрытия.
- **Sign:** в этом дереве обе статьи стоят в разложенных правилах, `agent-kit:check` зелёный в наборе
  перед отправкой. Другим деревьям статья приходит с выпуском пакета — отдельный шаг владельца. Метрику
  читает запись архива следующей задачи, что меняет чтение ответа: число кругов чтения плана.
- **Milestone G of the epic:** нет: работа вне эпика.
- **Metric:** число кругов чтения плана до одобрения у задач, что меняют чтение ответа — было 3 (RT-4195), вниз, цель 1; отказы проверки коммитов на коммитах закрытия задачи — был 1 (RT-4195), вниз, цель 0.

## Decision

Решения нет: правятся только тексты правил, ни одного файла кода, функции или набора тестов.

## Task footprint

| What              | Where |
| ----------------- | ----- |
| Laws              | `docs/constitution/work-conduct.md` |
| Rules (правится)  | `projects/agent-kit/assets/rules/task-flow-plan.md`, `projects/agent-kit/assets/pitfalls/task-flow-plan.md`, `projects/agent-kit/assets/pitfalls/task-flow.2.md`, `.claude/skills/task-flow-plan/implementation.md`, `.claude/skills/archive-record/SKILL.md`, `.claude/skills/task-flow-plan/SKILL.md`, `.claude/skills/task-flow-plan/pitfalls.md`, `.claude/skills/task-flow/pitfalls-2.md` |

Последние три — разложенные копии: их пишет `pnpm run agent-kit:sync`, руками они не правятся. Полная
копия статьи в `task-flow.2.md` стоит в 237 символах от предела веса разложенного файла: статья
короткая, одна строка довода; не войдёт — довод сжимается, предел не трогается.

## What counts as done

- В правиле пакета `task-flow-plan` статья: план, который меняет чтение полученного ответа, называет
  каждую форму ответа по контракту и каждого его читателя; companion дерева её привязывает; полная копия
  с доводом стоит в холодной части `task-flow` (`task-flow.2.md`); холодная часть `task-flow-plan` несёт
  случай RT-4195.
- В навыке `archive-record` абзац: коммит разбора папки берёт область правки задачи, коммит чистки
  архива — `rt:agent-kit`.
- Пакет разложен в дерево, размер текстов в пределах.

## Stages

### 1. Две статьи правил

- **Steps:**
    1. Статья о формах ответа в разделе статей правила пакета `task-flow-plan` и её привязка в companion
       Check: `set -o pipefail; grep -q "^- \*\*A plan that changes how an answer is read names every shape the contract allows" .claude/skills/task-flow-plan/implementation.md && awk '/^## How the law applies here/{f=1;next} /^## /{f=0} f' projects/agent-kit/assets/rules/task-flow-plan.md | grep -c "^- \*\*A plan that changes how an answer is read names every shape the contract allows"` → >= 1
    2. Полная копия статьи в холодной части `task-flow` и случай RT-4195 в холодной части `task-flow-plan`
       Check: `set -o pipefail; awk '/^## Pitfalls/{f=1;next} /^## /{f=0} f' projects/agent-kit/assets/pitfalls/task-flow-plan.md | grep -q "^- \*\*The shapes of an answer are listed" && awk '/^## The articles whole/{f=1;next} /^## /{f=0} f' projects/agent-kit/assets/pitfalls/task-flow.2.md | grep -c "^- \*\*A plan that changes how an answer is read names every shape the contract allows"` → >= 1
    3. Абзац об области коммитов закрытия в разделе команды записи `archive-record`
       Check: `set -o pipefail; awk '/^## The record is built, not written/{f=1;next} /^## /{f=0} f' .claude/skills/archive-record/SKILL.md | grep -c "pruning commit carries"` → >= 1
    4. Пакет разложен в дерево `pnpm run agent-kit:sync`, размер текстов в пределах
       Check: `node tools/check-file-size.mjs > /dev/null && grep -q "The shapes of an answer are listed" .claude/skills/task-flow-plan/pitfalls.md && grep -q "every shape the contract allows" .claude/skills/task-flow/pitfalls-2.md && grep -c "every shape the contract allows" .claude/skills/task-flow-plan/SKILL.md` → >= 1
- **Readiness sign:** обе статьи в разложенных правилах, проверка размера зелёная.
- **Verified by:** `pnpm run agent-kit:check` — в наборе перед отправкой.

## What this work does not do

- Выпуск пакета правил: не просили, отсюда не запускается.
- Закон `work-conduct` не правится: статья ложится под его действующую статью о договорённости.
