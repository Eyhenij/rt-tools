# Plan

**Task:** RT-3939 · **Branch:** RT-3939-plan-drift-root-files
**Spec:** `docs/specs/agent-kit/turn-guards/plan-read/`
**Behaviour:** changes
**Path:** полный

## Points

- **A:** в любом дереве на пакете 0.45.0 ветка, которая меняет файл из корня дерева (`package.json`,
  `pnpm-lock.yaml`, `CLAUDE.md`, `nx.json`), получает отказ «файлы вне плана» в конце хода и перед отправкой.
  Назвать такой файл в плане нельзя: проверка считает путём только строку со слешем. Подъём зависимостей и
  правка CLAUDE.md не отправляются ни в одном дереве; подъём пакета в соседнем дереве стоит.
- **This task reaches:** план, который называет файл корня по имени, пропускает ветку с этим файлом; ветку без
  этого имени в плане проверка отказывает и называет файл. Выпуск 0.45.1 в реестре.
- **Sign:** `bash projects/agent-kit/tests/plan-drift.test.sh` → «план и ветка: N ok, 0 провалов» со сценарием
  SC-AK-2182; `npm view @rt-tools/agent-kit versions --json` называет `0.45.1`.
- **Milestone G of the epic:** работа вне эпика по слову владельца: «Задача: починить сверку ветки с замыслом и выпустить 0.45.1».
- **Metric:** нет: сверка ветки с планом отказывала каждой ветке с файлом из корня дерева.

## Decision

| Part | What is chosen |
| --- | --- |
| Modules | `projects/agent-kit/assets/checks/plan-drift.mjs:exact` — решает, называет ли строка плана файл ветки: путь со слешем, а без слеша — имя файла корня с расширением (`package.json`) или с точкой в начале (`.npmrc`); теперь показан соседям. `projects/agent-kit/assets/checks/plan-claims.mjs:codeOf` — берёт файлы кода следа через `exact` из `plan-drift.mjs`, и корневой файл кода (`eslint.config.mjs`) входит в сверку с Coupling |
| Dependencies | `plan-claims.mjs` импортирует `plan-drift.mjs` (связь уже есть, ради `budgetsOf`); `plan-drift.mjs` не импортирует `plan-claims.mjs` |
| Coupling | `projects/agent-kit/assets/checks/plan-drift.mjs` incoming 2 → 2, outgoing 0 → 0; `projects/agent-kit/assets/checks/plan-claims.mjs` incoming 2 → 2, outgoing 2 → 2; cycles none; imports past the entry none |
| Patterns | no pattern: правится условие одной чистой функции, а `codeOf` берёт его импортом |
| Terms | нет новых слов: «след», «строка Модули» и «Файл добавлен» уже стоят в спеке |
| Input | из текста плана: `package.json` и `.npmrc` (файлы корня — путь), `src/a.mjs` (путь), `b.mjs` в следе при изменённом `src/b.mjs` (не называет вложенный), `delivery` (голое слово — не путь), `lib/` и `src/*.js` — не путь; `eslint.config.mjs` в строке «Код (правится)» без числа в Coupling — отказ гейта плана. SC-AK-2182, SC-AK-2155 — `projects/agent-kit/tests/plan-drift.test.sh`; SC-AK-2183 — `projects/agent-kit/tests/plan-claims.test.sh` |
| Bounds | формат вердикта `{"refuse","text","outside"}` и текст отказа не меняются; служебные каталоги, бюджеты и копии из пакета судятся как прежде; строка гейта плана «пути Modules, которых нет на дереве» сохраняет условие со слешем: строка Modules несёт описания, и голое имя файла в описании (`plan-drift.mjs`) стало бы «новым файлом» и отказало бы плану, этому тоже |
| Priority | надёжность сверки над широтой: имя без расширения путём не считается, чтобы голые слова плана не называли файлы |
| Budget | `projects/agent-kit/assets/checks/plan-drift.mjs` plus 6; `projects/agent-kit/assets/checks/plan-claims.mjs` plus 4; `projects/agent-kit/tests/plan-drift.test.sh` plus 40; `projects/agent-kit/tests/plan-claims.test.sh` plus 25; new code files: 0; new dependencies: 0 |

