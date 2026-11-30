# Plan

**Task:** RT-3780 · **Branch:** RT-3780-hooks-silent-pass
**Spec:** `docs/specs/agent-kit/dispatch/spec.md`
**Behaviour:** changes

## Points

- **A:** `dispatch.sh PreToolUse` под PATH без `jq` или без `node` выходит с кодом 0 и пустым выводом.
  Хук, чей движок не уложился в предел, пропускает действие или отпускает ход. Git-хуки, когда `node`
  стоит только в nvm, пропускают отправку чужой ветки, красный набор и плохое сообщение коммита.
  Событию в настройках стоит наибольший предел ветки, а не сумма.
- **This task reaches:** без `node`, `jq`, perl или ограничителя вызов инструмента и конец хода
  запрещены. По истёкшему пределу — тоже. Отказ называет выход: что поставить, что дописать в PATH,
  что переустановить или какую переменную поднять.
- **Sign:** `bash projects/agent-kit/tests/hooks-silent-pass.test.sh` сравнивает код выхода, форму
  ответа и полный текст отказа на каждом случае. На хуках ветки эпика он красный. Видят исполнитель,
  конвейер и владелец, чей вызов без команды получает отказ.
- **Milestone G of the epic:** «пакет выпущен», хуки выпущенной версии в чистой папке без `node`, без
  `jq` и с зависшим движком монитора отвечают отказом, с контрольным вызовом на каждый случай — из
  `docs/plans/hooks-limit-and-silence.md`. Эта задача даёт вехе все три отказа.
