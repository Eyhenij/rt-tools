# План

**Task:** RT-4175 · **Branch:** RT-4175-build-fresh-by-content
**Путь:** полный · 50 строк · защита правил в пакете
**Spec:** `docs/specs/agent-kit/layout/spec.md`
**Behaviour:** changes
**Причина:** `projects/agent-kit/src/lib/freshness.ts:staleBuild` считает новое время файла новым содержимым и отказывает сборке из кэша Nx, чьи ресурсы побайтно равны исходным — прогон 48921723098 PR #4170 и слово владельца «CI is failing on the PR. Find out why, fix it, and push.»

## Точки

- **A:** проверка PR эпика RT-4152 красная: раскладка в наборе `azure-delivery.test.sh` отказывает
  с ответом «ресурсы правлены позже», и вслед за ней падают ещё 11 сценариев. Сборка на раннере взята
  из кэша, а `diff -rq` её ресурсов с исходными пуст.
- **Эта задача доводит до:** раскладка отказывает только сборке, чей ресурс отличается от исходного
  по содержимому или пропал. Сборка с теми же байтами и старым временем проходит.
- **Признак:** после сборки и `touch` исходного ресурса набор `azure-delivery.test.sh layout` отвечает
  «0 провалов». Сегодня он отвечает отказом раскладки. Проверка PR #4170 зелёная.
- **Веха G эпика:** эпик RT-4152 уходит в main с зелёной проверкой.
- **Метрика:** нет: сломана проверка свежести сборки.

## След задачи

| Что | Где |
| --- | --- |
| Код (правится) | `projects/agent-kit/src/lib/freshness.ts`, `projects/agent-kit/src/lib/freshness.spec.ts` |
| Описание правил (правится) | `docs/specs/agent-kit/layout/scenarios.md` |
| Описание правил | `docs/specs/agent-kit/layout/spec.md`, `docs/specs/agent-kit/layout/implementation.md` |
| Набор, который падал | `projects/agent-kit/tests/azure-delivery.test.sh` |

## Решение

| Часть | Что выбрано |
| --- | --- |
| Модули | `projects/agent-kit/src/lib/freshness.ts:staleBuild` — называет ресурс, которого в сборке нет или который отличается по байтам; `projects/agent-kit/src/lib/freshness.ts:filesIn` — список файлов поддерева со временем правки вместо одного самого нового |
| Зависимости | модуль читает только `node:fs` и `node:path`; его зовут `projects/agent-kit/src/bin/agent-kit.ts`, `projects/agent-kit/src/lib/commands.ts` и вход пакета; новых импортов нет |
| Зацепление | `projects/agent-kit/src/lib/freshness.ts` исходящих 0 → 0; циклов нет; импортов мимо входа нет |
| Паттерны | паттерна нет: время файла отбирает кандидатов, байты решают, это два условия в одной функции |
| Термины | новых нет: «сборка» и «ресурс» стоят в описании `layout` |
| Данные | каталоги `assets` исходников и сборки. Отказ: ресурс исходников новее сборки и отличается по байтам или пропал в сборке. Молчание: такой же по байтам ресурс с новым временем, сборка новее исходников, нет рабочего пространства, нет исходников с этим именем, запуск из исходников. new: SC-AK-2741; SC-AK-03; `projects/agent-kit/src/lib/freshness.spec.ts` |
| Границы | не меняются: текст отказа `staleRefusal`, поля `IStaleBuild`, молчание у потребителя без исходников |
| Приоритет | правда выше скорости: байты сравниваются только у файлов новее сборки, остальные не читаются |
| Бюджет | `projects/agent-kit/src/lib/freshness.ts` до 175 строк; `projects/agent-kit/src/lib/freshness.spec.ts` плюс 25; новых файлов кода: 0; новых зависимостей: 0 |

## Что считается сделанным

- Сборка с теми же байтами и старым временем не отказывает, а с отличающимся ресурсом отказывает.
- Набор `azure-delivery.test.sh` проходит на сборке старше исходников.

## Этапы

### 1. Свежесть сборки судится по содержимому

- **Steps:**
    1. Тест называет отказ на отличающемся ресурсе и молчание на тех же байтах
       Check: `set -o pipefail; pnpm exec jest -c projects/agent-kit/jest.config.ts freshness --verbose 2>&1 | grep -cE '✓ SC-AK-(03|2741) '` → = 2
    2. Набор Azure проходит раскладку на сборке старше исходников
       Check: `set -o pipefail; pnpm -s nx run @rt-tools/agent-kit:build --skip-nx-cache >/dev/null 2>&1 && touch projects/agent-kit/assets/checks/refusal-read.mjs && bash projects/agent-kit/tests/azure-delivery.test.sh layout 2>&1 | tail -1` → /0 провалов$/
- **Readiness sign:** раскладка из сборки с теми же байтами идёт без отказа.
- **Verified by:** `bash projects/agent-kit/tests/azure-delivery.test.sh layout` — последняя строка «0 провалов»

### 2. Тексты

- **Steps:**
    1. Сценарии раскладки называют отказ по содержимому и молчание на тех же байтах
       Check: `grep -cE '^### SC-AK-(03|2741) ' docs/specs/agent-kit/layout/scenarios.md` → = 2
    2. Описание правил сходится с тестами
       Check: `node tools/check-specs.mjs` → exit 0
- **Readiness sign:** сценарий и название теста говорят одно.
- **Verified by:** `node tools/check-specs.mjs` — расхождений нет

## Чего эта работа не делает

- Не трогает кэш Nx и конвейер: ложный отказ снимает сама проверка.
- Не ловит ресурс, удалённый из исходников и оставшийся в сборке: проверка этого и раньше не делала.
