# План

**Task:** RT-4092 · **Branch:** RT-4092-plan-checks-say-how
**Описание фичи:** не нужно — задача правит проверки пакета правил и их сценарии; приложения и кит не меняются
**Behaviour:** changes
**Причина:** проверки плана отказывают, не называя, как пройти, и судят ветку стопки против ветки эпика; находки об этом лежат текстом, который исполнитель может не прочесть (`docs/plans/ci-reuse-runner-work-findings.md`, находки #4, #7–#11, #15) — слово владельца «мы должны полагаться в основном на скрипты и линтеры»

## Points

- **A:** в задачах RT-4075…RT-4077 отказы проверок плана стоили повторов: строка причины отказана без
  указания, где стоит источник; чтение роли с `cd … &&` не засчитано дважды; роль читала каталоги, которые
  проверка не судит, и дала лишний круг; ветка стопки требовала строк «Файл добавлен» за соседнюю ветку;
  проверка шага с `grep -r` задела соседние копии; проверка шага с новым флагом запустила старый скрипт.
- **This task reaches:** каждый из этих промахов ловит проверка в момент промаха, и её отказ называет, как
  пройти; там, где промах был ложным отказом, проверка больше не отказывает.
- **Sign:** восемь новых сценариев SC-AK-2535…SC-AK-2542 зелёные на ветке и красные на коде эпика до задачи;
  видят исполнитель и роли.
- **Milestone G of the epic:** из 17 находок 13 закрыты проверкой со сценарием; эта задача закрывает 7.
- **Metric:** повторы plan-red и окна плана из-за этих отказов на задачу — было 2 (RT-4077: два отказа
  plan-red из-за `cd`), цель 0; судит `node tools/plan-window-count.mjs` по задачам после эпика.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/plan-claims.mjs:recursesTree` — находит проверку шага с `grep -r` по корню дерева или по `.claude`; `projects/agent-kit/assets/checks/plan-claims.mjs:unknownFlags` — находит флаг проверки шага, которого нет в тексте её скрипта на коммите плана; `projects/agent-kit/assets/checks/plan-drift.mjs:SERVICE` — один список служебных каталогов для вердикта и для чтения роли; `projects/agent-kit/assets/checks/plan-drift.mjs:baseOf` — база ветки, среди кандидатов ближайшая удалённая ветка под HEAD; `projects/agent-kit/assets/checks/plan-proof.mjs:canonical` вызовы не меняются — голый вызов или вызов после одного `cd <абсолютный путь> &&`; `projects/agent-kit/assets/checks/plan-proof.mjs:promptFor`, `projects/agent-kit/assets/checks/flow-decision.mjs:causeProblem` вызовы не меняются, `projects/agent-kit/assets/checks/plan-handed.mjs:handedFault` вызовы не меняются — тексты отказов называют, как пройти |
| Dependencies | новых импортов нет; `plan-claims.mjs:claimsOf` читает текст скрипта своим git на коммите плана и подаёт его строке таблицы аргументом; строки таблицы не читают диск; `plan-drift.mjs` берёт удалённые ветки из того же git, сети не зовёт |
| Coupling | `projects/agent-kit/assets/checks/plan-claims.mjs` исходящие 3 → 3; `projects/agent-kit/assets/checks/plan-drift.mjs` исходящие 0 → 0; `projects/agent-kit/assets/checks/plan-proof.mjs` исходящие 0 → 0; `projects/agent-kit/assets/checks/flow-decision.mjs` исходящие 1 → 1; `projects/agent-kit/assets/checks/plan-handed.mjs` исходящие 0 → 0; циклов нет; импортов мимо входа нет |
| Patterns | Таблица строк — `projects/agent-kit/assets/checks/plan-claims.mjs:ROWS`, два новых заявления — две новые строки, ни одна прежняя ветка не правится; отброшено: отдельная проверка рядом с `claimsFault`. Dependency Inversion — `projects/agent-kit/assets/checks/plan-claims.mjs:claimsOf`, строка получает текст скрипта аргументом и проверяется без файла; отброшено: чтение файла в самой строке |
| Terms | новых слов нет: «проверка шага», «отказ», «база ветки» и «служебный каталог» уже стоят в спеках `docs/specs/agent-kit/turn-guards/plan-read/` |
| Input | из плана задачи и записей ролей: проверка шага `grep -rn x .claude`, `grep -r x .` и `grep -r x` без пути — отказаны, `grep -r x tools` и `git grep x` — проходят; `node tools/a.mjs --new` при скрипте без `--new` — отказана, `--old` в тексте скрипта и скрипт, которого нет на коммите плана, — проходят; вызов роли `cd /abs && node tools/task-flow-script.mjs plan-read f --part 2` засчитан, `cd rel && …` и `cd /abs && … | head` — нет; файлы `docs/plans/` и `.claude/rt-kit/assignments.md` в чтении роли не стоят; ветка стопки судится против родительской ветки. новые: SC-AK-2535…SC-AK-2542; `projects/agent-kit/tests/plan-claims-steps.test.sh`, `projects/agent-kit/tests/plan-drift-base.test.sh`, `projects/agent-kit/tests/plan-proof-cd.test.sh`, `projects/agent-kit/tests/flow-decision.test.sh`, `projects/agent-kit/tests/plan-handed.test.sh` |
| Bounds | форма строки причины, маркеры `PLAN-SHA256` и `PLAN-REVIEW`, вердикт `plan-drift` на ветке без стопки не меняются; сети нет; копии в `tools/` и `.claude/` не правятся руками — только раскладкой |
| Priority | ложный отказ дороже пропуска: где текст не даёт ответа — скрипта нет на коммите плана, путь `grep` не назван явно ниже корня — проверка молчит; простота над полнотой разбора команды |
| Budget | `projects/agent-kit/assets/checks/plan-claims.mjs` плюс 45; `projects/agent-kit/assets/checks/plan-drift.mjs` плюс 15; `projects/agent-kit/assets/checks/plan-proof.mjs` плюс 6; `projects/agent-kit/assets/checks/flow-decision.mjs` плюс 2; `projects/agent-kit/assets/checks/plan-handed.mjs` плюс 2; новых файлов кода: 0; новых зависимостей: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Заявления плана (правится) | `projects/agent-kit/assets/checks/plan-claims.mjs` |
| Ветка против плана (правится) | `projects/agent-kit/assets/checks/plan-drift.mjs` |
| Гейт плана (правится) | `projects/agent-kit/assets/checks/plan-proof.mjs` |
| Строка причины (правится) | `projects/agent-kit/assets/checks/flow-decision.mjs` |
| План файлом (правится) | `projects/agent-kit/assets/checks/plan-handed.mjs` |
| Сценарии пакета (правится) | `projects/agent-kit/tests/plan-claims-steps.test.sh`, `projects/agent-kit/tests/plan-drift-base.test.sh`, `projects/agent-kit/tests/plan-proof-cd.test.sh`, `projects/agent-kit/tests/flow-decision.test.sh`, `projects/agent-kit/tests/plan-handed.test.sh` |
| Спеки сценариев (правится) | `docs/specs/agent-kit/turn-guards/plan-read/` |
| Разложенные копии (правится раскладкой) | `tools/plan-claims.mjs`, `tools/plan-drift.mjs`, `tools/plan-proof.mjs`, `tools/flow-decision.mjs`, `tools/plan-handed.mjs` |
| Находки | `docs/plans/ci-reuse-runner-work-findings.md` |

## What counts as done

- Все шаги совпали по `step N.M`.
- Восемь сценариев SC-AK-2535…SC-AK-2542 стоят в спеках и в наборах, наборы зелёные.
- Живая проверка: каждый новый сценарий красный на коде ветки эпика — наборы запущены против старых проверок.
- `pnpm run agent-kit:check` зелёный после раскладки.

## Stages

### 1. Отказы окна плана говорят, как пройти

- **Steps:**
    1. Отказ строки причины называет, что источник стоит после первого « — »
       Check: `set -o pipefail; grep -q 'after the first «' projects/agent-kit/assets/checks/flow-decision.mjs && bash projects/agent-kit/tests/flow-decision.test.sh | tail -1` → /: 1(6[5-9]|[7-9][0-9]) ok, 0 провалов$/
    2. Подсказка чтения плана велит отдельный голый вызов на каждую часть, а чтение после одного `cd` на абсолютный путь засчитано
       Check: `set -o pipefail; grep -q 'a call of its own' projects/agent-kit/assets/checks/plan-proof.mjs && bash projects/agent-kit/tests/plan-proof-cd.test.sh | tail -1` → /: [4-9] ok, 0 провалов$/
    3. Прежний гейт плана не сломан
       Check: `set -o pipefail; bash projects/agent-kit/tests/plan-proof.test.sh | tail -1` → /: 11[7-9] ok, 0 провалов$/
    4. Отказ «план не отдан файлом» называет, что файл кладёт сама проверка
       Check: `set -o pipefail; grep -q 'laid out by this check' projects/agent-kit/assets/checks/plan-handed.mjs && bash projects/agent-kit/tests/plan-handed.test.sh | tail -1` → /: (2[3-9]|[3-9][0-9]) ok, 0 провалов$/
- **Readiness sign:** каждый отказ окна плана называет место и форму, которая проходит.
- **Verified by:** проверки шагов.

### 2. Ветка против плана: чтение роли и база стопки

- **Steps:**
    1. Чтение роли прячет те же служебные каталоги, которые вердикт не судит, а ветка стопки судится против родительской
       Check: `set -o pipefail; bash projects/agent-kit/tests/plan-drift-base.test.sh | tail -1` → /: [4-9] ok, 0 провалов$/
    2. Прежний вердикт ветки не сломан
       Check: `set -o pipefail; bash projects/agent-kit/tests/plan-drift.test.sh | tail -1` → /: (9[3-9]|1[0-9][0-9]) ok, 0 провалов$/
- **Readiness sign:** ветка стопки не требует строк за файлы родительской ветки; роль не видит `docs/plans/`.
- **Verified by:** проверки шагов.

### 3. Линтер проверок шагов плана

- **Steps:**
    1. Проверка шага с `grep -r` по корню или по `.claude` и с флагом, которого нет в скрипте, — ошибка плана
       Check: `set -o pipefail; bash projects/agent-kit/tests/plan-claims-steps.test.sh | tail -1` → /: ([8-9]|[1-9][0-9]) ok, 0 провалов$/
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
- Находки #1–#3, #5, #16, #17 — задача RT-4093; находки дерева #6, #12–#14 — задача RT-4094.
- Выпуск пакета правил — после слияния эпика в главную.