- **Metric:** нет: проверка без команды или по пределу пропускала действие молча.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/hooks/dispatch.sh:rt_dispatch_missing` — после выходов из слияния отказывает без `node`, `jq`, perl, `rt_limited` или `rt_limit_refused`; без `node` в PATH сперва берёт узел из `.nvmrc`; `projects/agent-kit/assets/hooks/dispatch.sh:rt_dispatch_broken` — считает и пропавший `time-limit.sh`; `projects/agent-kit/assets/hooks/time-limit.sh:rt_limit_refused` — пишет отказ по истёкшему пределу под событие, повторную остановку отпускает с записью «движок упал»; `projects/agent-kit/assets/hooks/flow-step-guard.sh:verdict` — оба вызова движка под `RT_FLOW_STEP_LIMIT`; `projects/agent-kit/assets/hooks/monitor-stream-guard.sh:answer`, `projects/agent-kit/assets/hooks/owner-stop-call-guard.sh:ask`, `projects/agent-kit/assets/hooks/conscience-guard.sh:engine`, `projects/agent-kit/assets/hooks/turn-exit-guard.sh:verdict` — по коду 124 зовут отказ вне подстановки команд; `projects/agent-kit/assets/hooks/facts.sh:rt_hook_needs` — ставит узел из `.nvmrc` первым в PATH вызывающего и называет, чего не хватает; `projects/agent-kit/assets/hooks/pre-push.sh:repo_root` и `projects/agent-kit/assets/hooks/commit-msg.sh:repo_root` — зовут её в своей оболочке до первой проверки, соседние файлы ищут рядом с собой, а затем в `.claude/hooks` дерева; `projects/agent-kit/src/lib/hooks-map.ts:timeoutOf` — сумма объявленных пределов события плюс умолчание приложения: 600, на вводе владельца 30; без объявленных пределов поля нет; `projects/agent-kit/src/lib/hooks-map.ts:hooksSection` — печатает этот предел; `projects/agent-kit/src/lib/hooks-map.ts:shortTimeouts` — запись без поля сравнивает по умолчанию приложения; `projects/agent-kit/src/lib/commands.ts:syncCheck` — краснеет на коротком пределе |
| Dependencies | хуки с пределом подключают `time-limit.sh`, как после RT-3779; `time-limit.sh` по-прежнему не подключает ничего: `rt_limit_refused` пишет ответ сама, без `jq` и без таблицы решений; диспетчер отказывает без команд своим текстом и зовёт `facts.sh` только когда `node` нет в PATH; git-хуки диспетчера не зовут |
| Coupling | `projects/agent-kit/assets/hooks/dispatch.sh` исходящие 2 → 3; `projects/agent-kit/assets/hooks/time-limit.sh` исходящие 0 → 0; `projects/agent-kit/assets/hooks/commit-msg.sh` исходящие 2 → 3; `projects/agent-kit/assets/hooks/pre-push.sh` исходящие 4 → 4; `projects/agent-kit/src/lib/hooks-map.ts` и `projects/agent-kit/src/lib/commands.ts` исходящие без изменений; циклов нет |
| Patterns | Facade — `projects/agent-kit/assets/hooks/time-limit.sh:rt_limit_refused`: все места по пределу отвечают одним отказом; отвергнуто: свой текст отказа в каждом хуке |
| Terms | новых слов нет; статья «Fail-open» в словаре получает исключение |
| Input | от приложения: вызов инструмента, конец хода и конец хода помощника, повторная остановка с `stop_hook_active`, ввод владельца, начало сессии, прочие события; от машины: нет `node`, `jq` или perl; команда стоит, но не в PATH; `node` только в nvm; старый `node` в PATH при узле из `.nvmrc`; нет, не разбирается или старый `time-limit.sh`, в том числе пропавший при слиянии; нет `facts.sh`; git-хук, поставленный копией; кавычка в PATH; от ветки: код 124 и любой другой код. SC-AK-2034, `projects/agent-kit/tests/hooks-silent-pass.test.sh` |
| Bounds | остальные случаи `FAIL-OPEN` остаются пропуском; пределы хуков по умолчанию не меняются; выходы из слияния с маркерами конфликта проходят и без исправного `time-limit.sh`; под `CI` отправка проходит; отказ о неустановленном узле из `.nvmrc` остаётся прежним; git-хук, поставленный копией, судит по-прежнему и не запрещает хорошее; конец хода запрещается один раз, и по пределу тоже; `PostToolUse`, `PreCompact`, `SessionEnd`, ввод владельца и начало сессии получают сообщение, а не отказ; настройки дерева-потребителя пакет не переписывает |
| Priority | непроверенное действие не проходит, даже если работа встаёт: ответ владельца «Отказ с правкой закона»; выход назван в самом отказе |
| Budget | `projects/agent-kit/assets/hooks/dispatch.sh` плюс 65; `projects/agent-kit/assets/hooks/time-limit.sh` плюс 45; `projects/agent-kit/assets/hooks/flow-step-guard.sh` плюс 15; `projects/agent-kit/assets/hooks/monitor-stream-guard.sh` плюс 10; `projects/agent-kit/assets/hooks/owner-stop-call-guard.sh` плюс 20; `projects/agent-kit/assets/hooks/conscience-guard.sh` плюс 12; `projects/agent-kit/assets/hooks/turn-exit-guard.sh` плюс 10; `projects/agent-kit/assets/hooks/facts.sh` плюс 25; `projects/agent-kit/assets/hooks/pre-push.sh` плюс 20; `projects/agent-kit/assets/hooks/commit-msg.sh` плюс 20; `projects/agent-kit/src/lib/hooks-map.ts` плюс 25; `projects/agent-kit/src/lib/commands.ts` плюс 15; `projects/agent-kit/tests/hooks-silent-pass.test.sh` до 450 строк; `projects/agent-kit/src/lib/hooks-map-timeout.spec.ts` до 120 строк; new code files: 2; new dependencies: 0 |

## Task footprint

| What              | Where                                                    |
| ----------------- | -------------------------------------------------------- |
| Specs (правится)  | `docs/specs/agent-kit/dispatch/`                         |
| Specs (правится)  | `docs/specs/agent-kit/turn-guards/`                      |
| Specs (правится)  | `docs/specs/agent-kit/hooks/`                            |
| Specs (правится)  | `docs/specs/agent-kit/pre-push-hook/`                    |
| Laws (правится)   | `projects/agent-kit/assets/laws/verifiability.md`        |
| Laws (правится)   | `docs/constitution/verifiability.md`                     |
| Rules (правится)  | `projects/agent-kit/assets/rules/testing.md`             |
| Rules (правится)  | `projects/agent-kit/assets/pitfalls/testing.2.md`        |
| Rules (правится)  | `.claude/skills/testing/`                                |
| Terms (правится)  | `projects/agent-kit/assets/docs/GLOSSARY.md`             |
| Terms (правится)  | `docs/GLOSSARY.md`                                       |
| Code (правится)   | `projects/agent-kit/assets/hooks/`                       |
| Code (правится)   | `projects/agent-kit/src/lib/`                            |
| Code (правится)   | `projects/agent-kit/tests/`                              |
| Code (правится)   | `.claude/hooks/`                                         |
| Config (правится) | `.claude/settings.json`                                  |
| Plan (правится)   | `docs/plans/hooks-limit-and-silence.md`                  |
| Plan (правится)   | `docs/plans/hooks-limit-and-silence-findings.md`         |

## What counts as done

- Под PATH из каталога ссылок без `node`, отдельно без `jq` и без perl, `dispatch.sh` на вызове
  инструмента, конце хода и конце хода помощника отвечает отказом с кодом 0 в форме ответа
  приложения. Ответ разбирается и при кавычке в PATH. Тот же каталог с этой командой отвечает без
  этого отказа.
- Отказ о команде называет команду и способ поставить. Для уже стоящей он называет PATH, который
  диспетчер видел, где дописать каталог и что перезапустить.
- `node`, стоящий только в nvm по `.nvmrc`, диспетчеру и git-хукам служит. Git-хуки при этом, и при
  старом `node` в PATH, отказывают чужой ветке, красному набору и плохому сообщению.
- Без `time-limit.sh`, с неразбирающимся или без `rt_limit_refused` отказ называет переустановку
  пакета из терминала. `git merge --abort` и возврат файлов проверок при слиянии проходят, и когда
  слияние убрало файл. Без `facts.sh` git-хуки отказывают.
- Git-хук, поставленный копией в каталог git, судит сообщение и отправку так же, как на своём месте.
- Повторная остановка с `stop_hook_active` отпускает ход и пишет «движок упал» в журнал. Ввод
  владельца, начало сессии и прочие события получают сообщение, а не отказ.
- Зависший движок под пределом 1 с у пяти хуков (у проверки шагов оба вызова, у остановки владельца
  оба события) и у ветки диспетчера даёт отказ. Повторная остановка по пределу отпускается. Текст
  называет переменную, кто и где её задаёт, перезапуск и потолок; у хука хода работы — обе
  переменные. Заданная переменная меняет предел.
- `pre-push.sh` и `commit-msg.sh` без `node` и без `jq` выходят с кодом 1 и называют команду и PATH.
- Событию с объявленными пределами в настройках и в печатаемом куске стоит их сумма плюс умолчание
  приложения. Сумма всех пределов события, внутренних тоже, не больше этого числа. Проверка
  установленных файлов краснеет на коротком пределе. Настройки этого дерева равны нужному.
- Закон `verifiability`, правило `testing`, словарь и описания поведения называют отказ по нехватке
  команды и по пределу исключением из пропуска. Фраза «A check that lacks a command it needs, or ran
  past its limit, refuses and names the way out» стоит в законе и правиле. Блок `FAIL-OPEN` ни одного
  хука пакета не обещает пропуск без `node`, `jq`, perl, разборщика или по пределу.
- Новый набор на хуках ветки эпика даёт не меньше 15 провалов.

## Stages

### 1. Диспетчер отказывает без команд и ограничителя

- **Steps:**
    1. Диспетчер отказывает без `node`, `jq`, perl и без ограничителя, берёт узел из `.nvmrc`, выходы
       из слияния проходят; набор проверяет это кодом, формой и полным текстом отказа
       Check: `bash projects/agent-kit/tests/hooks-silent-pass.test.sh` → /, 0 провалов$/
- **Readiness sign:** без любой из трёх команд вызов инструмента запрещён.
- **Verified by:** `bash projects/agent-kit/tests/hooks-silent-pass.test.sh` — 0 провалов.

### 2. Отказ по истёкшему пределу

- **Steps:**
    1. Функция `rt_limit_refused` и её вызов из пяти хуков и из диспетчера, переменные пределов;
       случаи набора для каждого вызова
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/assets/hooks && for f in dispatch flow-step-guard monitor-stream-guard owner-stop-call-guard conscience-guard turn-exit-guard; do grep -qE "^[^#]*rt_limit_refused " $f.sh || { echo $f; exit 1; }; done; echo called'` → /called$/
    2. Наборы затронутых хуков зелёные
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && for s in hooks-silent-pass hooks-time-limit dispatch conscience-guard monitor-stream-guard owner-stop-call-guard turn-exit-guard flow-step-guard flow-step-guard-limits; do bash $s.test.sh | tail -1 | grep -q ", 0 провалов$" || { echo "$s"; exit 1; }; done; echo green'` → /green$/
- **Readiness sign:** по коду 124 ни один хук не выходит молча.
- **Verified by:** шаг 2.2 — последняя строка `green`.

