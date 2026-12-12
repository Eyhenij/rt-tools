# Plan

**Task:** RT-3866 · **Branch:** RT-3866-refusal-goes-to-decider
**Spec:** `docs/specs/agent-kit/decision-table/fork/spec.md`
**Behaviour:** changes
**Cause:** после одобрения плана текст отказа проверки по-прежнему зовёт владельца: общий хвост и хвосты в текстах строк таблицы решений велят «принести владельцу цену обхода и ждать его слова», «спросить владельца», «показать разбор владельцу» — `docs/plans/agent-decides-alone.md`, точка B RT-3866; слово владельца «После планирования агент не должен никак тревожить человека или что-то у него уточнять»

## Points

- **A:** днём после одобрения плана 619 строк таблицы решений с общим хвостом и 67 строк с хвостом в
  тексте велят ждать слова владельца. После слияния главной проверка вопросов после плана пропускает окно:
  команда `ask-call` выпала из движка, сценарии `after-plan-ask-guard` — 6 ok, 12 провалов.
- **This task reaches:** днём после одобрения плана ни один отказ проверки, прошедший через таблицу решений,
  не зовёт владельца: вместо зова — решатель `fork.mjs`. До плана, ночью и при сломанном движке текст прежний.
  Окно вопроса после плана снова отказано.
- **Sign:** `bash projects/agent-kit/tests/after-plan-refusal.test.sh` — случаи SC-AK-90010…SC-AK-90013
  зелёные, среди них проход по всем 693 строкам таблицы с решением `deny`; их видит ревью и набор перед
  отправкой.
- **Milestone G of the epic:** выпуск `@rt-tools/agent-kit` с задачами эпика, и задача после выпуска проходит
  от одобрения плана до PR без единого окна владельцу.
- **Metric:** зовы владельца в отказах после одобрения плана, вниз; база — 686 строк таблицы с зовом (619 + 67);
  окна на задачу измерит веха G по журналу после выпуска.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/hooks/after-plan-call.sh:rt_after_plan` — одно место признака «план ветки одобрен и не ночь» по команде движка `ask-call`; его берут и проверка вопросов, и тексты отказов. `projects/agent-kit/assets/hooks/deny-tail.sh:rt_after_plan_text` — переписывает готовый текст отказа: каждая фраза зова владельца из точного списка спеки заменяется ходом решателя; ход решателя выбирает путь и не откладывает и не отмечает шаг плана; основание `--by owner` и слова «the owner's word» в нём не трогаются; окна `ask` и пропуски `allow` не переписываются. `projects/agent-kit/assets/hooks/decide.sh:rt_decide` — зовёт их перед выдачей отказа на пути бинарника и node. `projects/agent-kit/assets/checks/task-flow-script.mjs:runAskCall` — возвращается из ветки эпика |
| Dependencies | `decide.sh` и `after-plan-ask-guard.sh` подключают `after-plan-call.sh`; `after-plan-call.sh` подключает `time-limit.sh` и зовёт движок `task-flow-script.mjs`; `after-plan-ask-guard.sh` больше не подключает `time-limit.sh` сам; `deny-tail.sh` ничего не подключает |
| Coupling | `projects/agent-kit/assets/hooks/after-plan-call.sh` outgoing 0 → 1; `projects/agent-kit/assets/hooks/deny-tail.sh` outgoing 0 → 0; `projects/agent-kit/assets/hooks/decide.sh` outgoing 6 → 7; `projects/agent-kit/assets/hooks/after-plan-ask-guard.sh` outgoing 4 → 4; `projects/agent-kit/assets/checks/task-flow-script.mjs` outgoing 18 → 18; `projects/agent-kit/tests/metric-events.test.sh` outgoing 2 → 2; `projects/agent-kit/tests/after-plan-refusal.test.sh` outgoing 0 → 2; cycles none; imports past the entry none |
| Patterns | Decorator — `projects/agent-kit/assets/hooks/deny-tail.sh:rt_after_plan_text`; один слой над готовым текстом отказа для 708 строк, бинарника и node; dropped: поле в каждой строке таблицы и правка решателя на Rust. Pure Fabrication — `projects/agent-kit/assets/hooks/after-plan-call.sh:rt_after_plan`; признак живёт в одном месте, как ночной в `night-call.sh`; dropped: вторая копия поиска движка в `decide.sh` |
| Terms | новых слов нет; список фраз зова владельца — в статье спеки `fork` |
| Input | готовый текст отказа: общий хвост, хвост с законной формой обхода, хвост в тексте строки, текст, который подставляет сама проверка (`{said}` у `sql-guard.sh`), фразы «ask the owner», «show the analysis to the owner», «wait for the word»; окно `ask` — не трогается; днём после плана, до плана, ночью; сломанный и медленный движок. new: SC-AK-90010…SC-AK-90013; `projects/agent-kit/tests/after-plan-refusal.test.sh` |
| Bounds | таблица решений и бинарник не меняются; ночные слова и ночной хвост не меняются; решение проверки (deny, ask, allow) не меняется — меняется только текст отказа; окна `ask` остаются окнами |
| Priority | надёжность над скоростью: признак спрашивается у движка только на пути отказа, под пределом времени; сломанный или медленный движок оставляет прежний текст |
| Budget | `projects/agent-kit/assets/hooks/deny-tail.sh` up to 150 lines; `projects/agent-kit/assets/hooks/decide.sh` up to 245 lines; `projects/agent-kit/assets/hooks/after-plan-ask-guard.sh` up to 60 lines; `projects/agent-kit/assets/checks/task-flow-script.mjs` up to 495 lines; new code files: 1 — `after-plan-call.sh`; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/decision-table/fork/spec.md`, `docs/specs/agent-kit/decision-table/fork/scenarios.md`, `docs/specs/agent-kit/decision-table/fork/implementation.md` |
| Laws | `docs/constitution/work-conduct.md`, `docs/constitution/autonomous-work.md` |
| Rules | `.claude/skills/task-flow-owner/`, `.claude/skills/task-delivery-loop/` |
| Code (правится) | `projects/agent-kit/assets/hooks/after-plan-call.sh`, `projects/agent-kit/assets/hooks/deny-tail.sh`, `projects/agent-kit/assets/hooks/decide.sh`, `projects/agent-kit/assets/hooks/after-plan-ask-guard.sh`, `projects/agent-kit/assets/checks/task-flow-script.mjs`, `projects/agent-kit/tests/metric-events.test.sh`, `projects/agent-kit/tests/after-plan-refusal.test.sh` |

