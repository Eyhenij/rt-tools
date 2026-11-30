# План

**Task:** RT-3721 · **Branch:** RT-3721-night-by-words
**Spec:** `docs/specs/agent-kit/turn-guards/flow-script/exit/spec.md`
**Behaviour:** changes

## Точки

- **A:** проверка конца хода узнаёт ночь только по строке «Автономно до:» новейшего списка к утру. Ночь,
  объявленную словами, с одной строкой «Граница:», она считает днём и требует меню владельцу. Набор дня
  печатает по ночи 24.11 `limit RT-3721 — ночь из записи: меню`. Ночь без оставшейся работы ход не
  отпускает: он держится, пока его не закончит среда.
- **Эта задача доводит до:** ночь, объявленная словами, идёт без меню, пока последнее слово владельца несёт
  процитированный приказ. Когда работа ночи кончилась, строка в списке к утру отпускает ход.
- **Признак:** `owner-waits-replay.test.sh` печатает `ok` по четырём строкам, и все судятся на одном конце
  хода записи 24.11: ночь из записи без меню, ночь по приказу из записи без меню, ночь по чужой цитате с меню,
  ночь после второго сообщения с меню. Случаи SC-AK-2039 и SC-AK-2040 в наборе ночи зелёные поимённо вместе с
  исходом.
- **Веха G эпика:** задачи эпика RT-3755 влиты в main и выпущены новой версией `@rt-tools/agent-kit`.
- **Metric:** нет: сломано то, что ночь по словам получает меню (ночь 23–24.11 простояла 6 часов 7 минут), а
  ночь без работы не имеет конца хода.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/task-flow/measure/night.mjs:current` — решает по списку и словам владельца, идёт ли ночь, и отдаёт путь списка, строку конца работы и `until` либо `order`. `projects/agent-kit/assets/task-flow/measure/night.mjs:boundary` — разбор «Автономно до:», переезжает из `flow-verdict.mjs`. `projects/agent-kit/assets/task-flow/measure/night.mjs:over` — ночь идёт, и последняя непустая строка списка начинается с «Работа ночи кончилась». `projects/agent-kit/assets/task-flow/source/night.mjs:open` — читает новейший `*-ночь.md` каталога передачи. `projects/agent-kit/assets/task-flow/source/owner.mjs:open` — отвечает ещё, прочитана ли запись, и не считает словом поставленные в очередь событие проверки на хостинге и письмо соседней сессии. `projects/agent-kit/assets/checks/task-flow-script.mjs:runVerdict` — спрашивает ночь у измерителя вместо `nightOf`. `projects/agent-kit/assets/checks/flow-verdict.mjs:nightLines` — называет в умолчании границу либо приказ и строку конца работы дословно |
| Dependencies | измеритель берёт список и слова только из портов `night` и `owner`; источник читает диск; движок спрашивает измеритель; `flow-verdict.mjs` список к утру больше не разбирает и ничего нового не импортирует: строку конца работы он получает в объекте ночи |
| Coupling | `projects/agent-kit/assets/checks/task-flow-script.mjs` исходящие 13 → 13; `projects/agent-kit/assets/checks/flow-verdict.mjs` исходящие 2 → 2; `projects/agent-kit/assets/task-flow/source/owner.mjs` исходящие 0 → 0; `projects/agent-kit/assets/task-flow/measure/night.mjs` исходящие 0 → 0; `projects/agent-kit/assets/task-flow/source/night.mjs` исходящие 0 → 0; циклов нет; импортов мимо входа нет |
| Patterns | Dependency Inversion — `projects/agent-kit/assets/task-flow/measure/night.mjs:current`: решение о ночи сейчас читает диск внутри движка и проверяется только запуском хука; dropped: дописать ветки в `nightOf`. Information Expert — `projects/agent-kit/assets/task-flow/source/night.mjs:open`: список к утру читает один модуль, его спросят проверки задач RT-3571 и RT-3572 |
| Terms | ночь по словам — ночь, объявленная приказом без строки «Автономно до:»; слово вводится в спеке выхода. Других новых слов нет |
| Input | голова новейшего списка и слова владельца; каждая форма названа случаем с исходом в этапах. Есть строка «Автономно до:» с любым значением — судит только она. Абзац «Граница:» идёт до пустой строки или следующего поля головы; приказ — первая цитата в «…» этого абзаца, пустая цитата приказом не считается; пробелы, переносы и регистр при сравнении не различаются. Слово владельца — последнее из `owner.words()`: набранное, из очереди, ответ окном или текст в отказе вызова. Событие проверки на хостинге и письмо соседней сессии словом не считаются. Запись не прочитана — день; запись прочитана и слов в ней нет — ночь. SC-AK-2039, SC-AK-2040, SC-AK-2041, `projects/agent-kit/tests/turn-exit-guard-night.test.sh` |
| Bounds | день и список с «Автономно до:» работают как прежде; слово остановки и Esc отпускают раньше ночи; вход и ответ хука не меняются; отказ в пользу работы остаётся: сломанный движок отпускает ход; первый отказ без причины меню не меняется, строку конца называет отказ с умолчанием; слово «<app-root> пустой», вставленное владельцем, остаётся словом |
| Priority | надёжность: список или запись, по которым приказ нельзя сверить, читаются как день. Лишнее меню днём дешевле, чем ход без вопроса при вернувшемся владельце |
| Budget | `projects/agent-kit/assets/task-flow/measure/night.mjs` до 90; `projects/agent-kit/assets/task-flow/source/night.mjs` до 35; `projects/agent-kit/assets/task-flow/source/owner.mjs` плюс 3; `projects/agent-kit/assets/checks/task-flow-script.mjs` плюс 3; `projects/agent-kit/assets/checks/flow-verdict.mjs` плюс 4; `projects/agent-kit/assets/task-flow/flow.js` плюс 12; new code files: 2; new dependencies: 0 |

## След задачи

| What | Where |
| --- | --- |
| Engine (правится) | `projects/agent-kit/assets/task-flow/measure/night.mjs`, `projects/agent-kit/assets/task-flow/source/night.mjs`, `projects/agent-kit/assets/task-flow/source/owner.mjs`, `projects/agent-kit/assets/task-flow/flow.js`, `projects/agent-kit/assets/task-flow/flow.md`, `projects/agent-kit/assets/checks/task-flow-script.mjs`, `projects/agent-kit/assets/checks/flow-verdict.mjs` |
| Texts (правится) | `projects/agent-kit/assets/commands/night.md`, `projects/agent-kit/assets/rules/autonomous-work.md`, `projects/agent-kit/assets/rules/turn-conduct.md`, `projects/agent-kit/assets/patterns/autonomous-work-run.md` |
| Layout (правится) | `tools/`, `.claude/commands/night.md`, `.claude/skills/autonomous-work/`, `.claude/skills/autonomous-work-run/`, `.claude/skills/turn-conduct/` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/flow-script/exit/`, `docs/specs/agent-kit/turn-guards/flow-script/replay/` |
| Tests (правится) | `projects/agent-kit/tests/turn-exit-guard-night.test.sh`, `projects/agent-kit/tests/turn-exit-guard.test.sh`, `projects/agent-kit/tests/owner-waits-replay.test.sh`, `projects/agent-kit/tests/fixtures/owner-waits/2411-day.json` |
| Plans (правится) | `docs/plans/intake-night-exit.md` |