### 3. Git-хуки и пределы событий

- **Steps:**
    1. `pre-push.sh` и `commit-msg.sh` берут узел из `.nvmrc` и отказывают без `node`, `jq` и
       `facts.sh`, поставленные копией тоже судят
       Check: `bash -c 'set -o pipefail; cd projects/agent-kit/tests && bash pre-push.test.sh | tail -1 && bash hooks-silent-pass.test.sh | tail -1'` → /, 0 провалов$/
    2. Предел события — сумма пределов плюс умолчание приложения, проверка файлов краснеет на коротком
       Check: `bash -c 'set -o pipefail; pnpm exec nx test @rt-tools/agent-kit --testFile=projects/agent-kit/src/lib/hooks-map-timeout.spec.ts >/dev/null 2>&1 && echo green'` → /green$/
    3. Новый набор краснеет на хуках ветки эпика
       Check: `bash -c 'd=$(mktemp -d) && cp -R projects/agent-kit/assets/hooks "$d/hooks" && for f in dispatch flow-step-guard monitor-stream-guard owner-stop-call-guard conscience-guard turn-exit-guard time-limit facts pre-push commit-msg; do git show origin/RT-3778-hooks-limit-and-silence:projects/agent-kit/assets/hooks/$f.sh > "$d/hooks/$f.sh"; done; HOOKS_OVERRIDE="$d/hooks" bash projects/agent-kit/tests/hooks-silent-pass.test.sh | tail -1'` → /, (1[5-9]|[2-9][0-9]) провалов$/
