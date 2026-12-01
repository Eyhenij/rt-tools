# Plan

**Task:** RT-3796 · **Branch:** RT-3796-dispatcher-broken-node
**Spec:** `docs/specs/agent-kit/dispatch/spec.md`
**Behaviour:** changes

## Points

- **A:** измерено на ветке эпика. С `jq`, который не запускается, проходят `git push --force origin
  main` и `git commit --no-verify`. С неработающим или старым `node` проходит `git commit
  --no-verify`, с неработающим perl — отправка в `main`. Проверка цели и стратег измерили ещё: `node`,
  который печатает версию и не исполняет сценарий, `node` и `jq` с кодом 0 без вывода, `node` 14 в
  дереве без `.nvmrc`. `commit-msg.sh` при версии `node` не по `.nvmrc` пропускает сообщение.
- **This task reaches:** команда, которая не исполняет проверочный код, считается отсутствующей. Узел
  не по пину заменяется узлом из nvm. Без годного узла действие запрещено, и проходит одна команда
  установки. Без пина нужен узел 20 или новее.
- **Sign:** `bash projects/agent-kit/tests/hooks-broken-command.test.sh` несёт случаи по каждому виду
  и краснеет на хуках ветки эпика по каждому. Видят исполнитель, конвейер и владелец, чей вызов
  получает отказ.
- **Milestone G of the epic:** «пакет выпущен версией 0.43.0» из `docs/plans/hooks-limit-and-silence.md`.
  Эта задача даёт вехе отказ и там, где команда есть, но не годится.
