# План

**Task:** RT-4076 · **Branch:** RT-4076-ci-shared-nx-cache
**Описание фичи:** не нужно — задача правит настройку CI и команду затронутого; приложения и кит не меняются
**Behaviour:** changes
**Путь:** полный — правка `.github/workflows/ci.yml` относится к безопасности
**Причина:** общий кэш nx у раннера и всех копий дерева уже есть (`~/.nx/0217ad0dcc28940a/cache`: главная копия, копия `.claude/worktrees/plan-approval` и CI пишут туда; nx 23 делит его по адресу remote), а результат из него никто не перепроверяет без кэша: CI (`.github/workflows/ci.yml:15-18`) идёт только на PR, и зелёный из копии, полученный на её окружении, уходит в CI как есть — запуск CI 48199685693 у PR #4062: 342 цели из 388 взяты из кэша; слово владельца 09.12.2026 «как ускорить тесты ещё?», в меню выбрано «Общая папка + суточный прогон без кэша (Recommended)».

## Points

- **A:** CI запускается только на PR и берёт из общего кэша nx большую часть целей (342 из 388 в запуске
  48199685693); запуска без кэша нет, ложный зелёный из кэша никто не ловит.
- **This task reaches:** раз в сутки и по кнопке CI гонит на `main` весь набор без кэша и без сужения по
  базе; красный такой запуск заводит задачу в репозитории.
- **Sign:** после слияния эпика в `main` ручной запуск CI (`gh workflow run ci.yml --ref main`) идёт с
  `--all --skip-nx-cache` и заканчивается; его время записано; суточный запуск по расписанию есть —
  `gh run list --workflow ci.yml --event schedule`; при красном в очереди появляется задача с ссылкой на
  запуск. Видят исполнитель и владелец.
- **Milestone G of the epic:** запуск CI на PR берёт из общего кэша то, что посчитал набор перед отправкой;
  эта задача делает это безопасным — ложный зелёный из кэша ловится не позже суток.
- **Metric:** нет: независимой проверки без кэша не было.
- **Ускорение:** задача время CI на PR не снимает. Выигрыш от общей папки кэша получен до неё (nx 23),
  кэш `agent-kit:test-hooks` снят (см. «What this work does not do»).

## Decision

No decision: правка добавляет три флага (`--all`, `--skip-nx-cache`, `--print-base`) в разбор аргументов `main` у `tools/test-affected.mjs`, расписание, ручной запуск и шаг заведения задачи в CI — ни нового файла кода, ни новой функции или экспорта.

## Task footprint

| What | Where |
| --- | --- |
| Команда затронутого (правится: `--all` берёт все проекты без разницы и базы, `--skip-nx-cache`, `--print-base`) | `tools/test-affected.mjs` |
| Сценарии команды (правится) | `tools/tests/test-affected.test.sh` |
| CI (правится: расписание, ручной запуск, аргументы и предел шага «Affected», шаг заведения задачи) | `.github/workflows/ci.yml` |
| Объявление шагов набора перед отправкой (правится: новый шаг) | `.claude/rt-kit/checks.json` |
| Признак B2 плана эпика (правится) | `docs/plans/ci-reuse-runner-work.md` |

## What counts as done

- Все шаги совпали по `step N.M`.
- Живая проверка: `node tools/test-affected.mjs --all --skip-nx-cache --print-commands` печатает вызовы по всем
  проектам с `--skip-nx-cache`; лёгкая часть полного набора без кэша прогнана на этой машине, время записано.
- После слияния эпика: ручной запуск CI на `main` по кнопке закончился, время записано в PR эпика.

## Stages

### 1. Команда затронутого гонит весь набор без кэша

- **Steps:**
    1. Команда затронутого умеет весь набор без кэша, не глядя на разницу
       Check: `set -o pipefail; node tools/test-affected.mjs --all --skip-nx-cache --files=docs/README.md --print-commands | head -1` → /run-many .*--skip-nx-cache/
    2. Весь набор идёт без базы: цели не сужаются до разницы с `origin/main`
       Check: `grep -q -- "'--print-base'" tools/test-affected.mjs && node tools/test-affected.mjs --all --print-base` → `none`
    3. Сценарий команды проверяет весь набор без кэша и без базы
       Check: `set -o pipefail; grep -q -- '--skip-nx-cache' tools/tests/test-affected.test.sh && grep -q -- '--print-base' tools/tests/test-affected.test.sh && bash tools/tests/test-affected.test.sh | tail -1` → /^test-affected: (1[6-9]|[2-9][0-9]) ok, 0 failures$/
