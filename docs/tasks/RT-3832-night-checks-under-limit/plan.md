# Plan

**Task:** RT-3832 · **Branch:** RT-3832-night-checks-under-limit
**Путь:** полный · меняется поведение проверок ночи и диспетчера
**Spec:** `docs/specs/agent-kit/dispatch/spec.md`
**Behaviour:** changes

## Points

- **A:** после вливания главной в ветку эпика движок ночи идёт своим `alarm`, дочерние процессы по
  пределу живут. Зависший движок пропускает вопрос, вход в режим плана и окно разрешения. Диспетчер на
  событии `PermissionRequest` за пределом ветки, без нужной команды, без своих файлов, при неразобранной
  ветке и без временного файла окно не запрещает. `node tools/check-specs.mjs` называет 9 расхождений,
  `node tools/check-file-size.mjs` — 5.
- **This task reaches:** зависшая ночная проверка запрещает действие, называет, чем поднять предел, и
  велит не повторять впустую. Процессы движка после этого не остаются. Окно разрешения запрещено там же,
  где вызов инструмента. Номера сценариев не повторяются, файлы укладываются в предел.
- **Sign:** наборы `night-ask-guard`, `night-permission-guard`, `decide`, `hooks-time-limit`,
  `hooks-branch-limit` и `hooks-broken-command` несут случаи SC-AK-2069 и SC-AK-2070 и проходят; обе
  проверки дерева выходят с кодом 0. Видят исполнитель, конвейер и владелец, чьё действие получает отказ.
- **Milestone G of the epic:** «пакет выпущен версией 0.43.0» из `docs/plans/hooks-limit-and-silence.md`.
  Пар выводов в признаке вехи становится семь. Седьмая на установленном пакете: с
  `RT_NIGHT_CALL_LIMIT=1` и зависающим `RT_FLOW_ENGINE` вопрос и окно разрешения получают отказ с этой
  переменной, окно — решением приложения с кодом 0; без зависания отказа нет;
  `dispatch.sh PermissionRequest` без `jq` запрещает окно, с `jq` — нет.
