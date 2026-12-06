# План

**Task:** RT-3972 · **Branch:** RT-3972-republish-tagged-edition
**Behaviour:** unchanged — правится только workflow выпуска пакета правил; приложения не трогаются (карточка #3972)
**Причина:** у workflow выпуска один путь, и он всегда поднимает версию и ставит метку заново — издание, которое помечено, но не опубликовано, допубликовать нечем — прогон 47605898124, карточка #3972

## Точки

- **A:** выпуск 0.46.0 упал на публикации; в главной стоят коммит версии 0.46.0 и метка
  `rt-agent-kit@0.46.0`, в реестре 0.45.1, и повторный запуск workflow упадёт на уже стоящей метке.
- **Эта задача доводит до:** 0.46.0 опубликована в реестре тем же изданием, что помечено, без второго коммита
  версии и второй метки; workflow выпуска умеет так допубликовать и впредь, а обычный выпуск идёт прежним путём.
- **Признак:** запуск workflow с ветки задачи с `republish: true` и версией `0.46.0` зелёный на шаге
  публикации, `npm view @rt-tools/agent-kit version` → `0.46.0`; запуск с версией `0.46.1` отказан шагом
  проверки до сборки.

## След задачи

| Что | Где |
| --- | --- |
| Code (правится) | `.github/workflows/publish-agent-kit.yml` |
| Config (правится) | `.claude/rt-kit/assignments.md` |

## Решение

Решения нет: правка шагов workflow — новых модулей, наборов и символов нет.

## Этапы

### 1. Путь допубликации в workflow выпуска

- **Steps:**
    1. Логический вход republish у workflow
       Check: `set -o pipefail; grep -A4 '^ *republish:' .github/workflows/publish-agent-kit.yml | grep -c 'type: boolean'` → = 1
    2. Шаг проверки идёт только при допубликации
       Check: `grep -cF 'if: ${{ inputs.republish }}' .github/workflows/publish-agent-kit.yml` → = 1
    3. Сверка пакета и входов его сборки с меткой
       Check: `grep -cF 'git diff --quiet "rt-agent-kit@$V" HEAD -- projects/agent-kit tsconfig.base.json package.json pnpm-lock.yaml' .github/workflows/publish-agent-kit.yml` → = 1
    4. Шаг проверки выставляет VERSION
       Check: `grep -cF 'echo "VERSION=$V" >> $GITHUB_ENV' .github/workflows/publish-agent-kit.yml` → = 1
    5. Подъём версии, раскладка, сценарий, коммит версии и метка пропускаются при допубликации
       Check: `grep -cF 'if: ${{ !inputs.republish }}' .github/workflows/publish-agent-kit.yml` → = 5
    6. Пакет в рабочей копии совпадает с меткой 0.46.0
       Check: `git diff --quiet rt-agent-kit@0.46.0 -- projects/agent-kit && git diff --quiet rt-agent-kit@0.46.0 HEAD -- projects/agent-kit tsconfig.base.json package.json pnpm-lock.yaml && grep -cF 'git diff --quiet "rt-agent-kit@$V" HEAD' .github/workflows/publish-agent-kit.yml` → = 1
- **Readiness sign:** запуск с ветки задачи с `republish: true` и версией `0.46.1` отказан шагом проверки,
  публикации нет.
- **Verified by:** `gh workflow run publish-agent-kit.yml --ref RT-3972-republish-tagged-edition -f version=0.46.1 -f republish=true -f 'metric=нет: допубликация 0.46.0'` — прогон красный на шаге проверки, `npm view @rt-tools/agent-kit version` → `0.45.1`.

### 2. Допубликация 0.46.0

- **Steps:**
    1. 0.46.0 в реестре
       Check: `set -o pipefail; npm view @rt-tools/agent-kit@0.46.0 version | grep -cx 0.46.0` → = 1
- **Readiness sign:** прогон с ветки задачи с `republish: true` и версией `0.46.0` зелёный, новый ключ npm принят.
- **Verified by:** `gh workflow run publish-agent-kit.yml --ref RT-3972-republish-tagged-edition -f version=0.46.0 -f republish=true -f 'metric=нет: допубликация 0.46.0'` — прогон зелёный; `git ls-remote --tags origin 'rt-agent-kit@0.46*'` — одна метка.

## What this work does not do

- Остальные workflow публикации не правятся: слово владельца — о пакете правил.
- Причина, по которой npm не принял прежний ключ, не выясняется: секрет обновил владелец.
- Метка остаётся до публикации: коммит версии обязан уйти в главную до публикации (раскладка несёт версию
  в шапке каждой копии), значит издание с версией, но без публикации, возможно при любом порядке метки; метка
  на этом коммите и есть то, с чем допубликация сверяет содержимое.
- Пересборка замка и его коммит идут и при допубликации: у пакета правил нет зависимых, замок не меняется;
  если коммит замка всё же придёт в ветку, он встаёт строкой «Файл добавлен».
- Путь `republish=false` прогоном не проверяется — это был бы настоящий выпуск; его держат проверки 1.1, 1.2
  и 1.5: вход логический, шаг проверки и пропуски срабатывают только при `true`.
