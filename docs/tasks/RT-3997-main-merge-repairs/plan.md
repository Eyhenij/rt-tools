# План

**Task:** RT-3997 · **Branch:** RT-3997-main-merge-repairs
**Описание фичи:** не нужно — починка проверки и номеров сценариев после слияния, правило уже записано в спеках `turn-guards/plan-read` и `turn-guards/plan-read/plan-drift`
**Behaviour:** changes
**Причина:** две задачи взяли одни номера сценариев параллельно, а `plan-drift` при отправке эпика судит влитую задачу по первому тексту её плана, а не по одобренному, — ветка эпика со свежим `main` не отправляется.

Владелец 06.12.2026 после PR #3996: «подтяни свежий мейн во все свои рабочие ветки». Слияние `origin/main` в
ветку эпика RT-3991 — коммит eb2936ab8, от него взята эта ветка. Починки идут здесь по правилу `git-workflow`.

## Points

- **A:** набор перед отправкой ветки эпика со свежим `main` красный: `check-specs` — 6 номеров SC-AK-2340…2345
  заняты дважды (RT-3960 и RT-3965); `plan-drift-call --push` — 4 файла RT-3960 «вне плана задачи», потому что
  `plan-drift.mjs:epicFault` читает план из коммита, который его добавил. Путь правила `git-workflow` — слияние
  `main` в ветку эпика, починки в ветке задачи от этой вершины — `plan-drift` тоже не пропускает: ветке задачи
  он отказывает по 31 файлу RT-3960 (база — `origin/main`, на сервере ветки эпика слияния нет), а слияние PR
  кнопкой принесёт в ветку эпика файлы `main` как файлы задачи.
- **This task reaches:** сценарии RT-3960 стоят под номерами SC-AK-2400…SC-AK-2405, номер выдан один раз;
  `plan-drift` на ветке эпика судит влитую задачу по последней версии её плана; файл, пришедший слиянием
  `main`, не считается файлом задачи — ни на ветке задачи, ни в слиянии кнопкой. PR в ветку эпика вливается
  кнопкой и приносит туда свежий `main` вместе с починками. Заодно снят источник ложных отказов `plan-drift` при
  каждом подтягивании `main` в ветку эпика и при отправке ветки эпика, задача которой правила план до одобрения.
- **Sign:** после слияния PR `git fetch -q && git merge-base --is-ancestor 06f4af67e
  origin/RT-3991-plan-approval-from-main` кончается кодом 0 — ветка эпика на сервере несёт `main` этого
  слияния; `git fetch -q origin RT-3991-plan-approval-from-main:RT-3991-plan-approval-from-main && node
  tools/task-flow-script.mjs plan-drift-call --branch RT-3991-plan-approval-from-main` печатает
  `"refuse":false`, `node tools/check-specs.mjs` на её вершине — код 0. До этого: `plan-drift-call --branch`
  по локальной ветке эпика печатает `"refuse":false` (сейчас — отказ по четырём файлам RT-3960) и
  `bash projects/agent-kit/tests/plan-drift.test.sh` — «0 провалов» со случаями SC-AK-2406…2409. Видят
  исполнитель и владелец.
