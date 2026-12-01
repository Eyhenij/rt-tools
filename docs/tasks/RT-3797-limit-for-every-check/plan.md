# Plan

**Task:** RT-3797 · **Branch:** RT-3797-limit-for-every-check
**Spec:** `docs/specs/agent-kit/dispatch/spec.md`
**Behaviour:** changes

## Points

- **A:** свой предел объявлен у двух веток диспетчера из пакета, 54 пары «ветка, событие» идут без
  него. Зависшую такую ветку снимает приложение, и действие проходит. Диспетчер не знает предела своей
  записи в настройках. Ветка за пределом на событии без запрета обрывает соседние. Поток вывода ветки
  держит диспетчер, пока его не закроет последний потомок. Проверочный запуск perl идёт без предела,
  разбор ввода зовёт `jq` раньше его проверки, предел проверочных запусков 10 с переменной не
  поднимается.
- **This task reaches:** после установки пакета зависшая проверка, пакетная или своя, не пропускает
  вызов инструмента и конец хода, и при неподнятой записи настроек тоже. Отказ называет её и то, чем
  поднять предел. На остальных событиях диспетчер говорит о ней, а соседние проверки работают.
- **Sign:** `bash projects/agent-kit/tests/hooks-branch-limit.test.sh` перебирает пары «ветка,
  событие» пакета и краснеет на хуках ветки эпика по каждому названному случаю. Видят исполнитель,
  конвейер и владелец, чей вызов получает отказ.
- **Milestone G of the epic:** «пакет выпущен версией 0.43.0» из `docs/plans/hooks-limit-and-silence.md`.
  Веха получает ещё одну пару выводов: своя зависшая ветка в установленном пакете даёт отказ, а без
  зависания отказа по пределу нет. Пара идёт и с записью конца хода `timeout: 90`.
- **Metric:** нет: зависшая проверка пропускала действие молча.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/hooks/time-limit.sh:rt_record_limit` — читает наименьший `timeout` команд диспетчера этого события в настройках проекта; `projects/agent-kit/assets/hooks/time-limit.sh:rt_branch_limit` — даёт предел ветки из шапки, переменной, умолчания события и остатка записи; `projects/agent-kit/assets/hooks/time-limit.sh:rt_branch_run` — ведёт ветку под пределом, а ввод и оба потока держит в файлах; `projects/agent-kit/assets/hooks/time-limit.sh:rt_watched` — ставит предел без perl и снимает всю группу вызова; `projects/agent-kit/assets/hooks/time-limit.sh:rt_probe_run` — выбирает ограничитель проверочного запуска; `projects/agent-kit/assets/hooks/facts.sh:rt_command_starts` — запускает проверочный код этим ограничителем; `projects/agent-kit/assets/hooks/dispatch.sh:rt_dispatch_note` — называет зависшую команду и переменную предела; `projects/agent-kit/assets/hooks/dispatch.sh:rt_dispatch_parse` — разбирает ввод под пределом после проверки `jq`; `projects/agent-kit/assets/hooks/dispatch.sh:rt_dispatch_say` — кладёт слова о пределе в общий ответ в форме события |
| Dependencies | диспетчер спрашивает предел записи, предел и запуск ветки у `time-limit.sh`; настройки читает только `rt_record_limit`; `facts.sh` зовёт ограничитель, только когда диспетчер уже подключил его; `time-limit.sh` не подключает ничего |
| Coupling | `projects/agent-kit/assets/hooks/dispatch.sh` outgoing 4 → 4; `projects/agent-kit/assets/hooks/facts.sh` outgoing 1 → 1; `projects/agent-kit/assets/hooks/time-limit.sh` outgoing 0 → 0 |
| Patterns | Information Expert — `projects/agent-kit/assets/hooks/time-limit.sh:rt_branch_limit`: пределы и их переменные знает ограничитель; отвергнуто: строка `# rt-hook-timeout:` в каждой ветке, она удлиняет нужную запись настроек у каждого дерева. Strategy — `projects/agent-kit/assets/hooks/time-limit.sh:rt_probe_run`: ограничитель выбирается по тому, прошёл ли perl; отвергнуто: ветвление у каждого проверочного запуска |
| Terms | новых слов нет |
| Input | от приложения: вызов инструмента, после вызова, конец хода, повторный конец хода, конец хода помощника, вход в сессию, ввод владельца, перед сжатием, конец сессии; от дерева: запись без `timeout`, с коротким и с поднятым, два файла настроек, настройки не разбираются, своя ветка со своей строкой предела; от машины: ветка за пределом по умолчанию, за объявленным и за остатком записи; все ветки события зависли; потомок держит поток вывода; ноль в шапке; переменная с числом и с нечислом; нет временного файла; perl, `jq`, `node` не отвечают, perl и `jq` вместе, `jq` виснет только на разборе. SC-AK-2052, `projects/agent-kit/tests/hooks-branch-limit.test.sh` |
| Bounds | объявленные пределы 1800 и 90 с и внутренние пределы хуков не меняются; `projects/agent-kit/src/lib/hooks-map.ts` и записи настроек деревьев не меняются: диспетчер читает запись и держится внутри неё; настройки он только читает; git-хуки не меняются: зависшая команда держит отправку, а не пропускает её; проверки вида `agent` — эпик RT-3802; статья закона не меняется по слову владельца |
| Priority | непроверенное действие не проходит; ложный отказ на медленной машине хуже долгого ожидания, поэтому умолчание 300 с при самой долгой замеренной ветке 3,7 с; обёртка предела, чтение потоков и записи добавляют на вызове оболочки от 0,15 до 0,25 с при нынешних 2 с, цена измеряется после правки |
| Budget | `projects/agent-kit/assets/hooks/dispatch.sh` плюс 24; `projects/agent-kit/assets/hooks/time-limit.sh` плюс 140; `projects/agent-kit/assets/hooks/facts.sh` плюс 2; `projects/agent-kit/tests/hooks-branch-limit.test.sh` до 440 строк; `projects/agent-kit/tests/hooks-broken-command.test.sh` плюс 10; `projects/agent-kit/CHANGELOG.md` плюс 16; new code files: 1; new dependencies: 0 |

