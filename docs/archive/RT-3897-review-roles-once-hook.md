# RT-3897 — Роль ревью запускается один раз, следующие круги — через SendMessage

Задача RT-3897 эпика RT-3899, запись от 2026-12-03. Прежний адрес: `docs/tasks/RT-3897-review-roles-once-hook/`.

## The owner request

> тот факт, что ты запускаешь каждый раз свежие роли со свежим контекстом, это слишком дорого
> обходится мне. И на других проектах, в других сессиях ты работаешь точно так же. Нужно это
> исправить срочно.

> Дай ей эту задачу как отдельный эпик и отдельную задачу. Пусть она это срочно делает и мержит,
> и выкатывает новый агент Кит.

> должен вызывать роли 1 раз, и предоставлять им контекст 1 раз. И дальше эти же экземпляры ролей
> с этим же контекстом должны судить

> Я запрещаю тебе вызывать каждый раз свежие роли и пихать в них новый контекст.

Слова владельца от 03.12.2026, переданные основной сессией вместе с заданием. Задача заведена
карточкой RT-3897 в эпике RT-3886 и по тому же слову вынесена в отдельный эпик RT-3899.

## Questions and answers

No questions: the owner named the goal, the hook and its refusal; the edge cases are decided below
by the executor, as the brief asked.

## Решения разбора

- **The guard holds every role with a file in `.claude/agents/`.** — the owner named «any other
  role» too; a built-in type (`Explore`, `general-purpose`, `Plan`, `claude`, `fork`) has no file
  and passes. Rejected: a list of review roles in the hook — it goes stale with the next role.
- **An instance the host can no longer continue does not hold the role.** — its launch result says
  `canContinueAgent: false`, or a `SendMessage` to it came back as an error. Rejected: a refusal
  regardless — it would leave the executor with no lawful move.
- **A new task in the same session gets a new instance.** — the task of a launch is the branch the
  host wrote into its line of the record (`gitBranch`), cut to the task key; the task of the call is
  the branch of its working directory. Rejected: the task key in the description — the executor's
  word is no boundary, a new key in it would bypass the guard; and one instance for the whole
  session — the old context of another task is paid for on every message.
- **A finished instance holds the role too.** — the host writes `canContinueAgent: true` into every
  launch result, of finished roles as well: in the record of the RT-3887 plan session all 176 results
  say so, and the rule refuses all 168 repeated launches on the same branch.
- **A call made inside a subagent is not judged.** — the hook input carries `agent_id` there, and
  the record is not the session's own.

## What is left unclear

- Nothing blocks the work.

## Решения по ходу

- **Копия названа `rt-roles-once`, строка назначения вписана со словами владельца.** — хук
  доставки отказал ветку: копия звалась `rt-tools`, как главная, и вела закрытый эпик RT-3778.
  Affected stage of the plan: нет.
- **В копии запущены `pnpm install` и `pnpm run prisma:generate`.** — набор перед пушем был красным
  из-за устаревших зависимостей копии и отсутствия клиента хранилища. Affected stage of the plan: нет.

- **Задача запуска берётся по ветке его строки в записи, а не по ключу в описании.** — первый круг
  ревью плана: `product-strategist` и `goal-critic` показали обход словами описания и ложный отказ
  без ключа. Решение разбора «другая задача в описании» отменено. Affected stage of the plan: 1.
- **Версию и журнал поднимает выпуск, этап 4 только сверяет установку файлов из пакета.** — оба ревьюера:
  `publish-agent-kit.yml` поднимает версию сам, ручная правка дала бы 0.45.0. Выпуск записан шагом
  эпика. Affected stage of the plan: 4.
- **Проверка петли ищет и отсутствие «свежих читателей».** — `goal-critic`: слово `SendMessage` в
  тексте не убирает старую строку. Affected stage of the plan: 3.