- **Milestone G of the epic:** не двигает; снимает препятствие — без отправки ветки эпика веху G нечем мерить.
- **Metric:** красных проверок набора на ветке эпика после слияния `main`: 2 → 0.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/plan-drift.mjs:epicFault` — план влитой задачи берётся в последней версии на стороне задачи: коммит, который последним трогал `docs/tasks/<branch>/plan.md` на `parents[1]`, а если он снял папку — его родитель; так же, как уже берётся ход работы рядом. Там же файлы слияния задачи кнопкой сужаются до правленных на стороне задачи после последнего слияния `main` в ней. Слияние `main` — коммит первой родительской цепочки, второй родитель которого — предок главной ветки на сервере, а первый — предок вершины эпика до задачи: в слиянии кнопкой это его первый родитель (`${sha}^1`), на ветке задачи — ветка эпика на сервере. Под таким слиянием нет своих коммитов задачи; ветку эпика на сервере `epicFault` для этого не берёт — после кнопки её вершина и есть это слияние. `main`, влитый прямо в ветку задачи поверх её коммитов, этим словом не считается и судится по-старому. `projects/agent-kit/assets/checks/plan-drift.mjs:baseOf` — найденное слияние `main` становится базой ветки задачи, если оно ближе: ветка задачи от непосланного слияния судится от него. Правки внутри найденного слияния `main` (`mergeEdits`) судятся, как прежде на цепочке эпика: на ветке задачи — как правка внутри слияния ветки, в слиянии кнопкой — как правка внутри слияния эпика. Остальное в модуле не меняется. Перенумерация — заголовки и привязки SC-AK-2340…2345 в `docs/specs/agent-kit/turn-guards/plan-read/scenarios.md`, `docs/specs/agent-kit/turn-guards/plan-read/implementation.md`, `docs/specs/agent-kit/turn-guards/flow-script/guard/spec.md` и подписи случаев `projects/agent-kit/tests/plan-window-last.test.sh` получают SC-AK-2400…2405 по порядку, и запись архива `docs/archive/RT-3960-window-last-full-path.md` тоже — с признанием, что номера в ней выданы второй раз и прежние принадлежат RT-3965 (правило `archive-record`: запись правится вместе с признанием ошибки); шапка `projects/agent-kit/tests/plan-drift.test.sh` называет SC-AK-2406…2409. Спека `plan-drift` получает правило «файл, пришедший слиянием `main`, — не файл задачи» и слово «слияние `main`» в Terminology. Последняя версия плана на стороне задачи и есть одобренная: ветке задачи с кодом и планом, правленным после одобрения, `plan-drift.mjs:taskFault` отказывает на каждом конце хода и при отправке (`ctx.holds`), так что такой план до слияния не доходит. Планы эпика (`docs/plans/plan-approval-from-main.md`, `docs/plans/plan-approval-once-findings.md`) получили первым коммитом ветки слово владельца о вехе G «Оставить на задачу», строки RT-3960 и RT-3997 состава и разбор правил по RT-3960: в ветку эпика своих правок не коммитят |
| Dependencies | `plan-drift.mjs` новых импортов не берёт: как сейчас, он грузит динамически `task-flow/source/plan-text.mjs` и `task-flow/source/git.mjs`, а читают его `plan-claims.mjs` и `task-flow-script.mjs`. Новых связей нет |
| Coupling | `projects/agent-kit/assets/checks/plan-drift.mjs` исходящие 0 → 0; циклов нет |
| Patterns | паттерна нет: выбор коммита плана — одна строка, тот же приём уже стоит строкой ниже для хода работы; поиск слияния `main` — одна функция, которую зовут `baseOf` и `epicFault` |
| Terms | новое слово одно — «слияние `main`»: коммит, второй родитель которого — предок `origin/main`, а первый — предок вершины эпика до задачи (в слиянии кнопкой — его первого родителя, на ветке задачи — ветки эпика на сервере); встаёт в Terminology спеки `plan-drift` рядом со словами из `turn-guards/plan-read`. «Эпик» и «ход работы» стоят в глоссарии дерева словами Epic и Progress |
| Input | влитая задача, план которой правился после первого коммита, а папка снята до слияния, как у RT-3960 (d49647548): файл, добавленный правкой следа, не «вне плана» (SC-AK-2406); файл вне обеих версий плана — по-прежнему «вне плана»; файл, названный только первой версией и снятый последней, теперь «вне плана»; задача с одним коммитом плана — как прежде (SC-AK-2180). Ветка задачи от слияния `main`, которого нет в ветке эпика на сервере: файлы `main` и эпика не её, свой файл вне плана — отказ, правка файла одной стороны внутри слияния `main` — отказ (SC-AK-2407). Слияние кнопкой ветки задачи, несущей слияние `main`: файлы `main` не «вне плана задачи», свой файл вне плана — отказ, правка внутри слияния `main` — отказ (SC-AK-2408). Ветка задачи со своим коммитом вне плана, после которого `main` влит прямо в неё: это не слияние `main`, файл коммита — «вне плана» и на ветке, и в слиянии кнопкой, где `origin/<эпик>` в наборе стоит на самом слиянии кнопкой, как на сервере после него (SC-AK-2409). Набор `projects/agent-kit/tests/plan-drift.test.sh`. Сценарии RT-3960 сменяют номера, прежние остаются за RT-3965; 2406…2409 — случаи этой задачи. Номера свободны во всех ветках: 07.12 `git grep -E '^### SC-AK-240[0-9]'` по всем `refs/heads` и `refs/remotes/origin` не нашёл ни одного заголовка. `pnpm run spec:next-id` для выбора не годится: он отвечает SC-AK-90004, приняв за номер пример SC-AK-90003 из текста `plan-read/scenarios.md` в `origin/main` на 07.12 (в эту ветку он ещё не пришёл). Номера: новые: SC-AK-2400…SC-AK-2409 |
| Bounds | слова отказов `plan-drift`, порядок проверок эпика и судьба задач до первого коммита с хуком не меняются; меняется одно: файл, названный только первой версией плана влитой задачи, теперь вне плана. Спека `start-output` и номера RT-3965 не трогаются |
| Priority | надёжность важнее краткости: последний текст плана на стороне задачи — ближайшее к одобренному, что знает история, проверка судит по нему; файл `main` не судится планом задачи, свой файл задачи судится всегда |
| Budget | `projects/agent-kit/assets/checks/plan-drift.mjs` до 325; `projects/agent-kit/tests/plan-drift.test.sh` до 490; `projects/agent-kit/tests/plan-window-last.test.sh` до 240; новых файлов кода: 0; новых зависимостей: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/scenarios.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/implementation.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/flow-script/guard/spec.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/spec.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/implementation.md` |
| Archive (правится) | `docs/archive/RT-3960-window-last-full-path.md` |
| Plans (правится) | `docs/plans/plan-approval-from-main.md` |
| Plans (правится) | `docs/plans/plan-approval-once-findings.md` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-drift.mjs` |
| Tests (правится) | `projects/agent-kit/tests/plan-drift.test.sh` |
| Tests (правится) | `projects/agent-kit/tests/plan-window-last.test.sh` |
| Laid copies (правится) | `tools/plan-drift.mjs` |

Копию в `tools/` пишет `pnpm run agent-kit:sync`.

## What counts as done

- `node tools/check-specs.mjs` кончается кодом 0: в четырёх рабочих файлах RT-3960 номеров SC-AK-2340…2345
  нет, они остаются только у RT-3965; запись архива RT-3960 называет их одной строкой признания.
- `plan-drift` на ветке эпика берёт последнюю версию плана влитой задачи, а файлы слияния `main` не судит
  планом задачи; случаи SC-AK-2406…2409 в наборе; `plan-drift-call --branch RT-3991-plan-approval-from-main`
  печатает `"refuse":false`, `plan-drift-call` на ветке задачи не называет файлов RT-3960.
- `pnpm run agent-kit:check` проходит.
- После слияния PR кнопкой ветка эпика на сервере несёт `main` этого слияния:
  `git merge-base --is-ancestor 06f4af67e origin/RT-3991-plan-approval-from-main` — код 0, и
  `plan-drift-call --branch` по ней, подтянутой с сервера, — `"refuse":false`.

## Stages

### 1. Последняя версия плана и слияние main в plan-drift

- **Steps:**
    1. Ветка эпика судит влитую задачу по последней версии её плана
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-drift.test.sh 2>&1 | grep -cE 'ok +SC-AK-2406 '` → >= 2
    2. Файл, пришедший слиянием main, не файл задачи — на ветке задачи и в слиянии кнопкой
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-drift.test.sh 2>&1 | grep -cE 'ok +SC-AK-240[789] '` → >= 6
    3. Копия совпадает с пакетом, спека plan-drift называет правило
       Check: `pnpm run agent-kit:check >/dev/null 2>&1 && grep -cE '^### SC-AK-240[6-9] ' docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md` → = 4
    4. Локальная ветка эпика со слиянием main проходит plan-drift
       Check: `set -o pipefail; node tools/task-flow-script.mjs plan-drift-call --branch RT-3991-plan-approval-from-main | grep -c '"refuse":false'` → = 1
    5. Ветка задачи не судится по файлам эпика и main
       Check: `set -o pipefail; node tools/task-flow-script.mjs plan-drift-call --branch RT-3997-main-merge-repairs | grep -c '"refuse":false'` → = 1
- **Readiness sign:** случаи SC-AK-2406…2409 зелёные, `agent-kit:check` проходит, ветка эпика и ветка задачи
  проходят `plan-drift` вживую.
- **Verified by:** `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-drift.test.sh 2>&1 | grep -cE 'ok +SC-AK-2406 '` — число не меньше 2.

Этап идёт первым: пока `baseOf` не исправлен и не разложен в `tools/`, проверка конца хода отказывает ветке
задачи по файлам RT-3960. Внутри этапа 1 этот отказ стоит до раскладки (шаг 3); первым этапом он не тянется на
перенумерацию.

### 2. Номера сценариев RT-3960

- **Steps:**
    1. Сценарии RT-3960 в спеке и в наборе — SC-AK-2400…2405
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/plan-window-last.test.sh 2>&1 | grep -cE 'ok +SC-AK-240[0-5] '` → = 38
    2. Номера выданы один раз
       Check: `node tools/check-specs.mjs >/dev/null 2>&1 && ! grep -qE 'SC-AK-234[0-5]' docs/specs/agent-kit/turn-guards/plan-read/scenarios.md docs/specs/agent-kit/turn-guards/plan-read/implementation.md docs/specs/agent-kit/turn-guards/flow-script/guard/spec.md projects/agent-kit/tests/plan-window-last.test.sh && echo clean` → `clean`
- **Readiness sign:** `check-specs` без расхождений, в четырёх файлах RT-3960 старых номеров нет.
- **Verified by:** `node tools/check-specs.mjs >/dev/null 2>&1 && grep -cE '^### SC-AK-240[0-5] ' docs/specs/agent-kit/turn-guards/plan-read/scenarios.md` — число 6.

## What this work does not do

- Задачи эпика RT-3961, RT-3962, RT-3995 и находки разбора правил.
- Номера сценариев RT-3965 и его спека.
- Ветка `RT-3942-workcopy-plan-window`: задача этого эпика, но её ведёт своя сессия в копии
  `.claude/worktrees/RT-3871` на базе `RT-3869-tree-profile`. Свежий `main` она получит через RT-3869, не этой
  задачей; эта копия её не трогает.
- Выдача свободного номера `spec:next-id`: он принимает за номер пример из текста сценария и отвечает
  SC-AK-90004. Это своя задача после этой; здесь номера проверены по всем веткам рукой.
