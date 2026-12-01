# Progress

## Where we stand

- **State:** `этап-идёт`
- **Stage:** 2 of 2 — Тест отборов чата ждёт чтения списка
- **Done:** оба шага; живая проверка — 25 из 25
- **Next step:** круг ревью, набор перед отправкой, разбор папки, PR в ветку эпика
- **PR:** not open yet

## Steps

- [x] 1.1 Сценарии темы входа SC-AUTH-135 и SC-AUTH-136 получают SC-AUTH-138 и SC-AUTH-139 в спеке и в названиях их тестов
- [x] 2.1 SC-UKV-2071 ждёт ответа на чтение списка с отбором перед подсчётом строк

## Decisions along the way

## Sessions

### 2026-12-01

- Запуск 46716217035 PR эпика #3809 красный на SC-UKV-2071: 19 строк ожидалось, 14 получено.
- Слияние главной ветки в ветку эпика: конфликт в `apps/auth-example-e2e/src/entry.spec.ts`
  (оба теста оставлены), `check-specs` — SC-AUTH-135 и 136 заняты дважды.
- Шаг 1.1: `node tools/check-specs.mjs` → exit 0; тесты темы входа 115 из 115.
- Шаг 2.1, живая проверка: `nx run message-bus-admin-e2e:e2e -- src/chat-filters-sheet.narrow.spec.ts
  --repeat-each=5` на своём стенде — 25 passed (3.8 мин), SC-UKV-2071 пять раз зелёный.