## Task footprint

| What              | Where                                            |
| ----------------- | ------------------------------------------------ |
| Specs (правится)  | `docs/specs/agent-kit/dispatch/`                 |
| Laws              | `docs/constitution/verifiability.md`             |
| Rules             | `.claude/skills/testing/`                        |
| Code (правится)   | `projects/agent-kit/assets/hooks/`               |
| Code (правится)   | `projects/agent-kit/tests/`                      |
| Code (правится)   | `.claude/hooks/`                                 |
| Docs (правится)   | `projects/agent-kit/README.md`                   |
| Docs (правится)   | `projects/agent-kit/CHANGELOG.md`                |
| Plan (правится)   | `docs/plans/hooks-limit-and-silence.md`          |
| Plan (правится)   | `docs/plans/hooks-limit-and-silence-findings.md` |

## What counts as done

- Предел записи диспетчер берёт из настроек проекта: наименьший `timeout` команд диспетчера этого
  события в `.claude/settings.json` и `.claude/settings.local.json`. Без поля и при неразобранном файле
  действует умолчание приложения: 600 с, на вводе владельца 30 с.
- Ветка без строки предела получает 300 с, на вводе 8 с. Ноль в строке предела значит то же.
- Ни одна ветка не получает больше остатка записи. Запас — десятая часть записи, не больше 20 с. Когда
  остатка нет, ветка не запускается и считается вышедшей за предел.
- Ветка за пределом на вызове инструмента, конце хода и конце хода помощника запрещает действие. Отказ
  называет ветку, предел и `RT_HOOK_LIMIT_<имя файла>`; все знаки имени, кроме букв и цифр, там `_`.
  Когда предел урезан остатком, отказ вместо переменной называет поле `timeout` записи и файл настроек.
- Ветка за пределом на остальных событиях сообщает об этом внутри одного разбираемого ответа, а ветки
  после неё работают. На входе, на вводе и после вызова слова идут в контекст сессии.
- Потомок ветки, не закрывший поток вывода или ввода, не держит диспетчер дольше самой ветки.
- Когда временный файл не создаётся или ввод в него записан не целиком, ветка не запускается и
  действие не проходит: на вызове инструмента, конце хода и конце хода помощника это запрет,
  повторный конец хода отпускается с записью, на остальных событиях диспетчер сообщает об этом. Отказ
  называет каталог временных файлов и место на диске: владелец чинит это в своём терминале. Случай
  набора «нет временного файла» ждёт этот запрет и этот выход.
