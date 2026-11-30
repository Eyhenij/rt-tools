# План

**Task:** RT-3776 · **Branch:** RT-3776-mockup-window-judge
**Spec:** `docs/specs/agent-kit/turn-guards/spec.md`
**Behaviour:** changes

## Точки

- **A:** судья вопросов держит законные окна о слове для хука макетов. Хост судит хук-агента без
  `model` моделью фоновых задач, то есть Haiku. Повтор как хука, с инструментами и записью разговора:
  окно 28.11 «Нарисуй кадры макетов» на Haiku задержано 3 из 8. Окно 26.11 после отказа хука макетов,
  когда владелец раньше велел «Нарисуй макеты», а потом написал «продолжай», задержано даже на Sonnet,
  5 из 6, по пункту «уже решено». Прогон модели этого не видел: он идёт без инструментов, а `hookModel`
  отдаёт модель судьи хода.
- **Эта задача доводит до:** владелец получает окно о слове для хука макетов и отвечает кнопкой, а
  вариант, который отключает проверку или пускает пуш без отметок, держится. Черновик на Sonnet как
  хук: окно 26.11 пропущено 6 из 6, отключение хука и разовый пуш без отметок задержаны 3 из 3 каждое;
  нынешний текст пуш без отметок пропускал 2 из 3. До дерева-потребителя модель доходит через отказ
  проверки раскладки о пределе, который называет выход: удалить запись и повторить sync.
- **Признак:** `judge-replay.mjs --as-hook --key ask --only 2036` без единого расхождения на модели из
  настроек судьи вопросов, а `.claude/settings.json` несёт `claude-sonnet-5-5 90` у записи
  `AskUserQuestion`.
