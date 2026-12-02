# Plan

**Task:** RT-3827 · **Branch:** RT-3827-engine-file-delete-merge
**Spec:** `docs/specs/agent-kit/turn-guards/flow-script/guard/spec.md`
**Behaviour:** changes

## Points

- **A:** в слиянии проверенной базы файл движка удалён базой и изменён своей стороной. Git оставляет его неслитым
  без блоков конфликта, выбрать сторону базы нечем, а проверка отказывает `git rm`. Слияние стоит, образец слияния
  про файлы движка молчит.
- **This task reaches:** пока идёт слияние проверенной базы, неслитый файл движка, который база удалила, снимается
  `git rm`; вне слияния и для слитых файлов отказ остаётся. Образец слияния называет ход для файлов движка.
- **Sign:** `bash projects/agent-kit/tests/flow-step-guard.test.sh` даёт ноль провалов, и в нём сценарий SC-AK-2079:
  `git rm` файла, удалённого базой, проходит; `git rm` того же файла вне слияния, файла, удалённого своей стороной, и
  `git rm -r` отказаны. `pnpm run -s agent-kit:check` зелёный.
- **Milestone G of the epic:** задачи эпика RT-3756 выпущены новой версией пакета. Эта задача даёт точку B для
  RT-3827; выпуск идёт после RT-3828 и входит в эпик, а не в эту задачу.
- **Metric:** нет: снимается тупик слияния, число таких тупиков по записям считает следующий разбор.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/flow-guard-run.mjs:reviewedMerge` — кроме неслитых путей отдаёт пути, которые удалила база: у них в индексе нет стадии слитой головы. `projects/agent-kit/assets/checks/flow-merge.mjs:removesDeleted` — решает, что каждый путь команды удалён базой в этом слиянии. `projects/agent-kit/assets/checks/flow-guard.mjs:judgeShell` — считает `git rm` без рекурсии и без `--cached` читающей командой, когда `removesDeleted` да. Образец `git-workflow-merge` — абзац о файлах движка. |
| Dependencies | `flow-guard.mjs` уже импортирует `flow-merge.mjs`; новая функция идёт тем же импортом. `flow-merge.mjs` ничего не читает с диска: слияние приходит из контекста. |
| Coupling | `projects/agent-kit/assets/checks/flow-guard.mjs` outgoing 2 → 2; `projects/agent-kit/assets/checks/flow-merge.mjs` incoming 1 → 1, outgoing 0 → 0; cycles none |
| Patterns | паттерна нет: одна чистая функция рядом с `choosesSide` и одно поле контекста. |
| Terms | Новых слов нет: «проверенная база», «неслитый путь» уже в описании проверки. |
| Input | Слияние проверенной базы: файл движка удалён базой и изменён своей стороной — `git rm` проходит, `git rm -q --` проходит; удалён своей стороной и изменён базой — отказ; `git rm -r`, `git rm --cached` — отказ; слитый путь — отказ; то же удаление без слияния — отказ; слияние непроверенной ветки — отказ. SC-AK-2079, `projects/agent-kit/tests/flow-step-guard.test.sh`. |
| Bounds | Выбор стороны блока и `--ours`/`--theirs` не меняются. Вне слияния отказ на удаление файла движка остаётся. Слияние непроверенной ветки разрешается по общему правилу. Сам `git merge` не судится. |
| Priority | Надёжность важнее краткости: проходит только удаление того, что удалила база. |
| Budget | `projects/agent-kit/assets/checks/flow-guard-run.mjs` плюс 8 строк; `projects/agent-kit/assets/checks/flow-merge.mjs` плюс 8; `projects/agent-kit/assets/checks/flow-guard.mjs` плюс 2; новых файлов кода: 0; новых файлов проверок: 0; новых зависимостей: 0. |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/flow-script/guard/` |
| Code (правится) | `projects/agent-kit/assets/checks/flow-guard-run.mjs`, `projects/agent-kit/assets/checks/flow-merge.mjs`, `projects/agent-kit/assets/checks/flow-guard.mjs` |
| Patterns (правится) | `projects/agent-kit/assets/patterns/git-workflow-merge.md` |
| Tests (правится) | `projects/agent-kit/tests/flow-step-guard.test.sh` |
| Release note (правится) | `projects/agent-kit/CHANGELOG.md` |
| Laid-out copies (правится) | `tools/`, `.claude/skills/git-workflow-merge/` |
| Epic plan (правится) | `docs/plans/intake-merge-engine.md` |

