# План

**Task:** RT-3928 · **Branch:** RT-3928-push-set-holds
**Behaviour:** unchanged — приложения и кит не меняются: правятся правила и проверки дерева

## Точки

- **A:** если файл из плана править не понадобилось, набор перед отправкой не начинается, хотя отказ записан.
  Правила умалчивают о двух быстрых проверках, о порте базы стенда и о том, с чем сравнивается образец пересъёмки.
- **Эта задача доводит до:** записанный отказ снимает задержку, а правила говорят то, что делает дерево.
- **Признак:** `bash projects/agent-kit/tests/push-ready.test.sh` зелёный вместе с двумя новыми случаями отказа.
- **Milestone G of the epic:** эпика нет: единственная задача своего разбора.
- **Metric:** нет: исправляется неверный отказ, а не улучшается правило.

## След задачи

| Что | Где |
| --- | --- |
| Specs (правится) | `docs/specs/agent-kit/push-ready/spec.md` |
| Specs (правится) | `docs/specs/agent-kit/push-ready/scenarios.md` |
| Specs (правится) | `docs/specs/agent-kit/dev-server/spec.md` |
| Laws | `docs/constitution/verifiability.md` |
| Rules (правится) | `CLAUDE.md` |
| Rules (правится) | `.claude/skills/task-delivery-loop/pitfalls.md` |
| Rules (правится) | `.claude/skills/task-delivery-loop-run/SKILL.md` |
| Rules (правится) | `.claude/skills/ui-component-tests-visual/pitfalls.md` |
| Rules (правится) | `.claude/rt-kit/overrides/patterns/testing-e2e.md` |
| Rules (правится) | `.claude/rt-kit/overrides/patterns/browser-verification-stand.md` |
| Rules (правится) | `.claude/skills/testing-e2e/SKILL.md` |
| Rules (правится) | `.claude/skills/browser-verification-stand/SKILL.md` |
| Code (правится) | `projects/agent-kit/assets/checks/flow-ready.mjs` |
| Code (правится) | `tools/flow-ready.mjs` |
| Tests (правится) | `projects/agent-kit/tests/push-ready.test.sh` |
| Tools (правится) | `tools/doc-paths-allowlist.json` |

## Решение

Решения нет: проверка повторяет отбор из `footprint.mjs` — `liftLines`, `LINKS`, `liftsPath` и решения из источника `design`; новых символов и файлов нет.

## Этапы

### 1. Отказ от файла снимает задержку

- **Steps:**
    1. Принять строку отказа в проверке готовности ветки
       Check: `bash -c 'grep -q "a lifted path holds nothing" projects/agent-kit/tests/push-ready.test.sh && grep -q "a lift without a reason holds" projects/agent-kit/tests/push-ready.test.sh && bash projects/agent-kit/tests/push-ready.test.sh'` → exit 0
    2. Описать отказ в сценарии
       Check: `grep -c 'a decision that lifts' docs/specs/agent-kit/push-ready/scenarios.md` → >= 1
    3. Убрать обход из трёх текстов
       Check: `grep -qE 'One more use|takes it in one case|the one use for' docs/specs/agent-kit/push-ready/spec.md .claude/skills/task-delivery-loop/pitfalls.md .claude/skills/task-delivery-loop-run/SKILL.md` → exit 1
- **Readiness sign:** ветка с записанным отказом начинает набор без `--no-pr`, отказ без причины её держит.
- **Verified by:** `bash projects/agent-kit/tests/push-ready.test.sh` — зелёный.

Набор сценариев стоит на пределе в 500 строк. Место даёт слияние двух похожих случаев SC-AK-1993 в один цикл.

### 2. Правила говорят то, что делает дерево

- **Steps:**
    1. Назвать две быстрые проверки кита
       Check: `bash -c 'grep -q verify-ui-kit-v2-docs .claude/skills/task-delivery-loop-run/SKILL.md && grep -q check:ngdoctor .claude/skills/task-delivery-loop-run/SKILL.md'` → exit 0
    2. Назвать рабочий порт базы стенда
       Check: `bash -c 'grep -q E2E_DB_PORT .claude/rt-kit/overrides/patterns/testing-e2e.md && ! grep -rqE "takes no working" CLAUDE.md .claude/rt-kit/overrides docs/specs/agent-kit/dev-server'` → exit 0
    3. Вписать три написания папок машины в список путей
       Check: `grep -cE '"\.claude/(handoff|rt-kit/observations|rt-kit/postmortems/)":' tools/doc-paths-allowlist.json` → = 3
    4. Сказать, с чем сравнивается образец пересъёмки
       Check: `bash -c 'grep -q "the whole path of the file" .claude/skills/ui-component-tests-visual/pitfalls.md && ! grep -q "matches the named story files" .claude/skills/task-delivery-loop-run/SKILL.md'` → exit 0
    5. Выложить правки в дерево
       Check: `bash -c 'grep -q liftsPath tools/flow-ready.mjs && ! grep -rq "takes no working" .claude/skills && pnpm run agent-kit:check'` → exit 0
- **Readiness sign:** проверка путей зелёная и там, где папок машины нет.
- **Verified by:** `node tools/check-doc-paths.mjs` со скрытыми папками машины — сейчас 4 расхождения, после правки ни одного.

## What this work does not do

- Не меняет команду пересъёмки снимков: правка заставила бы снимать всю витрину.
- Не трогает ветку RT-3916 и её PR.