- **Второй круг ревью плана: блокеров нет.** — те же экземпляры `product-strategist` и `goal-critic`
  получили через `SendMessage` только дифф правок. Замечание без блокера: запуск на ветке эпика и
  запуск на ветке задачи — разные ветки, хук их не связывает; случай идёт в набор как проход.
  Affected stage of the plan: 1.

- **Ревью владельца: правило проверено на настоящих записях.** — владелец спросил, ловит ли хук
  последовательные круги. Проверка по трём записям главной копии: RT-3887 — 176 запусков, 168 повторных
  на той же ветке, все 168 отказаны; две другие сессии — 35 из 35 и 117 из 117. `canContinueAgent: true`
  у всех 413 результатов запуска. В план добавлены сценарии по формам входа, роль дерева `shame`,
  единица метрики «на ветку в сессии», цена FAIL-OPEN. Affected stage of the plan: 1, 3.
- **`projects/agent-kit/tests/fixtures/role-once-record.jsonl` — отказ от набора в нём.** — это
  образец строк записи хоста, а не набор: сценарии SC-AK-2150…2153 несёт
  `projects/agent-kit/tests/role-once-guard.test.sh`, который читает образец. Affected stage of the plan: 1.
- **`projects/agent-kit/assets/checks/decision-table.json` plus 21 — превышение бюджета 20 на одну
  строку.** — в области `turn` встали два действия, `role_relaunch` и `message_role`, а не одно.
  Affected stage of the plan: 1.
- **`projects/agent-kit/assets/hooks/role-once-guard.sh` outgoing 0 → 3 — превышение.** — план писал
  «no code» для счёта связей, а счёт видит три подключаемых файла: `hook-input.sh`, `decide.sh`,
  `utf8.sh`. Это те же три связи, что названы в строке Dependencies. Affected stage of the plan: 1.

- **Первый круг ревью кода: `qa-engineer` запущен впервые, `goal-critic` и `product-strategist` —
  те же экземпляры через `SendMessage`.** Исправлено:
  - вызовы той же роли в одном сообщении (`goal-critic`, serious): более ранний вызов без
    результата держит роль; свой вызов находится по `tool_use_id` входа хука, соседи — по
    `message.id`; первый проходит; без `tool_use_id` правило не судит. Сравнение входа целиком
    (`qa-engineer`, high: `"true"` против `true` дало бы отказ каждому первому запуску) отменено;
  - экземпляр снова держит роль, если последний `SendMessage` ему удался (`qa-engineer` 5);
  - порядок экземпляров — по месту в записи, а не по id (`qa-engineer` 4);
  - оторванная голова не судится (`qa-engineer` 6);
  - `utf8.sh` в строке `Requires` (`qa-engineer` 10), файлы из пакета установлены заново (`qa-engineer` 11).

  Набор: 25 ok. Списано:
  - стоимость на большой записи (`qa-engineer` 7): 1,4 с на записи RT-3887, лимит хука 6 с;
  - отдельная рамка второго круга в образце (`goal-critic` 3): образец стоит на пределе длины,
    строка рамки уже называет `SendMessage` и `review-N-2.diff`;
  - выпуск (`goal-critic` 1, `product-strategist` 2): шаг эпика после слияния, по кнопке владельца.

  Affected stage of the plan: 1, 2.

- **Второй круг ревью: те же три экземпляра через `SendMessage`; правило «одного сообщения» снято.**
  `product-strategist` и `goal-critic` — без блокеров; `goal-critic` велел проверить вживую. Две живые
  проверки (`spec-critic` и `rules-reviewer`, по два вызова в одном сообщении) прошли обе: хост пишет
  строку вызова в запись уже после хуков, и на записи, обрезанной до второго вызова, тот же хук
  отказывает. Хуку не на что опереться без своей записи на диск, а её план запрещает. Решение:
  урезать, а не латать — правило снято, предел записан в спецификацию, набор держит случай
  «вызов без результата роль не держит». Цена: параллельный дубль одной роли в одном сообщении
  проходит; повторы между кругами (168 из 168 на записи RT-3887) отказаны. Affected stage of the plan: 1, 2.
