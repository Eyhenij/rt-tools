# План

**Task:** RT-4075 · **Branch:** RT-4075-ci-no-pnpm-cache
**Описание фичи:** не нужно — задача правит настройку CI; приложения и кит не меняются
**Behaviour:** changes
**Путь:** полный — правка `.github/workflows/ci.yml` относится к безопасности (`node tools/review-path.mjs --plan`)
**Причина:** хранилище pnpm в CI лежит внутри папки шага «Install pnpm» (`.github/workflows/ci.yml:81-85`, путь `setup-pnpm/node_modules/.bin/store/v11` в каталоге инструментов раннера), а `pnpm/action-setup` стирает эту папку в начале каждого запуска; хранилище возвращает только шаг «Cache node_modules» (`.github/workflows/ci.yml:87`, `actions/setup-node` с `cache: 'pnpm'`), который качает архив около 1.4G через кэш GitHub, хотя раннер стоит на машине владельца — запуск CI 48199685693 у PR #4062: шаг 423 с при установке зависимостей 11 с; слово владельца 09.12.2026 «как ускорить тесты ещё?», в меню выбрано «Убрать кэш pnpm (Recommended)».

## Points

- **A:** в запуске CI 48199685693 шаг «Cache node_modules» шёл 423 с, установка зависимостей — 11 с, вместе 434 с.
- **This task reaches:** у раннера своё постоянное хранилище pnpm на диске вне папки, которую стирает «Install pnpm»;
  CI ставит зависимости из него и не качает архив через кэш GitHub.
- **Sign:** в `.github/workflows/ci.yml` нет `cache: pnpm` ни в какой записи, `pnpm install` идёт с `--store-dir`
  в каталоге инструментов раннера. Во втором запуске CI у PR эпика (первый наполняет хранилище) шаги «Setup Node»
  и «Install dependencies» вместе идут меньше 60 с, а лог установки пишет `downloaded 0` —
  `gh run view <id> --json jobs` и `gh run view <id> --log`; видят исполнитель и владелец.
- **Milestone G of the epic:** запуск CI на PR, чьи цели уже прошёл набор перед отправкой, тратит время только
  на то, чего набор не делал; эта задача снимает около 6 минут с каждого запуска, кроме первого после правки.
- **Metric:** нет: CI повторял работу, которую машина раннера уже сделала.

## Decision

No decision: правка меняет параметры трёх шагов CI и одно имя в объявлении набора — ни модуля, ни функции, ни экспорта.

## Task footprint

| What | Where |
| --- | --- |
| CI (правится) | `.github/workflows/ci.yml` |
| Объявление шагов набора перед отправкой (правится имя шага) | `.claude/rt-kit/checks.json` |

## What counts as done

- Все шаги совпали по `step N.M`.
- `node tools/check-push-gate.mjs` зелёный: новое имя шага объявлено, старого нет.
- Второй запуск CI у PR эпика: «Setup Node» и «Install dependencies» вместе меньше 60 с, в логе установки
  `downloaded 0`; время первого, холодного запуска записано рядом.

## Stages

### 1. CI берёт хранилище pnpm с диска раннера

- **Steps:**
    1. Шаг установки Node в CI не качает кэш pnpm и по-прежнему ставит Node
       Check: `! grep -qE "cache:[[:space:]]*['\"]?pnpm" .github/workflows/ci.yml && grep -q "uses: actions/setup-node@v7" .github/workflows/ci.yml && grep -qF 'node-version: ${{ matrix.node-version }}' .github/workflows/ci.yml` → exit 0
    2. Установка зависимостей берёт постоянное хранилище раннера вне папки «Install pnpm»
       Check: `grep -qF 'pnpm install --frozen-lockfile --store-dir "${{ runner.tool_cache }}/pnpm-store"' .github/workflows/ci.yml` → exit 0
    3. Шаг установки Node назван «Setup Node» и объявлен в наборе под этим именем
       Check: `grep -q "name: Setup Node$" .github/workflows/ci.yml && ! grep -q "Cache node_modules" .github/workflows/ci.yml .claude/rt-kit/checks.json && grep -q '"Setup Node"' .claude/rt-kit/checks.json && node tools/check-push-gate.mjs` → exit 0
- **Readiness sign:** в `ci.yml` нет скачивания кэша pnpm, установка идёт с постоянным `--store-dir`, проверка
  объявления шагов набора зелёная.
- **Verified by:** три проверки шагов выше и `node tools/check-push-gate.mjs` — выход 0.

## What this work does not do

- Не трогает конвейеры выпуска пакетов `publish-*.yml`: в них тот же `cache: 'pnpm'`, но они идут на
  `ubuntu-latest` по кнопке, где кэш GitHub уместен, и к времени CI на PR не относятся.
- Не делит хранилище с другими раннерами машины и с локальной копией владельца: у каждого раннера свой
  каталог инструментов, поэтому чужой `pnpm store prune` и пересоздание общей папки его не задевают.
- Не чистит хранилище: оно растёт с каждой правкой lockfile; чистка — отдельная задача, если рост станет заметен.
- Первый запуск после правки холодный: хранилище наполняется из реестра npm один раз. Его время записывается,
  но признаком не считается.
- Время шагов меряется на запусках CI у PR эпика в `main`: PR задачи в ветку эпика своего запуска CI не получает.