- **Metric:** нет: проверка на негодной команде пропускала действие молча.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/hooks/facts.sh:rt_command_starts` — исполняет проверочный код найденной команды и сверяет вывод; `projects/agent-kit/assets/hooks/facts.sh:rt_node_pinned_dir` — отдаёт каталог первого запускающегося подходящего узла под nvm; `projects/agent-kit/assets/hooks/facts.sh:rt_node_newest_dir` — отдаёт каталог старшего запускающегося узла под nvm не старее 20; `projects/agent-kit/assets/hooks/facts.sh:rt_node_pin_mismatch` — судит узел тем же выбором; `projects/agent-kit/assets/hooks/facts.sh:rt_hook_needs` — git-хуки спрашивают годность `node` и `jq`; `projects/agent-kit/assets/hooks/dispatch.sh:rt_dispatch_node` — выбирает узел вызова; `projects/agent-kit/assets/hooks/dispatch.sh:rt_dispatch_missing` — отказывает и называет выход; `projects/agent-kit/assets/hooks/commit-msg.sh:rt_node_pin_mismatch` — вне конвейера отказывает по несовпадению пина |
| Dependencies | диспетчер и git-хуки спрашивают годность и пин у `facts.sh`; `facts.sh` не подключает диспетчер и зовёт `rt_limited`, только когда диспетчер уже подключил его и perl прошёл свой запуск; `pre-push.sh` судит пин своей строкой, как раньше |
| Coupling | `projects/agent-kit/assets/hooks/dispatch.sh` outgoing 4 → 4; `projects/agent-kit/assets/hooks/facts.sh` outgoing 1 → 2; `projects/agent-kit/assets/hooks/commit-msg.sh` outgoing 3 → 3 |
| Patterns | Information Expert — `projects/agent-kit/assets/hooks/facts.sh:rt_command_starts`: годность команды и выбор узла знает модуль фактов; отвергнуто: свой проверочный запуск в диспетчере и в git-хуках |
| Terms | новых слов нет |
| Input | от машины: узел по пину из PATH и из nvm; узел не по пину с подходящим под nvm и без него; новая заплатка внутри пина; пин из двух частей; пин-псевдоним; нет пина и узел 14 или 22; узел под nvm не запускается, а соседний годен; `node` печатает версию и не исполняет сценарий; `node`, `jq`, perl с кодом 0 без вывода и с кодом 1; проверочный запуск за пределом; пин только в копии вызова; нет `facts.sh`, он не разбирается или старой версии; пин в маркерах слияния; незаконченное слияние при каждом отказе; команда установки точно и с хвостом; нет `nvm.sh`; сообщение коммита при узле не по пину вне конвейера и под `CI`. SC-AK-2046, `projects/agent-kit/tests/hooks-broken-command.test.sh` |
| Bounds | строгий корень — корень сессии, когда он задан, иначе дерево хуков; несовпадение судится только по его пину; пин копии вызова и пин дерева хуков без строгого пина служат поиску узла; найденный без строгого пина узел не старее 20; граница 20 действует в диспетчере, git-хуки без пина судят на любом запускающемся узле; пин-псевдоним пином не считается; perl проверяется первым и без ограничителя, `node` и `jq` — под пределом 10 с, когда perl годен; проходит только точная строка `source "${NVM_DIR:-$HOME/.nvm}/nvm.sh" --no-use && nvm install <версия>` отдельным вызовом, когда `jq` и perl годны и `nvm.sh` есть; выходы из слияния проходят; под `CI` отправка и сообщение коммита не судятся по пину; настройки дерева пакет не переписывает |
| Priority | непроверенное действие не проходит, даже если работа встаёт; выход из несовпадения пина — одна команда установки по ответу владельца; проверочные запуски добавляют каждому вызову диспетчера около 50 мс, это называется в вопросе об одобрении |
| Budget | `projects/agent-kit/assets/hooks/dispatch.sh` плюс 75; `projects/agent-kit/assets/hooks/facts.sh` плюс 70; `projects/agent-kit/assets/hooks/commit-msg.sh` плюс 8; `projects/agent-kit/tests/hooks-broken-command.test.sh` до 320 строк; `projects/agent-kit/tests/dispatch.test.sh` плюс 4; `projects/agent-kit/tests/hooks-time-limit.test.sh` плюс 3; `projects/agent-kit/tests/turn-exit-guard.test.sh` плюс 0; `projects/agent-kit/tests/push-set-runs.test.sh` плюс 6; `projects/agent-kit/tests/task-flow-script-node.test.sh` плюс 4; `projects/agent-kit/CHANGELOG.md` плюс 16; new code files: 1; new dependencies: 0 |

## Task footprint

| What              | Where                                            |
| ----------------- | ------------------------------------------------ |
| Specs (правится)  | `docs/specs/agent-kit/dispatch/`                 |
| Specs (правится)  | `docs/specs/agent-kit/pre-push-hook/`            |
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

- С `node`, `jq` или perl, которые не исполняют проверочный код, диспетчер запрещает вызов
  инструмента и конец хода. Отказ называет команду, её путь, кто и чем её чинит. При негодном perl
  названа только perl.
- С узлом не по пину строгого корня диспетчер судит на подходящем запускающемся узле из nvm. Без него
  он запрещает действие и называет пин, найденную версию и каталог, где искал. Отказ называет команду
  установки и второй ход — каталог годного узла в PATH под `env`.
- Строка установки, взятая из текста отказа, проходит отдельным вызовом и доходит до `nvm install` на
  поддельном `nvm.sh` без выбранной версии. Та же строка с хвостом запрещена.
- Без пина и с узлом старее 20 диспетчер берёт старший запускающийся узел nvm 20 или новее. Без такого
  он запрещает действие и называет требование, а проходит установка версии 20.
- Пин только в копии вызова при годном узле отказа не даёт.
- Узел по пину в PATH проходит без отказа.
- Без исправного `facts.sh` диспетчер запрещает действие, а выходы из слияния проходят.
- `commit-msg.sh` вне конвейера отказывает без запускающегося `node` или `jq` и при узле не по пину;
  под `CI` пин не судится.
- Новый набор на хуках ветки эпика краснеет по каждому виду из шага 1.3.
- Журнал пакета несёт «После обновления»: команды, Node 20, `nvm install` по `.nvmrc`, `timeout`
  записей диспетчера, коммит и отправку, хуки мимо диспетчера.
- План эпика называет в точке D все виды, в точке E — зависший проверочный запуск perl, а веха G —
  пары про негодный `node` и узел не по пину.

## Stages

### 1. Негодная команда и узел не по пину запрещают действие

- **Steps:**
    1. Диспетчер запрещает негодную команду, узел не по пину и старее 20 и пропускает установку
       Check: `bash -c 'set -o pipefail; f=projects/agent-kit/tests/hooks-broken-command.test.sh; for k in "SC-AK-2050" "пин только в копии вызова" "узел по пину из PATH"; do grep -q "$k" $f || { echo "нет: $k"; exit 1; }; done; cd projects/agent-kit/tests && for s in dispatch hooks-time-limit turn-exit-guard push-set-runs task-flow-script hooks-silent-pass hooks-broken-command; do bash $s.test.sh | tail -1 | grep -q ", 0 провалов$" || { echo "$s"; exit 1; }; done; echo green'` → /green$/
    2. Git-хуки отказывают без годной команды, а сообщение коммита — и при узле не по пину
       Check: `bash -c 'set -o pipefail; grep -q "SC-AK-2048" projects/agent-kit/tests/hooks-broken-command.test.sh && cd projects/agent-kit/tests && bash pre-push.test.sh | tail -1 | grep -q ", 0 провалов$" && bash hooks-broken-command.test.sh | tail -1'` → /, 0 провалов$/
    3. Новый набор краснеет на хуках ветки эпика по каждому виду
       Check: `bash -c 'd=$(mktemp -d) && cp -R projects/agent-kit/assets/hooks "$d/hooks" && for f in dispatch commit-msg facts; do git show origin/RT-3778-hooks-limit-and-silence:projects/agent-kit/assets/hooks/$f.sh > "$d/hooks/$f.sh"; done; o=$(HOOKS_OVERRIDE="$d/hooks" bash projects/agent-kit/tests/hooks-broken-command.test.sh); for k in "SC-AK-2046 — негодный node" "SC-AK-2046 — node печатает версию и не исполняет сценарий" "SC-AK-2046 — node с кодом 0 без вывода" "SC-AK-2046 — негодный jq" "SC-AK-2046 — jq с кодом 0 без вывода" "SC-AK-2046 — негодный perl" "SC-AK-2046 — perl с кодом 0 без вывода" "SC-AK-2047 — узел не по пину" "SC-AK-2048 — коммит при узле не по пину" "SC-AK-2049 — узел без пина старее 20" "SC-AK-2050 — выход установкой"; do printf "%s\n" "$o" | grep -q "FAIL $k" || { echo "не краснеет: $k"; exit 0; }; done; echo all-red'` → /all-red$/
- **Readiness sign:** каждый вид из точки A запрещён.
- **Verified by:** шаг 1.3 — последняя строка `all-red`.

### 2. Тексты

- **Steps:**
    1. Описания поведения, описание пакета и план эпика называют негодную команду, пин и установку
       Check: `bash -c 'set -o pipefail; pnpm run -s agent-kit:check >/dev/null && node tools/check-specs.mjs >/dev/null && grep -q "SC-AK-2050" docs/specs/agent-kit/dispatch/scenarios.md && ! grep -q "takes the pinned one only when PATH has no node" docs/specs/agent-kit/dispatch/spec.md && grep -q "nvm install" projects/agent-kit/README.md && grep -q "негодный node" docs/plans/hooks-limit-and-silence.md && grep -q "проверочный запуск perl" docs/plans/hooks-limit-and-silence.md && echo same'` → /same$/
    2. Журнал пакета получает раздел о том, что сделать после обновления
       Check: `bash -c 's=$(awk "/^## \\[Unreleased\\]/{p=1;next} /^## /{p=0} p" projects/agent-kit/CHANGELOG.md); for w in "### После обновления" "nvm install" "timeout" "perl" "Node 20" "коммит" "мимо диспетчера"; do printf "%s" "$s" | grep -q "$w" || { echo "нет: $w"; exit 0; }; done; echo full'` → /full$/
- **Readiness sign:** пакет, описания поведения, журнал и разложенные копии говорят одно.
- **Verified by:** `node tools/check-specs.mjs` — exit 0.

## What this work does not do

- Зависший проверочный запуск perl и проверка без своего предела остаются за RT-3797.
- Статья закона не меняется: уточнение о командах спрашивается в разборе RT-3797.
- Пин-псевдоним `lts/*` не судится как пин: для него действует граница 20.
- Хук, подключённый мимо диспетчера, на негодной команде по-прежнему пропускает.
- При отказе по узлу вход в сессию не получает законов и состояния задачи: ветки не зовутся.
- Выпуск пакета и проверка вехи G — последний пункт эпика.