## Task footprint

| What | Where |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/turn-guards/plan-read/spec.md`, `docs/specs/agent-kit/turn-guards/plan-read/scenarios.md`, `docs/specs/agent-kit/turn-guards/plan-read/implementation.md` |
| Package log (правится) | `projects/agent-kit/CHANGELOG.md` |
| Code (правится) | `projects/agent-kit/assets/checks/plan-drift.mjs`, `projects/agent-kit/assets/checks/plan-claims.mjs` |
| Tests (правится) | `projects/agent-kit/tests/plan-drift.test.sh`, `projects/agent-kit/tests/plan-claims.test.sh` |
| Laid out (правится) | `tools/plan-drift.mjs`, `tools/plan-claims.mjs` |

## What counts as done

- План, который называет `package.json`, пропускает ветку, меняющую `package.json`; без этого имени — отказ «файлы вне плана: package.json».
- План, который называет `.npmrc`, пропускает ветку, меняющую `.npmrc`.
- Голое имя `b.mjs` не называет `src/b.mjs`, голое слово без расширения не называет ничего.
- Корневой файл кода в строке «Код (правится)» без числа в Coupling гейт плана отказывает по имени.
- 0.45.1 в реестре.

## Stages

### 1. Правка и сценарий

- **Steps:**
    1. Сценарий SC-AK-2182 стоит в наборе сверки ветки
       Check: `grep -c 'SC-AK-2182' projects/agent-kit/tests/plan-drift.test.sh` → >= 3
    2. Файл корня с расширением или с точкой в начале считается путём, и набор сверки ветки зелёный
       Check: `bash projects/agent-kit/tests/plan-drift.test.sh` → /^план и ветка: (5[6-9]|[6-9]\d|\d{3,}) ok, 0 провалов$/
    3. Корневой файл кода следа сверяется с Coupling, сценарий SC-AK-2183 зелёный в наборе заявлений плана
       Check: `bash projects/agent-kit/tests/plan-claims.test.sh` → /^заявления плана: (4[3-9]|[5-9]\d|\d{3,}) ok, 0 провалов$/
- **Readiness sign:** наборы сверки ветки и заявлений плана зелёные с новыми сценариями; набор гейта плана `plan-proof.test.sh` гоняет проверка перед отправкой.
- **Verified by:** `bash projects/agent-kit/tests/plan-drift.test.sh` — 0 провалов, больше 54 ok.

### 2. Спека и раскладка

- **Steps:**
    1. Привязка спеки называет сценарии SC-AK-2182 и SC-AK-2183
       Check: `grep -cE 'SC-AK-2182|SC-AK-2183' docs/specs/agent-kit/turn-guards/plan-read/implementation.md` → >= 2
    2. Сценарии SC-AK-2182 и SC-AK-2183 описаны в спеке
       Check: `grep -cE '### SC-AK-218[23] ' docs/specs/agent-kit/turn-guards/plan-read/scenarios.md` → = 2
    3. Разложенная копия сверки ветки несёт новое условие
       Check: `grep -c '^export const exact' tools/plan-drift.mjs` → = 1
- **Readiness sign:** спека и раскладка совпадают с кодом пакета.
- **Verified by:** `pnpm run agent-kit:check` — разложенное сходится.

## Release after the merge

Выпуск 0.45.1 идёт после слияния PR в главную: кнопка `publish-agent-kit.yml` с `version=patch` и метрикой
«нет: сверка отказывала каждой ветке с файлом корня». Шагом этапа он не стоит: набор перед отправкой требует
зелёными все шаги до PR, а выпуск возможен только после слияния. Признак — `npm view @rt-tools/agent-kit versions --json`
называет `0.45.1`; до запуска кнопки последняя в списке — `0.45.0`.

## What this work does not do

- Не называет файлы корня без расширения и без точки в начале (`Dockerfile`, `LICENSE`).
- Не меняет `plan-run.mjs`: путей по слешу он не фильтрует.
- Не поднимает 0.45.1 в соседних деревьях: это их задачи.
- Не правит планы эпика RT-3913.