- **`projects/agent-kit/tests/fixtures/role-once-record.jsonl` — отказ от этого пути.** — набор
  перед пушем: читатель записи хоста прогоняется на файле под `fixtures/real-`, поэтому образец
  перенесён в `projects/agent-kit/tests/fixtures/real-record/roles-once.jsonl`. Ключ задачи в хуке
  берётся через `match`, а не через `capture` с именованной группой: проверка второго разбора
  принимала её за запись в файл. Счёт хуков с объявленным правилом поднят до 30. Affected stage of the plan: 1.
- **Цена:** план прочитан двумя ролями в три сообщения и одобрен владельцем после двух его ревью;
  на ревью кода — один новый запуск (`qa-engineer`), остальное через `SendMessage`. Хук в пакете
  стоит 102 строки, набор — 105.
- **Отменено:** решение разбора «другая задача — по ключу в описании», его заменила ветка строки
  записи; ручной подъём версии и журнала, его делает выпуск; правило «вызов той же роли в том же
  сообщении» первого круга — снято после живой проверки, хук его не видит.

## Одобрение плана

«Одобряю план RT-3897 (Recommended)»

## Чем подтверждено

- Путь полный: `review-path.mjs` насчитал 239 строк кода. Второй круг был нужен: в первом нашлись 2 серьёзные находки (`--round-two --serious 2`).
- Набор хука: 21 ok, 0 провалов. Таблица решений: `decision-table.test.sh` — 518 ok; строка хука сверена запуском, mismatch 0.
- Правило проверено на трёх настоящих записях главной копии. RT-3887: 176 запусков, 168 повторов на той же ветке, все 168 отказаны. Две другие сессии: 35 из 35 и 117 из 117. Во всех 413 результатах запуска стоит `canContinueAgent: true`, у завершённых ролей тоже.
- Живая проверка через `.claude/hooks/dispatch.sh` в этой сессии: повторные `product-strategist` и `qa-engineer` отказаны с id своих экземпляров, `spec-critic` и `Explore` прошли.
- Роли этой задачи сами шли по новому правилу. Новых запусков после ревью плана пять: `qa-engineer` и четыре вызова двух живых проб хука (`spec-critic` и `rules-reviewer`, по паре в одном сообщении). Остальное ревью шло через `SendMessage`.
- `agent-kit:check`: установленные файлы сходятся с пакетом.
- Набор перед пушем зелёный со второго запуска. Первый отказал три проверки пакета, все из-за нового хука: образец записи хоста перенесён в `projects/agent-kit/tests/fixtures/real-record/roles-once.jsonl`, ключ задачи берётся через `match`, счёт хуков с объявленным правилом поднят до 30.

## Оставшийся шаг

- Влить этот PR в ветку эпика `RT-3899-review-roles-once`, затем открыть PR эпика в `main`.
- Слияние в `main` и выпуск (`publish-agent-kit.yml`, `minor`) — кнопка владельца. Владелец велел сливать и выпускать срочно, поэтому вопрос задаётся окном, как только PR эпика станет зелёным. После выпуска `npm view @rt-tools/agent-kit version` должен ответить 0.44.0.
- Строку RT-3897 в плане эпика RT-3886 поправит основная сессия.
- Не сделано здесь: два вызова одной роли в одном сообщении проходят оба. Это подтверждает запись этой сессии: `spec-critic` в 16:08:56 и 16:08:57, `rules-reviewer` в 16:11:02 и 16:11:03. Это отдельная задача эпика RT-3899: хук сам записывает на диск пропущенный запуск роли и отказывает второй вызов, пока первый не закончился. Карточку заводит основная сессия: из этой копии создание задачи отказано, потому что хук назначения читает главную копию, а она ведёт RT-3886.