## Что считается сделанным

- Список со строкой «Граница:» и цитатой без «Автономно до:» читается как ночь, пока последнее слово
  владельца несёт приказ или слов в прочитанной записи нет; отказ с умолчанием в такой ночи не называет меню.
- Ночью строка «Работа ночи кончилась» последней строкой списка отпускает ход; без неё ход держится. Отказ с
  умолчанием называет эту строку дословно.
- Ночь из записи 24.11 стоит в наборе дня строкой `ok` без меню, а ветки той же записи показывают, что
  приказ сверяется: с приказом меню нет, с чужой цитатой и после второго сообщения оно есть.
- Команда `/night`, продолжая список с новыми словами, убирает прежнюю строку конца работы. Правило велит то
  же при новом приказе без команды.
- Правило, команда и паттерн несут образец строки ночи по словам и велят цитировать последнее сообщение
  владельца дословно.
- Правила `autonomous-work` и `turn-conduct`, паттерн, команда, спутник правила и спеки выхода и набора дня
  говорят то же. Спек выхода называет цену: когда меню всё равно придёт и когда строка конца отпустит ход зря.
- План эпика называет у RT-3571 судью конца хода, у RT-3572 окно проверки кита, и у обеих — измеритель ночи.

## Этапы

### 1. Измеритель ночи и отпуск хода

- **Steps:**
    1. Измеритель читает ночь по строке «Автономно до:» и по строке «Граница:» с приказом
       Check: `set -o pipefail; out="$(VERBOSE=1 bash projects/agent-kit/tests/turn-exit-guard-night.test.sh 2>&1)" || exit 1; for f in 'приказ хвостом +без меню' 'цитата на три строки +без меню' 'регистр цитаты +без меню' 'первая из двух цитат +без меню' 'слов нет +без меню' 'приказ в очереди +без меню' 'приказ ответом окна +без меню' 'приказ набран в отказе +без меню' 'событие проверки в очереди +без меню' 'письмо соседней сессии в очереди +без меню' 'записи нет +меню' 'второе сообщение +меню' 'слово в очереди +меню' 'ответ окном без приказа +меню' 'слово набрано в отказе +меню' 'граница без цитаты +меню' 'пустая цитата +меню' 'цитата другой строки +меню' 'цитата за пустой строкой +меню' 'граница после таблицы +меню' 'прошедшая граница с цитатой +меню' 'нечитаемая граница с цитатой +меню' 'новейший список дневной +меню' 'списка нет +меню'; do grep -Eq " ok .*SC-AK-2039 — $f$" <<<"$out" || exit 1; done` → exit 0
    2. Строка «Работа ночи кончилась» отпускает ход ночью
       Check: `set -o pipefail; out="$(VERBOSE=1 bash projects/agent-kit/tests/turn-exit-guard-night.test.sh 2>&1)" || exit 1; for f in 'ночь по словам, строка последней +отпущен' 'ночь с границей, строка последней +отпущен' 'строка после таблицы +отпущен' 'без строки +держит' 'строка не последняя +держит' 'днём +держит' 'отказ называет строку +названа'; do grep -Eq " ok .*SC-AK-2040 — $f$" <<<"$out" || exit 1; done` → exit 0
    3. Ночь из записи 24.11 и три ветки той же записи стоят в наборе дня
       Check: `set -o pipefail; out="$(VERBOSE=1 bash projects/agent-kit/tests/owner-waits-replay.test.sh 2>&1)" || exit 1; for l in 'ночь из записи +без меню' 'ночь по приказу из записи +без меню' 'ночь по чужой цитате +меню' 'ночь после второго сообщения +меню'; do grep -Eq " ok .*SC-AK-2018 — $l$" <<<"$out" || exit 1; done; ! grep -q 'limit RT-3721' <<<"$out"` → exit 0