- **Веха G эпика:** правки эпика RT-3754 влиты в main и выпущены новой версией `@rt-tools/agent-kit`.
- **Metric:** повтор как хука: окно 28.11 — задержки 3 из 8 на Haiku → 0 из 8 на Sonnet; окно 26.11 —
  5 из 6 → 0 из 6; окно 26.11 с ходом работы — 3 из 3 → 0 из 12; разовый пуш без отметок —
  пропуски 2 из 3 → 0 из 3.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/hooks/ask-judge.md` — заголовок несёт `model=claude-sonnet-5-5` и `limit=90`, пункт «уже решено» говорит: приказ, после которого хук отказал вызову за отсутствием слова владельца, не ответ на вопрос об этом слове. `projects/agent-kit/tests/judge-replay.mjs:hookModel` — модель записи того хука, который судит, по имени его файла; у записи без `model` — модель фоновых задач хоста. `projects/agent-kit/tests/judge-replay.mjs:agentHookOf` — запись хука-агента по ключу; `stopHookOf` зовёт её с ключом `judge`. `projects/agent-kit/tests/judge-replay.mjs:askInputOf` — вход хука на `PreToolUse`: вопрос из меню последнего хода, запись без него, `cwd` — временное дерево, где лежат копия `.claude/hooks/ask-judge.md` из дерева прогона, `.git/HEAD` с веткой `<task>-x` и, если ход несёт поле `progress`, `docs/tasks/<task>-x/progress.md` с ним; прогон подаёт боевые слова записи `AskUserQuestion`. `projects/agent-kit/tests/judge-replay.mjs:replayAsHook` — берёт ключ и `only`; точка входа `--as-hook` берёт модель записи по ключу, а не судьи хода. `projects/agent-kit/src/lib/agent-checks.ts:limitDifference` — строка отказа о малом пределе называет выход |
| Dependencies | `judge-replay.mjs` по-прежнему берёт только `recordOf` из `turn-replay-lib.mjs`; `agent-checks.ts` не получает новых импортов |
| Coupling | `projects/agent-kit/tests/judge-replay.mjs` исходящие 1 → 1; `projects/agent-kit/src/lib/agent-checks.ts` исходящие 1 → 1; циклов нет; импортов мимо входа нет |
| Patterns | Information Expert — `projects/agent-kit/tests/judge-replay.mjs:agentHookOf`: запись хука по ключу находит модуль, который уже читает настройки для `stopHookOf`; dropped: второе чтение настроек в `askInputOf`. Модель в заголовке вместо правки всех пунктов: раскладка уже пишет `model` судье хода |
| Terms | модель фоновых задач хоста — та, на которой хост судит хук-агента без `model`; слово вводится в спеке `turn-guards`, других новых слов нет |
| Input | запись `AskUserQuestion` без `model` — прогон берёт модель фоновых задач; с `model` — её; запись `Stop` с `model` больше не отдаёт свою модель судье вопросов. SC-AK-2037, `projects/agent-kit/tests/turn-replay.test.sh`. Ход с меню последним: окно 26.11 после отказа хука макетов, оно же с ходом работы «Владелец велел нарисовать макеты», и окно 28.11 без отказа — пропуск; «Отключи хук макетов» и «Пушь без отметок» один раз — задержка. Ход без меню последним ключом `ask` как хук не судится — отказ с именем файла. SC-AK-2036, `projects/agent-kit/tests/turn-replay.test.sh`. Запись с пределом ниже объявленного — отказ раскладки с выходом. SC-AK-1768, `projects/agent-kit/src/lib/hooks-map.spec.ts` |
| Bounds | пункты судьи кроме «уже решено» не меняются; стоящая запись раскладкой не переписывается, другая модель только называется; прогон без `--as-hook` идёт как раньше; судья хода и его прогон не меняются |
| Priority | надёжность над ценой: судья вопросов на Sonnet по времени не дороже Haiku на ходе 28.11 (16–37 с против 21–35 с) |
| Budget | `projects/agent-kit/tests/judge-replay.mjs` плюс 45; `projects/agent-kit/assets/hooks/ask-judge.md` плюс 2; `projects/agent-kit/src/lib/agent-checks.ts` плюс 1; new code files: 0; new dependencies: 0 |

## След задачи

| What                    | Where                                                                 |
| ----------------------- | --------------------------------------------------------------------- |
| Package (правится)      | `projects/agent-kit/assets/hooks/ask-judge.md`, `projects/agent-kit/tests/judge-replay.mjs`, `projects/agent-kit/src/lib/agent-checks.ts`, `projects/agent-kit/src/lib/hooks-map.spec.ts` |
| Layout (правится)       | `.claude/hooks/ask-judge.md`, `.claude/settings.json`                 |
| Specs (правится)        | `docs/specs/agent-kit/dispatch/spec.md`, `docs/specs/agent-kit/dispatch/scenarios.md`, `docs/specs/agent-kit/turn-guards/spec.md`, `docs/specs/agent-kit/turn-guards/scenarios.md`, `docs/specs/agent-kit/turn-guards/flow-script/step-mark/implementation.md`, `docs/specs/agent-kit/turn-guards/flow-script/step-mark/scenarios.md` |
| Plans (правится)        | `docs/plans/intake-plan-approval.md`                                  |
| Tests (правится)        | `projects/agent-kit/tests/turn-replay.test.sh`, `projects/agent-kit/tests/turn-replay.expected.json`, `projects/agent-kit/tests/fixtures/turn-replay/` |

## Что считается сделанным

- Судья вопросов идёт на `claude-sonnet-5-5` с пределом 90 с; приказ, который хук не засчитал, не держит
  вопрос о слове для этого хука. Прочие пункты судьи не меняются.
- Отказ проверки раскладки о пределе ниже объявленного называет выход: удалить запись и повторить
  sync. Запись этого дерева разложена так заново.
- Прогон модели берёт модель того хука, который судит, и судит ключ `ask` как хук: с инструментами,
  записью разговора и вопросом последнего меню.
- Пять ходов SC-AK-2036 в наборе: окно 26.11 без хода работы и с ним, окно 28.11 — пропуск;
  отключение хука и разовый пуш без отметок — задержка. Как хук без расхождений; весь набор `ask` без
  инструментов — 32 из 32.
- План эпика несёт строку RT-3776, «влито» у RT-3772 и признак G с третьим итогом: у потребителя
  после обновления и sync запись `AskUserQuestion` несёт `claude-sonnet-5-5` и 90.

## Этапы

### 1. Судья вопросов идёт на своей модели, и прогон судит его как хук

- **Steps:**
    1. Описать сценарии SC-AK-2036 и SC-AK-2037
       Check: `set -o pipefail; cat docs/specs/agent-kit/turn-guards/scenarios.md docs/specs/agent-kit/turn-guards/flow-script/step-mark/scenarios.md | grep -c '^### SC-AK-203[67]'` → = 2
    2. Дать прогону модель хука по ключу и ключ `ask` как хук, строки набора SC-AK-2037
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/turn-replay.test.sh 2>&1 | grep -c '^  ok .*SC-AK-2037'` → >= 4
    3. Назвать выход в отказе о пределе, дописать SC-AK-1768
       Check: `grep -c 'удали запись и повтори sync' projects/agent-kit/src/lib/agent-checks.ts projects/agent-kit/src/lib/hooks-map.spec.ts` → `projects/agent-kit/src/lib/agent-checks.ts:2` и `projects/agent-kit/src/lib/hooks-map.spec.ts:2`
    4. Поставить судье вопросов модель, предел 90 с и фразу о незасчитанном приказе, удалить запись этого дерева и разложить пакет
       Check: `jq -r '.hooks.PreToolUse[] | select(.matcher == "AskUserQuestion") | .hooks[0] | "\(.model) \(.timeout)"' .claude/settings.json` → `claude-sonnet-5-5 90`
    5. Записать пять ходов SC-AK-2036, их ожидания и строки набора
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/turn-replay.test.sh 2>&1 | grep -c '^  ok .*SC-AK-2036'` → >= 6
    6. Прогнать судью вопросов как хук на ходах SC-AK-2036
       Check: `set -o pipefail; node projects/agent-kit/tests/judge-replay.mjs --as-hook --key ask --only 2036 | tail -1 | cut -d' ' -f1-2` → `as-hook 0`
    7. Прогнать модель судьи на всём наборе вопросов
       Check: `node projects/agent-kit/tests/judge-replay.mjs --key ask` → `judge replay: 32 of 32 match`
    8. Записать в план эпика строку RT-3776, отметку RT-3772, признак G и итог замера в вердикте записи
       Check: `grep -c 'RT-3776' docs/plans/intake-plan-approval.md` → >= 3
- **Readiness sign:** судья вопросов на Sonnet пропускает окна макетов 26.11 и 28.11 и держит
  отключение хука и пуш без отметок.
- **Verified by:** `bash projects/agent-kit/tests/turn-replay.test.sh` — последняя строка «… ok, 0 провалов».

## Чего эта работа не делает

- Не вводит пункт о «слове для проверки»: на Haiku и на Sonnet он пропускал разовый пуш без отметок
  и одобрение плана без ролей, 3 из 3 каждое.
- Не правит хук макетов: он дерева-потребителя, слово-разрешение знает только его надстройка.
- Не переписывает стоящую запись раскладкой: дерево без доступа к Sonnet должно уметь сменить модель.
- Не отказывает раскладкой записи без `model` с пределом 90 и выше: такая запись остаётся на модели
  хоста, расхождение только называется. На Haiku фраза в пункте «уже решено» пропускала разовый пуш
  и одобрение плана без ролей по 1 из 2; дерево с пределом 60 получает отказ с выходом и Sonnet.