## What counts as done

- Пока идёт слияние проверенной базы, `git rm` неслитого файла движка, который база удалила, проходит.
- `git rm` того же файла вне слияния, файла, удалённого своей стороной, рекурсивное удаление и `--cached` отказаны.
- Образец слияния называет ход для файлов движка: сторона блока, `--ours`/`--theirs` и `git rm` файла, удалённого
  базой.

## Stages

### 1. Описание

- **Steps:**
    1. Записать сценарий удаления файла движка в слиянии
       Check: `grep -cE '^### SC-AK-2079 ' docs/specs/agent-kit/turn-guards/flow-script/guard/scenarios.md` → = 1
    2. Записать правило удаления в описание и привязку
       Check: `grep -c 'deleted by the base' docs/specs/agent-kit/turn-guards/flow-script/guard/spec.md` → >= 1
- **Readiness sign:** описание называет удаление файла, который удалила база, и его границы.
- **Verified by:** `grep -cE '^### SC-AK-2079 ' docs/specs/agent-kit/turn-guards/flow-script/guard/scenarios.md` — один сценарий.

### 2. Решение проверки

- **Steps:**
    1. Слияние отдаёт пути, которые удалила база
       Check: `grep -c 'deleted' projects/agent-kit/assets/checks/flow-guard-run.mjs` → >= 1
    2. Проверка пропускает `git rm` файла, удалённого базой
       Check: `set -o pipefail; grep -q 'removesDeleted' projects/agent-kit/assets/checks/flow-merge.mjs && grep -c 'removesDeleted' projects/agent-kit/assets/checks/flow-guard.mjs` → >= 2
- **Readiness sign:** решение пропускает ровно удаление, которое сделала база.
- **Verified by:** `bash projects/agent-kit/tests/flow-step-guard.test.sh | tail -1` — провалов нет.

### 3. Набор

- **Steps:**
    1. Сценарий SC-AK-2079 в наборе проверки движка
       Check: `set -o pipefail; grep -q 'SC-AK-2079' projects/agent-kit/tests/flow-step-guard.test.sh && bash projects/agent-kit/tests/flow-step-guard.test.sh | tail -1` → /, 0 провалов$/
- **Readiness sign:** набор гоняет удаление базой и своей стороной, рекурсию, `--cached`, слитый путь и путь вне слияния.
- **Verified by:** `bash projects/agent-kit/tests/flow-step-guard.test.sh` — провалов нет.

### 4. Образец, журнал и раскладка

- **Steps:**
    1. Образец слияния называет ход для файлов движка
       Check: `grep -c 'git rm' projects/agent-kit/assets/patterns/git-workflow-merge.md` → >= 1
    2. Заметка в журнале пакета
       Check: `set -o pipefail; awk '/^## \[Unreleased\]/{f=1;next} /^## \[/{f=0} f' projects/agent-kit/CHANGELOG.md | grep -c 'git rm'` → >= 1
    3. Разложить пакет и сверить копии, адреса и длину файлов
       Check: `grep -q 'git rm' .claude/skills/git-workflow-merge/SKILL.md && pnpm run -s agent-kit:check >/dev/null && node tools/check-doc-paths.mjs >/dev/null && node tools/check-specs.mjs >/dev/null && node tools/check-file-size.mjs >/dev/null` → exit 0
- **Readiness sign:** описание, образец, раскладка и адреса сходятся.
- **Verified by:** `pnpm run -s agent-kit:check` — код 0.

## What this work does not do

- Не пропускает удаление файла, который удалила своя сторона, и любое удаление вне слияния.
- Не меняет выбор стороны блока и не судит сам `git merge`.
- Не трогает правку движка из подпапки и команду git без имени файла — это эпик RT-3758.