- Perl, `jq` и `node`, которые не отвечают, запрещают вызов инструмента, в том числе perl и `jq`
  вместе и `jq`, зависший на разборе. Отказ называет команду и `RT_HOOK_LIMIT_PROBE`; она поднимает
  предел до 30 с, на вводе до 8 с. Проверочные запуски после чтения записи режутся тем же остатком.
- После отказа по пределу процессы группы вызова не остаются.
- Набор на хуках ветки эпика краснеет по каждому названному случаю.
- Веха G плана эпика несёт пару про свою зависшую ветку.
- Журнал пакета в «После обновления» называет оба умолчания и цену. Своя долгая ветка дерева требует
  строки предела в шапке и прибавки к `timeout` записи, а проверка установленных файлов этого числа не
  назовёт.

## Stages

### 1. Каждая ветка идёт под пределом внутри предела записи

- **Steps:**
    1. Ветка получает предел из шапки, переменной, умолчания и остатка записи, и ждут только её саму
       Check: `bash -c 'o=$(VERBOSE=1 bash projects/agent-kit/tests/hooks-branch-limit.test.sh 2>&1); for k in "предел по умолчанию" "предел не больше остатка" "переменная с нечислом" "ноль в шапке" "потомок держит поток вывода" "нет временного файла" "короткая запись" "запись без поля" "поднятая запись" "настройки не разбираются" "своя ветка вне суммы"; do printf "%s\n" "$o" | grep -q "  ok .*SC-AK-2052 — $k" || { echo "нет: $k"; exit 0; }; done; n=$(printf "%s\n" "$o" | grep -c "  ok .*SC-AK-2052 — пара"); [ "$n" -ge 56 ] || { echo "пар: $n"; exit 0; }; echo green'` → /green$/
    2. На событии без запрета ветка за пределом говорит об этом и не обрывает соседние
       Check: `bash -c 'o=$(VERBOSE=1 bash projects/agent-kit/tests/hooks-branch-limit.test.sh 2>&1); for k in "соседи на входе в сессию" "соседи после вызова" "соседи на вводе" "все ветки события зависли"; do printf "%s\n" "$o" | grep -q "  ok .*SC-AK-2053 — $k" || { echo "нет: $k"; exit 0; }; done; echo green'` → /green$/
    3. Зависшие команды запрещают вызов, разбор идёт под пределом, переменная поднимает предел
       Check: `bash -c 'o=$(VERBOSE=1 bash projects/agent-kit/tests/hooks-branch-limit.test.sh 2>&1); for k in "perl не отвечает" "jq не отвечает" "perl и jq не отвечают" "jq завис на разборе" "node не отвечает" "предел поднят переменной" "после отказа процессов нет"; do printf "%s\n" "$o" | grep -q "  ok .*SC-AK-2054 — $k" || { echo "нет: $k"; exit 0; }; done; printf "%s\n" "$o" | tail -1 | grep -q ", 0 провалов$" && echo green || printf "%s\n" "$o" | tail -1'` → /green$/
    4. Прежние наборы о командах и пределах зелёные
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests; test -f hooks-branch-limit.test.sh || { echo "нет нового набора"; exit 0; }; for s in hooks-broken-command hooks-time-limit hooks-silent-pass; do bash $s.test.sh | tail -1 | grep -q ", 0 провалов$" || { echo "$s"; exit 0; }; done; echo green'` → /green$/
    5. Прежние наборы о диспетчере и его соседях зелёные
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests; test -f hooks-branch-limit.test.sh || { echo "нет нового набора"; exit 0; }; for s in dispatch turn-exit-guard push-set-runs task-flow-script flow-step-guard-limits pre-push; do bash $s.test.sh | tail -1 | grep -q ", 0 провалов$" || { echo "$s"; exit 0; }; done; echo green'` → /green$/
    6. Новый набор краснеет на хуках ветки эпика по каждому случаю
       Check: `bash -c 'set -e; d=$(mktemp -d); cp -R projects/agent-kit/assets/hooks "$d/hooks"; for f in dispatch time-limit facts; do git show origin/RT-3778-hooks-limit-and-silence:projects/agent-kit/assets/hooks/$f.sh > "$d/hooks/$f.sh"; done; o=$(HOOKS_OVERRIDE="$d/hooks" bash projects/agent-kit/tests/hooks-branch-limit.test.sh 2>&1) || true; for k in "предел по умолчанию" "предел не больше остатка" "переменная с нечислом" "ноль в шапке" "потомок держит поток вывода" "нет временного файла" "короткая запись" "запись без поля" "поднятая запись" "настройки не разбираются" "своя ветка вне суммы" "соседи на входе в сессию" "соседи после вызова" "соседи на вводе" "все ветки события зависли" "perl не отвечает" "jq не отвечает" "perl и jq не отвечают" "jq завис на разборе" "node не отвечает" "предел поднят переменной" "после отказа процессов нет"; do printf "%s\n" "$o" | grep -q "FAIL .*$k" || { echo "не краснеет: $k"; exit 0; }; done; n=$(printf "%s\n" "$o" | grep -c "FAIL .*SC-AK-2052 — пара"); [ "$n" -ge 54 ] || { echo "пар: $n"; exit 0; }; echo all-red'` → /all-red$/