- **Readiness sign:** диспетчер успевает написать отказ раньше, чем приложение его снимет.
- **Verified by:** шаг 3.3 — число провалов записано в ход работы.

### 4. Закон, правило, шапки хуков и описания поведения

- **Steps:**
    1. Фраза о нехватке команды и пределе стоит в законе и правиле, словарь называет исключение
       Check: `bash -c 'set -o pipefail; grep -l "lacks a command it needs" projects/agent-kit/assets/laws/verifiability.md projects/agent-kit/assets/rules/testing.md projects/agent-kit/assets/docs/GLOSSARY.md | awk "END { print NR }"'` → = 3
    2. Блоки `FAIL-OPEN` хуков не обещают пропуск без команд и по пределу
       Check: `bash -c 'set -o pipefail; for f in projects/agent-kit/assets/hooks/*.sh; do awk "/FAIL-OPEN/{p=1} p && !/^#/{p=0} p" "$f" | sed "s/^#//" | tr -s "[:space:]" " "; echo; done | { grep -iE "(no|without) .?(node|jq|perl)|no parser|nothing to parse|broken parsing|past (its |the )?([a-z]+ )?limit|past [0-9]+ seconds" || true; } | awk "END { print NR }"'` → = 0
    3. Описания поведения несут сценарии, разложенные копии совпадают с пакетом
       Check: `bash -c 'set -o pipefail; pnpm run -s agent-kit:check >/dev/null && node tools/check-specs.mjs >/dev/null && grep -q rt_limit_refused .claude/hooks/time-limit.sh && echo same'` → /same$/
- **Readiness sign:** закон, пакет, описания поведения и разложенные копии говорят одно.
- **Verified by:** `node tools/check-specs.mjs` — exit 0.

## What this work does not do

- Пропуск при пустом вводе, чужом каталоге и своей ошибке хука остаётся, и при `node`, который стоит,
  но не запускается.
- Ветка без своего предела, зависшая дольше предела события, снимается приложением, и действие
  проходит. Поле `onFailure` в настройках не ставится: его нет в решениях эпика.
- Настройки обновившегося дерева с коротким пределом пакет не переписывает. Пока их не поправили,
  приложение снимает диспетчер раньше отказа; проверка установленных файлов краснеет.
- Хук, подключённый мимо диспетчера, без команд по-прежнему пропускает.
- Выпуск пакета и проверка вехи G — третий пункт эпика.
- Хуки дерева с голым `alarm` — не хуки пакета.
