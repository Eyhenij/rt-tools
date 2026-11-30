# Plan

**Task:** RT-3773 · **Branch:** RT-3773-perl-limit-group
**Spec:** `docs/specs/agent-kit/turn-guards/flow-script/guard/spec.md`
**Behaviour:** changes

## Points

- **A:** без `timeout` и `gtimeout` страж зовёт движок под perl `alarm`. По пределу снимается один
  node, а запущенные им git и команды проверок плана живут дальше. Проба: потомок вызова под пределом
  1 с пишет свой файл через 3 с, код 142. Набор `flow-step-guard-limits` не проверяет, что предел
  срабатывает.
- **This task reaches:** на машине без `timeout` и `gtimeout` вызов стража по пределу снимается
  вместе со всеми своими потомками и отдаёт код 124, как под `timeout`. Набор краснеет, если предел не
  срабатывает или потомок его пережил.
- **Sign:** проба шага 1.1 печатает `ended 124`, с прежней веткой perl — `survived 142`;
  `bash projects/agent-kit/tests/flow-step-guard-limits.test.sh` с случаями SC-AK-2032 зелёный, с прежней
  веткой perl через `HOOKS_OVERRIDE` красный. Видят исполнитель и конвейер.
- **Milestone G of the epic:** «G (RT-3686) — правка в главной ветке: этот PR влит» из
  `docs/plans/guards-without-timeout.md`.