- **Readiness sign:** `--print-commands` с `--all --skip-nx-cache` печатает вызовы nx по всем проектам, а
  `--print-base` — `none`: образ админки, снимки витрины, сквозные спеки и сценарии пакета берут всё, а не
  пустую разницу `main` с самим собой.
- **Verified by:** проверки шагов.

### 2. CI раз в сутки и по кнопке гонит весь набор без кэша и заводит задачу на красном

- **Steps:**
    1. CI запускается по расписанию и по кнопке, на PR аргументы прежние
       Check: `grep -q "schedule:" .github/workflows/ci.yml && grep -q "workflow_dispatch:" .github/workflows/ci.yml && grep -qF "run: pnpm run test:affected -- \${{ github.event_name == 'pull_request' && '--base=origin/main --head=HEAD' || '--all --skip-nx-cache' }}" .github/workflows/ci.yml` → exit 0
    2. Предел шага «Affected» на PR прежний, на полном наборе свой
       Check: `grep -qF "timeout-minutes: \${{ github.event_name == 'pull_request' && 90 || 300 }}" .github/workflows/ci.yml` → exit 0
    3. Красный запуск не на PR заводит задачу в очереди, если открытой такой нет, шаг объявлен в наборе
       Check: `grep -q "name: Задача на красный полный прогон" .github/workflows/ci.yml && grep -qF "if: failure() && github.event_name != 'pull_request'" .github/workflows/ci.yml && grep -q '"Задача на красный полный прогон"' .claude/rt-kit/checks.json && grep -q "contents: read" .github/workflows/ci.yml && grep -q "issues: write" .github/workflows/ci.yml && grep -q "gh issue list .*--search .*in:title.*is:open" .github/workflows/ci.yml && grep -qF 'GH_TOKEN: ${{ github.token }}' .github/workflows/ci.yml && node tools/check-push-gate.mjs` → exit 0
    4. Признак B2 плана эпика говорит о прогоне без кэша
       Check: `grep -q "B2 (RT-4076):.*без кэша" docs/plans/ci-reuse-runner-work.md` → exit 0
- **Readiness sign:** в `ci.yml` есть `schedule` и `workflow_dispatch`, на PR шаг «Affected» идёт как прежде.
- **Verified by:** проверки шагов и `node tools/check-push-gate.mjs` — выход 0.

## What this work does not do

- Не меняет папку кэша nx: nx 23 уже делит её между раннером и копиями этого дерева.
- Не кэширует `@rt-tools/agent-kit:test-hooks`, хотя владелец выбрал «Кэшировать по входам»: при чтении
  плана qa-engineer показал, что набор и CI выбирают сценарии по разным базам и ключи почти не совпадут, а
  git, bash и node в терминале и на раннере разные — зелёный из копии ушёл бы в CI ложным. Решает
  владелец в окне одобрения: не одобрил — кэш test-hooks возвращается с версиями инструментов в ключе.
- Не учит `tools/main-run.mjs` читать запуск по расписанию: это разложенный файл пакета правил; красный
  виден задачей в очереди.
- Первый суточный и ручной запуск — только после слияния эпика в `main`: расписание и кнопка работают из
  главной ветки. Если машина спит или Docker не поднят, запуск красный и заводит задачу.
- Полный набор занимает единственный раннер до 300 мин; время запуска по расписанию — 02:00 по времени
  машины (`cron: '0 19 * * *'`, UTC), когда PR не идут. Ручной запуск днём ставит PR в очередь за собой —
  его жмут осознанно.
- Не кладёт задачу на доску сам: доска — проект пользователя, у токена CI к нему доступа нет; на доску её
  переносит правило доски «Auto-add», если оно включено, иначе — исполнитель при чтении очереди. Проверяется
  первым красным запуском.
- Блок `permissions` задания называет `contents: read` и `issues: write`: без `contents: read` не
  сработали бы checkout и `git fetch`. Шаг зовёт `gh` с `GH_TOKEN: ${{ github.token }}`: служба раннера без
  сеанса пользователя, и `gh` без токена пошёл бы в связку ключей владельца (как в `publish-agent-kit.yml`).
- Повторный красный не плодит задачи: шаг ищет открытую задачу с тем же заголовком и дописывает в неё
  комментарий со ссылкой на запуск.
