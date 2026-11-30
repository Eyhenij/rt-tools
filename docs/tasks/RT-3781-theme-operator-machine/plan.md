# План

**Task:** RT-3781 · **Branch:** RT-3781-theme-operator-machine
**Spec:** `docs/specs/auth/counters/spec.md`
**Путь:** полный · 140 строк · пути темы входа помечены как безопасность · API и вид не меняются
**Behaviour:** changes

## Точки

- **A:** тема `rt` грузит GA4 и Метрику на каждой странице входа, если у области есть номера, и на машине оператора платформы тоже.
- **Эта задача доводит до:** на машине оператора — признак `vm_operator=1` в адресе, ключ `vm.analytics.operator-machine` = `true` в хранилище браузера или кука `vm_operator_machine=1` — страница входа не грузит ни googletagmanager, ни mc.yandex; ключ `vm.analytics.internal` счётчики не гасит; выпущен архив темы 0.5.0, его sha256 назван.
- **Признак:** тесты пяти случаев и `vm.analytics.internal` зелёные; на своём Keycloak с темой четыре строки замера; выпуск `rt-auth-keycloak-theme@0.5.0` на хосте и сумма скачанного из него архива в прогрессе.
- **Milestone G of the epic:** нет эпика: работа вне эпика по счёту разбора.
- **Metric:** нет: правка продукта, а не правила.

## Решение

| Part | What is chosen |
| --- | --- |
| Modules | `projects/auth-keycloak-theme/src/login/kc-operator-machine.ts:operatorMachineOf` — решает по признаку в адресе, значению ключа и строке кук, машина ли это оператора и надо ли запомнить ключ; `projects/auth-keycloak-theme/src/login/kc-operator-machine.ts:isOperatorMachine` — читает признаки со страницы и кладёт ключ прямо в `localStorage` страницы; `projects/auth-keycloak-theme/src/main.ts:context` — спрашивает её до отрисовки, чтобы ключ лёг и при упавшей отрисовке, и передаёт ответ полем `operator` страницы; `projects/auth-keycloak-theme/src/login/kc-counters.ts:startCounters` — при `operator` = `true` не делает ничего, без поля работает как прежде |
| Dependencies | точка входа импортирует модуль оператора; счётчики его не импортируют, получают ответ полем страницы; модуль оператора не импортирует никого |
| Coupling | `projects/auth-keycloak-theme/src/main.ts` outgoing 7 → 8; `projects/auth-keycloak-theme/src/login/kc-counters.ts` outgoing 1 → 1; `projects/auth-keycloak-theme/src/login/kc-operator-machine.ts` outgoing 0; cycles none; imports past the entry none |
| Patterns | no pattern: одна проверка до запуска, простая функция |
| Terms | машина оператора — браузер сотрудника платформы, где счётчики не грузятся; слово остаётся в спеке счётчиков |
| Input | адрес страницы: `vm_operator=1` — чистая функция отвечает «оператор» и «запомнить», `isOperatorMachine` кладёт ключ, а при бросающей записи всё равно отвечает «оператор», SC-AUTH-124; хранилище: `true` — оператор, другое значение — нет, SC-AUTH-125; кука: `vm_operator_machine=1` среди других — оператор, другое значение и похожее имя — нет, SC-AUTH-126; ничего из этого — счётчики грузятся, отдельно при пустом рабочем хранилище и при бросающем, SC-AUTH-127; `vm.analytics.internal` = `true` — счётчики грузятся, SC-AUTH-128. `projects/auth-keycloak-theme/src/login/kc-operator-machine.spec.ts`, `projects/auth-keycloak-theme/src/login/kc-counters.spec.ts` |
| Bounds | номера счётчиков по-прежнему из свойства темы; поведение без признаков прежнее; тема не пишет кук; новых адресов сети нет; ключ пишется не через сервис хранилища кита, а под точным именем |
| Priority | надёжность важнее простоты: ошибка хранилища не роняет страницу и не мешает признаку из адреса и куке |
| Budget | `projects/auth-keycloak-theme/src/login/kc-operator-machine.ts` up to 80 lines; `projects/auth-keycloak-theme/src/login/kc-counters.ts` plus 6; `projects/auth-keycloak-theme/src/main.ts` plus 4; new code files: 1; new dependencies: 0 |

## След задачи

| Что | Где |
| --- | --- |
| Specs (правится) | `docs/specs/auth/counters/spec.md`, `docs/specs/auth/counters/scenarios.md`, `docs/specs/auth/counters/implementation.md` |
| Code (правится) | `projects/auth-keycloak-theme/src/login/kc-operator-machine.ts`, `projects/auth-keycloak-theme/src/login/kc-operator-machine.spec.ts`, `projects/auth-keycloak-theme/src/login/kc-counters.ts`, `projects/auth-keycloak-theme/src/login/kc-counters.spec.ts`, `projects/auth-keycloak-theme/src/main.ts`, `projects/auth-keycloak-theme/package.json`, `projects/auth-keycloak-theme/README.md` |
| Rules | `.claude/skills/platform-access/SKILL.md` |

