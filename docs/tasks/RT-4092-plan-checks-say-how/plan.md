# План

**Task:** RT-4092 · **Branch:** RT-4092-plan-checks-say-how
**Описание фичи:** не нужно — задача правит проверки пакета правил и их сценарии; приложения и кит не меняются
**Behaviour:** changes
**Причина:** проверки плана отказывают, не называя, как пройти, и судят ветку стопки против ветки эпика; находки об этом лежат текстом, который исполнитель может не прочесть (`docs/plans/ci-reuse-runner-work-findings.md`, находки #4, #7–#11, #15 по таблице разбора) — слово владельца «мы должны полагаться в основном на скрипты и линтеры»

## Points

- **A:** в задачах RT-4075…RT-4077 отказы проверок плана стоили повторов: строка причины отказана без
  указания, где стоит источник; чтение роли с `cd … &&` не засчитано дважды; запись копии плана для владельца
  в `.claude/handoff/` отказана как правка плана задачи, без слова о том, что файл кладёт окно плана; роль
  читала каталоги, которые проверка не судит, и дала лишний круг; ветка стопки требовала строк за файлы
  соседней ветки; проверка шага с `grep -r` задела соседние копии; проверка шага с новым флагом запустила
  старый скрипт. Самая длинная серия отказов `plan-drift-stop` за 09.12 — 3.
- **This task reaches:** каждый из этих промахов ловит проверка в момент промаха и называет форму, которая
  проходит; где промах был ложным отказом, проверка больше не отказывает.
- **Sign:** восемь новых сценариев SC-AK-2535…SC-AK-2542 зелёные на ветке; живая проверка — те же наборы
  против проверок ветки эпика дают провалы, вывод записан в ходе работы и в PR. Видят исполнитель и роли.
- **Milestone G of the epic:** из 17 находок 13 закрыты проверкой со сценарием; эта задача закрывает 7
  (номера — таблица разбора `docs/tasks/RT-4092-plan-checks-say-how/grill.md`).
- **Metric:** самая длинная серия отказов `plan-drift-stop` на задачу — было 3 (RT-4075…RT-4077,
  `node tools/plan-window-count.mjs --since 2026-12-09 --until 2026-12-10`), цель не больше 1 на RT-4093 и
  RT-4094; судит та же команда по дням их работы.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/plan-proof.mjs:bareCall` — команда роли без одного ведущего `cd <абсолютный путь> &&`, или null для любой другой формы `cd`; `projects/agent-kit/assets/checks/plan-proof.mjs:canonical` вызовы не меняются — судит команду после `bareCall`; `projects/agent-kit/assets/checks/plan-proof.mjs:promptFor` — подсказка велит отдельный голый вызов на часть; `projects/agent-kit/assets/checks/plan-drift.mjs:diffProofFault` вызовы не меняются — чтение диффа ролью судит команду после `bareCall`; `projects/agent-kit/assets/checks/plan-drift.mjs:SERVICE` — один список служебных каталогов для вердикта и для чтения роли; `projects/agent-kit/assets/checks/plan-drift.mjs:baseOf` — кандидаты в базу: главная, ветки эпиков и ветки задач того же эпика на сервере, кроме своей; выбор прежний — меньше всего коммитов до HEAD; `projects/agent-kit/assets/checks/flow-decision.mjs:causeProblem` вызовы не меняются — отказ говорит, что причина стоит до первого « — », источник после; `projects/agent-kit/assets/checks/flow-guard.mjs:shellGuards` — первая строка ловит запись копии плана для владельца, файла с именем plan-<12 знаков отпечатка>.md в любом каталоге; `projects/agent-kit/assets/checks/flow-guard.mjs:judgeCall` вызовы не меняются — та же причина для Write и Edit этого файла; `projects/agent-kit/rust/src/guard_shell.rs:guards` и `projects/agent-kit/rust/src/guard_rules.rs:judge_call` — те же две правки в бинарнике кита; `projects/agent-kit/assets/checks/plan-claims.mjs:recursesTree` — проверка шага с рекурсивным `grep` или `rg --no-ignore` по корню дерева или по `.claude`; `projects/agent-kit/assets/checks/plan-claims.mjs:unknownFlags` — флаг проверки шага, которого нет ни в одном файле кода дерева на коммите плана и перед которым та же проверка не ищет его в тексте скрипта |
| Dependencies | `plan-drift.mjs` импортирует `bareCall` из `plan-proof.mjs` — одно решение о форме вызова роли на две проверки; `plan-claims.mjs:claimsOf` ищет флаги своим git на коммите плана и подаёт строке таблицы ответ аргументом; строки таблицы диск не читают; сети нет |
| Coupling | `projects/agent-kit/assets/checks/plan-drift.mjs` исходящие 0 → 1; `projects/agent-kit/assets/checks/plan-proof.mjs` исходящие 0 → 0; `projects/agent-kit/assets/checks/plan-claims.mjs` исходящие 3 → 3; `projects/agent-kit/assets/checks/flow-decision.mjs` исходящие 1 → 1; `projects/agent-kit/assets/checks/flow-guard.mjs` исходящие 4 → 4; циклов нет; импортов мимо входа нет |
| Patterns | Таблица строк — `projects/agent-kit/assets/checks/plan-claims.mjs:ROWS`, два новых заявления — две новые строки; отброшено: отдельная проверка рядом с `claimsFault`. Dependency Inversion — `projects/agent-kit/assets/checks/plan-claims.mjs:claimsOf`, строка получает найденные флаги аргументом и проверяется без git; отброшено: git в самой строке. Таблица строк — `projects/agent-kit/assets/checks/flow-guard.mjs:shellGuards`, новый файл — новая строка; отброшено: условие в `judgeShell` |
| Terms | новых слов нет: «проверка шага», «отказ», «база ветки», «служебный каталог» стоят в спеках `docs/specs/agent-kit/turn-guards/plan-read/` |
| Input | из плана задачи, записей ролей и вызовов исполнителя. `grep`: `-r`, `-R`, `--recursive`, `--dereference-recursive` по `.`, `./`, `$PWD`, `"$PWD"`, `$(pwd)`, без пути, по `.claude`, `.claude/`, `./.claude`, по нескольким путям, один из которых такой, и внутри `bash -c` — отказаны; `rg` по ним же — только с `--no-ignore` или `-uu`; `grep -r x tools`, `git grep x`, путь из переменной — проходят. Флаги: `node tools/a.mjs --new` и `pnpm run a -- --new`, `npm run a -- --new` при `--new`, которого нет ни в одном `.mjs`, `.js`, `.ts`, `.sh` дерева, — отказаны, отказ называет форму `grep -q -- '--new' tools/a.mjs && node tools/a.mjs --new`, и она проходит: до кода она красная, старый скрипт не запускается; `--new=1` судится как `--new`; флаги node до скрипта (`--test`, `--import`) не судятся; флаг, который читает модуль, а не сам скрипт, проходит. Вызов роли: `cd /abs && node …task-flow-script.mjs plan-read f --part 2` и то же с `plan-diff-read` — засчитаны; `cd rel && …`, `cd ~/x && …`, `cd "$X" && …`, `cd /a; node …`, `cd /a && cd b && …`, `cd /a && VAR=1 node …`, `cd /a && … | head` — нет, отказ называет голую форму. Запись файла plan-<12 знаков отпечатка>.md через shell, Write или Edit в любом каталоге — отказана с указанием открыть окно плана; передача `<ветка>.md` и файл `plan-x.md` с другим именем — по-прежнему. Чтение роли без `docs/plans/` и `.claude/rt-kit/assignments.md`. База: ветка стопки — родительская ветка; своя копия на сервере не база; ветка от главной после её ухода вперёд — главная; родитель с правками после ответвления — родитель; при равном счёте побеждает главная, затем ветка эпика, затем ветка задачи. новые: SC-AK-2535…SC-AK-2542; `projects/agent-kit/tests/plan-claims-steps.test.sh`, `projects/agent-kit/tests/plan-drift-base.test.sh`, `projects/agent-kit/tests/plan-proof-cd.test.sh`, `projects/agent-kit/tests/flow-step-guard-handoff.test.sh`, `projects/agent-kit/tests/flow-decision.test.sh` |
| Bounds | форма строки причины, маркеры `PLAN-SHA256`, `PLAN-REVIEW`, `PLAN-DIFF`, вердикт `plan-drift` на ветке без стопки и запись `.claude/handoff/<ветка>.md` не меняются; JS и Rust судят одинаково; сети нет; копии в `tools/` и `.claude/` правит только раскладка |
| Priority | ложный отказ дороже пропуска: отказ только на явной форме из строки Input; путь из переменной, `find … | xargs grep`, флаг, который есть хоть в одном файле кода, — молчание; простота над полнотой разбора команды |
| Budget | `projects/agent-kit/assets/checks/plan-claims.mjs` плюс 60; `projects/agent-kit/assets/checks/plan-drift.mjs` плюс 15; `projects/agent-kit/assets/checks/plan-proof.mjs` плюс 8; `projects/agent-kit/assets/checks/flow-decision.mjs` плюс 2; `projects/agent-kit/assets/checks/flow-guard.mjs` до 497 строк — файл сокращается: две новые строки, две строки комментария сливаются с соседними, `check-file-size` считает 498 из 500; `projects/agent-kit/rust/src/guard_shell.rs` плюс 2; `projects/agent-kit/rust/src/guard_rules.rs` плюс 2; новых файлов кода: 0; новых зависимостей: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Заявления плана (правится) | `projects/agent-kit/assets/checks/plan-claims.mjs` |
| Ветка против плана (правится) | `projects/agent-kit/assets/checks/plan-drift.mjs` |
| Гейт плана (правится) | `projects/agent-kit/assets/checks/plan-proof.mjs` |
| Строка причины (правится) | `projects/agent-kit/assets/checks/flow-decision.mjs` |
| Страж хода работы (правится) | `projects/agent-kit/assets/checks/flow-guard.mjs`, `projects/agent-kit/rust/src/guard_shell.rs`, `projects/agent-kit/rust/src/guard_rules.rs` |
| Сценарии (правится) | `projects/agent-kit/tests/plan-claims-steps.test.sh`, `projects/agent-kit/tests/plan-drift-base.test.sh`, `projects/agent-kit/tests/plan-proof-cd.test.sh`, `projects/agent-kit/tests/flow-step-guard-handoff.test.sh`, `projects/agent-kit/tests/flow-decision.test.sh`, `projects/agent-kit/rust/src/guard_shell_tests.rs`, `projects/agent-kit/rust/src/guard_rules_tests.rs` |
| Спеки сценариев (правится) | `docs/specs/agent-kit/turn-guards/plan-read/` |
| Разложенные копии (правится раскладкой) | `tools/plan-claims.mjs`, `tools/plan-drift.mjs`, `tools/plan-proof.mjs`, `tools/flow-decision.mjs`, `tools/flow-guard.mjs`, `.claude/rt-kit/bin/rt-kit` |
| Находки | `docs/plans/ci-reuse-runner-work-findings.md` |

## What counts as done

- Все шаги совпали по `step N.M`.
- Восемь сценариев SC-AK-2535…SC-AK-2542 стоят в спеках и в наборах, наборы зелёные.
- Живая проверка: новые наборы против проверок ветки эпика дают провалы; вывод записан в ходе работы и в PR.
- `pnpm run agent-kit:check` зелёный после раскладки.

## Stages

### 1. Отказы окна плана и записи его копии говорят, как пройти

- **Steps:**
    1. Отказ строки причины называет место причины и источника
       Check: `set -o pipefail; grep -q 'SC-AK-2535' projects/agent-kit/tests/flow-decision.test.sh && grep -q 'after the first' projects/agent-kit/tests/flow-decision.test.sh && bash projects/agent-kit/tests/flow-decision.test.sh | tail -1` → /: 1(6[5-9]|[7-9][0-9]) ok, 0 провалов$/
    2. Чтение плана и диффа после одного `cd` на абсолютный путь засчитано, другие формы `cd` отказаны с голой формой, подсказка велит вызов на часть
       Check: `set -o pipefail; grep -q 'SC-AK-2536' projects/agent-kit/tests/plan-proof-cd.test.sh && grep -q 'SC-AK-2537' projects/agent-kit/tests/plan-proof-cd.test.sh && bash projects/agent-kit/tests/plan-proof-cd.test.sh | tail -1` → /: ([8-9]|[1-9][0-9]) ok, 0 провалов$/
    3. Прежний гейт плана не сломан
       Check: `set -o pipefail; bash projects/agent-kit/tests/plan-proof.test.sh | tail -1` → /: 11[7-9] ok, 0 провалов$/
    4. Запись копии плана для владельца отказана с указанием открыть окно плана — в JS и в бинарнике
       Check: `set -o pipefail; grep -q 'SC-AK-2538' projects/agent-kit/tests/flow-step-guard-handoff.test.sh && bash projects/agent-kit/tests/flow-step-guard-handoff.test.sh | tail -1` → /: ([4-9]|[1-9][0-9]) ok, 0 провалов$/
    5. Сценарии бинарника стража зелёные, прежний страж не сломан
       Check: `set -o pipefail; grep -q 'fn plan_copy_' projects/agent-kit/rust/src/guard_shell_tests.rs && grep -q 'fn plan_copy_' projects/agent-kit/rust/src/guard_rules_tests.rs && ~/.cargo/bin/cargo test -q --manifest-path projects/agent-kit/rust/Cargo.toml guard_ 2>&1 | grep 'test result' | tail -1` → /ok\. (2[1-9]|[3-9][0-9]) passed; 0 failed/
- **Readiness sign:** каждый отказ окна плана и записи его копии называет форму, которая проходит.
- **Verified by:** проверки шагов.

### 2. Ветка против плана: чтение роли и база стопки

- **Steps:**
    1. Чтение роли прячет те же служебные каталоги, которые вердикт не судит, а ветка стопки судится против родительской
       Check: `set -o pipefail; grep -q 'SC-AK-2539' projects/agent-kit/tests/plan-drift-base.test.sh && grep -q 'SC-AK-2540' projects/agent-kit/tests/plan-drift-base.test.sh && bash projects/agent-kit/tests/plan-drift-base.test.sh | tail -1` → /: ([6-9]|[1-9][0-9]) ok, 0 провалов$/
    2. Прежний вердикт ветки не сломан
       Check: `set -o pipefail; bash projects/agent-kit/tests/plan-drift.test.sh | tail -1` → /: (9[3-9]|1[0-9][0-9]) ok, 0 провалов$/
- **Readiness sign:** ветка стопки не требует строк за файлы родительской ветки; ветка без стопки судится как прежде; роль не видит `docs/plans/`.
- **Verified by:** проверки шагов.

### 3. Линтер проверок шагов плана

- **Steps:**
    1. Проверка шага с рекурсивным поиском по корню или по `.claude` и с флагом, которого нет в коде дерева, — ошибка плана
       Check: `set -o pipefail; grep -q 'SC-AK-2541' projects/agent-kit/tests/plan-claims-steps.test.sh && grep -q 'SC-AK-2542' projects/agent-kit/tests/plan-claims-steps.test.sh && bash projects/agent-kit/tests/plan-claims-steps.test.sh | tail -1` → /: (1[2-9]|[2-9][0-9]) ok, 0 провалов$/
    2. Прежние заявления плана не сломаны
       Check: `set -o pipefail; bash projects/agent-kit/tests/plan-claims.test.sh | tail -1` → /: (8[4-9]|9[0-9]) ok, 0 провалов$/
- **Readiness sign:** план с такой проверкой шага не записывается, отказ называет форму, которая проходит.
- **Verified by:** проверки шагов.

### 4. Спеки и раскладка

- **Steps:**
    1. Восемь сценариев стоят в спеках
       Check: `set -o pipefail; git grep -hoE '### SC-AK-25(3[5-9]|4[0-2])' -- docs/specs/agent-kit | sort -u | wc -l` → = 8
    2. Копии разложены и аудит раскладки зелёный
       Check: `pnpm run agent-kit:check` → exit 0
- **Readiness sign:** спеки называют каждый новый сценарий, разложенные копии совпадают с пакетом.
- **Verified by:** проверки шагов.

## What this work does not do

- Тексты ролей о `cd` не правит: проверка принимает форму, текст не нужен.
- `find … | xargs grep` и путь `grep` из переменной не судит: по тексту команды не видно, куда идёт поиск.
- Находки #1–#3, #5, #16, #17 — задача RT-4093; находки дерева #6, #12–#14 — задача RT-4094.
- Выпуск пакета правил — после слияния эпика в главную.