- **Readiness sign:** ни одна ветка, ни разбор ввода, ни проверочный запуск не идут без предела. Один
  запуск нового набора укладывается в 200 с: пары идут по восемь разом.
- **Verified by:** шаг 1.6 — последняя строка `all-red`.

### 2. Тексты и цена

- **Steps:**
    1. Описание диспетчера, сценарии, описание пакета, журнал и план эпика называют пределы, остаток
       записи и переменную проверочных запусков
       Check: `bash -c 'set -o pipefail; pnpm run -s agent-kit:check >/dev/null && node tools/check-specs.mjs >/dev/null && grep -q "SC-AK-2054" docs/specs/agent-kit/dispatch/scenarios.md && ! grep -q "A probe of perl that hangs" docs/specs/agent-kit/dispatch/spec.md && ! grep -q "A branch without a declared limit that outlives" docs/specs/agent-kit/dispatch/spec.md && grep -q "RT_HOOK_LIMIT_PROBE" projects/agent-kit/README.md && s=$(awk "/^## \\[Unreleased\\]/{p=1;next} /^## /{p=0} p" projects/agent-kit/CHANGELOG.md) && printf "%s" "$s" | grep -q "300" && printf "%s" "$s" | grep -q "rt-hook-timeout" && grep -q "zz-hang" docs/plans/hooks-limit-and-silence.md && echo same'` → /same$/
    2. Цена измерена на паре событий вызова оболочки, до и после, и названа в ходе работы
       Check: `grep -cE "Цена измерена: вызов оболочки [0-9,]+ с → [0-9,]+ с" docs/tasks/RT-3797-limit-for-every-check/progress.md` → /^[1-9]/
- **Readiness sign:** пакет, описание поведения и разложенные копии говорят одно.
- **Verified by:** `node tools/check-specs.mjs` — exit 0.

## What this work does not do

- Две проверки вида `agent` по пределу по-прежнему пропускают: эпик RT-3802.
- Хук, подключённый мимо диспетчера, и git-хуки предела веток не получают.
- Снятие диспетчера самим приложением по пределу записи отказом не заменяется: поле `onFailure` требует
  приложения 2.1.295 и не действует на конце хода. Диспетчер читает настройки проекта, а запись в
  настройках пользователя не видит.
- Предела нет у вызовов git самим диспетчером и у его чтения ответа ветки: git не входит в команды
  статьи закона, а `jq` к этому времени уже разобрал ввод.
- Ветка, вышедшая с кодом не 0 и не 2, на вызове инструмента его не запрещает, как и прежде.
- Конец сессии приложение даёт хукам полторы секунды: предел ветки там не срабатывает.
- Проверка, пропускающая действие по своему внутреннему пределу сети, остаётся: это её дело по статье.
- Ветки записи, зависнув на конце хода, держат его один раз, как и проверки.
- Выпуск пакета и проверка вехи G — последний пункт эпика.
