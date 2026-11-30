# Plan

**Task:** RT-3779 · **Branch:** RT-3779-hooks-time-limit
**Spec:** `docs/specs/agent-kit/turn-guards/flow-script/guard/spec.md`
**Behaviour:** changes

## Points

- **A:** пять хуков ограничивают время голым `perl -e 'alarm shift; exec @ARGV'`. По пределу
  снимается один процесс, потомки живут. Проба: `grep -c "alarm shift; exec" ` по пяти файлам — 5.
- **This task reaches:** пять хуков зовут `rt_limited` из `time-limit.sh`. Хук, которому не хватило
  времени, снимает свой вызов вместе с потомками, как `flow-step-guard.sh`.
- **Sign:** `bash projects/agent-kit/tests/hooks-time-limit.test.sh` — четыре хука под одним perl с
  поддельным движком, который запускает потомка и зависает, отдают ход за предел 1 с, и файл
  потомка не появляется. С прежним `alarm` набор красный. Видят исполнитель и конвейер.
- **Milestone G of the epic:** «пакет выпущен», хуки выпущенной версии в чистой папке без `node`, без
  `jq` и с зависшим движком монитора отвечают отказом, с контрольным вызовом на каждый случай — из
  `docs/plans/hooks-limit-and-silence.md`. Эта задача даёт вехе отказ по пределу без живых потомков.
- **Metric:** нет: потомки вызова переживали предел в пяти хуках.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/hooks/time-limit.sh:rt_limited` — код без правок, шапка называет шесть хуков, что его подключают; `projects/agent-kit/assets/hooks/turn-exit-guard.sh:verdict` — зовёт движок через `rt_limited`; `projects/agent-kit/assets/hooks/conscience-guard.sh:engine` — то же для `stop`, предел 30 переходит в переменную `RT_CONSCIENCE_LIMIT`; `projects/agent-kit/assets/hooks/dispatch.sh:run` — ветка с `# rt-hook-timeout` идёт через `rt_limited`; `projects/agent-kit/assets/hooks/monitor-stream-guard.sh:answer` и `projects/agent-kit/assets/hooks/owner-stop-call-guard.sh:answer` — то же, и оба снимают свою проверку `command -v perl`: ограничитель сам выбирает `timeout`, `gtimeout` или perl |
| Dependencies | пять хуков подключают `time-limit.sh` из своего каталога, четыре хука называют его в строке `Requires:`, `dispatch.sh` строки `Requires:` не несёт и называет файл в комментарии; файла нет — каждый хук ставит запасную `rt_limited` без предела, как `flow-step-guard.sh`; `time-limit.sh` не подключает ничего |
| Coupling | `projects/agent-kit/assets/hooks/turn-exit-guard.sh` исходящие 5 → 6; `projects/agent-kit/assets/hooks/conscience-guard.sh` исходящие 5 → 6; `projects/agent-kit/assets/hooks/dispatch.sh` исходящие 1 → 2; `projects/agent-kit/assets/hooks/monitor-stream-guard.sh` исходящие 3 → 4; `projects/agent-kit/assets/hooks/owner-stop-call-guard.sh` исходящие 3 → 4 |
| Patterns | паттерна нет: каждый хук подключает готовый файл и зовёт одну функцию |
| Terms | новых слов нет: «ограничитель времени» и «предел» уже стоят в спеке стража |
| Input | из хука: `rt_limited <секунды> <команда> [доводы…]`, ввод хука проходит трубой; файла ограничителя нет — вызов без предела, как раньше без perl; ветка диспетчера не Stop, снятая по пределу, — отказ «exited with code 124». Набор зовёт хуки дважды: под PATH без `timeout` и `gtimeout`, чтобы работала ветка perl, и под PATH с `timeout`. SC-AK-2033, `projects/agent-kit/tests/hooks-time-limit.test.sh` |
| Bounds | пределы хуков (75, 30, 10, 10, `rt-hook-timeout`) и их переменные не меняются, у `conscience-guard.sh` появляется переменная `RT_CONSCIENCE_LIMIT` с тем же 30; решения хуков и строки FAIL-OPEN не меняются: случаи FAIL-OPEN правит RT-3780; код ветки диспетчера по пределу становится 124 вместо 142 |
| Priority | надёжность важнее краткости: одна функция на шесть хуков вместо своей строки perl в каждом |
| Budget | `projects/agent-kit/tests/hooks-time-limit.test.sh` до 160 строк; каждый из пяти хуков плюс 5; `projects/agent-kit/assets/hooks/time-limit.sh` плюс 2; new code files: 1; new dependencies: 0 |

## Task footprint

