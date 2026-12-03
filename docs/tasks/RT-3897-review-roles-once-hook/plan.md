# План

**Task:** RT-3897 · **Branch:** RT-3897-review-roles-once-hook
**Behaviour:** unchanged — код приложений не трогается; меняются хук и тексты пакета правил: второй запуск роли в сессии по той же задаче отказан

## Точки

- **A:** второй вызов `Agent` с той же ролью проходит молча: в записи сессии плана RT-3887 176
  запусков ролей с файлом, из них 174 — трёх ролей ревью за 23 круга (число 169 в разборе — счёт
  основной сессии до её последних кругов). Петля дерева велит давать ревью «свежим читателям» и каждый круг шлёт весь дифф.
- **Эта задача доводит до:** второй запуск роли с файлом в `.claude/agents/` в той же сессии на той же
  ветке отказан; отказ называет id экземпляра и велит писать ему через `SendMessage` только то, что
  изменилось. Петля дерева, её образец и тела ролей пакета говорят то же.
- **Признак:** `bash projects/agent-kit/tests/role-once-guard.test.sh` зелёный, в том числе на строках
  настоящей записи хоста; строка таблицы решений сверена запуском хука.
- **Веха G эпика:** вышла версия `@rt-tools/agent-kit` с этим хуком: `npm view @rt-tools/agent-kit version`
  отвечает 0.44.0. Выпуск — шаг эпика после слияния, по кнопке владельца, в план задачи не входит.
- **Metric:** запусков одной роли на ветку в сессии. Прогон правила по записи сессии плана RT-3887:
  176 запусков ролей, из них 168 — повторные на той же ветке, правило отказывает все 168; у всех 176
  результатов запуска `canContinueAgent: true`, и у завершённых тоже. Прошли 8 первых запусков —
  по одному на пару «роль, ветка». Станет 1 на пару «роль, ветка».

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/hooks/role-once-guard.sh:rt_role_instance` — находит в записи сессии экземпляр той же роли, который хост может продолжить, запущенный на той же ветке; хук показывает только отказ через таблицу решений |
| Dependencies | хук подключает `hooks/hook-input.sh`, `hooks/decide.sh`, `hooks/utf8.sh`; его не подключает никто, его зовёт диспетчер по строке `rt-hook` |
| Coupling | no code: хук на shell, `check-coupling` судит модули `.mjs` и `.ts`; связи хука — три подключаемых файла выше |
| Patterns | Table of rows — `projects/agent-kit/assets/checks/decision-table.json:role_relaunch`, отказ и его слова живут строкой таблицы, как у соседних хуков; dropped: текст отказа внутри хука — его не видит перебор таблицы |
| Terms | экземпляр роли — запуск роли с его `agentId`; вводится в `docs/GLOSSARY.md` этой же правкой |
| Input | вызов `Agent` от хоста и строки записи сессии. Отказ — SC-AK-2150: прежний запуск той же роли на той же ветке, его результат несёт `agentId`, хост не сказал `canContinueAgent: false`, `SendMessage` ему не отказан; завершённый экземпляр тоже держит роль. Проход — SC-AK-2151: встроенный тип без файла, роль без прежнего запуска; SC-AK-2152: `canContinueAgent: false`, отказанный `SendMessage`, запуск на другой ветке; SC-AK-2153: вызов изнутри роли, нет записи, нет `jq`. Настоящие строки хоста — образец `projects/agent-kit/tests/fixtures/role-once-record.jsonl`. Все случаи — `projects/agent-kit/tests/role-once-guard.test.sh` |
| Bounds | задача запуска — поле `gitBranch` его строки в записи, задача вызова — ветка `cwd` вызова. Поля записи, которые хук читает: `gitBranch` строки, `tool_use` с `name` `Agent`, `Task` и `SendMessage` и их `input.subagent_type` и `input.to`, `tool_result` с `tool_use_id` и `is_error`, `toolUseResult.agentId`, `canContinueAgent`, `success`. 13 разложенных ролей в `.claude/agents/` сверяет `agent-kit:check`, текст — по пакету. Описание и текст задания не судятся вовсе: запуск без ключа в описании или с чужим ключом судится по ветке, как любой. `role-calls.sh` не меняется: он считает вызовы после запуска и не знает `agentId` прежних, а хуку нужен разбор до запуска. Хук ничего не пишет на диск. FAIL-OPEN без `jq` или записи: такая сессия не судится вовсе, цена — лишние запуски в ней, их видно в `role-call` |
| Priority | полнота отказа выше удобства: обход словами описания закрыт; проход остаётся только там, где хост сам говорит, что экземпляр не продолжить, или ветка другая |
| Budget | `projects/agent-kit/assets/hooks/role-once-guard.sh` up to 120 lines; `projects/agent-kit/tests/role-once-guard.test.sh` up to 140 lines; `projects/agent-kit/assets/checks/decision-table.json` plus 20; new code files: 2; new dependencies: 0 |

## След задачи

| What | Where |
| --- | --- |
| Code (правится) | `projects/agent-kit/assets/hooks/role-once-guard.sh` |
| Code (правится) | `projects/agent-kit/tests/role-once-guard.test.sh` |
| Code (правится) | `projects/agent-kit/tests/fixtures/role-once-record.jsonl` |
| Code (правится) | `projects/agent-kit/assets/checks/decision-table.json` |
| Roles (правится) | `projects/agent-kit/assets/agents/` |
| Roles (правится) | `.claude/agents/shame.md` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/` |
| Rules (правится) | `.claude/skills/task-delivery-loop/` |
| Rules (правится) | `.claude/skills/task-delivery-loop-run/` |
| Glossary (правится) | `docs/GLOSSARY.md` |
| Laws | `docs/constitution/work-conduct.md` |
| Release | `.github/workflows/publish-agent-kit.yml` |