- **Readiness sign:** ночь по словам идёт без меню, ночь без работы отпускается строкой списка.
- **Verified by:** `bash projects/agent-kit/tests/turn-exit-guard.test.sh` — последняя строка «… ok, 0 провалов».

### 2. Команда ночи, тексты и разложенные копии

- **Steps:**
    1. Команда ночи убирает прежнюю строку конца работы
       Check: `set -o pipefail; out="$(VERBOSE=1 bash projects/agent-kit/tests/turn-exit-guard-night.test.sh 2>&1)" || exit 1; for s in bash zsh; do for f in 'новые слова +убрана' 'строка после таблицы +убрана' 'без новых слов +остаётся'; do grep -Eq " ok .*SC-AK-2041 \[$s\] — $f$" <<<"$out" || exit 1; done; done` → exit 0
    2. Правила, спеки и план эпика говорят о ночи по словам и о конце работы
       Check: `set -o pipefail; s=docs/specs/agent-kit/turn-guards/flow-script/exit/spec.md; r=docs/specs/agent-kit/turn-guards/flow-script/replay/scenarios.md; a=projects/agent-kit/assets; i=.claude/skills/autonomous-work/implementation.md; no() { local t; t="$(tr '\n' ' ' < "$1" | tr -s ' ')" && [[ "$t" != *"$2"* ]]; }; b() { awk -v s="- **B ($1)" 'index($0,s)==1{p=1;print;next} /^- \*\*/{p=0} p' docs/plans/intake-night-exit.md; }; no $s 'A night with no next work is not released' && no $r 'limit RT-3721' && no $a/rules/autonomous-work.md 'the guards take the night for day' && no $a/rules/autonomous-work.md 'the list is completed, and the turn is held until the scenario is over' && no $a/commands/night.md 'its boundary line the guards take it for day' && no $a/commands/night.md 'The guards do not end the night: the boundary only gives' && no $i 'Two checks tell night from day by the line' && no $i 'A refusal is no release case: the turn is held until the scenario is over' && no $i 'the night ends with the end of the scenario or with the owner' && no $i 'flow-verdict.mjs:nightBoundary' && for f in $a/rules/autonomous-work.md $a/commands/night.md $a/patterns/autonomous-work-run.md; do grep -qF 'Граница: до слова владельца — «<приказ дословно>»' $f || exit 1; done && grep -q 'Граница:' $s && for f in $s $a/rules/autonomous-work.md $a/commands/night.md $a/patterns/autonomous-work-run.md; do grep -q 'Работа ночи кончилась' $f || exit 1; done && grep -q 'measure.night.over' $a/rules/turn-conduct.md && one="$(b RT-3571)" && two="$(b RT-3572)" && [[ "$one" == *turn-judge* && "$one" == *measure.night.current* && "$two" == *kit-approval-guard* && "$two" == *measure.night.current* ]] && node $a/checks/flow-sync.mjs --check > /dev/null && node tools/check-specs.mjs > /dev/null 2>&1` → exit 0
    3. Разложенные копии сходятся с пакетом
       Check: `test -f tools/task-flow/measure/night.mjs && pnpm run -s agent-kit:check > /dev/null 2>&1` → exit 0
- **Readiness sign:** тексты и копии говорят о двух видах ночи и о конце работы.
- **Verified by:** `pnpm run -s agent-kit:check` — выход 0.

## Чего эта работа не делает

- Не отказывает вопросу владельцу ночью: это RT-3571.
- Не превращает окна разрешения в отказ: это RT-3572.
- Не меняет тексты о работе без одобрения плана: это RT-3789.
- Не учит ночи по словам судью конца хода и окно проверки кита: они читают «Автономно до:». План эпика
  отдаёт их задачам RT-3571 и RT-3572.
- Не датирует строку конца работы: в ночи с «Автономно до:» старая строка отпускает ход, пока сессия не
  поставила текущий момент по слову владельца. Эта цена записана в спеке.