## Что считается сделанным

- Тесты SC-AUTH-124…128 зелёные: признак в адресе и запись ключа, ключ, кука, ничего, `vm.analytics.internal`.
- На своём Keycloak с собранной темой страница входа с признаком, ключом и кукой не держит тегов счётчиков, без них держит оба.
- PR влит, выпуск `rt-auth-keycloak-theme@0.5.0` собран из `main`, sha256 посчитан с архива, скачанного из выпуска.

## Этапы

### 1. Решение и тесты

- **Steps:**
    1. Модуль машины оператора с чистой функцией и тестами
       Check: `test "$(grep -cE "SC-AUTH-12[4-7] " projects/auth-keycloak-theme/src/login/kc-operator-machine.spec.ts)" -ge 4 && pnpm exec nx test @rt-tools/auth-keycloak-theme --testFile=kc-operator-machine.spec.ts --skip-nx-cache` → exit 0
    2. Счётчики не стартуют на машине оператора
       Check: `grep -q 'SC-AUTH-128' projects/auth-keycloak-theme/src/login/kc-counters.spec.ts && pnpm exec nx test @rt-tools/auth-keycloak-theme --testFile=kc-counters.spec.ts --skip-nx-cache` → exit 0
- **Readiness sign:** обе спеки зелёные, в них SC-AUTH-124…128.
- **Verified by:** `pnpm exec nx run-many -t lint typecheck test -p @rt-tools/auth-keycloak-theme` — exit 0.

### 2. Тексты и версия

- **Steps:**
    1. Правило, сценарии и место правила в спеке счётчиков, раздел README с требованием к куке
       Check: `grep -q 'SC-AUTH-128' docs/specs/auth/counters/scenarios.md && node tools/check-specs.mjs` → exit 0
    2. Версия темы 0.5.0
       Check: `jq -r .version projects/auth-keycloak-theme/package.json` → `0.5.0`
- **Readiness sign:** спека и README называют машину оператора и то, что кука читается скриптом страницы.
- **Verified by:** `node tools/check-doc-paths.mjs` — exit 0.

### 3. Живая проверка

- **Steps:**
    1. Сборка архива темы
       Check: `test -s dist/auth-keycloak-theme/rt-auth-keycloak-theme.jar` → exit 0
    2. Замер тегов на своём Keycloak с номерами счётчиков у своей области: с признаком, на следующей странице после признака, с ключом, с кукой и без них
       Check: `test "$(grep -cE '^- замер (признак|после-признака|ключ|кука): gtm=0, metrika=0$' docs/tasks/RT-3781-theme-operator-machine/progress.md)" -eq 4 && grep -qE '^- замер без: gtm=1, metrika=1$' docs/tasks/RT-3781-theme-operator-machine/progress.md` → exit 0
- **Readiness sign:** пять строк замера в прогрессе: строка «без» с одним тегом каждого счётчика доказывает, что номера на стенде заданы; у признака, следующей страницы, ключа и куки ноль тегов.
- **Verified by:** прогресс — те же пять строк.

## После слияния

Папка задачи разбирается до PR, поэтому эти шаги идут после этапов, в том же ходе, что и слияние; их
ответы уходят в ответ сессии-заказчику и в комментарий PR.

1. PR влит в main кнопкой владельца:
   `/opt/homebrew/bin/gh pr list --head RT-3781-theme-operator-machine --state merged --json number --jq length` → `1`
2. Выпуск запущен с main и дождан, метка стоит на коммите слияния:
   `/opt/homebrew/bin/gh workflow run publish-auth-keycloak-theme.yml --ref main`, затем
   `/opt/homebrew/bin/gh run watch <id запуска> --exit-status` → exit 0, затем
   `/opt/homebrew/bin/gh release view rt-auth-keycloak-theme@0.5.0 --json tagName --jq .tagName` → `rt-auth-keycloak-theme@0.5.0`;
   коммит метки (`gh api repos/Eyhenij/rt-tools/commits/rt-auth-keycloak-theme@0.5.0 --jq .sha`) равен
   `mergeCommit` из `gh pr view`; если в main успел влиться чужой коммит, сумма называется вместе с этим расхождением.
3. Сумма только с архива, скачанного из выпуска, не с локальной сборки:
   `/opt/homebrew/bin/gh release download rt-auth-keycloak-theme@0.5.0 -p rt-auth-keycloak-theme.jar` и `shasum -a 256` → 64 знака.

## Что эта работа не делает

- Не ставит куку и не трогает признак в адресе: это делает админка другого продукта. Кука без `HttpOnly` и сервер входа под доменом куки — её условие, записанное в README.
- Не выкатывает тему на сервер входа: версию и сумму берёт другой продукт.
