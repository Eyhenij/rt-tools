# План

**Task:** RT-4124 · **Branch:** RT-4124-progress-lines-reread
**Behaviour:** unchanged — движок хода работы и тексты правил, кода приложений нет: «Задачей в этот эпик (Рекомендую)»
**Причина:** рассказ о работе в ходе работы читается движком как пересмотр плана, а превышения и снятия следа плана, которые набор всё равно потребует, правила не велят записать до чтения ролей — каждая поздняя строка сдвигает отпечаток плана и заставляет `qa-engineer` перечитать дифф — `docs/archive/RT-4118-push-ahead-edit-guard.md`, слово владельца «Задачей в этот эпик (Рекомендую)»

## Точки

- **A:** на RT-4118 `qa-engineer` прочёл дифф 7 раз, на RT-4106…RT-4113 — по 2–3: пункт «Цена» со словами «отказ от» стал пересмотром плана, а превышение связей и нетронутый файл следа плана нашёл только набор перед пушем. Счёт — команда метрики ниже.
- **Эта задача доводит до:** пункт «Цена» не пересматривает план и ничего не снимает ни в одном из четырёх читателей снятий; правила велят закрыть превышения связей и след плана до первого чтения ролей и перечитывать дифф только после коммита, который двигает код или строку пересмотра. Метрика — чтения диффа `qa-engineer` на ветку, вниз; база RT-4118 = 7, ждём не больше 3 на следующих задачах; команда: `for f in ~/.claude/projects/-Users-eyhenij-WebstormProjects-rt-tools/*/subagents/agent-*.jsonl; do [ "$(jq -r .agentType "${f%.jsonl}.meta.json" 2>/dev/null)" = qa-engineer ] && jq -r 'select(.type=="assistant") | .gitBranch as $b | .message.content[]? | select(.type=="tool_use" and .name=="Bash") | select(.input.command | test("^\\s*node\\s+\\S*task-flow-script\\.mjs\\s+plan-diff-read\\s*$")) | $b' "$f"; done | sort | uniq -c`. Читается в записи архива следующей задачи эпика или выпуска.
- **Признак:** сценарии `SC-AK-2547` и `SC-AK-2548` набора `projects/agent-kit/tests/plan-drift.test.sh` зелёные: действующий план с пунктом «- **Цена:** …отказ от…» равен плану без пересмотров, пункт «Отменено» или отдельный пункт со словом снятия пересматривает; `liftLines` не отдаёт пункт «Цена» читателям следа и связей. Сегодня сценариев нет, и «Цена» пересматривает и снимает.

## След задачи