- **Metric:** нет: после слияния зависшая ночная проверка пропускала действие молча.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/hooks/night-call.sh:rt_night_call` — спрашивает движок о ночи под общим ограничителем и за пределом возвращает код 124; `projects/agent-kit/assets/hooks/night-call.sh:rt_night_limit` — даёт предел движка ночи с переменной `RT_NIGHT_CALL_LIMIT`; `projects/agent-kit/assets/hooks/night-call.sh:rt_night_refused` — отвечает событию отказом по этому пределу и называет ход ночи; `projects/agent-kit/assets/hooks/night-permission-guard.sh:permission_refusal` — запрещает окно ночью и за пределом движка; `projects/agent-kit/assets/hooks/decide.sh:rt_decide` — вопрос проверки за пределом движка становится отказом; `projects/agent-kit/assets/hooks/time-limit.sh:rt_window_deny` — пишет веткам отказ в форме окна разрешения и отличает годную редакцию файла; `projects/agent-kit/assets/hooks/dispatch.sh:rt_dispatch_window_deny` — пишет отказ окна самого диспетчера без чужих файлов; `projects/agent-kit/assets/hooks/dispatch.sh:rt_dispatch_refusing` — называет события, которые диспетчер запрещает; `projects/agent-kit/assets/hooks/answers.sh:rt_answer_journal` — кладёт в ответ на ввод свежие строки журнала конца хода; `projects/agent-kit/assets/hooks/answers.sh:rt_answer_unparsed` — даёт слова об отказе ветки, которая не разбирается |
| Dependencies | `night-call.sh` подключает `time-limit.sh`; вызывающие спрашивают предел и отказ только у `night-call.sh`; `time-limit.sh` и `answers.sh` не подключают ничего |
| Coupling | `projects/agent-kit/assets/hooks/night-call.sh` outgoing 0 → 1; `projects/agent-kit/assets/hooks/night-ask-guard.sh` outgoing 4 → 4; `projects/agent-kit/assets/hooks/night-permission-guard.sh` outgoing 4 → 4; `projects/agent-kit/assets/hooks/decide.sh` outgoing 5 → 5; `projects/agent-kit/assets/hooks/time-limit.sh` outgoing 0 → 0; `projects/agent-kit/assets/hooks/dispatch.sh` outgoing 5 → 5; `projects/agent-kit/assets/hooks/answers.sh` outgoing 0 → 0 |
| Patterns | Information Expert — `projects/agent-kit/assets/hooks/night-call.sh:rt_night_refused`: предел ночи и его переменную знает тот, кто зовёт движок; отвергнуто: считать предел в трёх вызывающих. Single Responsibility — `projects/agent-kit/assets/hooks/answers.sh:rt_answer_unparsed`: диспетчер длиннее 500 строк, а слова в ответ события уже у этого файла; отвергнуто: новый файл помощника, его пришлось бы вписать в наборы и таблицу решений. Null Object нет, а форма отказа окна названа дважды — `projects/agent-kit/assets/hooks/dispatch.sh:rt_dispatch_window_deny`: диспетчер обязан запретить окно и тогда, когда файл с общим писателем потерян или прежний; отвергнуто: один писатель в этом файле, с ним окно открывалось бы |
| Terms | новых слов нет |
| Input | от движка ночи: ночь, день, упавший, отсутствующий, за пределом с живым потомком, переменная предела поднятая и с нечислом; от приложения: вопрос, вход в режим плана, вопрос проверки, окно разрешения; от диспетчера на окне: ветка за пределом, неразобранная ветка, ветка с кодом 2, нет perl, нет `jq`, негодный `node`, нет или прежний `time-limit.sh`, прежний `answers.sh`, нет временного файла, зависший `jq` на ответе, выход из слияния, другая команда при слиянии, установка `node`. SC-AK-2069, `projects/agent-kit/tests/night-permission-guard.test.sh`. SC-AK-2070, `projects/agent-kit/tests/hooks-branch-limit.test.sh` |
| Bounds | предел ночи 10 с и имя переменной не меняются; упавший и отсутствующий движок пропускает, как в главной; проверки ночи ничего не разрешают; тексты отказов из таблицы решений не меняются; номера сценариев главной не меняются, их тексты о пропуске по пределу меняются; пределы длины файлов и список исключений не меняются |
| Priority | непроверенное действие не проходит; ложный отказ днём при зависшем движке принят: отказ называет переменную |
| Budget | `projects/agent-kit/assets/hooks/night-call.sh` до 70 строк; `projects/agent-kit/assets/hooks/dispatch.sh` до 498 строк; `projects/agent-kit/assets/hooks/answers.sh` до 130 строк; `projects/agent-kit/assets/hooks/time-limit.sh` плюс 14; `projects/agent-kit/assets/hooks/night-ask-guard.sh` плюс 8; `projects/agent-kit/assets/hooks/night-permission-guard.sh` плюс 6; `projects/agent-kit/assets/hooks/decide.sh` плюс 8; new code files: 0; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/dispatch/` |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/` |
| Specs (правится) | `docs/specs/agent-kit/decision-table/` |
| Laws | `docs/constitution/verifiability.md` |
| Rules | `.claude/skills/testing/` |
| Code (правится) | `projects/agent-kit/assets/hooks/` |
| Code (правится) | `projects/agent-kit/assets/rules/turn-conduct.md` |
| Code (правится) | `projects/agent-kit/tests/` |
| Code (правится) | `projects/agent-kit/src/lib/hooks-map-timeout.spec.ts` |
| Code (правится) | `.claude/hooks/` |
| Rules (правится) | `.claude/skills/turn-conduct/SKILL.md` |
| Docs (правится) | `projects/agent-kit/CHANGELOG.md` |
| Docs (правится) | `projects/agent-kit/CHANGELOG-0.38.0-0.39.1.md` |
| Plan (правится) | `docs/plans/hooks-limit-and-silence.md` |

## What counts as done

- Движок ночи идёт под `rt_limited`. По пределу снимается вся группа процессов. Голого `alarm` нет ни в
  одном хуке пакета, и это держит постоянный случай набора.
- За пределом движка ночи запрещены вопрос, вход в режим плана, вопрос проверки из таблицы решений и
  окно разрешения. Отказ называет `RT_NIGHT_CALL_LIMIT` и велит при повторе брать путь без окна.
- Упавший и отсутствующий движок пропускает, как прежде. Движок в пределе днём ничего не меняет.
- Диспетчер на `PermissionRequest` запрещает окно решением приложения с кодом 0: за пределом ветки, при
  неразобранной ветке и ветке с ненулевым кодом, без нужной команды, без годного `node`, без годного
  `time-limit.sh` или `answers.sh`, без временного файла и при зависшем `jq` на ответе.
- Годный `time-limit.sh` несёт `rt_window_deny`, годный `answers.sh` — обе новые функции. Прежняя
  редакция любого из них считается негодной.
- Каждый запрещающий случай SC-AK-2070 требует код 0 и `.hookSpecificOutput.decision.behavior == "deny"`.
  Перебор пар веток ждёт того же на `PermissionRequest`. Случаи запрета краснеют на хуках коммита
  `8229e6ffa`.
- Две команды выхода из слияния и установка `node` проходят и окно.
- Наборы ночных проверок берут хуки из `$HOOKS`, а не из `$ASSETS`.
- Тексты хуков и договорённостей о пропуске не обещают его по пределу и без команды.
- Сценарии эпика носят номера 2060–2068, номера главной не тронуты.
- `node tools/check-specs.mjs` и `node tools/check-file-size.mjs` выходят с кодом 0.
- Договорённости о ночи называют отказ по пределу, договорённость диспетчера и его шапка называют окно
  разрешения среди запрещаемых событий.
- Установленная копия совпадает с пакетом, раздел «Unreleased» журнала называет перемену, веха G плана
  эпика несёт семь пар.

## Stages

### 1. Ночные проверки запрещают за пределом

- **Steps:**
    1. Движок ночи идёт под общим ограничителем, и за пределом проверки ночи запрещают действие
       Check: `bash -c 'd=$(mktemp -d) || exit 1; trap "rm -rf \"${d:?}\"" EXIT; git archive 8229e6ffa projects/agent-kit/assets | tar -x -C "$d" || exit 1; o=$(for t in night-ask-guard night-permission-guard decide hooks-time-limit; do VERBOSE=1 bash projects/agent-kit/tests/$t.test.sh 2>&1; done); p=$(for t in night-ask-guard night-permission-guard decide; do HOOKS_OVERRIDE="$d/projects/agent-kit/assets/hooks" bash projects/agent-kit/tests/$t.test.sh 2>&1; done); for k in "вопрос за пределом движка запрещён" "вход в режим плана за пределом запрещён" "отказ вопроса называет переменную предела" "окно разрешения за пределом движка запрещено" "отказ окна называет переменную предела" "вопрос проверки за пределом движка запрещён" "отказ вопроса проверки называет переменную предела" "отказ называет ход ночи без повтора" "нечисло в переменной не снимает предел" "поднятая переменная меняет исход" "потомок движка снят по пределу"; do printf "%s\n" "$o" | grep -q "  ok .*SC-AK-2069 — $k" || { echo "нет: $k"; exit 0; }; printf "%s\n" "$p" | grep -q "FAIL .*SC-AK-2069 — $k" || { echo "зелёный на прежних хуках: $k"; exit 0; }; done; for k in "движок в пределе днём пропускает" "отсутствующий движок пропускает" "голого alarm нет ни в одном хуке"; do printf "%s\n" "$o" | grep -q "  ok .*SC-AK-2069 — $k" || { echo "нет: $k"; exit 0; }; done; [ "$(printf "%s\n" "$o" | grep -c " 0 провалов$")" = 4 ] || { echo red; exit 0; }; echo green'` → /green$/
    2. Диспетчер запрещает окно разрешения там же, где вызов инструмента
       Check: `bash -c 'd=$(mktemp -d) || exit 1; trap "rm -rf \"${d:?}\"" EXIT; git archive 8229e6ffa projects/agent-kit/assets | tar -x -C "$d" || exit 1; for t in hooks-branch-limit hooks-broken-command; do VERBOSE=1 bash projects/agent-kit/tests/$t.test.sh >"$d/new-$t" 2>&1 & HOOKS_OVERRIDE="$d/projects/agent-kit/assets/hooks" bash projects/agent-kit/tests/$t.test.sh >"$d/old-$t" 2>&1 & done; wait; o=$(cat "$d"/new-*); p=$(cat "$d"/old-*); for k in "ветка за пределом запрещает окно" "неразобранная ветка запрещает окно" "ветка с кодом 2 запрещает окно" "без time-limit.sh окно запрещено" "прежний time-limit.sh запрещает окно" "прежний answers.sh запрещает окно" "без временного файла окно запрещено" "зависший jq на ответе запрещает окно" "без perl окно запрещено" "без jq окно запрещено" "негодный node запрещает окно" "другая команда при слиянии запрещена в окне"; do printf "%s\n" "$o" | grep -q "  ok .*SC-AK-2070 — $k" || { echo "нет: $k"; exit 0; }; printf "%s\n" "$p" | grep -q "FAIL .*SC-AK-2070 — $k" || { echo "зелёный на прежних хуках: $k"; exit 0; }; done; for k in "выход из слияния проходит окно" "установка node проходит окно"; do printf "%s\n" "$o" | grep -q "  ok .*SC-AK-2070 — $k" || { echo "нет: $k"; exit 0; }; done; [ "$(printf "%s\n" "$o" | grep -c " 0 провалов$")" = 2 ] || { echo red; exit 0; }; echo green'` → /green$/
    3. Тексты хуков говорят то же, что хуки делают
       Check: `bash -c 'awk "FNR==1{f=0} /FAIL-OPEN/{f=1} !/^#/{f=0} f" projects/agent-kit/assets/hooks/*.sh | grep -E "no (node|jq|perl)|past [0-9]|past .RT_|limit" | wc -l | tr -d " "'` → `0`
- **Readiness sign:** на зависшем движке ночи вопрос и окно разрешения запрещены.
- **Verified by:** `bash projects/agent-kit/tests/night-permission-guard.test.sh` — последняя строка кончается «0 провалов»

### 2. Проверки сценариев и длины сходятся

- **Steps:**
    1. Девять сценариев эпика получают номера 2060–2068
       Check: `bash -c 'node tools/check-specs.mjs >/dev/null 2>&1 || { echo red; exit 0; }; base=$(git merge-base HEAD origin/main) || exit 1; cd projects/agent-kit; old="SC-AK-20(39|40|41|46|47|52|53|54|55)"; if grep -rqE "$old([^0-9]|$)" tests/hooks-silent-pass.test.sh tests/hooks-broken-command.test.sh tests/hooks-branch-limit.test.sh src/lib/hooks-map-timeout.spec.ts ../../docs/specs/agent-kit/dispatch; then echo "старый номер"; exit 0; fi; for f in turn-exit-guard-night conscience-guard turn-capped-notice real-hooks decide night-ask-guard night-permission-guard flow-step-guard decision-table turn-replay; do a=$(git show "$base:projects/agent-kit/tests/$f.test.sh" | grep -oE "$old" | sort | uniq -c); b=$(grep -oE "$old" tests/$f.test.sh | sort | uniq -c); [ "$a" = "$b" ] || { echo "тронут: $f"; exit 0; }; done; git diff --quiet "$base" -- tests/fixtures ../../tools/tests/kit-approval-guard.test.sh || { echo "тронуты случаи главной"; exit 0; }; for f in turn-guards decision-table; do a=$(git grep -ohE "$old" "$base" -- "../../docs/specs/agent-kit/$f" | sort | uniq -c); b=$(grep -rohE "$old" "../../docs/specs/agent-kit/$f" | sort | uniq -c); [ "$a" = "$b" ] || { echo "тронуты номера: $f"; exit 0; }; done; for i in 2060 2061 2062 2063 2064 2065 2066 2067 2068; do grep -rqE "SC-AK-$i([^0-9]|$)" tests src || { echo "нет: $i"; exit 0; }; done; for t in hooks-silent-pass hooks-broken-command hooks-branch-limit; do bash tests/$t.test.sh >/dev/null 2>&1 || { echo "red: $t"; exit 0; }; done; echo green'` → /green$/
    2. Пять длинных файлов укладываются в предел
       Check: `bash -c 'git diff --quiet 8229e6ffa -- tools/file-size-allowlist.json tools/check-file-size.mjs && node tools/check-file-size.mjs >/dev/null 2>&1 && echo green || echo red'` → /green$/
- **Readiness sign:** обе проверки дерева выходят с кодом 0.
- **Verified by:** `node tools/check-specs.mjs` — последняя строка без расхождений

### 3. Тексты и установленная копия

- **Steps:**
    1. Договорённости, журнал пакета, веха эпика и установленная копия несут перемену
       Check: `bash -c 'awk "/^## .Unreleased/{f=1;next} /^## /{f=0} f" projects/agent-kit/CHANGELOG.md | grep -q "Ночная проверка за пределом" && ! grep -rq "broken or past" docs/specs/agent-kit/turn-guards && grep -rq "RT_NIGHT_CALL_LIMIT" docs/specs/agent-kit/turn-guards && ! grep -q "three refused events" docs/specs/agent-kit/dispatch/spec.md && sed -n 1,35p projects/agent-kit/assets/hooks/dispatch.sh | grep -q "permission window" && grep -q "семь пар" docs/plans/hooks-limit-and-silence.md && grep -q "RT_NIGHT_CALL_LIMIT" docs/plans/hooks-limit-and-silence.md && node tools/check-doc-paths.mjs >/dev/null 2>&1 && pnpm run -s agent-kit:check >/dev/null 2>&1 && echo green || echo red'` → /green$/
- **Readiness sign:** установленная копия совпадает с пакетом.
- **Verified by:** `pnpm run -s agent-kit:check` — код 0

## What this work does not do

- Две проверки вида `agent` по своему пределу пропускают действие — эпик RT-3802.
- Вызовы `git` самим диспетчером, git-хуки и хуки мимо диспетчера без предела: вопрос владельцу до PR
  эпика в главную.
- Вызовы `jq` и `node` внутри ночных проверок своего предела не получают: их ограничивает предел ветки
  диспетчера.
- Проверка совести при зависшем движке ночи конец хода запрещает, но закрывает отказ дневными словами.
- Окно разрешения на выход из слияния и на установку `node` ночью по-прежнему стоит до утра: без него
  поломку нечем чинить.