## Что считается сделанным

- Второй запуск роли с файлом на той же ветке в той же сессии отказан, отказ называет id.
- Встроенные типы, мёртвый экземпляр, другая ветка и вызов изнутри роли проходят.
- Петля дерева не говорит «свежие читатели»; второй круг идёт тому же экземпляру через
  `SendMessage` с одним диффом исправлений; `goal-critic` на круге результата судит по слову владельца,
  даже если тот же экземпляр читал план.
- Тела ролей пакета велят принимать следующее ревью через `SendMessage`.
- Раскладка дерева сверена с пакетом; версию и журнал поднимает выпуск, не ветка.

## Этапы

### 1. Хук и строка таблицы

- **Steps:**
    1. Сценарии хука в наборе пакета на собранных и на настоящих строках записи
       Check: `grep -c -E 'SC-AK-215[0-3]' projects/agent-kit/tests/role-once-guard.test.sh` → >= 4
    2. Хук отказывает второй запуск и пропускает остальное
       Check: `bash projects/agent-kit/tests/role-once-guard.test.sh` → exit 0
    3. Строка таблицы решений сверена запуском хука
       Check: `jq -e '[.rows[] | select(.action == "role_relaunch" and .hook == "role-once-guard.sh")] | length == 1' projects/agent-kit/assets/checks/decision-table.json` → exit 0
- **Readiness sign:** набор хука зелёный, таблица без расхождений.
- **Verified by:** `node projects/agent-kit/assets/checks/decision-table.mjs --conform` — «mismatch 0»; `--walk` — «dead 0, unnamed 0».

### 2. Спецификация

- **Steps:**
    1. Правило, сценарии и привязка хука в спецификации охранников хода
       Check: `grep -c -E 'SC-AK-215[0-3]' docs/specs/agent-kit/turn-guards/scenarios.md` → >= 4
- **Readiness sign:** проверка спецификаций зелёная.
- **Verified by:** `node tools/check-specs.mjs` — код выхода 0.

### 3. Тексты правил и ролей

- **Steps:**
    1. Тела 13 ролей пакета и собственной роли дерева `shame` говорят, что следующее ревью приходит тому же экземпляру через `SendMessage`
       Check: `node -e "const fs=require('fs');const fs2=fs.readdirSync('projects/agent-kit/assets/agents/').map((f)=>'projects/agent-kit/assets/agents/'+f).concat('.claude/agents/shame.md');console.log(fs2.filter((f)=>!fs.readFileSync(f,'utf8').includes('SendMessage')).length)"` → `0`
    2. Петля дерева и её образец: роль один раз, второй круг — дифф исправлений через `SendMessage`, без «свежих читателей»
       Check: `node -e "const fs=require('fs');const t=['task-delivery-loop/SKILL.md','task-delivery-loop/pitfalls.md','task-delivery-loop-run/SKILL.md'].map((f)=>fs.readFileSync('.claude/skills/'+f,'utf8')).join('');console.log(/[Ff]resh readers/.test(t)||!t.includes('SendMessage')?'bad':'ok')"` → `ok`
    3. Слово «экземпляр роли» в глоссарии
       Check: `grep -c 'экземпляр роли' docs/GLOSSARY.md` → >= 1
- **Readiness sign:** тексты называют правило, проверка путей зелёная.
- **Verified by:** `node tools/check-doc-paths.mjs` — «no divergences».

### 4. Раскладка

- **Steps:**
    1. Раскладка дерева сверена с пакетом, хук разложен в дерево
       Check: `grep -c 'rt-kit v.*hooks/role-once-guard.sh' .claude/hooks/role-once-guard.sh` → `1`
- **Readiness sign:** раскладка без расхождений.
- **Verified by:** `pnpm run agent-kit:check` — код выхода 0.

## Чего эта работа не делает

- Не поднимает версию и не пишет журнал руками: это делает `publish-agent-kit.yml` при выпуске.
- Не трогает пайплайны `assets/workflows/feature.js` и `plan.js`: их агенты запускает инструмент
  `Workflow` только по прямой просьбе владельца, в запись сессии они не ложатся вызовами `Agent`, и
  хук их не видит. Свои пять линз `qa-engineer` они держат в одном прогоне, а не по кругам.
- Не правит строку RT-3897 в плане эпика RT-3886: о ней скажет основная сессия.
