# Plan

**Task:** RT-3864 · **Branch:** RT-3864-decider
**Spec:** `docs/specs/agent-kit/decision-table/spec.md`
**Behaviour:** changes

## Points

- **A:** развилку после плана агент закрывает либо вопросом владельцу, либо решением по настроению сессии.
  Ночное умолчание (`autonomous-work-run`, «A default instead of a question») пишется руками, днём его нет.
- **This task reaches:** у агента есть решатель — одна команда. Он получает вопрос, варианты и признаки развилки,
  выбирает вариант по записанным правилам, называет причину и цену ошибки и пишет строку решения в ход работы.
  Необратимое, внешнее и деньги он решает только по записанному слову владельца; без слова развилка
  откладывается строкой в ход работы и называется в итоге работы — окна после плана нет.
- **Sign:** `bash projects/agent-kit/tests/fork.test.sh` — случаи SC-AK-2110…SC-AK-2114 проходят.
- **Milestone G of the epic:** выпуск пакета, и задача после выпуска проходит от одобрения плана до PR без окна
  владельцу. Решатель — то, чем следующие задачи эпика заменят окна.
- **Metric:** развилки после плана, закрытые решателем, а не окном; вверх; база — 0 (02.12).

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/fork.mjs:decideFork` — по вопросу, вариантам и признакам возвращает выбор, причину и цену ошибки или «не вправе»; не читает диск. `projects/agent-kit/assets/checks/fork.mjs:main` — разбирает аргументы, зовёт `decideFork`, дописывает строку решения в раздел «Decisions along the way» хода работы ветки. |
| Dependencies | `fork.mjs` импортирует только `node:fs` и `node:path`; его никто не импортирует, его зовут команды и хуки следующих задач. |
| Coupling | `projects/agent-kit/assets/checks/fork.mjs` исходящие 0 → 0 (только модули node); cycles none |
| Patterns | Strategy — `projects/agent-kit/assets/checks/fork.mjs:decideFork`; правила выбора — таблица строк по порядку, новое правило — новая строка; отвергнуто: цепочка `if` в обработчике аргументов. |
| Terms | «развилка» — выбор, с которым агент раньше шёл к владельцу; «решатель развилок» — эта команда. Оба слова пишутся в описание решателя; в словарь не идут: «решатель» уже есть, развилка — простое слово. |
| Input | Аргументы команды: `--question`, `--option` (несколько, «(Recommended)» помечает рекомендуемый), `--undo <вариант>=<минуты переделки>` (число), признак развилки обязателен: `--kind irreversible\|outward\|money` или `--reversible`; основание: `--by owner\|law\|mission '<цитата>' --pick <вариант>`. Порядок правил: слово владельца (`--by owner`) — выбран его вариант, и для необратимого, внешнего, денег тоже; необратимое, внешнее, деньги без слова владельца — «не вправе»: строка «отложено: <вопрос> — ждёт слова владельца при планировании» в ход работы, задача идёт дальше без этой развилки; закон или миссия — их вариант; иначе дешевле переделать по числу; при равной цене — рекомендуемый; ни цены, ни пометки — отказ: решатель не угадывает. Без признака развилки — отказ. Строка решения несёт метку `(fork.mjs)`. Случаи: внешнее со словом владельца (выбрано), внешнее без слова (отложено), закон, миссия, цена, рекомендуемый, нет цены и пометки (отказ), нет признака (отказ), `--pick` не из списка (отказ). SC-AK-2110, SC-AK-2111, SC-AK-2112, SC-AK-2113, SC-AK-2114, `projects/agent-kit/tests/fork.test.sh`. |
| Bounds | Решатель ничего не исполняет: он выбирает и пишет строку. Решения, которые закон оставляет владельцу, он принимает только по его записанному слову. Ночью строка пишется туда же, в ход работы; образец ночи и текст ночного отказа (`night.ask`, `night.tail` в `decision-table.json` — текст, не логика) называют команду. Логика таблицы проверок и `decide.mjs` не меняется. |
| Priority | Надёжность важнее полноты: без признака развилки или без основания для выбора — отказ команды, а не догадка; отложенная развилка не зовёт владельца. Строку, которую команда дописывает в ход работы, проверяет та же проверка формата, что правку инструментом; если хук хода работы откажет записи командой, команда печатает строку, и исполнитель вставляет её правкой. |
| Budget | `projects/agent-kit/assets/checks/fork.mjs` до 140; `projects/agent-kit/tests/fork.test.sh` до 90; новых файлов кода: 1; новых зависимостей: 0. |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/decision-table/` |
| Code (правится) | `projects/agent-kit/assets/checks/fork.mjs` |
| Tests (правится) | `projects/agent-kit/tests/fork.test.sh` |
| Pattern (правится) | `projects/agent-kit/assets/patterns/autonomous-work-run.md` |
| Night refusal text (правится) | `projects/agent-kit/assets/checks/decision-table.json` |
| Release note (правится) | `projects/agent-kit/CHANGELOG.md` |
| Laid-out copies (правится) | `tools/` |

## What counts as done

- Команда решателя закрывает развилку выбором с причиной и ценой ошибки и пишет строку в ход работы.
- Необратимое, внешнее и деньги она решает только по записанному слову владельца; без него развилка
  откладывается строкой в ход работы, владельца после плана не зовут.
- Ночное умолчание пишется той же командой.

## Stages

### 1. Описание и сценарии

- **Steps:**
    1. Статья о решателе развилок и сценарии SC-AK-2110…SC-AK-2114
       Check: `grep -c 'SC-AK-211[0-4]' docs/specs/agent-kit/decision-table/scenarios.md` → >= 5
    2. Привязка статьи
       Check: `grep -c 'fork.mjs' docs/specs/agent-kit/decision-table/implementation.md` → >= 1
- **Readiness sign:** описание называет правила выбора по порядку и пять сценариев.
- **Verified by:** `node tools/check-specs.mjs` — без расхождений.

### 2. Решатель

- **Steps:**
    1. Правила выбора
       Check: `grep -c 'decideFork' projects/agent-kit/assets/checks/fork.mjs` → >= 2
    2. Случаи набора
       Check: `set -o pipefail; VERBOSE=1 bash projects/agent-kit/tests/fork.test.sh 2>&1 | grep -c 'ok .*SC-AK-211[0-4]'` → >= 9
- **Readiness sign:** каждое правило выбора и «не вправе» имеют случай.
- **Verified by:** `bash projects/agent-kit/tests/fork.test.sh` — 0 провалов.

### 3. Образец ночи, журнал, раскладка

- **Steps:**
    1. Ночное умолчание пишется командой
       Check: `grep -c 'fork.mjs' projects/agent-kit/assets/patterns/autonomous-work-run.md` → >= 1
    2. Ночной отказ называет команду
       Check: `grep -c 'fork.mjs' projects/agent-kit/assets/checks/decision-table.json` → >= 1
    3. Заметка в журнале пакета
       Check: `grep -c 'fork.mjs' projects/agent-kit/CHANGELOG.md` → >= 1
    4. Разложить пакет
       Check: `grep -c 'decideFork' tools/fork.mjs` → >= 1
- **Readiness sign:** копии в дереве сходятся с пакетом.
- **Verified by:** `pnpm run -s agent-kit:check` — «сходится».

## What this work does not do

- Не уводит вопросы владельцу в решатель — это RT-3865; не трогает отказы проверок — RT-3866.
- Не меняет таблицу проверок и `decide.mjs`.
