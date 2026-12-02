# План

**Task:** RT-3835 · **Branch:** RT-3835-auth-stand-busy-refusal
**Путь:** полный — правится текст слоя правил и команды, которые зовут отправка и раннер
**Behaviour:** unchanged — правятся скрипты стенда разработки и текст описания стендов, приложения
входа и приёмника не меняются

## Точки

- **A:** `serve:auth`, `check:auth-stand` и `stand/up.mjs` примера пересоздают общий сервер входа или
  его людей, не глядя, пользуется ли им другая копия. Описание стендов велит спросить опросом и ждать,
  но отправка веток, отметка шага плана и раннер опрос не читают: 30 октября и 1 декабря тесты соседней
  копии падали на входе.
- **Эта задача доводит до:** все три входа сами спрашивают, кто пользуется стендом, и при чужой копии
  кончаются кодом 1 до сборки темы, засева и Docker, называя процесс и каталог его копии. Свои
  процессы, процессы, которых уже нет, и осиротевший скрипт стенда упавшего набора стенд не держат.
- **Признак:** `bash tools/tests/auth-stand-fresh.test.sh` проходит с новыми случаями; живая
  проверка — двойник набора входа в каталоге с `.git` вне этой копии, затем здесь `pnpm run serve:auth`
  и строка `auth_stand` набора перед отправкой отвечают кодом 1 с его каталогом, `StartedAt` контейнера
  `rt-auth-keycloak` не меняется; после снятия двойника `node tools/auth-stand-busy.mjs` даёт код 0.
  Ответы записаны в ход работы.
- **Metric:** нет: команды подъёма пересоздавали стенд под соседом.

## Решение

| Часть | Что выбрано |
| --- | --- |
| Модули | `tools/auth-stand-busy.mjs:standUsers` — из списка процессов выбирает те, что держат стенд из другой копии, и отдельно осиротевшие скрипты стенда; `tools/auth-stand-busy.mjs:readProcesses` — читает процессы машины и копию каждого, что похож на пользователя стенда; запуск файла при чужом пользователе отказывает кодом 1 и называет его |
| Зависимости | `auth-stand-busy.mjs` импортирует только модули node; его вызывают строки `package.json` (`serve:auth`, `check:auth-stand`) и первый шаг `apps/auth-example-e2e/stand/up.mjs` запуском, не импортом; `drop-stale.mjs` и `auth-stand-check.mjs` его не импортируют |
| Coupling | `tools/auth-stand-busy.mjs` исходящие 0 → 0; `apps/auth-example-e2e/stand/up.mjs` исходящие 3 → 3; `tools/auth-stand-check.mjs` исходящие 0 → 0 |
| Patterns | Adapter — `tools/auth-stand-busy.mjs:readProcesses`; вывод `ps` и `lsof` кончается на нём, решение получает записи `{pid, ppid, command, copy}` и проверяется без живых процессов; отвергнуто: `pgrep` в строке `package.json`, его не проверить без живых процессов |
| Terms | новых слов нет: «копия», «стенд», «раннер» уже стоят в глоссарии и в описании стендов |
| Input | от `ps -Ao pid=,ppid=,command=` и `lsof -d cwd`: набор перед отправкой, отправка из терминала, цель nx набора, скрипт стенда с живым родителем, `drop-stale.mjs`, опрос области, состав — называются, на раннере тоже: его шаги несут те же строки из каталога `_work`; копия процесса — ближайший каталог с `.git`, так вложенная рабочая копия отличается от главной, а подкаталог своей копии — нет; посторонний процесс, `Runner.Worker` без шага стенда, оболочка агента с `shell-snapshots/`, свой предок, процесс своей копии — не называются; скрипт стенда с родителем init называется сиротой с `kill <pid>` и не держит; пустой список — стенд свободен. номера нет: сценарии слоя правил без номеров, `tools/tests/auth-stand-fresh.test.sh` |
| Bounds | имя проекта `rt-auth`, порт 58080 и состав `deploy/auth/compose.yml` не меняются; файла-замка нет; команда только читает процессы и ничего не снимает |
| Priority | надёжность над скоростью: лишний отказ стоит минуты ожидания, пересоздание под соседом — его упавший набор; опрос укладывается в секунду |
| Budget | `tools/auth-stand-busy.mjs` до 120 строк; `tools/tests/auth-stand-fresh.test.sh` плюс 50; `apps/auth-example-e2e/stand/up.mjs` плюс 4; `package.json` плюс 0; new code files: 1; new dependencies: 0 |

## Task footprint