## What counts as done

- Строки эпика, выпавшие при слиянии главной, на месте: команда `ask-call` и счёт проверок; окно после плана снова отказано.
- Днём после одобрения плана текст отказа каждой из 693 строк таблицы с решением `deny` не несёт ни одной фразы зова владельца из списка спеки и называет решатель; текст, подставленный проверкой, тоже.
- Ход решателя в тексте отказа не обещает отложить или отметить шаг плана.
- До плана, ночью и при сломанном движке текст отказа прежний.
- Признак «план одобрен днём» живёт в одном месте.

## Stages

### 1. Строки эпика после слияния главной

- **Steps:**
    1. Команда ask-call вернулась в движок
       Check: `bash projects/agent-kit/tests/after-plan-ask-guard.test.sh` → /^after-plan-ask-guard: \d+ ok, 0 провалов$/
    2. Счёт проверок с правилом включает after-plan-ask-guard
       Check: `set -o pipefail; grep -c 'after-plan-ask-guard' projects/agent-kit/tests/metric-events.test.sh` → >= 1
    3. Привязки спеки сходятся с кодом
       Check: `node tools/check-specs.mjs` → exit 0
    4. Просроченные записи архива убраны
       Check: `node tools/check-archive-age.mjs` → exit 0
- **Readiness sign:** набор перед отправкой больше не красный из-за слияния.
- **Verified by:** `node tools/check-specs.mjs` — выход 0.

### 2. Статья и сценарии спеки

- **Steps:**
    1. Статья о тексте отказа после плана
       Check: `set -o pipefail; grep -c 'After the plan of the branch is approved, the text of a refusal' docs/specs/agent-kit/decision-table/fork/spec.md` → >= 1
    2. Сценарии SC-AK-90010…SC-AK-90013
       Check: `set -o pipefail; grep -c '^### SC-AK-9001[0-3]' docs/specs/agent-kit/decision-table/fork/scenarios.md` → = 4
- **Readiness sign:** спека называет правило и список фраз, у каждого правила есть сценарий.
- **Verified by:** `node tools/check-specs.mjs` — выход 0.

### 3. Текст отказа после плана

- **Steps:**
    1. Признак «план одобрен днём» в одном месте
       Check: `set -o pipefail; grep -c 'rt_after_plan ' projects/agent-kit/assets/hooks/after-plan-ask-guard.sh` → >= 1
    2. Текст отказа после плана называет решатель
       Check: `set -o pipefail; grep -c 'rt_after_plan_text()' projects/agent-kit/assets/hooks/deny-tail.sh` → >= 1
    3. Случаи задачи зелёные на пути node и бинарника
       Check: `bash projects/agent-kit/tests/after-plan-refusal.test.sh` → /^after-plan-refusal: \d+ ok, 0 провалов$/
- **Readiness sign:** проход по всем строкам таблицы днём после плана не находит зова владельца.
- **Verified by:** `bash projects/agent-kit/tests/after-plan-refusal.test.sh` — последняя строка `after-plan-refusal: N ok, 0 провалов`.

### 4. Раскладка пакета

- **Steps:**
    1. Разложенные копии сходятся с источником
       Check: `pnpm run agent-kit:check` → exit 0
- **Readiness sign:** раскладка зелёная, копии дерева равны пакету, бинарник собран.
- **Verified by:** `pnpm run agent-kit:check` — выход 0.

## What this work does not do

Каждый из первых четырёх пунктов заведён задачей эпика RT-3862 и стоит в его составе после RT-3866.

- RT-4188. Застрявший шаг после плана: дважды отказанный шаг и простой. У движка нет выхода для шага, который решатель
  отложил: отметка ставится только зелёной проверкой, «отказ от шага» и отсрочка задачи — слово владельца.
  Нужна статья о законном конце такого шага в движке, в вердикте хода и в выходе из хода.
- RT-4189. Замена проверки шага строкой решателя. Замену судит Rust-копия `owner_revisions` в бинарнике.
  Метка `(fork.mjs)` ломает разбор строки замены в `work-steps-lib.mjs` и `plan_steps.rs`. Проверку из
  строки Sign нельзя отдавать решателю без сверки с его записью.
- RT-4190. 14 окон разрешения `ask` после плана. Отказ вместо окна закрыл бы действия, согласованные при
  планировании. Нужен пропуск по одобренному плану: закон или миграция, названные в «(правится)».
- RT-4191. Хвосты мимо таблицы решений: отказы диспетчера на Rust (`answers.rs`), `git-guard-push-tests.sh`, ветка
  `foreign` вердикта хода и окно разрешения хоста `PermissionRequest`.
- Решатель на Rust и таблица решений не меняются: перенос — дни 32–35 серии движка.
- Окно одобрения плана задачи не трогается: это RT-3863 и решение владельца о процессе.