| What              | Where                                                   |
| ----------------- | ------------------------------------------------------- |
| Specs (правится)  | `docs/specs/agent-kit/turn-guards/flow-script/guard/scenarios.md` |
| Specs (правится)  | `docs/specs/agent-kit/turn-guards/flow-script/guard/implementation.md` |
| Specs (правится)  | `docs/specs/agent-kit/turn-guards/flow-script/guard/spec.md` |
| Specs (правится)  | `docs/specs/agent-kit/dispatch/implementation.md`       |
| Specs (правится)  | `docs/specs/agent-kit/dispatch/spec.md`                 |
| Laws              | `docs/constitution/verifiability.md`                    |
| Rules             | `.claude/skills/testing/SKILL.md`                       |
| Code (правится)   | `projects/agent-kit/assets/hooks/turn-exit-guard.sh`    |
| Code (правится)   | `projects/agent-kit/assets/hooks/conscience-guard.sh`   |
| Code (правится)   | `projects/agent-kit/assets/hooks/dispatch.sh`           |
| Code (правится)   | `projects/agent-kit/assets/hooks/monitor-stream-guard.sh` |
| Code (правится)   | `projects/agent-kit/assets/hooks/owner-stop-call-guard.sh` |
| Code (правится)   | `projects/agent-kit/tests/hooks-time-limit.test.sh`     |
| Code (правится)   | `projects/agent-kit/assets/hooks/time-limit.sh`         |
| Code (правится)   | `.claude/hooks/turn-exit-guard.sh`                      |
| Code (правится)   | `.claude/hooks/dispatch.sh`                             |
| Plan (правится)   | `docs/plans/hooks-limit-and-silence.md`                 |

## What counts as done

- В хуках пакета нет строки `alarm shift; exec`, кроме `time-limit.sh`, где её тоже нет.
- Под одним perl и отдельно под `timeout` с поддельным движком, который запускает потомка и
  зависает, четыре хука — хода работы, совести, монитора и остановки владельца — отдают ход за предел
  1 с, файл потомка не появляется. Нет `timeout` на машине — набор краснеет, а не пропускает случай.
- Хуки монитора и остановки владельца под PATH с `timeout` и без perl судят вызов, а не выходят с 0.
- Набор на хуках главной ветки, где стоит голый `alarm`, даёт не меньше 5 провалов.
- Ветка диспетчера с `# rt-hook-timeout: 1`, которая запускает потомка и зависает, снимается вместе
  с потомком; на событии не Stop отказ называет код 124.
- Хук, рядом с которым нет `time-limit.sh`, зовёт движок без предела и не падает.
- Наборы пяти хуков зелёные; разложенные копии совпадают с пакетом.

## Stages

### 1. Пять хуков зовут `rt_limited`

- **Steps:**
    1. Пять хуков подключают `time-limit.sh` и зовут `rt_limited` вместо голого `alarm`
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/assets/hooks && cat turn-exit-guard.sh conscience-guard.sh dispatch.sh monitor-stream-guard.sh owner-stop-call-guard.sh | grep -c "rt_limited \"\$"'` → >= 5
    2. Наборы пяти хуков зелёные
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && for s in dispatch conscience-guard monitor-stream-guard owner-stop-call-guard turn-exit-guard; do bash $s.test.sh | tail -1 | grep -q ", 0 провалов$" || exit 1; done; cd ../assets/hooks && for f in turn-exit-guard conscience-guard dispatch monitor-stream-guard owner-stop-call-guard; do grep -q "^[[:space:]]*\. .*time-limit\.sh" $f.sh || exit 1; done; echo sourced'` → /sourced$/
- **Readiness sign:** голого `alarm shift; exec` в хуках пакета нет.
- **Verified by:** `grep -rn 'alarm shift; exec' projects/agent-kit/assets/hooks` — пусто.

### 2. Набор проверяет снятие потомков

- **Steps:**
    1. Набор `hooks-time-limit.test.sh` со случаями SC-AK-2033 для четырёх хуков, ветки диспетчера,
       хука без `time-limit.sh` и хуков монитора и остановки владельца под `timeout` без perl
       Check: `grep -c 'SC-AK-2033' projects/agent-kit/tests/hooks-time-limit.test.sh` → >= 8
    2. Набор зелёный
       Check: `bash projects/agent-kit/tests/hooks-time-limit.test.sh` → /, 0 провалов$/
    3. Набор краснеет на хуках главной ветки с голым `alarm`
       Check: `bash -c 'd=$(mktemp -d) && cp -R projects/agent-kit/assets/hooks "$d/hooks" && for f in turn-exit-guard conscience-guard dispatch monitor-stream-guard owner-stop-call-guard; do git show origin/main:projects/agent-kit/assets/hooks/$f.sh > "$d/hooks/$f.sh"; done; HOOKS_OVERRIDE="$d/hooks" bash projects/agent-kit/tests/hooks-time-limit.test.sh | tail -1'` → /, ([5-9]|[1-9][0-9]+) провалов$/
- **Readiness sign:** набор краснеет, если хук снимает по пределу только движок.
- **Verified by:** шаг 2.3 — число провалов записано в ход работы.

### 3. Спека и раскладка

- **Steps:**
    1. Сценарий SC-AK-2033 в спеке
       Check: `grep -c 'SC-AK-2033' docs/specs/agent-kit/turn-guards/flow-script/guard/scenarios.md` → >= 1
    2. Разложенные копии совпадают с пакетом
       Check: `pnpm run -s agent-kit:check && grep -c 'rt_limited' .claude/hooks/dispatch.sh` → >= 1
- **Readiness sign:** спека, пакет и раскладка говорят одно.
- **Verified by:** `node tools/check-specs.mjs` — exit 0.

## What this work does not do

- Хук без `node`, `jq` или ограничителя и хук с истёкшим пределом по-прежнему пропускают правку
  молча: это задача RT-3780.
- Пределы хуков и их переменные остаются прежними.