| Что               | Где                                                                  |
| ----------------- | -------------------------------------------------------------------- |
| Code (новый)      | `tools/auth-stand-busy.mjs`                                          |
| Code (правится)   | `package.json`                                                       |
| Code (правится)   | `apps/auth-example-e2e/stand/up.mjs`                                 |
| Code (правится)   | `tools/tests/auth-stand-fresh.test.sh`                               |
| Rules (правится)  | `.claude/rt-kit/overrides/patterns/browser-verification-stand.md`    |
| Rules (правится)  | `.claude/skills/browser-verification-stand/SKILL.md`                 |
| Прочее (правится) | `.claude/rt-kit/assignments.md`                                      |
| Стенд, читается   | `apps/message-bus-admin-e2e/stand/up.mjs`, `.claude/rt-kit/project.sh`, `tools/keycloak-stand.mjs`, `.github/workflows/ci.yml` |

## Что считается сделанным

- `pnpm run serve:auth`, `pnpm run check:auth-stand` и `apps/auth-example-e2e/stand/up.mjs` первым
  шагом запускают `auth-stand-busy.mjs`; при чужом пользователе стенда они кончаются кодом 1 до сборки
  темы, засева и Docker, строка отказа называет процесс и каталог его копии.
- Процессы своей копии, свои предки и оболочка агента стенд не держат; главная копия и вложенная
  рабочая копия — разные копии; `Runner.Worker` без шага стенда не держит; осиротевший скрипт стенда
  называется с `kill <pid>` и не держит; когда чужих процессов нет, команда идёт дальше как раньше.
- Описание стендов вместо выражения `pgrep` называет `node tools/auth-stand-busy.mjs` и говорит, что
  три входа отказывают сами; ожидание в фоне остаётся.

## Этапы

### 1. Модуль отказа

- **Steps:**
    1. Заменить в проверке стенда опрос по описанию на случаи решения и двойников для `auth-stand-busy.mjs`
       Check: `grep -c '^report "busy:' tools/tests/auth-stand-fresh.test.sh` → `18`
    2. Написать `auth-stand-busy.mjs` и поставить его первым шагом `serve:auth`, `check:auth-stand` и `stand/up.mjs` примера
       Check: `set -o pipefail; bash tools/tests/auth-stand-fresh.test.sh | tail -1` → `auth-stand-fresh: 45 ok, 0 failures`
    3. Живая проверка: двойник набора входа из чужой копии, здесь `serve:auth` и строка `auth_stand` набора
       Check: `grep -c '^- \*\*Живая проверка' docs/tasks/RT-3835-auth-stand-busy-refusal/progress.md` → `1`
- **Readiness sign:** решение и двойники проходят, три входа начинаются с `auth-stand-busy.mjs`, живая
  проверка записана с кодами и `StartedAt`
- **Verified by:** `grep -c 'node tools/auth-stand-busy.mjs &&' package.json; grep -c 'auth-stand-busy.mjs' apps/auth-example-e2e/stand/up.mjs` — `2` и `1`

### 2. Текст о занятом стенде

- **Steps:**
    1. Заменить в надстройке опрос на `auth-stand-busy.mjs`, сказать про отказ трёх входов и разложить
       Check: `set -o pipefail; P="$(sed -n '/a busy one is waited for/,/^The ports of the end-to-end stand/p' .claude/skills/browser-verification-stand/SKILL.md)"; { grep -c 'pgrep -f' <<<"$P"; grep -c 'auth-stand-busy.mjs' <<<"$P"; } | tr '\n' ' '` → `0 1 `
- **Readiness sign:** разложенный абзац называет команду отказа и не несёт выражения `pgrep`
- **Verified by:** `set -o pipefail; bash tools/tests/auth-stand-fresh.test.sh | tail -1 && pnpm run -s agent-kit:check && node tools/check-file-size.mjs` — `auth-stand-fresh: 45 ok, 0 failures`, код 0

## Что эта работа не делает

- Очередь ожидания: команда отказывает, ждёт вызывающий.
- Порт и имя проекта стенда из окружения: разбор от 30.10.
- Отказ прямых `docker compose -f deploy/auth/compose.yml` и `docker rm -f rt-auth-*` в обход трёх
  входов: гейт описания стендов (RT-3834) видит их только в командах агента, не в скриптах и не на
  раннере.
- Проверка с настоящим раннером и настоящей отметкой шага плана: CI ради неё не запускается; раннер
  и шаг идут теми же командами, их строки — случаи проверки. Окно между шагами CI, когда стенд
  поднят, а следующий шаг ещё не начался, отказ не видит.
- Снятие сирот: команда их называет, снимает человек или сессия.