| Что | Где |
| --- | --- |
| Слова снятия, источник (правится) | `projects/agent-kit/assets/task-flow/measure/text.mjs` |
| Слова снятия, раскладка (правится) | `tools/task-flow/measure/text.mjs` |
| Текст плана, источник (правится) | `projects/agent-kit/assets/task-flow/source/plan-text.mjs` |
| Текст плана, раскладка (правится) | `tools/task-flow/source/plan-text.mjs` |
| Набор сверки итога (правится) | `projects/agent-kit/tests/plan-drift.test.sh` |
| Сценарии сверки итога (правится) | `docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md` |
| Ловушки хода работы, источник (правится) | `projects/agent-kit/assets/pitfalls/task-flow-plan.md` |
| Ловушки хода работы, раскладка (правится) | `.claude/skills/task-flow-plan/pitfalls.md` |
| Правило цикла задачи (правится) | `.claude/skills/task-delivery-loop/SKILL.md` |
| Холодная часть правила цикла (правится) | `.claude/skills/task-delivery-loop/pitfalls.md` |
| План эпика (правится) | `docs/plans/post-049-fixes.md` |

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/task-flow/measure/text.mjs:liftLines` вызовы не меняются — пропускает пункт, который после маркера списка начинается с `**Цена:**`; там же `told` — проверка такого пункта, одна на всех. `projects/agent-kit/assets/task-flow/source/plan-text.mjs:overrunItems` — пропускает тот же пункт по `told` |
| Dependencies | `plan-text.mjs` берёт `told` у `../measure/text.mjs`; `liftLines` читают `measure/design.mjs:liftsOf`, `measure/footprint.mjs` и `checks/flow-ready.mjs:untouchedPaths` — все получают пропуск без правки вызова |
| Coupling | `projects/agent-kit/assets/task-flow/source/plan-text.mjs` исходящие 2 → 3; `projects/agent-kit/assets/task-flow/measure/text.mjs` исходящие 0 → 0 |
| Patterns | Information Expert — `projects/agent-kit/assets/task-flow/measure/text.mjs:told`, слова снятия живут там; dropped: вторая копия проверки в `plan-text.mjs` |
| Terms | новых слов нет: «действующий план» и «пересмотр» определены в спеке `plan-read` |
| Input | из хода работы и текста коммита: пункт «- **Цена:** …отказ от…», пункт «- **Отменено:** отказ от …», отдельный пункт снятия с путём. Новые: SC-AK-2547…SC-AK-2548; `projects/agent-kit/tests/plan-drift.test.sh` |
| Bounds | «Отменено» пересматривает и снимает как прежде: отменённое решение может быть настоящим снятием; пункт «Цена» — рассказ и в тексте коммита тоже; настоящее снятие пишется отдельным пунктом, ловушка это называет; закрыть превышения до чтения ролей велит текст правила, охраны на это нет; паттерн `task-delivery-loop-run` не растёт — он на 329 строках из 330 |
| Priority | простота над полнотой: одно имя пункта, одно место проверки |
| Budget | `projects/agent-kit/assets/task-flow/measure/text.mjs` плюс 5; `projects/agent-kit/assets/task-flow/source/plan-text.mjs` плюс 3; new code files: 0; new dependencies: 0 |

## Этапы

### 1. Пункт «Цена» не пересматривает и не снимает

- **Steps:**
    1. Движок пропускает пункт «Цена» во всех читателях снятий, сценарии держат это, ловушка пакета называет пункты хода работы
       Check: `set -o pipefail; grep -q '^### SC-AK-2547 ' docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md && grep -q '^### SC-AK-2548 ' docs/specs/agent-kit/turn-guards/plan-read/plan-drift/scenarios.md && [ "$(VERBOSE=1 bash projects/agent-kit/tests/plan-drift.test.sh 2>&1 | grep -c -e '^  ok   SC-AK-2547 — «Отменено»' -e '^  ok   SC-AK-2547 — «Цена»' -e '^  ok   SC-AK-2548')" -ge 3 ] && bash projects/agent-kit/tests/plan-drift.test.sh 2>&1 | tail -1 | grep -q ' 0 провалов$' && grep -c 'An item of the decisions of the progress is read the same way' projects/agent-kit/assets/pitfalls/task-flow-plan.md` → = 1
    2. Раскладка несёт движок и ловушку
       Check: `pnpm -s run agent-kit:check >/dev/null 2>&1 && grep -c 'An item of the decisions of the progress is read the same way' .claude/skills/task-flow-plan/pitfalls.md` → = 1

### 2. Правило цикла: снятия до чтения, перечтение по делу

- **Steps:**
    1. Правило цикла велит перечитывать дифф после коммита кода или строки пересмотра, холодная часть велит закрыть превышения связей и след плана до первого чтения ролей названными командами
       Check: `[ "$(grep -c 'read anew after a commit that moves the code or a revision line' .claude/skills/task-delivery-loop/SKILL.md)" = 1 ] && [ "$(grep -c 'Before the first reading of the roles' .claude/skills/task-delivery-loop/pitfalls.md)" = 1 ] && [ "$(grep -c 'check-coupling.mjs --base' .claude/skills/task-delivery-loop/pitfalls.md)" -ge 1 ] && grep -c "rt_push_ready_unmet origin/<base>" .claude/skills/task-delivery-loop/pitfalls.md` → = 1

### 3. План эпика

- **Steps:**
    1. План эпика отмечает RT-4118 влитой, ставит RT-4124 в состав, порядок и источники, даёт её признак и называет новую ловушку в признаке G
       Check: `awk '/^\| 5 .*RT-4118.*\| влито/{a++} /^\| 6 .*RT-4124/{b++} /^- \*\*B \(RT-4124\):\*\*.*SC-AK-2547/{c++} /Порядок:.*RT-4118, RT-4124/{d++} /RT-4124 — находки обзора/{e++} /^- \*\*G .*read the same way/{f++} END{print (a && b && c && d && e && f) ? "ok" : "red " a+0 b+0 c+0 d+0 e+0 f+0}' docs/plans/post-049-fixes.md` → `ok`

Проверки сегодня красные: сценариев SC-AK-2547 и SC-AK-2548 нет, фраз правил нет, план эпика `red 000000`. Номера сценариев — следующие после наибольшего по всем веткам (2546 занят веткой RT-4093). Команда готовности `bash -c '. .claude/rt-kit/defaults/project.sh; . .claude/rt-kit/project.sh; . .claude/hooks/git-guard-push-ready.sh; rt_push_ready_unmet origin/<base>'` отвечает за 1,5 с и вызывается сама по себе.