- **Metric:** нет: потомки движка переживали предел ветки perl, а набор этого не видел.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/hooks/time-limit.sh:rt_limited` — зовёт команду под первым ограничителем времени машины и отдаёт её код или 124; `projects/agent-kit/assets/hooks/time-limit.sh:rt_runs` — отвечает, есть ли исполняемая команда; `projects/agent-kit/assets/hooks/flow-step-guard.sh:verdict` — подключает файл и зовёт `rt_limited` дважды |
| Dependencies | страж подключает `$rt_hooks_dir/time-limit.sh` из своего каталога; `time-limit.sh` не подключает ничего; набор `flow-step-guard-limits.test.sh` подключает `$HOOKS/time-limit.sh`, чтобы `HOOKS_OVERRIDE` подменял и его; другие хуки его не подключают |
| Coupling | `projects/agent-kit/assets/hooks/flow-step-guard.sh` исходящие 4 → 5; `projects/agent-kit/assets/hooks/time-limit.sh` исходящие 0 → 0 |
| Patterns | паттерна нет: две функции в подключаемом файле, как уже устроен `shell-words.sh` |
| Terms | новых слов нет: «ограничитель времени» и «предел» уже стоят в спеке стража |
| Input | из хука: `rt_limited <секунды> <команда> [доводы…]`, ввод и вывод вызова проходят насквозь; команда, которой нет, отдаёт 127, отказа нет. SC-AK-2032, `projects/agent-kit/tests/flow-step-guard-limits.test.sh` |
| Bounds | порядок `timeout`, `gtimeout`, perl, без предела; предел 60; решения стража и FAIL-OPEN при истёкшем пределе не меняются |
| Priority | надёжность важнее краткости: ветка perl ведёт себя как GNU `timeout`, хотя длиннее одной строки |
| Budget | `projects/agent-kit/assets/hooks/time-limit.sh` до 60 строк; `projects/agent-kit/assets/hooks/flow-step-guard.sh` плюс 2; `projects/agent-kit/tests/flow-step-guard-limits.test.sh` плюс 40; new code files: 1; new dependencies: 0 |

## Task footprint

| What              | Where                                                   |
| ----------------- | ------------------------------------------------------- |
| Specs (правится)  | `docs/specs/agent-kit/turn-guards/flow-script/guard/spec.md` |
| Specs (правится)  | `docs/specs/agent-kit/turn-guards/flow-script/guard/scenarios.md` |
| Specs (правится)  | `docs/specs/agent-kit/turn-guards/flow-script/guard/implementation.md` |
| Laws              | `docs/constitution/verifiability.md`                    |
| Rules             | `.claude/skills/testing/SKILL.md`                       |
| Code (правится)   | `projects/agent-kit/assets/hooks/time-limit.sh`         |
| Code (правится)   | `projects/agent-kit/assets/hooks/flow-step-guard.sh`    |
| Code (правится)   | `projects/agent-kit/tests/flow-step-guard-limits.test.sh` |
| Code (правится)   | `.claude/hooks/time-limit.sh`                           |
| Code (правится)   | `.claude/hooks/flow-step-guard.sh`                      |
| Plan (правится)   | `docs/plans/guards-without-timeout.md`                  |

## What counts as done

- Без `timeout` и `gtimeout` вызов `rt_limited 1` с потомком, который пишет файл через 3 с, кончается
  кодом 124, и за 4 с файл не появляется.
- TERM, посланный ограничителю perl, снимает всю группу вызова, код 143.
- Код вызова, его ввод и вывод проходят через ветку perl без изменений.
- Наборы стража зелёные; с прежней веткой perl через `HOOKS_OVERRIDE` случаи SC-AK-2032 красные.
- Разложенные `.claude/hooks/time-limit.sh` и `.claude/hooks/flow-step-guard.sh` совпадают с пакетом.

## Stages

### 1. Ограничитель в своём файле

- **Steps:**
    1. Файл `time-limit.sh` держит `rt_runs` и `rt_limited`, ветка perl снимает группу процессов
       Check: `bash -c '. projects/agent-kit/assets/hooks/time-limit.sh; rt_runs() { [ "$1" = perl ]; }; d=$(mktemp -d); rt_limited 1 sh -c "(sleep 3; touch $d/c) & wait"; r=$?; sleep 3; [ -e $d/c ] && echo "survived $r" || echo "ended $r"'` → `ended 124`
    2. Страж подключает `time-limit.sh` вместо своих функций
       Check: `grep -c 'time-limit.sh' projects/agent-kit/assets/hooks/flow-step-guard.sh` → >= 2
    3. Отметки набора ограничителя читают новую ветку perl
       Check: `grep -c 'setpgrp' projects/agent-kit/tests/flow-step-guard-limits.test.sh` → >= 3
- **Readiness sign:** страж зовёт движок через `rt_limited` из `time-limit.sh`, оба набора зелёные.
- **Verified by:** `bash projects/agent-kit/tests/flow-step-guard.test.sh` — «0 провалов».

### 2. Набор проверяет срабатывание предела

- **Steps:**
    1. Случаи SC-AK-2032: предел снимает вызов с потомком, код 124; TERM снимает группу; код вызова проходит
       Check: `grep -c 'SC-AK-2032' projects/agent-kit/tests/flow-step-guard-limits.test.sh` → >= 3
    2. Набор ограничителя зелёный с новыми случаями
       Check: `bash projects/agent-kit/tests/flow-step-guard-limits.test.sh` → /(2[7-9]|[3-9][0-9]) ok, 0 провалов$/
- **Readiness sign:** набор ловит предел, который не сработал, и потомка, который его пережил.
- **Verified by:** копия каталога хуков, где в `time-limit.sh` ветка perl заменена прежней
  `perl -e 'alarm shift; exec @ARGV'`, и прогон
  `HOOKS_OVERRIDE=<копия> bash projects/agent-kit/tests/flow-step-guard-limits.test.sh` — не меньше 2
  провалов, все в случаях SC-AK-2032; число записано в ход работы.

### 3. Спека и раскладка

- **Steps:**
    1. Сценарии: SC-AK-2021 и новый SC-AK-2032 описывают ветку perl со снятием группы
       Check: `grep -c 'SC-AK-2032' docs/specs/agent-kit/turn-guards/flow-script/guard/scenarios.md` → >= 1
    2. Привязка спеки ведёт в `time-limit.sh`
       Check: `grep -c 'time-limit.sh:rt_limited' docs/specs/agent-kit/turn-guards/flow-script/guard/implementation.md` → >= 1
    3. Разложенные копии совпадают с пакетом
       Check: `pnpm run -s agent-kit:check && grep -c 'rt_limited' .claude/hooks/time-limit.sh` → >= 2
- **Readiness sign:** спека, пакет и раскладка говорят одно.
- **Verified by:** `node tools/check-specs.mjs` — exit 0.

## What this work does not do

- Пропуск правки при истёкшем пределе и без `node`, `jq` или perl: находки 5 и 6 ревью PR #3689.
  Отдельная задача.
- Тот же perl `alarm` без снятия потомков в пяти хуках: `turn-exit-guard.sh`, `monitor-stream-guard.sh`,
  `owner-stop-call-guard.sh`, `dispatch.sh`, `conscience-guard.sh`. Отдельная задача; здесь они не
  правятся.
- Выпуск пакета: после слияния эпика в main.
