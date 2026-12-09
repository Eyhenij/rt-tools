# План

**Task:** RT-4124 · **Branch:** RT-4124-progress-lines-reread
**Behaviour:** unchanged — тексты правил пакета и дерева, кода нет: «Задачей в этот эпик (Рекомендую)»
**Причина:** правила не велят записать в ход работы до чтения роли то, что набор и разбор архива всё равно потребуют — превышения связей, снятия следа плана, пункт «Цена», — и не говорят, что слово снятия в любом пункте решений, «Цена» включена, пересматривает план; каждая поздняя строка сдвигает отпечаток плана и заставляет `qa-engineer` перечитать дифф — `docs/archive/RT-4118-push-ahead-edit-guard.md`, слово владельца «Задачей в этот эпик (Рекомендую)»

## Точки

- **A:** на RT-4118 `qa-engineer` прочёл дифф 7 раз, на RT-4106…RT-4113 — по 2–3: пункт «Цена» со словами «отказ от», превышение связей и нетронутый файл следа плана легли в ход работы после его чтения. Счёт — команда метрики ниже.
- **Эта задача доводит до:** правило цикла велит до первого чтения ролей закрыть превышения связей и след плана названными командами, а «Цену» и «Отменено» записать до чтения, на ответе которого стартует набор; перечитывать дифф только после коммита, который двигает код или строку пересмотра; ловушка пакета говорит, что слово снятия в любом пункте решений пересматривает план, и «Цена» пишется без него. Метрика — чтения диффа `qa-engineer` на ветку, вниз; база RT-4118 = 7, ждём не больше 3 на следующих задачах; команда: `for f in ~/.claude/projects/-Users-eyhenij-WebstormProjects-rt-tools/*/subagents/agent-*.jsonl; do [ "$(jq -r .agentType "${f%.jsonl}.meta.json" 2>/dev/null)" = qa-engineer ] && jq -r 'select(.type=="assistant") | .gitBranch as $b | .message.content[]? | select(.type=="tool_use" and .name=="Bash") | select(.input.command | test("^\\s*node\\s+\\S*task-flow-script\\.mjs\\s+plan-diff-read\\s*$")) | $b' "$f"; done | sort | uniq -c`; журналы есть только на машине владельца. Читается в записи архива следующей задачи эпика или выпуска.
- **Признак:** фразы правил стоят на месте — проверки этапов 1 и 2; сегодня их нет.

## След задачи

| Что | Где |
| --- | --- |
| Ловушки хода работы, источник (правится) | `projects/agent-kit/assets/pitfalls/task-flow-plan.md` |
| Ловушки хода работы, раскладка (правится) | `.claude/skills/task-flow-plan/pitfalls.md` |
| Правило цикла задачи (правится) | `.claude/skills/task-delivery-loop/SKILL.md` |
| Холодная часть правила цикла (правится) | `.claude/skills/task-delivery-loop/pitfalls.md` |
| План эпика (правится) | `docs/plans/post-049-fixes.md` |

## Решение

Решения нет: правятся только тексты правил, кода и символов не прибавляется. Пропуск «Цены» в движке отвергнут после двух чтений плана: слова снятия читают пять мест (`measure/text.mjs:liftLines`, `source/plan-text.mjs:overrunItems`, `checks/coupling-plan.mjs`, `checks/plan-revised.mjs`, `rust/src/plan_steps.rs`), и все читают их одинаково — пропуск в части из них открыл бы снятие, которого отпечаток не держит.

## Этапы

### 1. Ловушка пакета

- **Steps:**
    1. Ловушка пакета называет пункты решений хода работы, «Цена» включена, и раскладка несёт её
       Check: `[ "$(grep -c 'An item of the decisions of the progress is read the same way' projects/agent-kit/assets/pitfalls/task-flow-plan.md)" = 1 ] && pnpm -s run agent-kit:check >/dev/null 2>&1 && grep -c 'An item of the decisions of the progress is read the same way' .claude/skills/task-flow-plan/pitfalls.md` → = 1

### 2. Правило цикла: записи до чтения, перечтение по делу

- **Steps:**
    1. Правило цикла велит перечитывать дифф после коммита кода или строки пересмотра, холодная часть велит закрыть превышения связей, след плана и «Цену» до чтения ролей названными командами
       Check: `[ "$(grep -c 'read anew after a commit that moves the code or a revision line' .claude/skills/task-delivery-loop/SKILL.md)" = 1 ] && [ "$(grep -c 'Before the first reading of the roles' .claude/skills/task-delivery-loop/pitfalls.md)" = 1 ] && [ "$(grep -c 'check-coupling.mjs --base' .claude/skills/task-delivery-loop/pitfalls.md)" -ge 1 ] && [ "$(grep -c 'rt_push_ready_unmet origin/<base>' .claude/skills/task-delivery-loop/pitfalls.md)" -ge 1 ] && grep -c '«Цена» and «Отменено» are written before the reading the set starts on' .claude/skills/task-delivery-loop/pitfalls.md` → = 1

### 3. План эпика

- **Steps:**
    1. План эпика отмечает RT-4118 влитой, ставит RT-4124 в состав, порядок и источники, даёт её признак и называет новую ловушку в признаке G
       Check: `awk '/^\| 5 .*RT-4118.*\| влито/{a++} /^\| 6 .*RT-4124/{b++} /^- \*\*B \(RT-4124\):\*\*.*read the same way/{c++} /Порядок:.*RT-4118, RT-4124/{d++} /RT-4124 — находки обзора/{e++} /^- \*\*G .*read the same way/{f++} END{print (a && b && c && d && e && f) ? "ok" : "red " a+0 b+0 c+0 d+0 e+0 f+0}' docs/plans/post-049-fixes.md` → `ok`

Проверки сегодня красные: фраз правил нет, план эпика `red 000000`. Команда готовности `bash -c '. .claude/rt-kit/defaults/project.sh; . .claude/rt-kit/project.sh; . .claude/hooks/git-guard-push-ready.sh; rt_push_ready_unmet origin/<base>'` отвечает за 2 с, вызывается сама по себе и печатает открытые шаги и нетронутый след с тем, как их закрыть.
